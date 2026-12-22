"""Check that every distributed example and the skill download can be rebuilt."""
import json
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / 'skills/html-showcase/scripts/build.py'
SITE = ROOT / 'docs'
EXAMPLES = ROOT / 'examples'


def run(*args, builder=BUILD, valid=True):
    proc = subprocess.run([sys.executable, builder, *args], text=True, capture_output=True)
    if (proc.returncode == 0) != valid:
        raise AssertionError(proc.stdout + proc.stderr)
    return proc


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.local = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('href', 'src') and value and not value.startswith('#'):
                self.local.add(value)


class ShowcaseTests(unittest.TestCase):
    def test_round_trip(self):
        for lang in ('zh', 'en'):
            for topic in ('showcase', 'signal', 'side-b', 'moon'):
                with self.subTest(topic=topic, lang=lang), TemporaryDirectory() as tmp:
                    work = Path(tmp)
                    spec = EXAMPLES / topic / (lang + '.json')
                    checked_in = SITE / 'decks' / (topic + '-' + lang + '.html')
                    built = work / 'new.html'
                    run(spec, '-o', built)
                    self.assertEqual(checked_in.read_bytes(), built.read_bytes())
                    self.assertIn('ISC License', built.read_text(encoding='utf-8'))
                    run('--unpack', built, '-o', work/'edit')
                    recovered = work / 'edit/deck.json'
                    self.assertEqual(json.loads(spec.read_bytes()), json.loads(recovered.read_bytes()))
                    run(recovered, '-o', work / 'again.html')
                    self.assertEqual(built.read_bytes(), (work/'again.html').read_bytes())

    def test_download(self):
        with TemporaryDirectory() as tmp, ZipFile(SITE / 'media/html-showcase.zip') as z:
            work = Path(tmp)
            self.assertIsNone(z.testzip())
            self.assertTrue(all(name.startswith('html-showcase/') for name in z.namelist()))
            for name in z.namelist():
                original = ROOT / 'skills' / name
                if Path(name).name in ('LICENSE', 'THIRD_PARTY_NOTICES.md'):
                    original = ROOT / Path(name).name
                self.assertEqual(z.read(name), original.read_bytes())
            z.extractall(work)
            run(EXAMPLES / 'showcase/en.json', '-o', work/'tour.html',
                builder=work/'html-showcase/scripts/build.py')
            self.assertEqual((work/'tour.html').read_bytes(), (SITE/'decks/showcase-en.html').read_bytes())

    def test_gallery_resources(self):
        parser = Links()
        parser.feed((SITE/'index.html').read_text(encoding='utf-8'))
        for link in parser.local:
            self.assertTrue((SITE/link).is_file(), link)
        for topic in ('showcase','moon','side-b','signal'):
            self.assertTrue((SITE/'art'/(topic + '.webp')).is_file())

    def test_no_accidental_overwrite(self):
        with TemporaryDirectory() as tmp:
            dst = Path(tmp) / 'preserve.html'
            dst.write_text('keep', encoding='utf-8')
            run(EXAMPLES / 'moon/zh.json', '-o', dst, valid=False)
            self.assertEqual(dst.read_bytes(), b'keep')
            run('--unpack', SITE / 'decks/moon-zh.html', '-o', tmp, valid=False)


if __name__ == '__main__':
    unittest.main()
