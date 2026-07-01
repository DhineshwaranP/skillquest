import User from "../models/User.js";
import UserSkill from "../models/UserSkill.js";

export async function listStudents(req, res, next) {
  try {
    const students = await User.find({ role: "student" }).sort({ createdAt: -1 });
    res.json({ students });
  } catch (error) {
    next(error);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: "student" });
    if (!student) return res.status(404).json({ message: "Student not found" });
    await UserSkill.deleteMany({ user: req.params.id });
    res.json({ message: "Student deleted" });
  } catch (error) {
    next(error);
  }
}
