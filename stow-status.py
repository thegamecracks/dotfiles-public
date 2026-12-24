#!/usr/bin/env python3
"""Report whether each directory in a GNU Stow package is folded, unfolded, or missing."""

from __future__ import annotations

import argparse
import os
import re
import shlex
import sys
from dataclasses import dataclass
from pathlib import Path

DEFAULT_IGNORE_PATTERNS = [
    r"RCS",
    r".+,v",
    r"CVS",
    r"\.\#.+",
    r"\.cvsignore",
    r"\.svn",
    r"_darcs",
    r"\.hg",
    r"\.git",
    r"\.gitignore",
    r"\.gitmodules",
    r".+~",
    r"\#.*\#",
    r"^/README.*",
    r"^/LICENSE.*",
    r"^/COPYING",
]


def read_ignore_regexps(package: Path) -> tuple[re.Pattern[str] | None, re.Pattern[str] | None]:
    """Read and compile the package's stow ignore patterns."""
    ignore_file = package / ".stow-local-ignore"
    if ignore_file.is_file():
        source = ignore_file.read_text().splitlines()
    else:
        source = DEFAULT_IGNORE_PATTERNS

    patterns: list[str] = []
    for raw_line in source:
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        pattern = re.sub(r"\s+#.+", "", stripped)
        pattern = pattern.replace(r"\#", "#")
        patterns.append(pattern)
    patterns.append(r"^/\.stow-local-ignore$")

    segment_patterns = [p for p in patterns if "/" not in p]
    path_patterns = [p for p in patterns if "/" in p]

    segment_re = (
        re.compile(r"^(?:" + "|".join(segment_patterns) + r")$") if segment_patterns else None
    )
    path_re = (
        re.compile(r"(^|/)(?:" + "|".join(path_patterns) + r")(/|$)") if path_patterns else None
    )
    return path_re, segment_re


def is_ignored(
    rel: Path,
    path_re: re.Pattern[str] | None,
    segment_re: re.Pattern[str] | None,
) -> bool:
    """Return whether a package-relative path matches stow's ignore rules."""
    rel_posix = rel.as_posix()
    return bool(path_re and path_re.search("/" + rel_posix)) or bool(
        segment_re and segment_re.match(rel.name),
    )


def classify_target(
    package_dir: Path,
    target_dir: Path,
    rel: Path,
    parent_status: str | None,
) -> str:
    """Classify a package directory's corresponding target path."""
    if parent_status in {"folded", "missing"}:
        return parent_status

    package_path = package_dir / rel
    target_path = target_dir / rel

    if target_path.is_symlink():
        try:
            if target_path.resolve(strict=True) == package_path.resolve(strict=True):
                status = "folded"
            else:
                status = "conflict"
        except OSError:
            status = "conflict"
    elif target_path.is_dir():
        status = "unfolded"
    elif target_path.exists() or target_path.is_symlink():
        status = "conflict"
    else:
        status = "missing"
    return status


def contains_ignored(
    package_path: Path,
    rel: Path,
    path_re: re.Pattern[str] | None,
    segment_re: re.Pattern[str] | None,
) -> bool:
    """Return whether a package directory contains any ignored entries."""
    try:
        entries = list(package_path.iterdir())
    except OSError:
        return True
    for entry in entries:
        entry_rel = rel / entry.name
        if is_ignored(entry_rel, path_re, segment_re):
            return True
        if (
            entry.is_dir()
            and not entry.is_symlink()
            and contains_ignored(entry, entry_rel, path_re, segment_re)
        ):
            return True
    return False


def symlink_matches(package_path: Path, target_path: Path) -> bool:
    """Return whether target_path is a symlink resolving to package_path."""
    if not target_path.is_symlink():
        return False
    try:
        return target_path.resolve(strict=True) == package_path.resolve(strict=True)
    except OSError:
        return False


def entry_matches(
    package_path: Path,
    target_path: Path,
    rel: Path,
    path_re: re.Pattern[str] | None,
    segment_re: re.Pattern[str] | None,
) -> bool:
    """Return whether a target entry mirrors one package entry."""
    if package_path.is_dir() and not package_path.is_symlink():
        if target_path.is_symlink():
            return symlink_matches(package_path, target_path) and not contains_ignored(
                package_path,
                rel,
                path_re,
                segment_re,
            )
        return target_path.is_dir() and foldable_tree(
            package_path,
            target_path,
            rel,
            path_re,
            segment_re,
        )
    return symlink_matches(package_path, target_path)


def foldable_tree(
    package_path: Path,
    target_path: Path,
    rel: Path,
    path_re: re.Pattern[str] | None,
    segment_re: re.Pattern[str] | None,
) -> bool:
    """Return whether target_path exactly mirrors package_path without extras or ignored entries."""
    try:
        entries = sorted(package_path.iterdir(), key=lambda p: p.name)
        target_entries = list(target_path.iterdir())
    except OSError:
        return False

    package_names = {entry.name for entry in entries}
    if any(entry.name not in package_names for entry in target_entries):
        return False

    for entry in entries:
        entry_rel = rel / entry.name
        if is_ignored(entry_rel, path_re, segment_re):
            return False
        if not entry_matches(
            entry,
            target_path / entry.name,
            entry_rel,
            path_re,
            segment_re,
        ):
            return False
    return True


@dataclass(frozen=True, kw_only=True)
class WalkContext:
    """Shared state for walking a stow package and its target."""

    package_dir: Path
    target_dir: Path
    path_re: re.Pattern[str] | None
    segment_re: re.Pattern[str] | None


def walk_package(
    context: WalkContext,
    parent_rel: Path = Path(),
    parent_status: str | None = None,
) -> list[tuple[Path, str]]:
    """Recursively collect non-ignored package directories and their statuses."""
    results: list[tuple[Path, str]] = []
    parent = context.package_dir / parent_rel
    try:
        entries = sorted(parent.iterdir(), key=lambda p: p.name)
    except OSError as exc:
        print(f"error: cannot read {parent}: {exc}", file=sys.stderr)
        return results

    for entry in entries:
        if entry.is_symlink() or not entry.is_dir():
            continue
        rel = parent_rel / entry.name
        if is_ignored(rel, context.path_re, context.segment_re):
            continue
        status = classify_target(context.package_dir, context.target_dir, rel, parent_status)
        results.append((rel, status))
        results.extend(walk_package(context, rel, status))
    return results


def main() -> int:
    """Parse arguments, classify package directories, and print grouped results."""
    script_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(
        description=(
            "Classify directories in a GNU Stow package by their state in the target directory."
        ),
    )
    parser.add_argument(
        "-p",
        "--package",
        type=Path,
        default="stow",
        help="stow package directory (default: %(default)s)",
    )
    parser.add_argument(
        "-t",
        "--target",
        type=Path,
        default=None,
        help="stow target directory (default: parent of script directory)",
    )
    args = parser.parse_args()

    package_dir = args.package.resolve()
    if not package_dir.is_dir():
        print(f"error: package directory not found: {args.package}", file=sys.stderr)
        return 1
    target_dir = (args.target or script_dir.parent).resolve()

    path_re, segment_re = read_ignore_regexps(package_dir)
    context = WalkContext(
        package_dir=package_dir,
        target_dir=target_dir,
        path_re=path_re,
        segment_re=segment_re,
    )
    results = walk_package(context)

    statuses = ("folded", "foldable", "unfolded", "missing", "conflict")
    grouped: dict[str, list[Path]] = {status: [] for status in statuses}
    for rel, status in results:
        if status == "unfolded" and foldable_tree(
            package_dir / rel,
            target_dir / rel,
            rel,
            path_re,
            segment_re,
        ):
            grouped["foldable"].append(rel)
        else:
            grouped[status].append(rel)

    for status in statuses:
        entries = grouped[status]
        if status == "conflict" and not entries:
            continue
        print(f"{status} ({len(entries)})")
        for rel in entries:
            print(f"  {rel.as_posix()}")
        if status == "foldable":
            for rel in entries:
                target_path = target_dir / rel
                package_path = package_dir / rel
                link_target = os.path.relpath(package_path, target_path.parent)
                target_arg = shlex.quote(str(target_path))
                print(
                    f"rm -r -- {target_arg} && ln -s -- {shlex.quote(link_target)} {target_arg}",
                )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
