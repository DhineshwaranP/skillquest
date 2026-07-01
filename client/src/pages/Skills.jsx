import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

export function Skills() {
  const [catalog, setCatalog] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [form, setForm] = useState({ skill: "", proficiency: "Beginner", progress: 25, notes: "" });

  async function load() {
    const [skillsRes, mineRes] = await Promise.all([api.get("/skills"), api.get("/skills/me/list")]);
    setCatalog(skillsRes.data.skills);
    setUserSkills(mineRes.data.userSkills);
    if (!form.skill && skillsRes.data.skills[0]) setForm((current) => ({ ...current, skill: skillsRes.data.skills[0]._id }));
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    await api.post("/skills/me", { ...form, progress: Number(form.progress) });
    setForm({ ...form, progress: 25, notes: "" });
    load();
  }

  async function updateSkill(id, patch) {
    await api.put(`/skills/me/${id}`, patch);
    load();
  }

  async function remove(id) {
    await api.delete(`/skills/me/${id}`);
    load();
  }

  const grouped = useMemo(() => {
    return userSkills.reduce((acc, item) => {
      const category = item.skill.category;
      acc[category] ||= [];
      acc[category].push(item);
      return acc;
    }, {});
  }, [userSkills]);

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="panel grid gap-3 md:grid-cols-[2fr_1fr_1fr_2fr_auto]">
        <select className="field" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })}>
          {catalog.map((skill) => <option key={skill._id} value={skill._id}>{skill.name} - {skill.category}</option>)}
        </select>
        <select className="field" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })}>
          {["Beginner", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
        </select>
        <input className="field" type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} />
        <input className="field" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button className="btn-primary"><Plus size={16} /> Add</button>
      </form>

      <div className="grid gap-4 lg:grid-cols-2">
        {Object.entries(grouped).map(([category, items]) => (
          <section key={category} className="panel">
            <h2 className="mb-4 text-lg font-bold">{category}</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item._id} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{item.skill.name}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.proficiency} - {item.progress}% complete</p>
                    </div>
                    <button className="btn-secondary h-9 w-9 px-0" onClick={() => remove(item._id)} title="Delete skill"><Trash2 size={16} /></button>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full bg-brand-600" style={{ width: `${item.progress}%` }} />
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <input
                      className="field"
                      type="number"
                      min="0"
                      max="100"
                      defaultValue={item.progress}
                      onBlur={(e) => updateSkill(item._id, { progress: Number(e.target.value) })}
                    />
                    <button className="btn-secondary" onClick={() => updateSkill(item._id, { proficiency: nextLevel(item.proficiency) })}>
                      <Save size={16} /> Level up
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function nextLevel(level) {
  if (level === "Beginner") return "Intermediate";
  if (level === "Intermediate") return "Advanced";
  return "Advanced";
}
