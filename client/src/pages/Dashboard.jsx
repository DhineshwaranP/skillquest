import { BarChart3, Briefcase, Gauge, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import "../utils/chartSetup";
import { api } from "../api/client";
import { StatCard } from "../components/StatCard";

export function Dashboard() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    api.get("/dashboard/student").then(({ data }) => setDashboard(data));
  }, []);

  if (!dashboard) return <p>Loading dashboard...</p>;

  const categoryData = {
    labels: dashboard.categoryCounts.map((item) => item.category),
    datasets: [{ data: dashboard.categoryCounts.map((item) => item.count), backgroundColor: ["#15b985", "#0ea5e9", "#f59e0b", "#f43f5e"] }]
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Skills" value={dashboard.totalSkills} icon={Wrench} />
        <StatCard label="Skill Completion" value={`${dashboard.completionPercentage}%`} icon={Gauge} tone="sky" />
        <StatCard label="Average Progress" value={`${dashboard.averageProgress}%`} icon={BarChart3} tone="amber" />
        <StatCard label="Best Job Match" value={`${dashboard.bestJobMatch}%`} icon={Briefcase} tone="rose" />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <h2 className="mb-4 text-lg font-bold">Skill Categories</h2>
          <div className="h-72"><Doughnut data={categoryData} options={{ maintainAspectRatio: false }} /></div>
        </div>
        <div className="panel">
          <h2 className="mb-4 text-lg font-bold">Recommended Career Paths</h2>
          {dashboard.recommendedCareerPaths.length ? (
            <Bar
              data={{
                labels: dashboard.recommendedCareerPaths.map((item) => item.job.title),
                datasets: [{ label: "Match %", data: dashboard.recommendedCareerPaths.map((item) => item.matchPercentage), backgroundColor: "#15b985" }]
              }}
              options={{ maintainAspectRatio: false, scales: { y: { max: 100 } } }}
            />
          ) : (
            <p className="text-sm text-slate-500">Run job matching to populate recommendations.</p>
          )}
        </div>
      </section>
    </div>
  );
}
