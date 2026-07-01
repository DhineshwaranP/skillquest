import { z } from "zod";
import Skill, { PROFICIENCY_LEVELS, SKILL_CATEGORIES } from "../models/Skill.js";
import UserSkill from "../models/UserSkill.js";

export async function listSkills(req, res, next) {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const skills = await Skill.find(filter).sort({ category: 1, name: 1 });
    res.json({ skills, categories: SKILL_CATEGORIES, proficiencyLevels: PROFICIENCY_LEVELS });
  } catch (error) {
    next(error);
  }
}

export async function createSkill(req, res, next) {
  try {
    const body = z.object({
      name: z.string().min(2),
      category: z.enum(SKILL_CATEGORIES),
      description: z.string().optional()
    }).parse(req.body);

    const skill = await Skill.create(body);
    res.status(201).json({ skill });
  } catch (error) {
    next(error);
  }
}

export async function updateSkill(req, res, next) {
  try {
    const body = z.object({
      name: z.string().min(2).optional(),
      category: z.enum(SKILL_CATEGORIES).optional(),
      description: z.string().optional()
    }).parse(req.body);

    const skill = await Skill.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    res.json({ skill });
  } catch (error) {
    next(error);
  }
}

export async function deleteSkill(req, res, next) {
  try {
    await UserSkill.deleteMany({ skill: req.params.id });
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    res.json({ message: "Skill deleted" });
  } catch (error) {
    next(error);
  }
}

export async function listUserSkills(req, res, next) {
  try {
    const userSkills = await UserSkill.find({ user: req.user._id }).populate("skill").sort("-updatedAt");
    res.json({ userSkills });
  } catch (error) {
    next(error);
  }
}

export async function upsertUserSkill(req, res, next) {
  try {
    const body = z.object({
      skill: z.string(),
      proficiency: z.enum(PROFICIENCY_LEVELS),
      progress: z.number().min(0).max(100),
      notes: z.string().optional()
    }).parse(req.body);

    const userSkill = await UserSkill.findOneAndUpdate(
      { user: req.user._id, skill: body.skill },
      { ...body, user: req.user._id },
      { new: true, upsert: true, runValidators: true }
    ).populate("skill");

    res.status(201).json({ userSkill });
  } catch (error) {
    next(error);
  }
}

export async function updateUserSkill(req, res, next) {
  try {
    const body = z.object({
      proficiency: z.enum(PROFICIENCY_LEVELS).optional(),
      progress: z.number().min(0).max(100).optional(),
      notes: z.string().optional()
    }).parse(req.body);

    const userSkill = await UserSkill.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      body,
      { new: true, runValidators: true }
    ).populate("skill");

    if (!userSkill) return res.status(404).json({ message: "User skill not found" });
    res.json({ userSkill });
  } catch (error) {
    next(error);
  }
}

export async function deleteUserSkill(req, res, next) {
  try {
    const userSkill = await UserSkill.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!userSkill) return res.status(404).json({ message: "User skill not found" });
    res.json({ message: "Skill removed from profile" });
  } catch (error) {
    next(error);
  }
}
