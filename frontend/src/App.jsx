import { useState, useEffect } from "react";

const BACKEND_URL = "http://localhost:8000";

function App() {
  const [taskList, setTaskList] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");

  useEffect(() => {
    fetchAllTasks();
  }, []);

  async function fetchAllTasks() {
    const response = await fetch(`${BACKEND_URL}/tasks`);
    const data = await response.json();
    setTaskList(data);
  }

  async function handleCreateTask() {
    if (!newTaskTitle.trim()) return;
    await fetch(`${BACKEND_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTaskTitle,
        description: newTaskDescription,
      }),
    });
    setNewTaskTitle("");
    setNewTaskDescription("");
    fetchAllTasks();
  }

  async function handleToggleCompleted(task) {
    await fetch(`${BACKEND_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_completed: !task.is_completed }),
    });
    fetchAllTasks();
  }

  async function handleDeleteTask(task_id) {
    await fetch(`${BACKEND_URL}/tasks/${task_id}`, {
      method: "DELETE",
    });
    fetchAllTasks();
  }

  return (
    <div>
      <h1>Task Manager</h1>

      <div>
        <input
          type="text"
          placeholder="Task title"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Task description"
          value={newTaskDescription}
          onChange={(e) => setNewTaskDescription(e.target.value)}
        />
        <button onClick={handleCreateTask}>Add Task</button>
      </div>

      <ul>
        {taskList.map((task) => (
          <li key={task.id}>
            <span
              style={{ textDecoration: task.is_completed ? "line-through" : "none" }}
            >
              {task.title} — {task.description}
            </span>
            <button onClick={() => handleToggleCompleted(task)}>
              {task.is_completed ? "Undo" : "Complete"}
            </button>
            <button onClick={() => handleDeleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;