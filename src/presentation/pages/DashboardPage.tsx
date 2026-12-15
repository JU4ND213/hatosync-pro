import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  Baby,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Layers,
  Plus,
  Radar,
  Scale,
  ShieldAlert,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import type { Animal, FarmAlert } from '@domain/entities/Animal';
import type { DailyMilkPoint } from '@domain/entities/MilkRecord';
import { FinancialService } from '@domain/services/FinancialService';
import { container } from '@infrastructure/di/container';
import { Animal360Modal } from '@presentation/components/Animal360Modal';
import { AnimalFormModal } from '@presentation/components/AnimalFormModal';
import { useHerd } from '@presentation/hooks/useHerd';
import type { LayoutContext } from '@presentation/layouts/MainLayout';
import { useAppStore } from '@presentation/store/useAppStore';

const STATUS_COLORS: Record<string, string> = {
  'En Ordeño': '#059669',
  Preñada: '#2563eb',
  Inseminada: '#6366f1',
  Seca: '#64748b',
  'En Tratamiento': '#dc2626',
  Engorde: '#d97706'
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { activeFarm } = useOutletContext<LayoutContext>();
  const { activeFarmId, milkPriceUsd, baseFeedCostUsd, setQuickPrefill, addToast } = useAppStore();
  const { animals, alerts, loading, error } = useHerd(activeFarmId);
  const [history, setHistory] = useState<DailyMilkPoint[]>([]);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);

  const isBeefFarm = activeFarm?.type === 'carne';
  const dailyGoal = activeFarm?.dailyGoalLiters ?? 250;

  const milkingCows = animals.filter((a) => a.type === 'Leche' && a.dailyProductionLiters > 0);
  const totalMilk = milkingCows.reduce((s, a) => s + a.dailyProductionLiters, 0);
  const avgMilk = milkingCows.length ? totalMilk / milkingCows.length : 0;
  const pregnantCount = animals.filter((a) => a.status === 'Preñada' || a.status === 'Seca').length;
  const reproRate = animals.length ? Math.round((pregnantCount / animals.length) * 100) : 0;
  const avgWeight = animals.length
    ? Math.round(animals.reduce((s, a) => s + a.weightKg, 0) / animals.length)
    : 0;
  const withdrawalCount = animals.filter((a) => a.withdrawalDays > 0).length;

  const finance = useMemo(
    () => FinancialService.calculate(animals, milkPriceUsd, baseFeedCostUsd),
    [animals, milkPriceUsd, baseFeedCostUsd]
  );

  const distributionData = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of animals) {
      map.set(a.status, (map.get(a.status) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] ?? '#94a3b8'
    }));
  }, [animals]);

  useEffect(() => {
    if (!activeFarmId) return;
    container.getMilkHistoryUseCase
      .execute(activeFarmId)
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [activeFarmId, totalMilk]);

  const handleAlertAction = (al: FarmAlert) => {
    if (al.actionType === 'openModal') {
      const found = animals.find((a) => a.id === al.animalId);
      if (found) setSelectedAnimal(found);
      return;
    }
    setQuickPrefill({
      animalId: al.animalId,
      eventType: al.actionType === 'quickHealth' ? 'Salud / Tratamiento' : 'Celo / Inseminación'
    });
    navigate('/registro');
  };

  if (loading) return <p className="text-sm text-slate-500">Sincronizando hato desde Firestore...</p>;
  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard Ejecutivo
          </h2>
          <p className="text-sm text-slate-500">
            Resumen operativo en tiempo real y alertas tempranas IA.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/hato')}
            className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ver Hato ({animals.length})
          </button>
          <button
            onClick={() => navigate('/registro')}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Registro Rápido
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <div className="farmer-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{isBeefFarm ? 'PESO PROMEDIO' : 'PRODUCCIÓN HOY'}</span>
            <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
              {isBeefFarm ? <Scale className="h-4 w-4" /> : <Droplets className="h-4 w-4" />}
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {isBeefFarm ? avgWeight + ' kg' : totalMilk.toFixed(1) + ' L'}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-700">
            {isBeefFarm ? 'Promedio del hato' : avgMilk.toFixed(1) + ' L / vaca en ordeño'}
          </div>
        </div>

        <div className="farmer-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>TASA PREÑEZ</span>
            <span className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
              <HeartPulse className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{reproRate}%</div>
          <div className="mt-1 text-xs font-medium text-blue-700">
            {pregnantCount} preñadas / secas
          </div>
        </div>

        <div className="farmer-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>ALERTAS / RETIRO</span>
            <span
              className={
                'rounded-lg p-1.5 ' +
                (alerts.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600')
              }
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div
            className={
              'text-2xl font-extrabold ' +
              (alerts.length > 0 ? 'text-amber-600' : 'text-emerald-600')
            }
          >
            {alerts.length}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            {withdrawalCount} en retiro sanitario
          </div>
        </div>

        <div className="farmer-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>RENTABILIDAD NETA</span>
            <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div
            className={
              'text-2xl font-extrabold ' +
              (finance.dailyProfitUsd >= 0 ? 'text-emerald-700' : 'text-red-600')
            }
          >
            {(finance.dailyProfitUsd >= 0 ? '+' : '') + '$' + finance.dailyProfitUsd.toFixed(2)}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            {'Margen: $' + finance.marginPerLiterUsd.toFixed(2) + ' / L'}
          </div>
        </div>

        <div className="farmer-card col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-1">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>HATO ACTIVO</span>
            <span className="rounded-lg bg-slate-100 p-1.5 text-slate-700">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{animals.length}</div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            {milkingCows.length} en ordeño activo
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Curva Real de Producción Lechera vs Meta
            </h3>
            <p className="text-xs text-slate-500">Meta diaria configurada: {dailyGoal} L/día</p>
          </div>
          {history.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-slate-700">Sin ordeños registrados aún</p>
              <p className="mt-1 text-xs text-slate-500">
                Registra animales en Hato y carga tu primer ordeño en Registro Rápido.
              </p>
              <button
                onClick={() => navigate('/hato')}
                className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Ir a Hato y registrar animales
              </button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <ReferenceLine y={dailyGoal} stroke="#f59e0b" strokeDasharray="6 6" />
                  <Area
                    type="monotone"
                    dataKey="liters"
                    name="Litros"
                    stroke="#059669"
                    fill="#a7f3d0"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Distribución del Hato</h3>
          <p className="mb-3 text-xs text-slate-500">Por estado reproductivo y productivo</p>
          {distributionData.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-xs text-slate-400">
              Agrega animales para ver la distribución.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {distributionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-950 to-emerald-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
              <Radar className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold">Radar Predictivo IA (Alertas Tempranas)</h3>
              <p className="text-xs text-emerald-200/80">
                Detección automática de anomalías sanitarias y reproductivas
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-emerald-200">
            {alerts.length} activas
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {alerts.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-emerald-500" />
              <p className="font-semibold text-slate-700">¡Todo bajo control!</p>
              <p className="mt-1 text-xs">No se detectan alertas críticas en este hato.</p>
            </div>
          ) : (
            alerts.map((al) => {
              const badgeStyle =
                al.severity === 'high'
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : al.severity === 'medium'
                    ? 'border-amber-200 bg-amber-50 text-amber-600'
                    : 'border-blue-200 bg-blue-50 text-blue-600';
              const Icon =
                al.category === 'health'
                  ? ShieldAlert
                  : al.category === 'production'
                    ? TrendingDown
                    : al.severity === 'info'
                      ? Baby
                      : HeartPulse;

              return (
                <div
                  key={al.id}
                  className="flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="flex items-start gap-3">
                    <div className={'mt-0.5 shrink-0 rounded-xl border p-2 ' + badgeStyle}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{al.title}</h4>
                      <p className="mt-0.5 text-xs text-slate-600">{al.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAlertAction(al)}
                    className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    {al.actionLabel}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selectedAnimal && (
        <Animal360Modal
          animal={selectedAnimal}
          onClose={() => setSelectedAnimal(null)}
          onEdit={(a) => {
            setSelectedAnimal(null);
            setEditingAnimal(a);
          }}
          onDelete={async (a) => {
            if (!activeFarmId) return;
            if (!window.confirm('¿Eliminar a ' + a.name + ' permanentemente?')) return;
            await container.deleteAnimalUseCase.execute(activeFarmId, a.id);
            setSelectedAnimal(null);
            addToast('Animal eliminado de Firestore.', 'info');
          }}
          onJumpToEvent={(a) => {
            setSelectedAnimal(null);
            setQuickPrefill({ animalId: a.id, eventType: 'Ordeño' });
            navigate('/registro');
          }}
        />
      )}

      {editingAnimal && activeFarmId && (
        <AnimalFormModal
          farmId={activeFarmId}
          initial={editingAnimal}
          onClose={() => setEditingAnimal(null)}
          onSubmit={async (data) => {
            await container.saveAnimalUseCase.execute(data);
            addToast('Ficha de ' + data.name + ' actualizada.');
          }}
        />
      )}
    </div>
  );
}
