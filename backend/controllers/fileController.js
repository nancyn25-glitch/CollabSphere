import fs from "node:fs/promises";
import path from "node:path";
import File from "../models/File.js";

const uploadDirectory = path.resolve("uploads");

export const uploadProjectFile = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "Please select a file to upload" });

    const file = await File.create({
        project: req.project._id,
        originalName: path.basename(req.file.originalname),
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
        uploadedBy: req.user._id
    });

    res.status(201).json({
        message: "File uploaded successfully",
        file: {
            id: file._id,
            originalName: file.originalName,
            mimeType: file.mimeType,
            size: file.size,
            previewUrl: `/api/projects/${req.project._id}/files/${file._id}/preview`
        }
    });
};

export const getProjectFiles = async (req, res) => {
    const files = await File.find({ project: req.project._id })
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 });
    res.json({ files });
};

export const previewProjectFile = async (req, res) => {
    const file = await File.findOne({
        _id: req.params.fileId,
        project: req.project._id
    });
    if (!file) return res.status(404).json({ message: "File not found" });

    const filePath = path.join(uploadDirectory, file.storedName);
    try {
        await fs.access(filePath);
    } catch {
        return res.status(404).json({ message: "Stored file is missing" });
    }

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`);
    res.sendFile(filePath);
};

export const deleteProjectFile = async (req, res) => {
    const file = await File.findOneAndDelete({
        _id: req.params.fileId,
        project: req.project._id
    });
    if (!file) return res.status(404).json({ message: "File not found" });

    await fs.unlink(path.join(uploadDirectory, file.storedName)).catch(() => {});
    res.json({ message: "File deleted" });
};
