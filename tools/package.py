"""Make a standalone skill archive with a fixed file list and no host metadata."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / 'skills/html-showcase'
FILES = (
    'SKILL.md', 'agents/openai.yaml', 'references/authoring.md', 'references/authoring.en.md',
    'assets/deck.js', 'assets/frame.html', 'assets/orbit.png',
    'assets/symbols.svg', 'assets/theme.css', 'scripts/build.py',
)


def package(destination):
    entries = [(SKILL/name, name) for name in FILES]
    entries += [(ROOT/name, name) for name in ('LICENSE', 'THIRD_PARTY_NOTICES.md')]
    destination.parent.mkdir(exist_ok=True, parents=True)
    with ZipFile(destination, 'w') as bundle:
        for src, name in entries:
            item = ZipInfo('html-showcase/' + name)
            item.create_system = 3
            item.external_attr = (0o100755 if name == 'scripts/build.py' else 0o100644) << 16
            bundle.writestr(item, src.read_bytes(), compress_type=ZIP_DEFLATED)


if __name__ == '__main__':
    package(ROOT / 'docs/media/html-showcase.zip')
