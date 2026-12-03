import Note from "../models/Note.js";

export const createNote = async (req, res) => {
    const { title, content = "" } = req.body || {};
    if (!title?.trim()) return res.status(400).json({ message: "Note title is required" });

    const note = await Note.create({
        project: req.project._id,
        title: title.trim(),
        content,
        createdBy: req.user._id,
        updatedBy: req.user._id
    });
    res.status(201).json({ message: "Note created", note });
};

export const getProjectNotes = async (req, res) => {
    const notes = await Note.find({ project: req.project._id })
        .populate("createdBy updatedBy", "name email")
        .sort({ updatedAt: -1 });
    res.json({ notes });
};

export const getNote = async (req, res) => {
    const note = await Note.findOne({
        _id: req.params.noteId,
        project: req.project._id
    }).populate("createdBy updatedBy", "name email");

    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ note });
};

export const updateNote = async (req, res) => {
    const note = await Note.findOne({
        _id: req.params.noteId,
        project: req.project._id
    });
    if (!note) return res.status(404).json({ message: "Note not found" });

    if (req.body?.title !== undefined) note.title = req.body.title.trim();
    if (req.body?.content !== undefined) note.content = req.body.content;
    note.updatedBy = req.user._id;
    await note.save();

    res.json({ message: "Note updated", note });
};

export const deleteNote = async (req, res) => {
    const note = await Note.findOneAndDelete({
        _id: req.params.noteId,
        project: req.project._id
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
};
