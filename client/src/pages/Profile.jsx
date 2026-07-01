import { Save } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    profile: {
      phone: user?.profile?.phone || "",
      location: user?.profile?.location || "",
      education: user?.profile?.education || "",
      careerGoal: user?.profile?.careerGoal || "",
      bio: user?.profile?.bio || ""
    }
  });
  const [saved, setSaved] = useState(false);

  async function submit(event) {
    event.preventDefault();
    await updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function updateProfileField(field, value) {
    setForm({ ...form, profile: { ...form.profile, [field]: value } });
  }

  return (
    <form onSubmit={submit} className="panel max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Profile Management</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Keep your career target and background current for better recommendations.</p>
      </div>
      <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
      <div className="grid gap-4 md:grid-cols-2">
        <input className="field" value={form.profile.phone} onChange={(e) => updateProfileField("phone", e.target.value)} placeholder="Phone" />
        <input className="field" value={form.profile.location} onChange={(e) => updateProfileField("location", e.target.value)} placeholder="Location" />
        <input className="field" value={form.profile.education} onChange={(e) => updateProfileField("education", e.target.value)} placeholder="Education" />
        <input className="field" value={form.profile.careerGoal} onChange={(e) => updateProfileField("careerGoal", e.target.value)} placeholder="Career goal" />
      </div>
      <textarea className="field min-h-28" value={form.profile.bio} onChange={(e) => updateProfileField("bio", e.target.value)} placeholder="Bio" />
      <button className="btn-primary"><Save size={16} /> Save profile</button>
      {saved && <span className="ml-3 text-sm font-semibold text-brand-700">Saved</span>}
    </form>
  );
}
