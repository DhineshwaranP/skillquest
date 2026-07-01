import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, default: "Career Path" },
    description: { type: String, required: true },
    location: { type: String, default: "Remote" },
    level: { type: String, enum: ["Entry", "Junior", "Mid", "Senior"], default: "Entry" },
    averageSalary: String,
    roadmap: [{ type: String }]
  },
  { timestamps: true }
);

export default mongoose.model("Job", jobSchema);
