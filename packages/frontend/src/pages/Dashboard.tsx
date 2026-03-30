import { useStats } from '../hooks/useComuneros';
import { Users, UserCheck, UserX, MapPin, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Comuneros" value={stats.totalComuneros} icon={Users} color="text-primary-500" bg="bg-primary-50" />
        <StatCard label="Activos" value={stats.activeComuneros} icon={UserCheck} color="text-green-600" bg="bg-green-50" />
        <StatCard label="Inactivos" value={stats.inactiveComuneros} icon={UserX} color="text-red-500" bg="bg-red-50" />
        <StatCard label="Territorios" value={stats.byTerritory.length} icon={MapPin} color="text-blue-500" bg="bg-blue-50" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Por Genero</h2>
          <div className="space-y-3">
            <GenderBar label="Masculino" count={stats.byGender.MASCULINO} total={stats.totalComuneros} />
            <GenderBar label="Femenino" count={stats.byGender.FEMENINO} total={stats.totalComuneros} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Por Territorio</h2>
          <div className="space-y-3">
            {stats.byTerritory.map((t) => (
              <div key={t.territoryId} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin size={14} className="text-primary-400 shrink-0" />
                  <span className="text-sm text-gray-600 truncate">{t.territoryName}</span>
                </div>
                <span className="text-sm font-semibold text-primary-600 ml-2">{t.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg }: { label: string; value: number; icon: React.ElementType; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{label}</p>
        <div className={`p-2 rounded-lg ${bg}`}>
          <Icon size={18} className={color} />
        </div>
      </div>
      <span className="text-3xl font-bold text-gray-800">{value}</span>
    </div>
  );
}

function GenderBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{count} ({pct.toFixed(0)}%)</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
