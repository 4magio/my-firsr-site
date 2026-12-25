"""To Do app, Functional Programming version."""

import json
from pathlib import Path
from typing import NamedTuple


class Task(NamedTuple):
    id: int
    title: str
    done: bool = False


Tasks = tuple[Task, ...]

MENU = "\n1. List tasks\n2. Add task\n3. Mark task done\n4. Delete task\n5. Exit"


# Pure core: no I/O, no mutation.

def next_id(tasks: Tasks) -> int:
    return max((task.id for task in tasks), default=0) + 1


def add_task(tasks: Tasks, title: str) -> Tasks:
    return (*tasks, Task(next_id(tasks), title))


def has_task(tasks: Tasks, task_id: int) -> bool:
    return any(task.id == task_id for task in tasks)


def complete_task(tasks: Tasks, task_id: int) -> Tasks:
    return tuple(
        task._replace(done=True) if task.id == task_id else task
        for task in tasks
    )


def remove_task(tasks: Tasks, task_id: int) -> Tasks:
    return tuple(task for task in tasks if task.id != task_id)


def format_task(task: Task) -> str:
    return f"[{'x' if task.done else ' '}] {task.id}. {task.title}"


def format_tasks(tasks: Tasks) -> str:
    return "\n".join(map(format_task, tasks)) or "No tasks."


def parse_id(text: str) -> int | None:
    try:
        return int(text)
    except ValueError:
        return None


# I/O edges.

def load(path: Path) -> Tasks:
    if not path.exists():
        return ()
    return tuple(Task(**item) for item in json.loads(path.read_text(encoding="utf-8")))


def save(path: Path, tasks: Tasks) -> None:
    data = [task._asdict() for task in tasks]
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


# Commands: take the current state, return the next state.

def list_command(tasks: Tasks) -> Tasks:
    print(format_tasks(tasks))
    return tasks


def add_command(tasks: Tasks) -> Tasks:
    title = input("Task title: ").strip()
    if not title:
        print("Title cannot be empty.")
        return tasks
    new_tasks = add_task(tasks, title)
    print(f"Added task {new_tasks[-1].id}.")
    return new_tasks


def change_command(operation, success_message: str):
    """Build a command that applies `operation` to a task chosen by number."""

    def command(tasks: Tasks) -> Tasks:
        task_id = parse_id(input("Task number: "))
        if task_id is None:
            print("Please enter a number.")
            return tasks
        if not has_task(tasks, task_id):
            print("Task not found.")
            return tasks
        print(success_message)
        return operation(tasks, task_id)

    return command


COMMANDS = {
    "1": list_command,
    "2": add_command,
    "3": change_command(complete_task, "Task marked done."),
    "4": change_command(remove_task, "Task deleted."),
}


def invalid_command(tasks: Tasks) -> Tasks:
    print("Invalid option.")
    return tasks


def run(path: Path) -> None:
    tasks = load(path)
    while True:
        print(MENU)
        choice = input("Choose an option: ").strip()
        if choice == "5":
            break
        new_tasks = COMMANDS.get(choice, invalid_command)(tasks)
        if new_tasks != tasks:
            save(path, new_tasks)
        tasks = new_tasks
    print("Goodbye!")


def main() -> None:
    try:
        run(Path(__file__).with_name("tasks.json"))
    except (EOFError, KeyboardInterrupt):
        print("\nGoodbye!")


if __name__ == "__main__":
    main()
