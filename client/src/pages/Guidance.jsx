import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";

export function Guidance() {
  const [jobs, setJobs] = useState([]);
  const [guidance, setGuidance] = useState(null);
  const [params, setParams] = useSearchParams();
  const selectedJob = params.get("job");

  useEffect(() => {
    api.get("/jobs").then(({ data }) => {
      setJobs(data.jobs);
      if (!selectedJob && data.jobs[0]) setParams({ job: data.jobs[0]._id });
    });
  }, []);

  useEffect(() => {
    if (selectedJob) {
      api.get(`/jobs/${selectedJob}/guidance`).then(({ data }) => setGuidance(data));
    }
  }, [selectedJob]);

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <aside className="panel h-fit">
        <h2 className="mb-3 text-lg font-bold">Career Roadmaps</h2>
        <div className="space-y-2">
          {jobs.map((job) => (
            <button
              key={job._id}
              className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium ${selectedJob === job._id ? "bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}
              onClick={() => setParams({ job: job._id })}
            >
              {job.title}
            </button>
          ))}
        </div>
      </aside>

      {guidance && (
        <section className="space-y-5">
          <div className="panel">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">{guidance.job.title}</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{guidance.job.description}</p>
              </div>
              <span className="rounded-md bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700 dark:bg-brand-700/20 dark:text-brand-100">
                {guidance.match.percentage}% match
              </span>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <div className="panel">
              <h2 className="mb-4 text-lg font-bold">Skill Gap Analysis</h2>
              <div className="space-y-3">
                {guidance.match.missingSkills.map((skill) => (
                  <div key={skill.name} className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-500/10 dark:text-amber-100">
                    {skill.name} - {skill.requiredProficiency}
                  </div>
                ))}
                {!guidance.match.missingSkills.length && <p className="text-sm text-brand-700">No major gaps for this role.</p>}
              </div>
            </div>

            <div className="panel">
              <h2 className="mb-4 text-lg font-bold">Recommended Courses</h2>
              <div className="space-y-3">
                {guidance.courses.map((course) => (
                  <a key={course._id} href={course.url} target="_blank" rel="noreferrer" className="block rounded-md border border-slate-200 p-3 hover:border-brand-500 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{course.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{course.provider} - {course.skill.name} - {course.duration}</p>
                      </div>
                      <ExternalLink size={16} />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="mb-4 text-lg font-bold">Roadmap</h2>
            <ol className="grid gap-3 md:grid-cols-2">
              {guidance.roadmap.map((step, index) => (
                <li key={step} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                  <span className="text-xs font-bold text-brand-700">STEP {index + 1}</span>
                  <p className="mt-1 font-semibold">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
