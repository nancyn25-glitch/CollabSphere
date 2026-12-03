import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
    explainText, generateDocs, generateReadme, explainNote, improveNote
} from "../controllers/geminiController.js";

const router = express.Router();

router.use(authMiddleware);
router.post("/explain", explainText);
router.post("/docs", generateDocs);
router.post("/readme", generateReadme);
router.post("/notes/explain", explainNote);
router.post("/notes/improve", improveNote);

export default router;
