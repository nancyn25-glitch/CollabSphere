
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  FileText,
  Upload,
  BarChart3,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import projectService from "../services/projectService";

export default function Analytics() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getNumber = (...values) => {
    for (const value of values) {
      if (typeof value === "number" && Number.isFinite(value)) {
        return value;
      }

      if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) return parsed;
      }
    }

    return 0;
  };

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [analyticsResponse, projectResponse] = await Promise.all([
        projectService.getAnalytics(projectId),
        projectService.getProject(projectId),
      ]);

      const analyticsData =
        analyticsResponse.analytics ||
        analyticsResponse.data ||
        analyticsResponse;

      const projectData =
        projectResponse.project || projectResponse;

      setAnalytics(analyticsData);
      setProject(projectData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load project analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [projectId]);

  if (loading) {
    return (
      <div className="analytics-loading">
        Loading project analytics...
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="analytics-page">
        <button
          className="back-button"
          onClick={() => navigate(`/projects/${projectId}`)}
        >
          <ArrowLeft size={18} />
          Back to Project
        </button>

        <div className="dashboard-error">
          {error || "Analytics data is unavailable."}
        </div>

        <button
          className="create-project-button"
          onClick={loadAnalytics}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const summary = analytics.summary || analytics.stats || analytics;

  const contributions =
    analytics.memberContributions ||
    analytics.contributions ||
    analytics.members ||
    analytics.users ||
    [];

  const memberList = Array.isArray(contributions)
    ? contributions
    : [];

  const totalMembers = getNumber(
    summary.totalMembers,
    summary.memberCount,
    summary.membersCount,
    Array.isArray(analytics.members) ? analytics.members.length : 0
  );

  const totalNotes = getNumber(
    summary.totalNotes,
    summary.notesCount,
    summary.noteCount
  );

  const totalFiles = getNumber(
    summary.totalFiles,
    summary.filesCount,
    summary.fileCount
  );

  const totalContributions = totalNotes + totalFiles;

  const preparedMembers = memberList.map((member, index) => {
    const notes = getNumber(
      member.notesCount,
      member.totalNotes,
      member.notes
    );

    const files = getNumber(
      member.filesCount,
      member.totalFiles,
      member.files
    );

    const total = getNumber(
      member.totalContributions,
      member.contributions,
      member.total
    ) || notes + files;

    return {
      id: member._id || member.userId || index,
      name: member.name || member.user?.name || "Team Member",
      email: member.email || member.user?.email || "",
      notes,
      files,
      total,
    };
  });

  const highestContribution = Math.max(
    1,
    ...preparedMembers.map((member) => member.total)
  );

  return (
    <div className="analytics-page">
      <button
        className="back-button"
        onClick={() => navigate(`/projects/${projectId}`)}
      >
        <ArrowLeft size={18} />
        Back to Project
      </button>

      <header className="analytics-header">
        <div>
          <p className="dashboard-eyebrow">PROJECT WORKSPACE</p>
          <h1>Contribution Analytics</h1>
          <p>
            Track your team's activity and project contributions.
          </p>
          {project?.name && (
            <span className="analytics-project-name">
              {project.name}
            </span>
          )}
        </div>

        <button
          className="refresh-button"
          onClick={loadAnalytics}
          title="Refresh analytics"
        >
          <RefreshCw size={19} />
        </button>
      </header>

      <section className="analytics-stats-grid">
        <article className="analytics-stat-card">
          <div className="analytics-stat-icon members-icon">
            <Users size={24} />
          </div>
          <div>
            <p>Total Members</p>
            <h2>{totalMembers}</h2>
          </div>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon notes-icon">
            <FileText size={24} />
          </div>
          <div>
            <p>Total Notes</p>
            <h2>{totalNotes}</h2>
          </div>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon files-icon">
            <Upload size={24} />
          </div>
          <div>
            <p>Total Files</p>
            <h2>{totalFiles}</h2>
          </div>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon contributions-icon">
            <TrendingUp size={24} />
          </div>
          <div>
            <p>Total Contributions</p>
            <h2>{totalContributions}</h2>
          </div>
        </article>
      </section>

      <section className="contributions-section">
        <div className="analytics-section-heading">
          <div>
            <h2>Team Contributions</h2>
            <p>Notes and files contributed by each member.</p>
          </div>

          <BarChart3 size={24} />
        </div>

        {preparedMembers.length === 0 ? (
          <div className="analytics-empty">
            <Users size={38} />
            <h3>No contribution data available</h3>
            <p>
              Contributions will appear here when team members
              create notes or upload files.
            </p>
          </div>
        ) : (
          <div className="contribution-list">
            {preparedMembers.map((member) => (
              <article
                className="contribution-card"
                key={member.id}
              >
                <div className="contribution-member">
                  <div className="contribution-avatar">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.email}</p>
                  </div>

                  <strong className="contribution-total">
                    {member.total} contributions
                  </strong>
                </div>

                <div className="contribution-progress">
                  <div
                    className="contribution-progress-fill"
                    style={{
                      width: `${(member.total / highestContribution) * 100}%`,
                    }}
                  />
                </div>

                <div className="contribution-breakdown">
                  <span>
                    <FileText size={15} />
                    {member.notes} Notes
                  </span>

                  <span>
                    <Upload size={15} />
                    {member.files} Files
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
