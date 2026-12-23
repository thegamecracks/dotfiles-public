# Common Pitfalls & Shell Gotchas

Path, index, and stable-ID rules live in [`reading.md#addressing`](reading.md#addressing).

| Pitfall                    | Correct Approach                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `--name "foo"`             | Use `--prop name="foo"` — all attributes go through `--prop`                                                                 |
| PPT `shape[1]` for content | `shape[1]` is typically the title placeholder. Use `shape[2]+` for content shapes                                            |
| `/shape[myname]`           | Name indexing not supported. Use numeric index or `@name=` (PPT only)                                                        |
| Modifying an open file     | Close the file in PowerPoint/WPS first                                                                                       |
| `\n` vs `\v` in text       | `\n` starts a new paragraph; `\v` is a line break inside one paragraph. Quote text in single quotes or `$'...'` deliberately |
| `$` in shell text          | `--prop text="$15M"` expands `$1` (so `$15M` becomes `5M`). Use single quotes: `--prop text='$15M'`, or heredoc batch        |

Related: [`reading.md`](reading.md), [`editing.md`](editing.md), [`raw-xml.md`](raw-xml.md).
