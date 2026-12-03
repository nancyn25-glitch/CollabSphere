import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
        title: { type: String, required: true, trim: true, maxlength: 160 },
        content: { type: String, default: "", maxlength: 100000 },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
