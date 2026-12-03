
import api from "./api";

const projectService = {
  // Projects
  getProjects: async () => {
    const response = await api.get("/projects");
    return response.data;
  },

  createProject: async (projectData) => {
    const response = await api.post("/projects", projectData);
    return response.data;
  },

  getProject: async (projectId) => {
    const response = await api.get(`/projects/${projectId}`);
    return response.data;
  },

  addMember: async (projectId, email) => {
    const response = await api.post(
      `/projects/${projectId}/members`,
      { email }
    );
    return response.data;
  },

  getAnalytics: async (projectId) => {
    const response = await api.get(
      `/projects/${projectId}/analytics`
    );
    return response.data;
  },

  // Notes
  getNotes: async (projectId) => {
    const response = await api.get(
      `/projects/${projectId}/notes`
    );
    return response.data;
  },

  createNote: async (projectId, noteData) => {
    const response = await api.post(
      `/projects/${projectId}/notes`,
      noteData
    );
    return response.data;
  },

  updateNote: async (projectId, noteId, noteData) => {
    const response = await api.put(
      `/projects/${projectId}/notes/${noteId}`,
      noteData
    );
    return response.data;
  },

  deleteNote: async (projectId, noteId) => {
    const response = await api.delete(
      `/projects/${projectId}/notes/${noteId}`
    );
    return response.data;
  },

  // Gemini notes
  explainNote: async (content) => {
    const response = await api.post(
      "/gemini/notes/explain",
      { content }
    );
    return response.data;
  },

  improveNote: async (content) => {
    const response = await api.post(
      "/gemini/notes/improve",
      { content }
    );
    return response.data;
  },

  // Files
  uploadFile: async (projectId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      `/projects/${projectId}/files`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },

  getFiles: async (projectId) => {
    const response = await api.get(
      `/projects/${projectId}/files`
    );
    return response.data;
  },

  getFilePreview: async (projectId, fileId) => {
    const response = await api.get(
      `/projects/${projectId}/files/${fileId}/preview`,
      { responseType: "blob" }
    );
    return response.data;
  },

  deleteFile: async (projectId, fileId) => {
    const response = await api.delete(
      `/projects/${projectId}/files/${fileId}`
    );
    return response.data;
  },

  // Public sharing
  updateSharing: async (projectId, isPublic) => {
    const response = await api.patch(
      `/projects/${projectId}/sharing`,
      { isPublic }
    );
    return response.data;
  },

  getPublicProject: async (shareToken) => {
    const response = await api.get(
      `/public/projects/${shareToken}`
    );
    return response.data;
  },

  // README
  generateReadme: async (description) => {
    const response = await api.post(
      "/gemini/readme",
      { description }
    );
    return response.data;
  },

  saveReadme: async (projectId, readme) => {
    const response = await api.patch(
      `/projects/${projectId}/readme`,
      { readme }
    );
    return response.data;
  },
};

export default projectService;
