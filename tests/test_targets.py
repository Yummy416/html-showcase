"""Exercise the portable bundle without loading any user's agent settings."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
TARGETS = json.loads((ROOT / 'tools/targets.json').read_text(encoding='utf-8'))


class Portability(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.project = Path(directory.name).resolve() / '示例 Project'
        self.project.mkdir()

    def install(self, *args, ok=True):
        result = subprocess.run([sys.executable, '-B', ROOT / 'tools/install.py',
                                 '--project', self.project, *args],
                                cwd=self.project, text=True, capture_output=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr)
        return result.stdout.splitlines()

    def build(self, skill, example):
        target = self.project / 'test output.html'
        output = ROOT / 'docs/decks' / f'{example.parent.name}-{example.stem}.html'
        subprocess.run([sys.executable, skill / 'scripts/build.py', example, '-o', target],
                       cwd=self.project, capture_output=True, check=True)
        self.assertEqual(target.read_bytes(), output.read_bytes())
        target.unlink()

    def test_installer_and_archive(self):
        with ZipFile(ROOT / 'docs/media/html-showcase.zip') as archive:
            files = {n.split('/', 1)[1]: archive.read(n) for n in archive.namelist()}
        for agent, (_, path) in TARGETS.items():
            with self.subTest(agent=agent):
                skill = self.project / path / 'html-showcase'
                self.install(agent)
                actual = {f.relative_to(skill).as_posix(): f.read_bytes()
                          for f in skill.rglob('*') if f.is_file()}
                self.assertEqual(actual.keys(), files.keys())
                for name, data in actual.items():
                    self.assertEqual(data, files[name], name)
                self.build(skill, ROOT / 'examples/showcase/en.json')
                shutil.rmtree(skill)

    def test_portable_without_codex_card(self):
        self.install('shared')
        skill = self.project / '.agents/skills/html-showcase'
        (skill / 'agents/openai.yaml').unlink()
        for example in (ROOT / 'examples').glob('*/*.json'):
            self.build(skill, example)

    def test_unique_paths_dry_run_and_conflict(self):
        self.assertEqual(len(self.install('codex', 'shared', 'cursor', '--dry-run')), 1)
        self.install('unknown-agent', ok=False)
        self.assertFalse(list(self.project.iterdir()))
        self.assertEqual(len(self.install('codex', 'shared')), 1)
        local = self.project / '.agents/skills/html-showcase/SKILL.md'
        local.write_bytes(b'local edits')
        self.install('claude-code', 'codex', ok=False)
        self.assertFalse((self.project / '.claude').exists())
        self.assertEqual(local.read_bytes(), b'local edits')

    def test_linked_directory(self):
        outside = self.project.parent / 'outside'
        outside.mkdir()
        try:
            (self.project / '.agents').symlink_to(outside, target_is_directory=True)
        except OSError:
            self.skipTest('This account cannot create directory symlinks')
        self.install('codex', ok=False)
        self.assertFalse(list(outside.iterdir()))

    def test_gallery_registry(self):
        registry = (ROOT / 'docs/targets.js').read_text(encoding='utf-8').strip()
        self.assertEqual(json.loads(registry.removeprefix('const skillTargets = ').removesuffix(';')), TARGETS)


if __name__ == '__main__':
    unittest.main()
