
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Folder,
  Users,
  FileText,
  Upload,
  CalendarDays,
  ExternalLink,
  Globe,
} from "lucide-react";

import projectService from "../services/projectService";

export default function PublicProject() {
  const { shareToken } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPublicProject = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await projectService.getPublicProject(shareToken);

        setProject(data.project || data.data || data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "This project is unavailable or is no longer public."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPublicProject();
  }, [shareToken]);

  if (loading) {
    return (
      <div className="public-loading">
        Loading shared project...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="public-error-page">
        <Globe size={45} />
        <h1>Project Unavailable</h1>
        <p>{error || "The requested project could not be found."}</p>
        <Link to="/login" className="public-home-link">
          Go to CollabSphere
        </Link>
      </div>
    );
  }

  const members = Array.isArray(project.members)
    ? project.members
    : [];

  const notes = Array.isArray(project.notes)
    ? project.notes
    : [];

  const files = Array.isArray(project.files)
    ? project.files
    : [];

  const owner = project.owner?.name ||
    project.createdBy?.name ||
    project.ownerName ||
    "Project Owner";

  return (
    <div className="public-project-page">
      <nav className="public-navbar">
        <div className="public-brand">
          <div className="public-brand-icon">
            <Folder size={21} />
          </div>
          <span>CollabSphere</span>
        </div>

        <span className="public-badge">
          <Globe size={15} />
          Public Project
        </span>
      </nav>

      <main className="public-project-content">
        <header className="public-project-hero">
          <div className="public-project-icon">
            <Folder size={34} />
          </div>

          <p className="dashboard-eyebrow">
            SHARED PROJECT
          </p>

          <h1>{project.name || "Untitled Project"}</h1>

          <p className="public-project-description">
            {project.description || "No project description available."}
          </p>

          <div className="public-project-owner">
            <Users size={17} />
            Created by {owner}
          </div>
        </header>

        <section className="public-stats-grid">
          <article className="public-stat-card">
            <Users size={23} />
            <div>
              <p>Team Members</p>
              <h2>{members.length}</h2>
            </div>
          </article>

          <article className="public-stat-card">
            <FileText size={23} />
            <div>
              <p>Notes</p>
              <h2>{notes.length}</h2>
            </div>
          </article>

          <article className="public-stat-card">
            <Upload size={23} />
            <div>
              <p>Files</p>
              <h2>{files.length}</h2>
            </div>
          </article>
        </section>

        <section className="public-section">
          <div className="public-section-heading">
            <Users size={21} />
            <h2>Project Team</h2>
          </div>

          {members.length === 0 ? (
            <p className="public-empty">
              No team members are listed.
            </p>
          ) : (
            <div className="public-members-grid">
              {members.map((member, index) => {
                const person = member.user || member;

                return (
                  <article
                    className="public-member-card"
                    key={person._id || person.email || index}
                  >
                    <div className="public-member-avatar">
                      {(person.name || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>{person.name || "Team Member"}</h3>
                      <p>{person.email || ""}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="public-section">
          <div className="public-section-heading">
            <FileText size={21} />
            <h2>Project Notes</h2>
          </div>

          {notes.length === 0 ? (
            <p className="public-empty">
              No public notes are available.
            </p>
          ) : (
            <div className="public-notes-list">
              {notes.map((note, index) => (
                <article
                  className="public-note-card"
                  key={note._id || note.id || index}
                >
                  <h3>{note.title || "Untitled Note"}</h3>
                  <pre>{note.content || "No content available."}</pre>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="public-section">
          <div className="public-section-heading">
            <Upload size={21} />
            <h2>Project Files</h2>
          </div>

          {files.length === 0 ? (
            <p className="public-empty">
              No public files are available.
            </p>
          ) : (
            <div className="public-files-list">
              {files.map((file, index) => (
                <article
                  className="public-file-card"
                  key={file._id || file.id || index}
                >
                  <FileText size={20} />
                  <div>
                    <h3>
                      {file.originalName ||
                        file.filename ||
                        file.name ||
                        "Project File"}
                    </h3>
                    <p>
                      {file.size
                        ? `${(file.size / 1024).toFixed(1)} KB`
                        : "File"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="public-project-footer">
          <CalendarDays size={16} />
          <span>Shared through CollabSphere</span>
          <a href="#top" aria-label="Back to top">
            <ExternalLink size={15} />
          </a>
        </footer>
      </main>
    </div>
  );
}
