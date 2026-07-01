import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Course from "../models/Course.js";
import Job from "../models/Job.js";
import JobSkill from "../models/JobSkill.js";
import Recommendation from "../models/Recommendation.js";
import Skill from "../models/Skill.js";
import User from "../models/User.js";
import UserSkill from "../models/UserSkill.js";

dotenv.config();

const skills = [
  ["JavaScript", "Programming"],
  ["React.js", "Programming"],
  ["Node.js", "Programming"],
  ["MongoDB", "Technical"],
  ["REST APIs", "Technical"],
  ["Data Analysis", "Technical"],
  ["Python", "Programming"],
  ["Problem Solving", "Soft Skills"],
  ["Team Communication", "Communication"],
  ["Presentation", "Communication"],
  ["Leadership", "Soft Skills"],
  ["Cloud Basics", "Technical"]
];

const jobs = [
  {
    title: "Frontend Developer",
    company: "Career Path",
    description: "Build accessible, responsive user interfaces with React and modern web tooling.",
    level: "Entry",
    averageSalary: "INR 4-8 LPA",
    roadmap: ["HTML/CSS mastery", "JavaScript fundamentals", "React component architecture", "API integration", "Portfolio projects"],
    required: [["JavaScript", "Intermediate", 4], ["React.js", "Intermediate", 5], ["REST APIs", "Beginner", 3], ["Team Communication", "Beginner", 2]]
  },
  {
    title: "Backend Developer",
    company: "Career Path",
    description: "Design secure APIs, database models, and server-side business logic.",
    level: "Junior",
    averageSalary: "INR 5-10 LPA",
    roadmap: ["Node.js runtime", "Express APIs", "MongoDB schemas", "Authentication", "Deployment and monitoring"],
    required: [["Node.js", "Intermediate", 5], ["MongoDB", "Intermediate", 4], ["REST APIs", "Intermediate", 4], ["Problem Solving", "Intermediate", 3]]
  },
  {
    title: "Data Analyst",
    company: "Career Path",
    description: "Analyze datasets, build dashboards, and communicate insights to decision makers.",
    level: "Entry",
    averageSalary: "INR 4-7 LPA",
    roadmap: ["Spreadsheet analysis", "Python basics", "Data visualization", "SQL and reporting", "Insight storytelling"],
    required: [["Python", "Beginner", 3], ["Data Analysis", "Intermediate", 5], ["Presentation", "Beginner", 2], ["Problem Solving", "Intermediate", 3]]
  },
  {
    title: "Cloud Support Associate",
    company: "Career Path",
    description: "Support cloud-hosted systems, troubleshoot incidents, and document operational fixes.",
    level: "Entry",
    averageSalary: "INR 3.5-7 LPA",
    roadmap: ["Networking basics", "Cloud fundamentals", "Linux and scripting", "Incident management", "Certification preparation"],
    required: [["Cloud Basics", "Intermediate", 5], ["Team Communication", "Intermediate", 3], ["Problem Solving", "Intermediate", 3], ["REST APIs", "Beginner", 2]]
  }
];

const courseTemplates = [
  ["JavaScript", "JavaScript Essentials", "freeCodeCamp", "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/", "Beginner", "6 weeks"],
  ["React.js", "React Developer Path", "Scrimba", "https://scrimba.com/learn/learnreact", "Intermediate", "5 weeks"],
  ["Node.js", "Node.js and Express", "MDN", "https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs", "Beginner", "4 weeks"],
  ["MongoDB", "MongoDB University Basics", "MongoDB University", "https://learn.mongodb.com/", "Beginner", "3 weeks"],
  ["REST APIs", "API Design Fundamentals", "Postman", "https://academy.postman.com/", "Beginner", "2 weeks"],
  ["Python", "Python for Everybody", "Coursera", "https://www.coursera.org/specializations/python", "Beginner", "8 weeks"],
  ["Data Analysis", "Data Analysis with Python", "freeCodeCamp", "https://www.freecodecamp.org/learn/data-analysis-with-python/", "Intermediate", "6 weeks"],
  ["Team Communication", "Communication Skills", "LinkedIn Learning", "https://www.linkedin.com/learning/topics/communication", "Beginner", "2 weeks"],
  ["Presentation", "Presentation Skills", "Coursera", "https://www.coursera.org/courses?query=presentation%20skills", "Beginner", "2 weeks"],
  ["Cloud Basics", "Cloud Computing Basics", "Coursera", "https://www.coursera.org/learn/cloud-computing-basics", "Beginner", "4 weeks"]
];

async function seed() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Skill.deleteMany({}),
    UserSkill.deleteMany({}),
    Job.deleteMany({}),
    JobSkill.deleteMany({}),
    Course.deleteMany({}),
    Recommendation.deleteMany({})
  ]);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@skillsmart.test",
    password: "Admin@12345",
    role: "admin"
  });
  const student = await User.create({
    name: "Sample Student",
    email: "student@skillsmart.test",
    password: "Student@12345",
    profile: {
      education: "B.Tech Computer Science",
      careerGoal: "Frontend Developer",
      location: "Hyderabad"
    }
  });

  const skillDocs = {};
  for (const [name, category] of skills) {
    skillDocs[name] = await Skill.create({ name, category, description: `${name} competency` });
  }

  await UserSkill.insertMany([
    { user: student._id, skill: skillDocs["JavaScript"]._id, proficiency: "Intermediate", progress: 70 },
    { user: student._id, skill: skillDocs["React.js"]._id, proficiency: "Beginner", progress: 55 },
    { user: student._id, skill: skillDocs["Team Communication"]._id, proficiency: "Intermediate", progress: 80 },
    { user: student._id, skill: skillDocs["Problem Solving"]._id, proficiency: "Intermediate", progress: 65 }
  ]);

  for (const item of jobs) {
    const job = await Job.create(item);
    await JobSkill.insertMany(item.required.map(([name, requiredProficiency, weight]) => ({
      job: job._id,
      skill: skillDocs[name]._id,
      requiredProficiency,
      weight
    })));
  }

  await Course.insertMany(courseTemplates.map(([skill, title, provider, url, level, duration]) => ({
    title,
    provider,
    url,
    skill: skillDocs[skill]._id,
    level,
    duration
  })));

  console.log(`Seeded ${Object.keys(skillDocs).length} skills, ${jobs.length} jobs, admin ${admin.email}, student ${student.email}`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
