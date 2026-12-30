import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    entityType: { type: String, enum: ["task", "project", "team", "user"], required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    details: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema);