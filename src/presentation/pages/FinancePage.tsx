import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Award, Download, SlidersHorizontal } from 'lucide-react';
import type { Animal } from '@domain/entities/Animal';
import { FinancialService } from '@domain/services/FinancialService';
import { container } from '@infrastructure/di/container';
import { Animal360Modal } from '@presentation/components/Animal360Modal';
import { useHerd } from '@presentation/hooks/useHerd';
import { useAppStore } from '@presentation/store/useAppStore';

export function FinancePage() {
  const navigate = useNavigate();
  const {
    activeFarmId,
    milkPriceUsd,
    baseFeedCostUsd,
    setMilkPriceUsd,
    setBaseFeedCostUsd,
    setQuickPrefill,
    addToast
  } = useAppStore();
  const { animals } = useHerd(activeFarmId);
  const [selected, setSelected] = useState<Animal | null>(null);

  const summary = useMemo(
    () => FinancialService.calculate(animals, milkPriceUsd, baseFeedCostUsd),
    [animals, milkPriceUsd, baseFeedCostUsd]
  );

  const handleExport = () => {
    const csv = FinancialService.exportHerdCsv(animals);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'HatoSyncPro_Inventario_' + new Date().toISOString().split('T')[0] + '.csv';
    link.click();
    URL.revokeObjectURL(url);
    addToast('Archivo CSV descargado correctamente.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Finanzas & Rentabilidad
          </h2>
          <p className="text-sm text-slate-500">
            Simulador en vivo de márgenes por litro y punto de equilibrio del hato.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={animals.length === 0}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <Download className="h-4 w-4" /> Exportar Inventario CSV
        </button>
      </div>

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <SlidersHorizontal className="h-5 w-5 text-emerald-600" /> Simulador de Escenarios
        </h3>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Precio pagado por litro ($ USD)
              </label>
              <span className="text-base font-extrabold text-emerald-700">
                {'$' + milkPriceUsd.toFixed(2) + ' / L'}
              </span>
            </div>
            <input
              type="range"
              min="0.30"
              max="0.90"
              step="0.01"
              value={milkPriceUsd}
              onChange={(e) => setMilkPriceUsd(Number(e.target.value))}
              className="w-full cursor-pointer accent-emerald-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>$0.30</span>
              <span>$0.60</span>
              <span>$0.90</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Costo promedio alimentación diaria ($/vaca)
              </label>
              <span className="text-base font-extrabold text-amber-700">
                {'$' + baseFeedCostUsd.toFixed(2) + ' / día'}
              </span>
            </div>
            <input
              type="range"
              min="2.00"
              max="12.00"
              step="0.10"
              value={baseFeedCostUsd}
              onChange={(e) => setBaseFeedCostUsd(Number(e.target.value))}
              className="w-full cursor-pointer accent-amber-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>$2.00</span>
              <span>$7.00</span>
              <span>$12.00</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 pt-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="text-xs font-semibold text-emerald-800">Ingresos Diarios</div>
            <div className="mt-1 text-xl font-extrabold text-emerald-950">
              {'$' + summary.dailyIncomeUsd.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-100 p-4">
            <div className="text-xs font-semibold text-slate-600">Costos Diarios</div>
            <div className="mt-1 text-xl font-extrabold text-slate-900">
              {'$' + summary.dailyCostUsd.toFixed(2)}
            </div>
          </div>
          <div
            className={
              'rounded-xl border p-4 ' +
              (summary.monthlyProfitUsd >= 0
                ? 'border-blue-200 bg-blue-50'
                : 'border-red-200 bg-red-50')
            }
          >
            <div
              className={
                'text-xs font-semibold ' +
                (summary.monthlyProfitUsd >= 0 ? 'text-blue-800' : 'text-red-800')
              }
            >
              Ganancia Neta Mensual
            </div>
            <div
              className={
                'mt-1 text-xl font-extrabold ' +
                (summary.monthlyProfitUsd >= 0 ? 'text-blue-950' : 'text-red-900')
              }
            >
              {(summary.monthlyProfitUsd >= 0 ? '+' : '') +
                '$' +
                summary.monthlyProfitUsd.toFixed(0)}
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="text-xs font-semibold text-amber-800">Punto de Equilibrio</div>
            <div className="mt-1 text-xl font-extrabold text-amber-950">
              {summary.breakEvenLiters.toFixed(1) + ' L/vaca'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-5 py-3.5">
            <Award className="h-5 w-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-emerald-950">Vacas Más Rentables (Top 3)</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {summary.top3.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">No hay vacas en ordeño registradas aún.</p>
            ) : (
              summary.top3.map((r, i) => (
                <div
                  key={r.animal.id}
                  onClick={() => setSelected(r.animal)}
                  className="flex cursor-pointer items-center justify-between p-4 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-800">
                      {'#' + (i + 1)}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {r.animal.name}{' '}
                        <span className="font-mono text-xs text-slate-500">
                          {r.animal.tagNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {r.animal.dailyProductionLiters.toFixed(1) + ' L/día • ' + r.animal.breed}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-emerald-700">
                      {(r.margin >= 0 ? '+$' : '-$') + Math.abs(r.margin).toFixed(2) + '/d'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {(r.margin >= 0 ? '+$' : '-$') + Math.abs(r.margin * 30).toFixed(0) + '/mes'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-amber-100 bg-amber-50 px-5 py-3.5">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-bold text-amber-950">
              Atención / Bajo Punto de Equilibrio
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {summary.belowBreakEven.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">
                Todas las vacas en ordeño están sobre el umbral óptimo.
              </p>
            ) : (
              summary.belowBreakEven.map((r) => (
                <div
                  key={r.animal.id}
                  onClick={() => setSelected(r.animal)}
                  className="flex cursor-pointer items-center justify-between p-4 hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {r.animal.name}{' '}
                      <span className="font-mono text-xs text-slate-500">
                        {r.animal.tagNumber}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.animal.dailyProductionLiters.toFixed(1) +
                        ' L/día (Equilibrio: ' +
                        summary.breakEvenLiters.toFixed(1) +
                        ' L)'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={
                        'text-sm font-extrabold ' +
                        (r.margin < 0 ? 'text-red-600' : 'text-amber-600')
                      }
                    >
                      {(r.margin >= 0 ? '+$' : '-$') + Math.abs(r.margin).toFixed(2) + '/d'}
                    </div>
                    <div className="text-[11px] text-slate-400">Revisar ración / descarte</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selected && (
        <Animal360Modal
          animal={selected}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setSelected(null);
            navigate('/hato');
          }}
          onDelete={async (a) => {
            if (!activeFarmId) return;
            if (!window.confirm('¿Eliminar a ' + a.name + '?')) return;
            await container.deleteAnimalUseCase.execute(activeFarmId, a.id);
            setSelected(null);
          }}
          onJumpToEvent={(a) => {
            setSelected(null);
            setQuickPrefill({ animalId: a.id, eventType: 'Ordeño' });
            navigate('/registro');
          }}
        />
      )}
    </div>
  );
}
