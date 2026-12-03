
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  FileText,
  Image,
  File,
  Trash2,
  Eye,
  X,
  RefreshCw,
  Download,
} from "lucide-react";

import projectService from "../services/projectService";

export default function Files() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [previewType, setPreviewType] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFiles = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getFiles(projectId);

      const fileList = Array.isArray(data)
        ? data
        : data.files || data.data || [];

      setFiles(fileList);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load files."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [projectId]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      await projectService.uploadFile(projectId, file);

      setSuccess("File uploaded successfully!");
      await loadFiles();
    } catch (err) {
      setError(
        err.response?.data?.message || "File upload failed."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const getFileName = (file) =>
    file.originalName ||
    file.filename ||
    file.name ||
    "Unnamed file";

  const getFileId = (file) => file._id || file.id;

  const getFileType = (file) => {
    const name = getFileName(file).toLowerCase();
    const mime = (file.mimeType || file.mimetype || "").toLowerCase();

    if (mime.startsWith("image/") ||
        /\.(png|jpg|jpeg|gif|webp|svg)$/.test(name)) {
      return "image";
    }

    if (
      mime.startsWith("text/") ||
      /\.(txt|md|js|jsx|ts|tsx|py|html|css|json|xml|csv)$/.test(name)
    ) {
      return "text";
    }

    if (mime === "application/pdf" || name.endsWith(".pdf")) {
      return "pdf";
    }

    return "other";
  };

  const handlePreview = async (file) => {
    try {
      setPreviewLoading(true);
      setError("");
      setPreviewText("");

      setSelectedFile(file);
      setPreviewType(getFileType(file));

      const blob = await projectService.getFilePreview(
        projectId,
        getFileId(file)
      );

      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);

      if (getFileType(file) === "text") {
        const text = await blob.text();
        setPreviewText(text);
      }
    } catch (err) {
      setSelectedFile(null);
      setError(
        err.response?.data?.message || "Unable to preview this file."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    setSelectedFile(null);
    setPreviewText("");
    setPreviewType("");
    setPreviewUrl("");
  };

  const handleDelete = async (fileId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this file?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await projectService.deleteFile(projectId, fileId);

      setSuccess("File deleted successfully!");
      await loadFiles();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete file."
      );
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return "Unknown size";

    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getIcon = (file) => {
    const type = getFileType(file);

    if (type === "image") return <Image size={23} />;
    if (type === "text") return <FileText size={23} />;

    return <File size={23} />;
  };

  return (
    <div className="files-page">
      <button
        className="back-button"
        onClick={() => navigate(`/projects/${projectId}`)}
      >
        <ArrowLeft size={18} />
        Back to Project
      </button>

      <header className="files-header">
        <div>
          <p className="dashboard-eyebrow">PROJECT WORKSPACE</p>
          <h1>File Manager</h1>
          <p>Upload, preview, and manage your project files.</p>
        </div>

        <label className="create-project-button upload-label">
          <Upload size={18} />
          {uploading ? "Uploading..." : "Upload File"}

          <input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            hidden
          />
        </label>
      </header>

      <div className="file-info">
        <p>
          Supported: images, PDF, text, Markdown, JavaScript,
          Python, HTML, CSS, JSON, and CSV.
        </p>
        <p>Maximum file size: 10 MB</p>
      </div>

      {error && (
        <div className="dashboard-error">{error}</div>
      )}

      {success && (
        <div className="project-success">{success}</div>
      )}

      <section className="files-section">
        <div className="projects-heading">
          <div>
            <h2>Project Files</h2>
            <p>{files.length} uploaded files</p>
          </div>

          <button
            className="refresh-button"
            onClick={loadFiles}
            title="Refresh files"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading files...</div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            <Upload size={42} />
            <h3>No files uploaded</h3>
            <p>Upload your first project file.</p>
          </div>
        ) : (
          <div className="files-grid">
            {files.map((file) => (
              <article
                className="file-card"
                key={getFileId(file)}
              >
                <div className="file-card-icon">
                  {getIcon(file)}
                </div>

                <h3 title={getFileName(file)}>
                  {getFileName(file)}
                </h3>

                <p>
                  {formatSize(file.size)}
                </p>

                <div className="file-card-actions">
                  <button
                    className="file-action-button"
                    onClick={() => handlePreview(file)}
                    title="Preview file"
                  >
                    <Eye size={17} />
                    Preview
                  </button>

                  <button
                    className="file-delete-button"
                    onClick={() => handleDelete(getFileId(file))}
                    title="Delete file"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedFile && (
        <div className="file-preview-overlay">
          <div className="file-preview-modal">
            <div className="file-preview-header">
              <div>
                <h2>{getFileName(selectedFile)}</h2>
                <p>File Preview</p>
              </div>

              <button
                className="refresh-button"
                onClick={closePreview}
                title="Close preview"
              >
                <X size={21} />
              </button>
            </div>

            <div className="file-preview-content">
              {previewLoading ? (
                <p>Loading preview...</p>
              ) : previewType === "image" ? (
                <img
                  src={previewUrl}
                  alt={getFileName(selectedFile)}
                  className="file-image-preview"
                />
              ) : previewType === "pdf" ? (
                <iframe
                  src={previewUrl}
                  title="PDF preview"
                  className="file-pdf-preview"
                />
              ) : previewType === "text" ? (
                <pre className="file-text-preview">
                  {previewText}
                </pre>
              ) : (
                <div className="empty-state">
                  <File size={40} />
                  <p>Preview is not available for this file type.</p>
                  <a
                    href={previewUrl}
                    download={getFileName(selectedFile)}
                    className="create-project-button"
                  >
                    <Download size={17} />
                    Download File
                  </a>
                </div>
              )}
            </div>

            <div className="file-preview-footer">
              <button
                className="cancel-button"
                onClick={closePreview}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
