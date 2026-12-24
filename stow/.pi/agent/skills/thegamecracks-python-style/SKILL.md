---
name: thegamecracks-python-style
description: >
  Apply thegamecracks's Python coding style when writing, editing, refactoring,
  or reviewing Python code: blank lines around control flow, `log` logger names,
  immutable keyword-only dataclasses, and pragmatic functional style with
  generators and comprehensions.
---

# thegamecracks Python style

Default to these conventions whenever you write, edit, or review Python code.
Project-local instructions and configuration override this skill. Apply the
style to code you touch; you don't need to reformat unrelated code in the same
file. For spacing, cover the function or method you are editing. In review
tasks, report violations with file, line, and a suggested fix instead of
editing unless asked to fix them.

## Blank lines

Treat compound blocks (`if`, `for`, `while`, `try`, `with`, `match`) as
paragraphs inside a function:

- Put one blank line between a compound block and the next statement at the
  same indentation.
- Keep attached clauses (`elif`, `else`, `except`, `finally`, and match arms)
  together with their parent block.
- Keep consecutive guard clauses together without blank lines between them, and
  separate the guard run from the substantive body that follows.
- Put a blank line before a `return` unless it directly follows an early-return
  guard chain.

Bad:

```python
def parse(value: str) -> int:
    if not value:
        return 0
    if value.startswith("-"):
        raise ValueError("negative")
    result = int(value)
    return result


def label(value: int | None) -> str:
    if value is None:
        return ""
    return str(value)
```

Good:

```python
def parse(value: str) -> int:
    if not value:
        return 0
    if value.startswith("-"):
        raise ValueError("negative")

    result = int(value)

    return result


def label(value: int | None) -> str:
    if value is None:
        return ""
    return str(value)
```

## Loggers

Name module-level loggers `log`. When a module has more than one logger, use a
descriptive name ending in `_log`. Local variables and attributes aren't
governed by this rule.

Bad:

```python
logger = logging.getLogger(__name__)
logger.info("Queried %s", address)
```

Good:

```python
log = logging.getLogger(__name__)
log.info("Queried %s", address)

access_log = logging.getLogger("http.access")
```

## Dataclasses

Default immutable dataclasses to `frozen=True, slots=True, kw_only=True`.
Intentionally mutable dataclasses use `kw_only=True` and drop `frozen` and
`slots` together. Drop `slots=True` on an immutable dataclass only when a
project or framework requires `__dict__`.

Bad:

```python
@dataclass
class Mod:
    steam_id: int
    name: str


@dataclass(frozen=True, slots=True)
class Cache:
    entries: list[str]
```

Good:

```python
@dataclass(frozen=True, slots=True, kw_only=True)
class Mod:
    steam_id: int
    name: str


@dataclass(kw_only=True)
class Cache:
    entries: list[str]
```

Retrofitting dataclasses in untouched code is a cleanup task; do it when asked.

## Functional style

Bias Python code toward pure and composable functions, immutable data
structures, and declarative pipelines. Push side effects (I/O, logging,
mutation) to the edges. These are defaults, not absolute rules: keep the result
readable and respect project conventions.

- Use comprehensions for simple transforms and filters.
- Rewrite nontrivial loops that build a list with `.append()` as generator
  functions (`def ... yield`, or `async def ... yield` for async loops) and
  consume them at the call site.
- Annotate generator functions with `Generator[...]` or `AsyncGenerator[...]`
  (from `collections.abc`) rather than `Iterator[...]` or `AsyncIterator[...]`.
  Reserve `Iterator` and `AsyncIterator` for non-generator functions that return
  an iterator.
- Return new collections instead of mutating input arguments.
- Avoid mutable module-level state.

Bad:

```python
_names: list[str] = []


def collect_names(mods: list[Mod]) -> list[str]:
    names: list[str] = []
    for mod in mods:
        if mod.name.startswith("@"):
            continue
        names.append(mod.name.casefold())
    _names.extend(names)
    return names


def iter_names(mods: list[Mod]) -> Iterator[str]:
    for mod in mods:
        yield mod.name
```

Good:

```python
def collect_names(mods: list[Mod]) -> list[str]:
    return [
        mod.name.casefold()
        for mod in mods
        if not mod.name.startswith("@")
    ]


def iter_names(mods: list[Mod]) -> Generator[str, None, None]:
    for mod in mods:
        yield mod.name


def add_name(names: list[str], name: str) -> list[str]:
    return [*names, name]
```
