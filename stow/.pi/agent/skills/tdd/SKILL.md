---
name: tdd
description: Test-driven development. Use when the user wants to build features or fix bugs test-first, or mentions "red-green-refactor".
---

# Test-Driven Development

TDD is the red → green loop. The `testing` skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, and the anti-patterns. Every section here and in the `testing` skill applies on every cycle: consult them before and during the loop, not after.

## Vertical slices

Work in **vertical slices**: one test → one implementation → repeat. Each test is a **tracer bullet** (see the `tracer-bullet` skill) that responds to what the last cycle taught you.

**Horizontal slicing** is the anti-pattern: writing all tests first, then all implementation. Bulk tests verify _imagined_ behavior: you test the _shape_ of things rather than user-facing behavior, the tests go insensitive to real changes, and you commit to test structure before understanding the implementation.

## Rules of the loop

- **Red before green.** Write the failing test first, then only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **Refactoring is not part of the loop.** It belongs to the review stage (see the `code-review` skill), not the red → green implementation cycle.
