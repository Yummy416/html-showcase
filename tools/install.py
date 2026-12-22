"""Install a local copy for one project. Existing skills are never replaced."""
import argparse
import json
from pathlib import Path
import re
import shutil

from package import ROOT, SKILL, FILES

TARGETS = json.loads((ROOT / 'tools/targets.json').read_text(encoding='utf-8'))
NAME = 'html-showcase'


def destinations(project, agents):
    root = Path(project).expanduser().resolve(strict=True)
    if not root.is_dir():
        raise ValueError(f'Expected an existing project folder: {root}')
    result = []
    for agent in agents:
        folder = '.agents/skills' if agent == 'shared' else TARGETS[agent][1]
        if not re.fullmatch(r'\.?[a-z0-9_-]+/skills', folder):
            raise ValueError(f'Unsupported skill path: {folder}')
        dest = root / folder / NAME
        if dest in result:
            continue
        for parent in (dest.parent.parent, dest.parent):
            if parent.is_symlink() or parent.resolve() != parent or (parent.exists() and not parent.is_dir()):
                raise ValueError(f'Refusing to traverse a link or file: {parent}')
        if dest.is_symlink() or dest.exists():
            raise FileExistsError(f'Already exists, kept intact: {dest}')
        result.append(dest)
    return result


def install(project, agents, dry_run=False):
    paths = destinations(project, agents)
    files = [(SKILL/name, name) for name in FILES]
    files += [(ROOT/name, name) for name in ('LICENSE','THIRD_PARTY_NOTICES.md')]
    for src, _ in files:
        if src.is_symlink() or not src.is_file() or ROOT not in src.resolve().parents:
            raise ValueError(f'Expected a regular project file: {src}')
    for dest in paths:
        if dry_run:
            continue
        dest.mkdir(parents=True, exist_ok=False)
        for src, name in files:
            dst = dest / name
            dst.parent.mkdir(parents=True, exist_ok=True)
            with src.open('rb') as source, dst.open('xb') as target:
                shutil.copyfileobj(source, target)
    return paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('agents', nargs='*', help='Target IDs, or shared for .agents/skills')
    parser.add_argument('--project', type=Path, help='Existing project root')
    parser.add_argument('--list', action='store_true', help='Show targets and paths')
    parser.add_argument('--dry-run', action='store_true', help='Check destinations without writing')
    args = parser.parse_args()
    if args.list:
        for agent, (name, path) in TARGETS.items():
            print(f'{agent:22} {name:25} {path}/{NAME}')
        return
    if not args.agents or args.project is None:
        parser.error('Supply a target and --project PATH. Use --list to see targets.')
    for agent in args.agents:
        if agent not in TARGETS and agent != 'shared':
            parser.error(f'Unknown target {agent!r}. See --list.')
    try:
        for path in install(args.project, args.agents, args.dry_run):
            print('Would install' if args.dry_run else 'Installed', path)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
