import express from "express";
import {
    createProject, getMyProjects, getProject, addProjectMember,
    getProjectAnalytics, updateProjectSharing, updateProjectReadme
} from "../controllers/projectController.js";
import { createNote, getProjectNotes, getNote, updateNote, deleteNote } from "../controllers/notesController.js";
import {
    uploadProjectFile, getProjectFiles, previewProjectFile, deleteProjectFile
} from "../controllers/fileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import projectAccess from "../middleware/projectAccess.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createProject);
router.get("/", getMyProjects);

router.get("/:projectId", projectAccess, getProject);
router.post("/:projectId/members", projectAccess, addProjectMember);
router.get("/:projectId/analytics", projectAccess, getProjectAnalytics);
router.patch("/:projectId/sharing", projectAccess, updateProjectSharing);
router.patch("/:projectId/readme", projectAccess, updateProjectReadme);

router.post("/:projectId/notes", projectAccess, createNote);
router.get("/:projectId/notes", projectAccess, getProjectNotes);
router.get("/:projectId/notes/:noteId", projectAccess, getNote);
router.put("/:projectId/notes/:noteId", projectAccess, updateNote);
router.delete("/:projectId/notes/:noteId", projectAccess, deleteNote);

router.post("/:projectId/files", projectAccess, upload.single("file"), uploadProjectFile);
router.get("/:projectId/files", projectAccess, getProjectFiles);
router.get("/:projectId/files/:fileId/preview", projectAccess, previewProjectFile);
router.delete("/:projectId/files/:fileId", projectAccess, deleteProjectFile);

export default router;
