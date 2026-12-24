#!/usr/bin/env python3
"""Report whether each directory in a GNU Stow package is folded, unfolded, or missing."""

from __future__ import annotations

import argparse
import re
import sys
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


def walk_package(
    package_dir: Path,
    target_dir: Path,
    path_re: re.Pattern[str] | None,
    segment_re: re.Pattern[str] | None,
    parent_rel: Path = Path(),
    parent_status: str | None = None,
) -> list[tuple[Path, str]]:
    """Recursively collect non-ignored package directories and their statuses."""
    results: list[tuple[Path, str]] = []
    parent = package_dir / parent_rel
    try:
        entries = sorted(parent.iterdir(), key=lambda p: p.name)
    except OSError as exc:
        print(f"error: cannot read {parent}: {exc}", file=sys.stderr)
        return results

    for entry in entries:
        if entry.is_symlink() or not entry.is_dir():
            continue
        rel = parent_rel / entry.name
        if is_ignored(rel, path_re, segment_re):
            continue
        status = classify_target(package_dir, target_dir, rel, parent_status)
        results.append((rel, status))
        results.extend(walk_package(package_dir, target_dir, path_re, segment_re, rel, status))
    return results


def main() -> int:
    """Parse arguments, classify package directories, and print grouped results."""
    script_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(
        description=(
            "Classify directories in a GNU Stow package by their state in the "
            "target directory."
        ),
    )
    parser.add_argument(
        "-p",
        "--package",
        type=Path,
        default=script_dir,
        help="stow package directory (default: directory containing this script)",
    )
    parser.add_argument(
        "-t",
        "--target",
        type=Path,
        default=None,
        help="stow target directory (default: parent of the package directory)",
    )
    args = parser.parse_args()

    package_dir = args.package.resolve()
    if not package_dir.is_dir():
        print(f"error: package directory not found: {args.package}", file=sys.stderr)
        return 1
    target_dir = (args.target or package_dir.parent).resolve()

    path_re, segment_re = read_ignore_regexps(package_dir)
    results = walk_package(package_dir, target_dir, path_re, segment_re)

    statuses = ("folded", "unfolded", "missing", "conflict")
    grouped: dict[str, list[Path]] = {status: [] for status in statuses}
    for rel, status in results:
        grouped[status].append(rel)

    for status in statuses:
        entries = grouped[status]
        if status == "conflict" and not entries:
            continue
        print(f"{status} ({len(entries)})")
        for rel in entries:
            print(f"  {rel.as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
