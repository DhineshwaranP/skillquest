import { Router } from "express";
import { getAdminAnalytics, getStudentDashboard } from "../controllers/dashboardController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/student", protect, getStudentDashboard);
router.get("/admin", protect, requireAdmin, getAdminAnalytics);

export default router;
