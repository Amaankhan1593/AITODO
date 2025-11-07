// "use client"
// import { useState } from "react";
// import { CopilotPopup } from "@copilotkit/react-ui";
// import { useCopilotAction } from "@copilotkit/react-core"; 

// export default function Home() {
//   const [todos, setTodos] = useState([]);
//   const [newTodo, setNewTodo] = useState("");

//    // Define Copilot action
//    useCopilotAction({
//     name: "addTodoItem",
//     description: "Add a new todo item to the list",
//     parameters: [
//       {
//         name: "todoText",
//         type: "string",
//         description: "The text of the todo item to add",
//         required: true,
//       }
//     ],
//     handler: async ({ todoText }) => {
//       addTodo(todoText);
//     },
//   });
 
//      // Define Copilot action
//      useCopilotAction({
//       name: "deleteTodoItem",
//       description: "Delete a new todo item from the list",
//       parameters: [
//         {
//           name: "todoIndex",
//           type: "number",
//           description: "The index of the todo item to delete",
//           required: true,
//         }
//       ],
//       handler: async ({ todoIndex }) => {
//         deleteTodo(todoIndex);
//       },
//     });

//   // Function to handle adding new todo
//   const addTodo = (todoText) => {
//     if (todoText.trim() !== "") {
//       setTodos([...todos, todoText]);
//       setNewTodo(""); // Clear input after adding
//     }
//   };

//   // Function to handle deleting todo
//   const deleteTodo = (indexToDelete) => {
//     setTodos(todos.filter((_, index) => index !== indexToDelete));
//   };

//   return (
//     <main className="bg-white container mx-auto p-8 my-10 rounded-xl shadow-lg max-w-3xl">
//       <h1 className="font-bold text-3xl text-center text-gray-800 mb-8">
//         Welcome to iTodo
//       </h1>

//       <div className="flex flex-col items-center mb-8">
//         <textarea
//           value={newTodo}
//           onChange={(e) => setNewTodo(e.target.value)}
//           placeholder="Enter a new todo"
//           className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
//           rows="3"
//         ></textarea>
//         <button
//           onClick={()=>{addTodo(newTodo)}}
//           className="w-full md:w-1/3 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg transition duration-300"
//         >
//           Add Todo
//         </button>
//       </div>

//       {todos.length > 0 ? (
//         <ul className="list-none space-y-4">
//           {todos.map((todo, index) => (
//             <li
//               key={index}
//               className="flex justify-between items-center bg-blue-100 p-4 rounded-lg shadow-sm"
//             >
//               <span className="text-gray-700 font-medium">{todo}</span>
//               <button
//                 onClick={() => deleteTodo(index)}
//                 className="ml-4 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition duration-300"
//               >
//                 Delete
//               </button>
//             </li>
//           ))}
//         </ul>
//       ) : (
//         <p className="text-center text-gray-500">No todos yet! Add one above.</p>
//       )}

//       <CopilotPopup
//         instructions={"You are assisting the user as best as you can. Answer in the best way possible given the data you have."}
//         labels={{
//           title: "Popup Assistant",
//           initial: "Need any help?",
//         }}
//       />
//     </main>
//   );
// }

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CopilotPopup } from "@copilotkit/react-ui";
import { useCopilotAction } from "@copilotkit/react-core";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, PlusCircle, Trash2, CheckCircle, Edit2 } from "lucide-react";

// Ultra-attractive iTodo — single-file React component
// Features:
// - modern glassmorphism + colorful gradients
// - dark/light mode
// - priorities, due date, quick-add, search & sort
// - progress ring and stats
// - animated list with framer-motion
// - persistent localStorage and accessible labels

export default function Home() {
  // theme
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("itodo_theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("itodo_theme", dark ? "dark" : "light");
    } catch {}
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // todos
  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("itodo_v2")) || [];
    } catch {
      return [];
    }
  });

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [showCompleted, setShowCompleted] = useState(true);
  const liveRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("itodo_v2", JSON.stringify(todos));
    } catch {}
  }, [todos]);

  // small id
  const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;

  // Copilot actions
  useCopilotAction({
    name: "addTodoItem",
    description: "Add a new todo with optional priority and due date",
    parameters: [
      { name: "todoText", type: "string", description: "Text to add", required: true },
      { name: "priority", type: "string", description: "low|medium|high", required: false },
      { name: "dueDate", type: "string", description: "ISO due date", required: false },
    ],
    handler: async ({ todoText, priority: p, dueDate }) => {
      addTodo(todoText, p || "medium", dueDate || "");
    },
  });

  useCopilotAction({
    name: "deleteTodoItem",
    description: "Delete a todo by id",
    parameters: [{ name: "todoId", type: "string", description: "ID to delete", required: true }],
    handler: async ({ todoId }) => {
      setTodos((s) => s.filter((t) => t.id !== todoId));
    },
  });

  // operations
  const addTodo = (text, pri = "medium", dueDate = "") => {
    const trimmed = String(text || "").trim();
    if (!trimmed) return;
    const item = { id: makeId(), text: trimmed, priority: pri, due: dueDate || null, done: false, createdAt: Date.now() };
    setTodos((s) => [item, ...s]);
    setTitle("");
    setPriority("medium");
    setDue("");
    if (liveRef.current) liveRef.current.textContent = `Added: ${trimmed}`;
  };

  const toggle = (id) => {
    setTodos((s) => s.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const remove = (id) => {
    setTodos((s) => s.filter((t) => t.id !== id));
    if (liveRef.current) liveRef.current.textContent = `Removed item`;
  };

  const clearCompleted = () => {
    setTodos((s) => s.filter((t) => !t.done));
  };

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.done).length;
    const high = todos.filter((t) => t.priority === "high").length;
    const overdue = todos.filter((t) => t.due && new Date(t.due) < new Date() && !t.done).length;
    return { total, completed, high, overdue };
  }, [todos]);

  // filtered & sorted
  const visible = useMemo(() => {
    let arr = todos.filter((t) => (showCompleted ? true : !t.done));
    if (query) arr = arr.filter((t) => t.text.toLowerCase().includes(query.toLowerCase()));
    if (sortBy === "newest") arr = arr.sort((a, b) => b.createdAt - a.createdAt);
    if (sortBy === "oldest") arr = arr.sort((a, b) => a.createdAt - b.createdAt);
    if (sortBy === "priority") arr = arr.sort((a, b) => priorityRank(b.priority) - priorityRank(a.priority));
    if (sortBy === "due") arr = arr.sort((a, b) => (a.due || 0) - (b.due || 0));
    return arr;
  }, [todos, query, sortBy, showCompleted]);

  function priorityRank(p) {
    return p === "high" ? 3 : p === "medium" ? 2 : 1;
  }

  // progress percent
  const progress = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  // quick-add with keyboard Enter
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      addTodo(title, priority, due);
    }
  };

  return (
    <main className="min-h-screen p-6 bg-gradient-to-tr from-pink-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 transition-colors">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-600 to-pink-500 text-white rounded-2xl px-4 py-2 shadow-lg font-extrabold tracking-tight">iTodo</div>
            <div className="text-slate-700 dark:text-slate-200">Beautiful, fast tasks for creators</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/60 dark:bg-slate-700/50 backdrop-blur rounded-full px-3 py-1">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search todos..."
                className="bg-transparent outline-none text-sm text-slate-700 dark:text-slate-100"
                aria-label="Search todos"
              />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-transparent text-sm outline-none">
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="priority">Priority</option>
                <option value="due">Due Date</option>
              </select>
            </div>

            <button
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-full bg-white/70 dark:bg-slate-700/60 backdrop-blur shadow"
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* left: stats + progress */}
          <aside className="col-span-1 bg-white/80 dark:bg-slate-800/60 backdrop-blur rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-slate-500">Tasks</div>
                <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{stats.total}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-500">Completed</div>
                <div className="text-2xl font-semibold text-slate-800 dark:text-slate-100">{stats.completed}</div>
              </div>
            </div>

            <div className="my-4 flex items-center gap-4">
              <svg viewBox="0 0 36 36" className="w-20 h-20">
                <path className="text-slate-200" d="M18 2a16 16 0 1 0 0 32 16 16 0 0 0 0-32z" fill="currentColor" opacity="0.12"></path>
                <path
                  className="text-indigo-600"
                  d={`M18 2a16 16 0 1 0 0 32 16 16 0 0 0 0-32z`}
                  strokeWidth="2"
                  stroke="currentColor"
                  fill="none"
                  strokeDasharray={`${progress} ${100 - progress}`}
                ></path>
                <text x="18" y="21" textAnchor="middle" className="text-slate-700 dark:text-slate-100 font-semibold" style={{ fontSize: 8 }}>
                  {progress}%
                </text>
              </svg>

              <div>
                <div className="text-sm text-slate-500">High priority</div>
                <div className="font-semibold text-slate-800 dark:text-slate-100">{stats.high}</div>

                <div className="text-sm text-slate-500 mt-3">Overdue</div>
                <div className="font-semibold text-rose-600">{stats.overdue}</div>
              </div>
            </div>

            <div className="mt-4">
              <button onClick={clearCompleted} className="w-full py-2 rounded-lg bg-rose-100 text-rose-700 font-medium flex items-center justify-center gap-2">
                <Trash2 size={16} /> Clear completed
              </button>
            </div>
          </aside>

          {/* middle: add form + list */}
          <div className="col-span-1 lg:col-span-2 space-y-4">
            <div className="bg-white/90 dark:bg-slate-800/60 backdrop-blur rounded-2xl p-4 shadow-lg">
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <textarea
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={onKeyDown}
                    rows={2}
                    placeholder="Add a new task... (press Enter to add)"
                    className="w-full bg-transparent resize-none outline-none text-lg font-medium text-slate-800 dark:text-slate-100"
                    aria-label="New task"
                  />

                  <div className="mt-3 flex flex-wrap gap-2 items-center">
                    <select value={priority} onChange={(e) => setPriority(e.target.value)} className="px-3 py-1 rounded-full border text-sm">
                      <option value="high">Priority: High</option>
                      <option value="medium">Priority: Medium</option>
                      <option value="low">Priority: Low</option>
                    </select>

                    <input value={due} onChange={(e) => setDue(e.target.value)} type="date" className="px-3 py-1 rounded-full border text-sm" />

                    <button onClick={() => { addTodo(title, priority, due); }} className="ml-auto bg-gradient-to-r from-indigo-600 to-pink-500 text-white px-4 py-2 rounded-full inline-flex items-center gap-2 shadow-lg">
                      <PlusCircle size={16} /> Add Task
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-slate-800/60 backdrop-blur rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">Your tasks</h3>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showCompleted} onChange={(e) => setShowCompleted(e.target.checked)} /> Show completed
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <AnimatePresence>
                  {visible.map((t) => (
                    <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} layout className="p-3 rounded-lg bg-gradient-to-r from-white to-slate-50 dark:from-slate-800 dark:to-slate-800/70 flex items-start justify-between gap-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <button onClick={() => toggle(t.id)} className={`rounded-full p-2 border ${t.done ? "bg-emerald-100 border-emerald-300" : "bg-white/50 border-slate-200"}`} aria-label="Toggle done">
                          <CheckCircle size={16} className={`${t.done ? "text-emerald-600" : "text-slate-400"}`} />
                        </button>

                        <div>
                          <div className={`font-medium ${t.done ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-100"}`}>{t.text}</div>
                          <div className="text-xs text-slate-400 mt-1 flex gap-3 items-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${t.priority === "high" ? "bg-rose-100 text-rose-600" : t.priority === "medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}> {t.priority} </span>
                            <span>{t.due ? new Date(t.due).toLocaleDateString() : "No due date"}</span>
                            <span>Added {new Date(t.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button onClick={() => remove(t.id)} className="p-2 rounded-md text-sm text-rose-600 hover:bg-rose-50" aria-label="Delete">
                          <Trash2 size={16} />
                        </button>
                        <button className="p-2 rounded-md text-sm text-slate-500 hover:bg-slate-100" aria-label="Edit">
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {visible.length === 0 && <div className="text-center text-slate-500 py-10">No tasks found — add something beautiful ✨</div>}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 text-center text-xs text-slate-500">Your tasks are saved in your browser. Use Copilot popup for quick actions.</div>

        <div className="sr-only" ref={liveRef} aria-live="polite" />

        <CopilotPopup
          instructions={"You are assisting the user. Use registered actions: addTodoItem, deleteTodoItem."}
          labels={{ title: "Assistant", initial: "Ask me" }}
        />
      </div>
    </main>
  );
}
