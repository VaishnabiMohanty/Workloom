import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "team_lead", "member"], default: "member" },
    avatar: { type: String, default: "" },
    status: { type: String, enum: ["active", "invited", "deactivated"], default: "active" },
    preferences: {
      theme: { type: String, enum: ["dark", "light"], default: "dark" },
      emailAlerts: { type: Boolean, default: true },
      timezone: { type: String, default: "Asia/Kolkata" },
      dateFormat: { type: String, default: "DD MMM YYYY" },
    },
    resetOtpHash: { type: String, default: null },
    resetOtpExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);