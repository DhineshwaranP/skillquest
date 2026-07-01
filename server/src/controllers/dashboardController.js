import Job from "../models/Job.js";
import Recommendation from "../models/Recommendation.js";
import Skill, { SKILL_CATEGORIES } from "../models/Skill.js";
import User from "../models/User.js";
import UserSkill from "../models/UserSkill.js";

export async function getStudentDashboard(req, res, next) {
  try {
    const userSkills = await UserSkill.find({ user: req.user._id }).populate("skill");
    const totalSkills = await Skill.countDocuments();
    const categoryCounts = SKILL_CATEGORIES.map((category) => ({
      category,
      count: userSkills.filter((entry) => entry.skill.category === category).length
    }));
    const completionPercentage = totalSkills ? Math.round((userSkills.length / totalSkills) * 100) : 0;
    const averageProgress = userSkills.length
      ? Math.round(userSkills.reduce((sum, entry) => sum + entry.progress, 0) / userSkills.length)
      : 0;

    const recommendations = await Recommendation.find({ user: req.user._id })
      .populate("job")
      .sort("-matchPercentage")
      .limit(5);

    res.json({
      totalSkills: userSkills.length,
      availableSkills: totalSkills,
      completionPercentage,
      averageProgress,
      bestJobMatch: recommendations[0]?.matchPercentage || 0,
      recommendedCareerPaths: recommendations.map((item) => ({
        job: item.job,
        matchPercentage: item.matchPercentage
      })),
      categoryCounts
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminAnalytics(req, res, next) {
  try {
    const [students, skills, jobs, recommendations] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Skill.countDocuments(),
      Job.countDocuments(),
      Recommendation.find().populate("job")
    ]);

    const averageMatch = recommendations.length
      ? Math.round(recommendations.reduce((sum, item) => sum + item.matchPercentage, 0) / recommendations.length)
      : 0;

    const popularJobs = Object.values(recommendations.reduce((acc, item) => {
      const id = item.job?._id?.toString();
      if (!id) return acc;
      acc[id] ||= { title: item.job.title, count: 0 };
      acc[id].count += 1;
      return acc;
    }, {})).sort((a, b) => b.count - a.count).slice(0, 5);

    res.json({
      studentsTracked: students,
      skills,
      jobs,
      recommendations: recommendations.length,
      averageMatch,
      popularJobs
    });
  } catch (error) {
    next(error);
  }
}
