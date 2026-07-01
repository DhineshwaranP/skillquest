import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    matchPercentage: { type: Number, min: 0, max: 100, required: true },
    missingSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    recommendedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }]
  },
  { timestamps: true }
);

recommendationSchema.index({ user: 1, job: 1 }, { unique: true });

export default mongoose.model("Recommendation", recommendationSchema);
