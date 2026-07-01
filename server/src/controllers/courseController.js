import { z } from "zod";
import Course from "../models/Course.js";
import { PROFICIENCY_LEVELS } from "../models/Skill.js";

export async function listCourses(req, res, next) {
  try {
    const filter = req.query.skill ? { skill: req.query.skill } : {};
    const courses = await Course.find(filter).populate("skill").sort({ title: 1 });
    res.json({ courses });
  } catch (error) {
    next(error);
  }
}

export async function createCourse(req, res, next) {
  try {
    const course = await Course.create(courseSchema().parse(req.body));
    res.status(201).json({ course: await course.populate("skill") });
  } catch (error) {
    next(error);
  }
}

export async function updateCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      courseSchema(true).parse(req.body),
      { new: true, runValidators: true }
    ).populate("skill");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json({ course });
  } catch (error) {
    next(error);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json({ message: "Course deleted" });
  } catch (error) {
    next(error);
  }
}

function courseSchema(partial = false) {
  const schema = z.object({
    title: z.string().min(2),
    provider: z.string().min(2),
    url: z.string().url(),
    skill: z.string(),
    level: z.enum(PROFICIENCY_LEVELS).optional(),
    duration: z.string().optional()
  });

  return partial ? schema.partial() : schema;
}
