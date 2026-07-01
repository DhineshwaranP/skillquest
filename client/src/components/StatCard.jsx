export function StatCard({ label, value, icon: Icon, tone = "brand" }) {
  const tones = {
    brand: "bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-100",
    sky: "bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-100",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-100"
  };

  return (
    <div className="panel flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">{value}</p>
      </div>
      {Icon && (
        <span className={`rounded-md p-3 ${tones[tone]}`}>
          <Icon size={22} />
        </span>
      )}
    </div>
  );
}
