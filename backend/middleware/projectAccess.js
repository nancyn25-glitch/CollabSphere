import Project from "../models/Project.js";

const projectAccess = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        const isMember = project.members.some(
            memberId => memberId.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({ message: "You are not a member of this project" });
        }

        req.project = project;
        next();
    } catch (error) {
        return res.status(400).json({ message: "Invalid project ID" });
    }
};

export default projectAccess;
