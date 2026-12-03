import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const projectSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        description: { type: String, trim: true, maxlength: 2000, default: "" },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        isPublic: { type: Boolean, default: false },
        shareToken: { type: String, unique: true, sparse: true, default: undefined },
        readme: { type: String, default: "" }
    },
    { timestamps: true }
);

projectSchema.pre("validate", function () {
    if (this.isPublic && !this.shareToken) {
        this.shareToken = randomBytes(24).toString("hex");
    }
    if (!this.isPublic) this.shareToken = undefined;
});

export default mongoose.model("Project", projectSchema);
