import { Router } from "express";
import {
  createSkill,
  deleteSkill,
  deleteUserSkill,
  listSkills,
  listUserSkills,
  updateSkill,
  updateUserSkill,
  upsertUserSkill
} from "../controllers/skillController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, listSkills);
router.post("/", protect, requireAdmin, createSkill);
router.put("/:id", protect, requireAdmin, updateSkill);
router.delete("/:id", protect, requireAdmin, deleteSkill);

router.get("/me/list", protect, listUserSkills);
router.post("/me", protect, upsertUserSkill);
router.put("/me/:id", protect, updateUserSkill);
router.delete("/me/:id", protect, deleteUserSkill);

export default router;
