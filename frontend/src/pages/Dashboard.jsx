
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  LogOut,
  Code2,
  Users,
  FileText,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import projectService from "../services/projectService";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // Fetch all projects
  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getProjects();

      const projectList = Array.isArray(data)
        ? data
        : data.projects || data.data || [];

      setProjects(projectList);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Create a new project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      await projectService.createProject({
        name: formData.name.trim(),
        description: formData.description.trim(),
      });

      setFormData({
        name: "",
        description: "",
      });

      setShowForm(false);
      await loadProjects();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create project."
      );
    } finally {
      setCreating(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Open project details
  const handleOpenProject = (project) => {
    const projectId = project._id || project.id;

    if (!projectId) {
      setError("Project ID is missing.");
      return;
    }

    navigate(`/projects/${projectId}`);
  };

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <Code2 size={28} />
          <span>CollabSphere</span>
        </div>

        <nav className="dashboard-nav">
          <button className="nav-item active">
            <FolderKanban size={19} />
            Dashboard
          </button>
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">WORKSPACE</p>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Welcome back, {user?.name || "Developer"}!
            </p>
          </div>

          <button
            className="create-project-button"
            onClick={() => {
              setError("");
              setShowForm(!showForm);
            }}
          >
            <Plus size={19} />
            New Project
          </button>
        </header>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {showForm && (
          <form
            className="project-form"
            onSubmit={handleCreateProject}
          >
            <h2>Create a new project</h2>

            <input
              type="text"
              placeholder="Project name"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              required
            />

            <textarea
              placeholder="Project description (optional)"
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
            />

            <div className="project-form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-project-button"
                disabled={creating}
              >
                {creating ? "Creating..." : "Create Project"}
              </button>
            </div>
          </form>
        )}

        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon purple">
              <FolderKanban size={22} />
            </div>

            <div>
              <p>Total Projects</p>
              <h2>{projects.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <Users size={22} />
            </div>

            <div>
              <p>Workspace</p>
              <h2>Active</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <FileText size={22} />
            </div>

            <div>
              <p>Your Account</p>
              <h2>Verified</h2>
            </div>
          </div>
        </section>

        <section className="projects-section">
          <div className="projects-heading">
            <div>
              <h2>Your Projects</h2>
              <p>
                Manage your development work in one place.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadProjects}
              title="Refresh projects"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <FolderKanban size={42} />

              <h3>No projects yet</h3>

              <p>
                Create your first project to get started.
              </p>

              <button
                className="create-project-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={18} />
                Create Your First Project
              </button>
            </div>
          ) : (
            <div className="project-grid">
              {projects.map((project) => (
                <article
                  className="project-card"
                  key={project._id || project.id}
                  onClick={() => handleOpenProject(project)}
                  style={{ cursor: "pointer" }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenProject(project);
                    }
                  }}
                >
                  <div className="project-card-icon">
                    <Code2 size={23} />
                  </div>

                  <h3>{project.name}</h3>

                  <p>
                    {project.description ||
                      "No description provided."}
                  </p>

                  <span className="project-status">
                    Project
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          Logged in as {user?.email || "Developer"} · CollabSphere
        </footer>
      </main>
    </div>
  );
}
