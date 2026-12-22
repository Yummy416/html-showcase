"""Rebuild the static examples without touching any installed skill."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / 'skills/html-showcase/scripts/build.py'

if __name__ == '__main__':
    registry = (ROOT / 'tools/targets.json').read_text(encoding='utf-8').strip()
    (ROOT / 'docs/targets.js').write_text('const skillTargets = ' + registry + ';\n', encoding='utf-8')
    output = ROOT / 'docs/decks'
    output.mkdir(parents=True, exist_ok=True)
    for spec in sorted((ROOT / 'examples').glob('*/*.json')):
        name = f'{spec.parent.name}-{spec.stem}.html'
        subprocess.run([sys.executable, str(BUILDER), str(spec), '-o', str(output/name), '--force'], check=True)
