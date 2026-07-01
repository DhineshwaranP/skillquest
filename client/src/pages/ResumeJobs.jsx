import { FileText, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export function ResumeJobs() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Please choose a PDF resume.");
      return;
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF resumes are accepted.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("PDF must be 2 MB or smaller for this prototype.");
      return;
    }

    setLoading(true);
    try {
      const dataBase64 = await fileToBase64(file);
      const { data } = await api.post("/jobs/resume-match", {
        fileName: file.name,
        mimeType: file.type,
        dataBase64
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not process resume.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="panel">
        <div className="flex items-start gap-3">
          <span className="rounded-md bg-brand-50 p-3 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100">
            <FileText size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-bold">Resume Based Job Suggestions</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Upload a PDF resume and get prototype job suggestions using simple skill keyword matching.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            className="field"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
            {loading ? "Checking..." : "Upload Resume"}
          </button>
        </form>
        {error && <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">{error}</p>}
      </section>

      {result && (
        <section className="space-y-5">
          <div className="panel">
            <p className="text-sm text-slate-500 dark:text-slate-400">Uploaded file</p>
            <h2 className="text-lg font-bold">{result.fileName}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{result.note}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {result.detectedSkills.length ? result.detectedSkills.map((skill) => (
                <span key={skill} className="rounded-md bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-700/20 dark:text-brand-100">{skill}</span>
              )) : <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-100">No keywords detected</span>}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {result.jobs.map((job) => (
              <article key={job._id} className="panel">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">{job.title}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{job.level} - {job.location} - {job.averageSalary}</p>
                  </div>
                  <span className="rounded-md bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700 dark:bg-brand-700/20 dark:text-brand-100">
                    {job.percentage}%
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{job.description}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <SkillList title="Matched" items={job.matchedSkills} tone="brand" />
                  <SkillList title="Missing" items={job.missingSkills} tone="amber" />
                </div>
                <Link className="btn-secondary mt-4" to={`/guidance?job=${job._id}`}>View roadmap</Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SkillList({ title, items, tone }) {
  const className = tone === "brand"
    ? "bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100"
    : "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-100";

  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.length ? items.map((item) => (
          <span key={item} className={`rounded-md px-2 py-1 text-xs font-semibold ${className}`}>{item}</span>
        )) : <span className="text-xs text-slate-500">None</span>}
      </div>
    </div>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Unable to read PDF file."));
    reader.readAsDataURL(file);
  });
}
