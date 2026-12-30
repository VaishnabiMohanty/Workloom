import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "folder" },
    teams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["planning", "active", "on_hold", "completed", "archived"],
      default: "planning",
    },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    startDate: { type: Date },
    deadline: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);