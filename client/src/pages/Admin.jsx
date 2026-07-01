import { BarChart3, Briefcase, Plus, Trash2, Users, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import "../utils/chartSetup";
import { api } from "../api/client";
import { StatCard } from "../components/StatCard";

export function Admin() {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [skills, setSkills] = useState([]);
  const [skillForm, setSkillForm] = useState({ name: "", category: "Programming", description: "" });
  const [jobForm, setJobForm] = useState({ title: "", description: "", level: "Entry", location: "Remote", averageSalary: "", roadmap: "" });

  async function load() {
    const [analyticsRes, studentsRes, skillsRes] = await Promise.all([
      api.get("/dashboard/admin"),
      api.get("/admin/students"),
      api.get("/skills")
    ]);
    setAnalytics(analyticsRes.data);
    setStudents(studentsRes.data.students);
    setSkills(skillsRes.data.skills);
  }

  useEffect(() => { load(); }, []);

  async function createSkill(event) {
    event.preventDefault();
    await api.post("/skills", skillForm);
    setSkillForm({ name: "", category: "Programming", description: "" });
    load();
  }

  async function createJob(event) {
    event.preventDefault();
    await api.post("/jobs", {
      ...jobForm,
      roadmap: jobForm.roadmap.split("\n").filter(Boolean),
      skills: skills.slice(0, 3).map((skill) => ({ skill: skill._id, requiredProficiency: "Intermediate", weight: 3 }))
    });
    setJobForm({ title: "", description: "", level: "Entry", location: "Remote", averageSalary: "", roadmap: "" });
    load();
  }

  async function deleteStudent(id) {
    await api.delete(`/admin/students/${id}`);
    load();
  }

  if (!analytics) return <p>Loading admin panel...</p>;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Students Tracked" value={analytics.studentsTracked} icon={Users} />
        <StatCard label="Skill Categories" value={analytics.skills} icon={Wrench} tone="sky" />
        <StatCard label="Job Roles" value={analytics.jobs} icon={Briefcase} tone="amber" />
        <StatCard label="Average Match" value={`${analytics.averageMatch}%`} icon={BarChart3} tone="rose" />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={createSkill} className="panel space-y-3">
          <h2 className="text-lg font-bold">Manage Skill Categories</h2>
          <input className="field" placeholder="Skill name" value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} />
          <select className="field" value={skillForm.category} onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}>
            {["Programming", "Communication", "Technical", "Soft Skills"].map((item) => <option key={item}>{item}</option>)}
          </select>
          <input className="field" placeholder="Description" value={skillForm.description} onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })} />
          <button className="btn-primary"><Plus size={16} /> Add skill</button>
        </form>

        <form onSubmit={createJob} className="panel space-y-3">
          <h2 className="text-lg font-bold">Manage Job Roles</h2>
          <input className="field" placeholder="Job title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} />
          <textarea className="field" placeholder="Description" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
          <div className="grid gap-3 md:grid-cols-3">
            <select className="field" value={jobForm.level} onChange={(e) => setJobForm({ ...jobForm, level: e.target.value })}>
              {["Entry", "Junior", "Mid", "Senior"].map((item) => <option key={item}>{item}</option>)}
            </select>
            <input className="field" placeholder="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
            <input className="field" placeholder="Salary" value={jobForm.averageSalary} onChange={(e) => setJobForm({ ...jobForm, averageSalary: e.target.value })} />
          </div>
          <textarea className="field" placeholder="Roadmap steps, one per line" value={jobForm.roadmap} onChange={(e) => setJobForm({ ...jobForm, roadmap: e.target.value })} />
          <button className="btn-primary"><Plus size={16} /> Add job</button>
        </form>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="panel">
          <h2 className="mb-4 text-lg font-bold">Students</h2>
          <div className="space-y-2">
            {students.map((student) => (
              <div key={student._id} className="flex items-center justify-between rounded-md border border-slate-200 p-3 dark:border-slate-800">
                <div>
                  <p className="font-semibold">{student.name}</p>
                  <p className="text-sm text-slate-500">{student.email}</p>
                </div>
                <button className="btn-secondary h-9 w-9 px-0" onClick={() => deleteStudent(student._id)} title="Delete student"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h2 className="mb-4 text-lg font-bold">Popular Career Paths</h2>
          <Bar
            data={{
              labels: analytics.popularJobs.map((job) => job.title),
              datasets: [{ label: "Recommendations", data: analytics.popularJobs.map((job) => job.count), backgroundColor: "#0ea5e9" }]
            }}
            options={{ maintainAspectRatio: false }}
          />
        </div>
      </section>
    </div>
  );
}
