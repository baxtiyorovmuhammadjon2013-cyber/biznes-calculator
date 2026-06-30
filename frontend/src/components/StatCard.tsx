interface StatCardProps {
  title: string;
  value: string;
  icon: string;
  color: 'emerald' | 'blue' | 'violet' | 'amber';
  loading?: boolean;
}

const colors = {
  emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-200',
  blue: 'from-blue-500 to-blue-600 shadow-blue-200',
  violet: 'from-violet-500 to-violet-600 shadow-violet-200',
  amber: 'from-amber-500 to-amber-600 shadow-amber-200',
};

export default function StatCard({ title, value, icon, color, loading }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow p-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          {loading ? (
            <div className="h-8 w-40 skeleton rounded mt-2" />
          ) : (
            <p className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">{value}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-xl shadow-lg text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
