import { Router } from "express";
import { deleteStudent, listStudents } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/students", protect, requireAdmin, listStudents);
router.delete("/students/:id", protect, requireAdmin, deleteStudent);

export default router;
