import { z } from "zod";
import Course from "../models/Course.js";
import Job from "../models/Job.js";
import JobSkill from "../models/JobSkill.js";
import Recommendation from "../models/Recommendation.js";
import Skill, { PROFICIENCY_LEVELS } from "../models/Skill.js";
import UserSkill from "../models/UserSkill.js";
import { calculateJobMatch } from "../utils/matching.js";

export async function listJobs(req, res, next) {
  try {
    const { search = "", level, skill } = req.query;
    const query = {
      ...(level ? { level } : {}),
      ...(search ? { $or: [
        { title: new RegExp(search, "i") },
        { company: new RegExp(search, "i") },
        { description: new RegExp(search, "i") }
      ] } : {})
    };

    let jobs = await Job.find(query).sort({ title: 1 }).lean();
    if (skill) {
      const skillDoc = await Skill.findOne({ name: new RegExp(`^${escapeRegex(skill)}$`, "i") });
      if (skillDoc) {
        const jobIds = await JobSkill.find({ skill: skillDoc._id }).distinct("job");
        jobs = jobs.filter((job) => jobIds.some((id) => id.equals(job._id)));
      }
    }

    const enriched = await Promise.all(jobs.map(enrichJob));
    res.json({ jobs: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ job: await enrichJob(job) });
  } catch (error) {
    next(error);
  }
}

export async function createJob(req, res, next) {
  try {
    const body = jobSchema().parse(req.body);
    const job = await Job.create(body);
    await syncJobSkills(job._id, body.skills || []);
    res.status(201).json({ job: await enrichJob(job.toObject()) });
  } catch (error) {
    next(error);
  }
}

export async function updateJob(req, res, next) {
  try {
    const body = jobSchema(true).parse(req.body);
    const job = await Job.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (body.skills) await syncJobSkills(job._id, body.skills);
    res.json({ job: await enrichJob(job.toObject()) });
  } catch (error) {
    next(error);
  }
}

export async function deleteJob(req, res, next) {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    await JobSkill.deleteMany({ job: req.params.id });
    await Recommendation.deleteMany({ job: req.params.id });
    res.json({ message: "Job deleted" });
  } catch (error) {
    next(error);
  }
}

export async function getMatches(req, res, next) {
  try {
    const userSkills = await UserSkill.find({ user: req.user._id }).populate("skill");
    const jobs = await Job.find().sort({ title: 1 }).lean();

    const matches = await Promise.all(jobs.map(async (job) => {
      const requiredSkills = await JobSkill.find({ job: job._id }).populate("skill");
      const match = calculateJobMatch(userSkills, requiredSkills);
      return { ...job, requiredSkills, ...match };
    }));

    const normalized = await Promise.all(matches.map(async (match) => {
      const missingSkillDocs = await Skill.find({ name: { $in: match.missingSkills.map((item) => item.name) } });
      const courses = await Course.find({ skill: { $in: missingSkillDocs.map((skill) => skill._id) } }).populate("skill");

      await Recommendation.findOneAndUpdate(
        { user: req.user._id, job: match._id },
        {
          user: req.user._id,
          job: match._id,
          matchPercentage: match.percentage,
          missingSkills: missingSkillDocs.map((skill) => skill._id),
          recommendedCourses: courses.map((course) => course._id)
        },
        { upsert: true, new: true }
      );

      return { ...match, courses };
    }));

    normalized.sort((a, b) => b.percentage - a.percentage);
    res.json({ matches: normalized });
  } catch (error) {
    next(error);
  }
}

export async function getGuidance(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId).lean();
    if (!job) return res.status(404).json({ message: "Job not found" });

    const userSkills = await UserSkill.find({ user: req.user._id }).populate("skill");
    const requiredSkills = await JobSkill.find({ job: job._id }).populate("skill");
    const match = calculateJobMatch(userSkills, requiredSkills);
    const missingSkillDocs = await Skill.find({ name: { $in: match.missingSkills.map((item) => item.name) } });
    const courses = await Course.find({ skill: { $in: missingSkillDocs.map((skill) => skill._id) } }).populate("skill");

    res.json({
      job,
      match,
      courses,
      roadmap: job.roadmap
    });
  } catch (error) {
    next(error);
  }
}

export async function matchResume(req, res, next) {
  try {
    const body = z.object({
      fileName: z.string().min(1),
      mimeType: z.string().optional(),
      dataBase64: z.string().min(20)
    }).parse(req.body);

    const buffer = Buffer.from(body.dataBase64, "base64");
    const isPdf = body.mimeType === "application/pdf" || body.fileName.toLowerCase().endsWith(".pdf");

    if (!isPdf || buffer.subarray(0, 4).toString("utf8") !== "%PDF") {
      return res.status(400).json({ message: "Please upload a valid PDF resume." });
    }

    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ message: "Resume file must be 2 MB or smaller for this prototype." });
    }

    const resumeText = extractPdfTextPrototype(buffer, body.fileName);
    const skills = await Skill.find().lean();
    const detectedSkills = detectSkills(resumeText, skills);
    const jobs = await Job.find().sort({ title: 1 }).lean();

    const recommendations = await Promise.all(jobs.map(async (job) => {
      const requiredSkills = await JobSkill.find({ job: job._id }).populate("skill").lean();
      const requiredNames = requiredSkills.map((item) => item.skill.name);
      const matchedSkills = requiredNames.filter((name) => detectedSkills.includes(name));
      const titleBoost = resumeText.includes(job.title.toLowerCase()) ? 15 : 0;
      const percentage = requiredNames.length
        ? Math.min(100, Math.round((matchedSkills.length / requiredNames.length) * 100) + titleBoost)
        : titleBoost;

      return {
        ...job,
        requiredSkills,
        percentage,
        matchedSkills,
        missingSkills: requiredNames.filter((name) => !detectedSkills.includes(name))
      };
    }));

    recommendations.sort((a, b) => b.percentage - a.percentage);

    res.json({
      fileName: body.fileName,
      detectedSkills,
      jobs: recommendations.slice(0, 6),
      note: detectedSkills.length
        ? "Prototype result based on keyword matching from the uploaded PDF."
        : "No clear skill keywords were found, so the app is showing general job suggestions."
    });
  } catch (error) {
    next(error);
  }
}

async function enrichJob(job) {
  const requiredSkills = await JobSkill.find({ job: job._id }).populate("skill").lean();
  return { ...job, requiredSkills };
}

async function syncJobSkills(jobId, skills) {
  await JobSkill.deleteMany({ job: jobId });
  if (!skills.length) return;

  await JobSkill.insertMany(skills.map((item) => ({
    job: jobId,
    skill: item.skill,
    requiredProficiency: item.requiredProficiency || "Intermediate",
    weight: item.weight || 1
  })));
}

function jobSchema(partial = false) {
  const schema = z.object({
    title: z.string().min(2),
    company: z.string().optional(),
    description: z.string().min(10),
    location: z.string().optional(),
    level: z.enum(["Entry", "Junior", "Mid", "Senior"]).optional(),
    averageSalary: z.string().optional(),
    roadmap: z.array(z.string()).optional(),
    skills: z.array(z.object({
      skill: z.string(),
      requiredProficiency: z.enum(PROFICIENCY_LEVELS).optional(),
      weight: z.number().min(1).max(5).optional()
    })).optional()
  });

  return partial ? schema.partial() : schema;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractPdfTextPrototype(buffer, fileName) {
  const rawText = buffer.toString("latin1");
  const printableText = rawText
    .replace(/\\[rn]/g, " ")
    .replace(/[^a-zA-Z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();

  return `${fileName.toLowerCase()} ${printableText}`;
}

function detectSkills(text, skills) {
  return skills
    .filter((skill) => {
      const escaped = escapeRegex(skill.name.toLowerCase());
      const compact = escapeRegex(skill.name.toLowerCase().replace(/\./g, ""));
      return new RegExp(`(^|\\W)${escaped}(\\W|$)`, "i").test(text)
        || new RegExp(`(^|\\W)${compact}(\\W|$)`, "i").test(text.replace(/\./g, ""));
    })
    .map((skill) => skill.name);
}
