import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import fs from "node:fs";

const uploadDirectory = path.resolve("uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => {
        const extension = path.extname(file.originalname).slice(0, 15).toLowerCase();
        callback(null, `${randomUUID()}${extension}`);
    }
});

const allowedExtensions = new Set([
    ".txt", ".md", ".js", ".jsx", ".ts", ".tsx", ".py", ".html", ".css",
    ".json", ".xml", ".csv", ".png", ".jpg", ".jpeg", ".gif", ".webp",
    ".svg", ".pdf"
]);

const fileFilter = (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension)) {
        return callback(new Error("This file type is not allowed"));
    }
    callback(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024, files: 1 }
});

export default upload;
