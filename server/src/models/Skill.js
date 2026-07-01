import mongoose from "mongoose";

export const SKILL_CATEGORIES = ["Programming", "Communication", "Technical", "Soft Skills"];
export const PROFICIENCY_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    category: { type: String, enum: SKILL_CATEGORIES, required: true },
    description: String
  },
  { timestamps: true }
);

export default mongoose.model("Skill", skillSchema);
