import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  listCourses,
  updateCourse
} from "../controllers/courseController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, listCourses);
router.post("/", protect, requireAdmin, createCourse);
router.put("/:id", protect, requireAdmin, updateCourse);
router.delete("/:id", protect, requireAdmin, deleteCourse);

export default router;
