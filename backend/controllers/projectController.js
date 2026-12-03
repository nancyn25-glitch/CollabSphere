import Project from "../models/Project.js";
import User from "../models/User.js";
import Note from "../models/Note.js";
import File from "../models/File.js";

export const createProject = async (req, res) => {
    try {
        const { name, description = "" } = req.body || {};
        if (!name?.trim()) return res.status(400).json({ message: "Project name is required" });

        const project = await Project.create({
            name: name.trim(),
            description,
            owner: req.user._id,
            members: [req.user._id]
        });

        return res.status(201).json({ message: "Project created", project });
    } catch {
        return res.status(500).json({ message: "Could not create project" });
    }
};

export const getMyProjects = async (req, res) => {
    const projects = await Project.find({ members: req.user._id })
        .populate("owner", "name email")
        .populate("members", "name email")
        .sort({ updatedAt: -1 });
    res.json({ projects });
};

export const getProject = async (req, res) => {
    await req.project.populate("owner", "name email");
    await req.project.populate("members", "name email");
    res.json({ project: req.project });
};

export const addProjectMember = async (req, res) => {
    try {
        if (req.project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only the project owner can add members" });
        }

        const { email } = req.body || {};
        if (!email?.trim()) return res.status(400).json({ message: "Member email is required" });

        const member = await User.findOne({ email: email.trim().toLowerCase() });
        if (!member) return res.status(404).json({ message: "No registered user found with this email" });

        if (req.project.members.some(id => id.toString() === member._id.toString())) {
            return res.status(409).json({ message: "This user is already a project member" });
        }

        req.project.members.push(member._id);
        await req.project.save();
        return res.json({
            message: "Member added successfully",
            member: { id: member._id, name: member.name, email: member.email }
        });
    } catch {
        return res.status(500).json({ message: "Could not add project member" });
    }
};

export const getProjectAnalytics = async (req, res) => {
    const [notes, files] = await Promise.all([
        Note.find({ project: req.project._id }).select("createdBy"),
        File.find({ project: req.project._id }).select("uploadedBy")
    ]);

    const summary = new Map();
    for (const member of req.project.members) {
        summary.set(member.toString(), {
            userId: member.toString(),
            notesCreated: 0,
            filesUploaded: 0
        });
    }
    for (const note of notes) {
        const key = note.createdBy.toString();
        if (summary.has(key)) summary.get(key).notesCreated += 1;
    }
    for (const file of files) {
        const key = file.uploadedBy.toString();
        if (summary.has(key)) summary.get(key).filesUploaded += 1;
    }

    const members = await User.find({
        _id: { $in: [...summary.keys()] }
    }).select("name email");

    const analytics = members.map(member => ({
        user: member,
        ...summary.get(member._id.toString())
    }));

    res.json({
        totals: { notes: notes.length, files: files.length },
        members: analytics
    });
};

export const updateProjectSharing = async (req, res) => {
    if (req.project.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Only the project owner can change sharing settings" });
    }

    const { isPublic } = req.body || {};
    if (typeof isPublic !== "boolean") {
        return res.status(400).json({ message: "isPublic must be true or false" });
    }

    req.project.isPublic = isPublic;
    if (!isPublic) req.project.shareToken = undefined;
    await req.project.save();

    res.json({
        message: isPublic ? "Public sharing enabled" : "Public sharing disabled",
        shareUrl: isPublic ? `/api/public/projects/${req.project.shareToken}` : null,
        project: req.project
    });
};

export const getPublicProject = async (req, res) => {
    const project = await Project.findOne({
        shareToken: req.params.shareToken,
        isPublic: true
    }).populate("owner", "name");

    if (!project) return res.status(404).json({ message: "Public project not found" });

    const [notes, files] = await Promise.all([
        Note.find({ project: project._id }).select("title content createdAt updatedAt"),
        File.find({ project: project._id }).select("originalName mimeType size createdAt")
    ]);

    res.json({
        project: {
            name: project.name,
            description: project.description,
            readme: project.readme,
            owner: project.owner,
            createdAt: project.createdAt
        },
        notes,
        files
    });
};

export const updateProjectReadme = async (req, res) => {
    if (req.project.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Only the project owner can update the README" });
    }
    req.project.readme = req.body?.readme || "";
    await req.project.save();
    res.json({ message: "README saved", readme: req.project.readme });
};
