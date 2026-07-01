import mongoose from "mongoose";
import { PROFICIENCY_LEVELS } from "./Skill.js";

const jobSkillSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    requiredProficiency: { type: String, enum: PROFICIENCY_LEVELS, default: "Intermediate" },
    weight: { type: Number, min: 1, max: 5, default: 1 }
  },
  { timestamps: true }
);

jobSkillSchema.index({ job: 1, skill: 1 }, { unique: true });

export default mongoose.model("JobSkill", jobSkillSchema);
