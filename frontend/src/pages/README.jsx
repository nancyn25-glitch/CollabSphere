
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Sparkles,
  Save,
  RefreshCw,
} from "lucide-react";

import projectService from "../services/projectService";

export default function README() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [description, setDescription] = useState("");
  const [readme, setReadme] = useState("");

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProject = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await projectService.getProject(projectId);
        const projectData = data.project || data;

        setProject(projectData);
        setDescription(projectData.description || "");
        setReadme(projectData.readme || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load project details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError(
        "Please add a project description before generating the README."
      );
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccess("");

      const data = await projectService.generateReadme(
        description.trim()
      );

      const generated =
        data.readme ||
        data.content ||
        data.text ||
        data.result ||
        "";

      if (!generated) {
        throw new Error(
          "Gemini did not return README content. Please try again."
        );
      }

      setReadme(generated);
      setSuccess("README generated successfully. Review it before saving.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to generate README."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!readme.trim()) {
      setError("README content cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await projectService.saveReadme(projectId, readme);

      setSuccess("README saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save README."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="readme-loading">
        Loading README...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="readme-page">
        <p>{error || "Project not found."}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="readme-page">
      <button
        className="back-button"
        onClick={() => navigate(`/projects/${projectId}`)}
      >
        <ArrowLeft size={18} />
        Back to Project
      </button>

      <header className="readme-header">
        <div className="readme-title-icon">
          <BookOpen size={28} />
        </div>

        <div>
          <p className="dashboard-eyebrow">
            PROJECT DOCUMENTATION
          </p>
          <h1>README Generator</h1>
          <p>
            Create and manage documentation for {project.name}.
          </p>
        </div>
      </header>

      {error && (
        <div className="dashboard-error">{error}</div>
      )}

      {success && (
        <div className="project-success">{success}</div>
      )}

      <section className="readme-panel">
        <div className="readme-panel-heading">
          <div>
            <h2>Project Description</h2>
            <p>
              Give Gemini information about your project.
            </p>
          </div>
        </div>

        <textarea
          className="readme-description-input"
          placeholder="Describe your project, its purpose, features, and technologies..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
        />

        <button
          className="readme-generate-button"
          onClick={handleGenerate}
          disabled={generating}
        >
          {generating ? (
            <RefreshCw size={18} className="readme-spin" />
          ) : (
            <Sparkles size={18} />
          )}

          {generating
            ? "Generating README..."
            : "Generate with Gemini"}
        </button>
      </section>

      <section className="readme-panel">
        <div className="readme-panel-heading">
          <div>
            <h2>Edit README</h2>
            <p>
              Review and edit the generated content before saving.
            </p>
          </div>
        </div>

        <textarea
          className="readme-editor"
          placeholder="# Project Name

## Overview
Write your project documentation here..."
          value={readme}
          onChange={(e) => setReadme(e.target.value)}
          rows={20}
        />

        <div className="readme-editor-footer">
          <span>
            {readme.length} characters
          </span>

          <button
            className="readme-save-button"
            onClick={handleSave}
            disabled={saving || !readme.trim()}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save README"}
          </button>
        </div>
      </section>
    </div>
  );
}
