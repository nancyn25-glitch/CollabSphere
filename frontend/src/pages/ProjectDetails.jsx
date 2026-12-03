
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Users,
  FileText,
  Folder,
  BarChart3,
  UserPlus,
  RefreshCw,
  BookOpen,
  Upload,
  Globe,
  Copy,
  ExternalLink,
} from "lucide-react";

import projectService from "../services/projectService";

export default function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [sharingLoading, setSharingLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [shareToken, setShareToken] = useState("");

  const loadProject = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getProject(projectId);
      const projectData = data.project || data;

      setProject(projectData);
      setMembers(projectData.members || []);

      setShareToken(
        projectData.shareToken ||
        projectData.publicShareToken ||
        ""
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load project."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      await projectService.addMember(projectId, email.trim());

      setEmail("");
      setSuccess("Member added successfully!");

      await loadProject();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add member."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleSharing = async () => {
    try {
      setSharingLoading(true);
      setError("");
      setSuccess("");

      const nextStatus = !project.isPublic;

      const response = await projectService.updateSharing(
        projectId,
        nextStatus
      );

      const responseProject =
        response.project || response.data || response;

      const returnedToken =
        responseProject.shareToken ||
        responseProject.publicShareToken ||
        response.shareToken ||
        response.publicShareToken ||
        "";

      if (nextStatus && returnedToken) {
        setShareToken(returnedToken);
      }

      await loadProject();

      setSuccess(
        nextStatus
          ? "Public sharing enabled!"
          : "Public sharing disabled."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update sharing settings."
      );
    } finally {
      setSharingLoading(false);
    }
  };

  const publicLink = shareToken
    ? `${window.location.origin}/public/projects/${shareToken}`
    : "";

  const copyShareLink = async () => {
    if (!publicLink) {
      setError("No share link is available. Refresh the project.");
      return;
    }

    try {
      await navigator.clipboard.writeText(publicLink);
      setSuccess("Public link copied successfully!");
      setError("");
    } catch {
      setError("Unable to copy the link. Please copy it manually.");
    }
  };

  if (loading) {
    return (
      <div className="project-details-loading">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-details-page">
        <p>{error || "Project not found."}</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="create-project-button"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="project-details-page">
      <button
        className="back-button"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <header className="project-details-header">
        <div>
          <p className="dashboard-eyebrow">PROJECT WORKSPACE</p>
          <h1>{project.name}</h1>
          <p>
            {project.description || "No project description."}
          </p>
        </div>

        <div className="project-details-icon">
          <Folder size={30} />
        </div>
      </header>

      <div className="project-feature-actions">
        <button
          className="create-project-button"
          onClick={() => navigate(`/projects/${projectId}/notes`)}
        >
          <BookOpen size={18} />
          Open Project Notes
        </button>

        <button
          className="create-project-button"
          onClick={() => navigate(`/projects/${projectId}/files`)}
        >
          <Upload size={18} />
          Open File Manager
        </button>

        <button
          className="create-project-button"
          onClick={() => navigate(`/projects/${projectId}/analytics`)}
        >
          <BarChart3 size={18} />
          View Analytics
        </button>

        <button
          className="create-project-button"
          onClick={() => navigate(`/projects/${projectId}/readme`)}
        >
          <FileText size={18} />
          README Generator
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}
      {success && <div className="project-success">{success}</div>}

      <section className="sharing-section">
        <div className="sharing-heading">
          <div className="sharing-icon">
            <Globe size={23} />
          </div>

          <div>
            <h2>Public Project Sharing</h2>
            <p>
              Allow anyone with your link to view this project.
            </p>
          </div>
        </div>

        <div className="sharing-status">
          <span>Status</span>
          <span
            className={
              project.isPublic ? "sharing-active" : "sharing-inactive"
            }
          >
            {project.isPublic ? "Public" : "Private"}
          </span>
        </div>

        <button
          className={
            project.isPublic
              ? "sharing-disable-button"
              : "sharing-enable-button"
          }
          onClick={handleSharing}
          disabled={sharingLoading}
        >
          <Globe size={17} />
          {sharingLoading
            ? "Updating..."
            : project.isPublic
              ? "Disable Public Sharing"
              : "Enable Public Sharing"}
        </button>

        {project.isPublic && publicLink && (
          <div className="share-link-container">
            <label>Public Share Link</label>

            <div className="share-link-input">
              <input type="text" value={publicLink} readOnly />

              <button onClick={copyShareLink} title="Copy link">
                <Copy size={17} />
              </button>

              <button
                onClick={() => window.open(publicLink, "_blank")}
                title="Open public page"
              >
                <ExternalLink size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="project-info-grid">
        <div className="project-info-card">
          <Users size={22} />
          <div>
            <p>Project Members</p>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="project-info-card">
          <FileText size={22} />
          <div>
            <p>Project Notes</p>
            <h2>Notes</h2>
          </div>
        </div>

        <div className="project-info-card">
          <BarChart3 size={22} />
          <div>
            <p>Workspace</p>
            <h2>Active</h2>
          </div>
        </div>
      </section>

      <section className="members-section">
        <div className="members-heading">
          <div>
            <h2>Team Members</h2>
            <p>Collaborate with other developers.</p>
          </div>

          <button
            className="refresh-button"
            onClick={loadProject}
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <form className="add-member-form" onSubmit={handleAddMember}>
          <input
            type="email"
            placeholder="Enter registered member's email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            className="create-project-button"
            type="submit"
            disabled={adding}
          >
            <UserPlus size={18} />
            {adding ? "Adding..." : "Add Member"}
          </button>
        </form>

        <div className="members-list">
          {members.length === 0 ? (
            <p>No additional members yet.</p>
          ) : (
            members.map((member, index) => {
              const person = member.user || member;

              return (
                <div
                  className="member-item"
                  key={person._id || person.email || index}
                >
                  <div className="member-avatar">
                    {(person.name || person.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>{person.name || "Project Member"}</h3>
                    <p>{person.email || ""}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
