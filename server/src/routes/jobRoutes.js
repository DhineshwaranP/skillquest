import { Router } from "express";
import {
  createJob,
  deleteJob,
  getGuidance,
  getJob,
  getMatches,
  matchResume,
  listJobs,
  updateJob
} from "../controllers/jobController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, listJobs);
router.get("/matches", protect, getMatches);
router.post("/resume-match", protect, matchResume);
router.get("/:id", protect, getJob);
router.get("/:jobId/guidance", protect, getGuidance);
router.post("/", protect, requireAdmin, createJob);
router.put("/:id", protect, requireAdmin, updateJob);
router.delete("/:id", protect, requireAdmin, deleteJob);

export default router;
