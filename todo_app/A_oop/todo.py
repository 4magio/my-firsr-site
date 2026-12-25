"""To Do app, Object Oriented version."""

import json
from pathlib import Path


class Task:
    """A single task that knows how to change and serialize itself."""

    def __init__(self, task_id, title, done=False):
        self.id = task_id
        self.title = title
        self.done = done

    def complete(self):
        self.done = True

    def to_dict(self):
        return {"id": self.id, "title": self.title, "done": self.done}

    @classmethod
    def from_dict(cls, data):
        return cls(data["id"], data["title"], data["done"])


class TaskRepository:
    """Loads and saves tasks as JSON."""

    def __init__(self, path):
        self._path = Path(path)

    def load(self):
        if not self._path.exists():
            return []
        data = json.loads(self._path.read_text(encoding="utf-8"))
        return [Task.from_dict(item) for item in data]

    def save(self, tasks):
        data = [task.to_dict() for task in tasks]
        self._path.write_text(json.dumps(data, indent=2), encoding="utf-8")


class TodoList:
    """Manages the collection of tasks and keeps it persisted."""

    def __init__(self, repository):
        self._repository = repository
        self._tasks = repository.load()

    def all(self):
        return list(self._tasks)

    def add(self, title):
        next_id = max((task.id for task in self._tasks), default=0) + 1
        task = Task(next_id, title)
        self._tasks.append(task)
        self._save()
        return task

    def complete(self, task_id):
        task = self._find(task_id)
        if task is None:
            return False
        task.complete()
        self._save()
        return True

    def delete(self, task_id):
        task = self._find(task_id)
        if task is None:
            return False
        self._tasks.remove(task)
        self._save()
        return True

    def _find(self, task_id):
        return next((task for task in self._tasks if task.id == task_id), None)

    def _save(self):
        self._repository.save(self._tasks)


class TodoCLI:
    """Handles all user interaction."""

    MENU = (
        "\n1. List tasks\n2. Add task\n3. Mark task done\n"
        "4. Delete task\n5. Exit"
    )

    def __init__(self, todo_list, read=input, write=print):
        self._todo_list = todo_list
        self._read = read
        self._write = write

    def run(self):
        actions = {
            "1": self._list,
            "2": self._add,
            "3": self._complete,
            "4": self._delete,
        }
        while True:
            self._write(self.MENU)
            choice = self._read("Choose an option: ").strip()
            if choice == "5":
                break
            action = actions.get(choice)
            if action:
                action()
            else:
                self._write("Invalid option.")
        self._write("Goodbye!")

    def _list(self):
        tasks = self._todo_list.all()
        if not tasks:
            self._write("No tasks.")
        for task in tasks:
            mark = "x" if task.done else " "
            self._write(f"[{mark}] {task.id}. {task.title}")

    def _add(self):
        title = self._read("Task title: ").strip()
        if not title:
            self._write("Title cannot be empty.")
            return
        task = self._todo_list.add(title)
        self._write(f"Added task {task.id}.")

    def _complete(self):
        self._change(self._todo_list.complete, "Task marked done.")

    def _delete(self):
        self._change(self._todo_list.delete, "Task deleted.")

    def _change(self, operation, success_message):
        try:
            task_id = int(self._read("Task number: "))
        except ValueError:
            self._write("Please enter a number.")
            return
        self._write(success_message if operation(task_id) else "Task not found.")


def main():
    repository = TaskRepository(Path(__file__).with_name("tasks.json"))
    cli = TodoCLI(TodoList(repository))
    try:
        cli.run()
    except (EOFError, KeyboardInterrupt):
        print("\nGoodbye!")


if __name__ == "__main__":
    main()
