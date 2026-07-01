import mongoose from "mongoose";
import { PROFICIENCY_LEVELS } from "./Skill.js";

const userSkillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    proficiency: { type: String, enum: PROFICIENCY_LEVELS, required: true },
    progress: { type: Number, min: 0, max: 100, default: 25 },
    notes: String
  },
  { timestamps: true }
);

userSkillSchema.index({ user: 1, skill: 1 }, { unique: true });

export default mongoose.model("UserSkill", userSkillSchema);
