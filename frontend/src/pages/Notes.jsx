
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  FileText,
  Pencil,
  Trash2,
  Save,
  X,
  Sparkles,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import projectService from "../services/projectService";

export default function Notes() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });

  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getNotes(projectId);

      const noteList = Array.isArray(data)
        ? data
        : data.notes || data.data || [];

      setNotes(noteList);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [projectId]);

  const resetForm = () => {
    setFormData({ title: "", content: "" });
    setEditingId(null);
    setShowForm(false);
    setAiResult("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Please enter both a title and note content.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await projectService.updateNote(
          projectId,
          editingId,
          formData
        );
        setSuccess("Note updated successfully!");
      } else {
        await projectService.createNote(projectId, formData);
        setSuccess("Note created successfully!");
      }

      resetForm();
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save note."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id || note.id);
    setFormData({
      title: note.title || "",
      content: note.content || "",
    });
    setShowForm(true);
    setAiResult("");
    setError("");
    setSuccess("");
  };

  const handleDelete = async (noteId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await projectService.deleteNote(projectId, noteId);

      setSuccess("Note deleted successfully!");
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete note."
      );
    }
  };

  const handleAI = async (action) => {
    if (!formData.content.trim()) {
      setError("Enter some note content before using Gemini AI.");
      return;
    }

    try {
      setAiLoading(true);
      setError("");
      setAiResult("");

      const result =
        action === "explain"
          ? await projectService.explainNote(formData.content)
          : await projectService.improveNote(formData.content);

      const answer =
        result.explanation ||
        result.improvedContent ||
        result.improved ||
        result.result ||
        result.response ||
        result.text ||
        result.message;

      if (!answer) {
        throw new Error("Gemini returned an unexpected response.");
      }

      setAiResult(answer);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Gemini AI request failed."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const useImprovedContent = () => {
    if (aiResult) {
      setFormData((previous) => ({
        ...previous,
        content: aiResult,
      }));
      setAiResult("");
    }
  };

  return (
    <div className="notes-page">
      <button
        className="back-button"
        onClick={() => navigate(`/projects/${projectId}`)}
      >
        <ArrowLeft size={18} />
        Back to Project
      </button>

      <header className="notes-header">
        <div>
          <p className="dashboard-eyebrow">PROJECT WORKSPACE</p>
          <h1>Markdown Notes</h1>
          <p>Write, organize, and improve your project notes.</p>
        </div>

        <button
          className="create-project-button"
          onClick={() => {
            resetForm();
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          New Note
        </button>
      </header>

      {error && <div className="dashboard-error">{error}</div>}
      {success && <div className="project-success">{success}</div>}

      {showForm && (
        <form className="note-editor" onSubmit={handleSubmit}>
          <div className="note-editor-heading">
            <h2>{editingId ? "Edit Note" : "Create Note"}</h2>

            <button
              type="button"
              className="refresh-button"
              onClick={resetForm}
              title="Close editor"
            >
              <X size={19} />
            </button>
          </div>

          <input
            type="text"
            placeholder="Note title"
            value={formData.title}
            onChange={(e) =>
              setFormData({
                ...formData,
                title: e.target.value,
              })
            }
            required
          />

          <textarea
            className="note-content-input"
            placeholder="Write your Markdown notes here..."
            value={formData.content}
            onChange={(e) =>
              setFormData({
                ...formData,
                content: e.target.value,
              })
            }
            required
          />

          <div className="ai-actions">
            <button
              type="button"
              className="ai-button"
              disabled={aiLoading}
              onClick={() => handleAI("explain")}
            >
              <BookOpen size={17} />
              Explain with Gemini
            </button>

            <button
              type="button"
              className="ai-button"
              disabled={aiLoading}
              onClick={() => handleAI("improve")}
            >
              <Sparkles size={17} />
              Improve with Gemini
            </button>
          </div>

          {aiLoading && (
            <p className="ai-loading">Gemini is working...</p>
          )}

          {aiResult && (
            <div className="ai-result">
              <h3>Gemini AI Result</h3>
              <pre>{aiResult}</pre>

              <button
                type="button"
                className="create-project-button"
                onClick={useImprovedContent}
              >
                Use AI Result as Note Content
              </button>
            </div>
          )}

          <div className="project-form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-project-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : editingId ? "Update Note" : "Save Note"}
            </button>
          </div>
        </form>
      )}

      <section className="notes-section">
        <div className="projects-heading">
          <div>
            <h2>Your Notes</h2>
            <p>{notes.length} notes in this project</p>
          </div>

          <button
            className="refresh-button"
            onClick={loadNotes}
            title="Refresh notes"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading notes...</div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <FileText size={42} />
            <h3>No notes yet</h3>
            <p>Create your first project note.</p>

            <button
              className="create-project-button"
              onClick={() => setShowForm(true)}
            >
              <Plus size={18} />
              Create First Note
            </button>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note) => (
              <article
                className="note-card"
                key={note._id || note.id}
              >
                <div className="note-card-heading">
                  <FileText size={21} />
                  <div className="note-card-actions">
                    <button
                      onClick={() => handleEdit(note)}
                      title="Edit note"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(note._id || note.id)
                      }
                      title="Delete note"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3>{note.title}</h3>

                <p>
                  {note.content?.length > 180
                    ? `${note.content.slice(0, 180)}...`
                    : note.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
