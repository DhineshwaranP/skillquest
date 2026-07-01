import { BookOpen, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export function Jobs() {
  const [matches, setMatches] = useState([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");

  useEffect(() => {
    api.get("/jobs/matches").then(({ data }) => setMatches(data.matches));
  }, []);

  const filtered = useMemo(() => {
    return matches.filter((job) => {
      const text = `${job.title} ${job.company} ${job.description}`.toLowerCase();
      return text.includes(query.toLowerCase()) && (!level || job.level === level);
    });
  }, [matches, query, level]);

  return (
    <div className="space-y-5">
      <div className="panel grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input className="field pl-10" placeholder="Search jobs, companies, skills" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="field" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">All levels</option>
          {["Entry", "Junior", "Mid", "Senior"].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((job) => (
          <article key={job._id} className="panel">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{job.title}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{job.level} - {job.location} - {job.averageSalary}</p>
              </div>
              <span className="rounded-md bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700 dark:bg-brand-700/20 dark:text-brand-100">{job.percentage}%</span>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{job.description}</p>
            <div className="mt-4">
              <p className="text-sm font-semibold">Missing skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {job.missingSkills.length ? job.missingSkills.map((skill) => (
                  <span key={skill.name} className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-100">{skill.name}</span>
                )) : <span className="rounded-md bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">Ready to apply</span>}
              </div>
            </div>
            <Link className="btn-primary mt-4" to={`/guidance?job=${job._id}`}><BookOpen size={16} /> View roadmap</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
