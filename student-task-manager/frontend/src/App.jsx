 
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

// Backend API URL
const API = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks from MongoDB
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API);
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load tasks. Check your backend server.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async () => {
    if (!title.trim()) {
      alert("Please enter a task title");
      return;
    }

    try {
      const response = await axios.post(API, {
        title,
        description,
        status: "Pending"
      });

      setTasks([...tasks, response.data]);

      setTitle("");
      setDescription("");
      setError("");
    } catch (err) {
      setError("Unable to add task. Please try again.");
      console.error(err);
    }
  };

  // Mark task completed
  const completeTask = async (id) => {
    try {
      const response = await axios.put(`${API}/${id}`, {
        status: "Completed"
      });

      setTasks(tasks.map(task =>
        task._id === id ? response.data : task
      ));
    } catch (err) {
      setError("Unable to update task.");
      console.error(err);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);

      setTasks(tasks.filter(task => task._id !== id));
    } catch (err) {
      setError("Unable to delete task.");
      console.error(err);
    }
  };

  const completed = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const pending = tasks.length - completed;

  return (
    <div className="app">
      <header>
        <h1>Student Task Manager</h1>
        <p>Manage your academic activities</p>
      </header>

      <section className="stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending Tasks</h3>
          <h2>{pending}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed Tasks</h3>
          <h2>{completed}</h2>
        </div>
      </section>

      <section className="form-card">
        <h2>Add New Task</h2>

        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Enter task description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <button onClick={addTask}>
          + Add Task
        </button>
      </section>

      <section className="task-section">
        <h2>My Tasks</h2>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">No tasks added yet.</p>
        ) : (
          tasks.map(task => (
            <div className="task-card" key={task._id}>
              <div>
                <h3>{task.title}</h3>
                <p>{task.description}</p>

                <span className={
                  task.status === "Completed"
                    ? "completed"
                    : "pending"
                }>
                  {task.status}
                </span>
              </div>

              <div className="actions">
                {task.status === "Pending" && (
                  <button
                    className="complete-btn"
                    onClick={() => completeTask(task._id)}
                  >
                    Complete
                  </button>
                )}

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;
