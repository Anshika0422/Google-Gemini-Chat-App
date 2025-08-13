import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/user.context";
import axios from "../config/axios";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaUsers, FaSearch, FaClock, FaTrash } from "react-icons/fa";
import { Toaster, toast } from "sonner";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

const Home = () => {
  const { user } = useContext(UserContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [project, setProject] = useState([]);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [projectToDelete, setProjectToDelete] = useState(null);
  const navigate = useNavigate();

  function createProject(e) {
    e.preventDefault();
    axios
      .post("/projects/create", {
        name: projectName,
        description: projectDescription,
      })
      .then((res) => {
        setIsModalOpen(false);
        setProjectName("");
        setProjectDescription("");
        setProject((prev) => [...prev, res.data.project]);
        toast.success("Project created successfully");
      })
      .catch((error) => {
        toast.error("Failed to create project");
        console.log(error);
      });
  }

  function deleteProject(projectId) {
    axios
      .delete(`/projects/delete/${projectId}`)
      .then(() => {
        setProject((prev) => prev.filter((p) => p._id !== projectId));
        setProjectToDelete(null);
        toast.success("Project deleted");
      })
      .catch((err) => {
        toast.error("Failed to delete project");
        console.error(err);
      });
  }

  useEffect(() => {
    axios
      .get("/projects/all")
      .then((res) => {
        setProject(res.data.projects);
      })
      .catch((error) => console.log(error));
  }, []);

  const filteredProjects = project
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (!a.createdAt || !b.createdAt) return 0;
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white p-6">
      <Toaster position="top-center" richColors />
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">
            Welcome, {user?.name || "User"}
          </h1>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md hover:opacity-90 transition"
          >
            <FaPlus className="text-sm" />
            <span>Create Project</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-10 pr-4 py-2 rounded-md bg-white/10 border border-white/20 text-white placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <FaSearch className="absolute left-3 top-3 text-white/60" />
          </div>

          <div className="flex items-center space-x-2">
            <label htmlFor="sortOrder" className="text-sm font-medium text-gray-300">
              Sort by:
            </label>
            <select
              id="sortOrder"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="bg-[#1e293b] text-white px-4 py-2 rounded-md border border-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="newest">Recently Created</option>
              <option value="oldest">Earliest Created</option>
            </select>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center text-gray-400 mt-20 flex flex-col items-center space-y-4">
            <div className="text-5xl">📂</div>
            <h2 className="text-xl font-semibold">No Projects Found</h2>
            <p className="text-sm text-gray-400 max-w-md">
              Start by creating your first project. You can also collaborate with others or explore recent activity.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md hover:opacity-90"
            >
              Create Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProjects.map((project) => (
              <div
                key={project._id}
                className="bg-white/5 backdrop-blur-lg border border-white/10 p-5 rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-in-out relative"
              >
                <div
                  onClick={() =>
                    navigate(`/project`, {
                      state: { project },
                    })
                  }
                  className="cursor-pointer"
                >
                  <h2 className="text-lg font-semibold mb-1">{project.name}</h2>
                  <p className="text-sm text-gray-400 mb-2">
                    {project.description || "No description provided."}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <FaUsers />
                    <span>{project.users?.length || 0} Collaborators</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mt-2">
                    <FaClock />
                    <span>
                      {project.createdAt ? dayjs(project.createdAt).fromNow() : "Unknown"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setProjectToDelete(project)}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                  title="Delete Project"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 text-white w-full max-w-md p-6 rounded-2xl shadow-xl">
            <h2 className="text-2xl font-bold mb-4">Create New Project</h2>
            <form onSubmit={createProject}>
              <div className="mb-4">
                <label className="block text-sm mb-1">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder:text-gray-300"
                  placeholder="Enter project name"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm mb-1">Description</label>
                <textarea
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder:text-gray-300"
                  placeholder="Add a short description (optional)"
                ></textarea>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-md hover:bg-white/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md hover:opacity-90"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 text-white w-full max-w-md p-6 rounded-2xl shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Delete Project</h2>
            <p className="mb-4">
              Are you sure you want to delete <strong>{projectToDelete.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-md hover:bg-white/20"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteProject(projectToDelete._id)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
