# To Do app: Object Oriented

State and the behaviour that changes it live together in objects, and each
class has one job:

- `Task`: one task; `complete()` changes its state.
- `TaskRepository`: loads and saves `tasks.json`.
- `TodoList`: adds, completes and deletes tasks.
- `TodoCLI`: the menu and all input/output.

Dependencies are injected: `TodoList` receives a repository, and `TodoCLI`
receives a list plus its read/write functions, so any of them can be replaced
(for example, with fakes in tests).

Run from this directory:

```bash
python todo.py
```
