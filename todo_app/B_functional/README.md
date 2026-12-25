# To Do app: Functional Programming

Data is immutable and behaviour lives in functions that take data and return
new data:

- `Task` is a `NamedTuple`; the task list is a `tuple`.
- `add_task`, `complete_task` and `remove_task` are pure: they return a new
  tuple and leave the old one unchanged.
- File and terminal I/O stay at the edges (`load`, `save` and the command
  functions).
- The menu dispatches through the `COMMANDS` table of functions.

Run from this directory:

```bash
python todo.py
```
