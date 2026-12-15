import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { Animal } from '@domain/entities/Animal';
import type { ActionCategory, QuickActionKind } from '@domain/services/ActionListService';
import { container } from '@infrastructure/di/container';
import { Animal360Modal } from '@presentation/components/Animal360Modal';
import { useHerd } from '@presentation/hooks/useHerd';
import { useAppStore } from '@presentation/store/useAppStore';

const CATEGORIES: Array<'Todas' | ActionCategory> = [
  'Todas',
  'Celos / Inseminar',
  'Chequeo Preñez',
  'Secado',
  'Partos',
  'Revisión Veterinaria / Retiro'
];

export function ActionListsPage() {
  const navigate = useNavigate();
  const { activeFarmId, addToast, setQuickPrefill } = useAppStore();
  const { actions } = useHerd(activeFarmId);
  const [filter, setFilter] = useState<'Todas' | ActionCategory>('Todas');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);

  const filtered = filter === 'Todas' ? actions : actions.filter((i) => i.category === filter);

  const runQuickAction = async (animal: Animal, kind: QuickActionKind) => {
    setBusyId(animal.id);
    try {
      if (kind === 'inseminar') {
        await container.logAnimalEventUseCase.execute([animal], 'Celo / Inseminación', {
          bull: 'Servicio rápido desde Lista de Acción'
        });
        addToast('Inseminación registrada para ' + animal.name);
      } else if (kind === 'confirmarPrenez') {
        await container.logAnimalEventUseCase.execute([animal], 'Chequeo de Preñez', {
          pregnancyResult: 'Positivo',
          gestationDays: animal.daysSinceIA || 40
        });
        addToast('Preñez confirmada para ' + animal.name);
      } else if (kind === 'secar') {
        await container.logAnimalEventUseCase.execute([animal], 'Secado', {
          dryProtocol: 'Sellador intramamario'
        });
        addToast('Secado aplicado a ' + animal.name);
      } else if (kind === 'parto') {
        await container.logAnimalEventUseCase.execute([animal], 'Parto', {
          calfSex: 'Hembra',
          calvingEase: 'Normal'
        });
        addToast('Parto registrado para ' + animal.name);
      } else if (kind === 'altaMedica') {
        await container.logAnimalEventUseCase.execute([animal], 'Alta Médica', {});
        addToast('Alta veterinaria otorgada a ' + animal.name);
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Error ejecutando acción', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Listas de Acción Diaria
        </h2>
        <p className="text-sm text-slate-500">
          Tareas prioritarias generadas automáticamente desde tus datos reales de Firestore.
        </p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'Todas' ? actions.length : actions.filter((i) => i.category === cat).length;
          const active = filter === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={
                'flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ' +
                (active
                  ? 'border-emerald-900 bg-emerald-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')
              }
            >
              <span>{cat}</span>
              <span
                className={
                  'rounded-full px-1.5 py-0.5 text-[10px] ' +
                  (active ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600')
                }
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            <CheckCircle2 className="mx-auto mb-2 h-12 w-12 text-emerald-500" />
            <p className="font-bold text-slate-800">Sin tareas pendientes en esta categoría</p>
            <p className="mt-1 text-xs">Tu hato está al día.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="farmer-card flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:px-5"
              >
                <div
                  onClick={() => setSelectedAnimal(item.animal)}
                  className="flex cursor-pointer items-start gap-3.5 sm:items-center"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 font-mono text-xs font-bold text-slate-700">
                    {item.animal.tagNumber.slice(-4)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{item.animal.name}</span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.animal.tagNumber}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{item.reason}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    {item.daysPending > 0 ? '+' + item.daysPending + 'd' : 'Hoy'}
                  </span>
                  <button
                    disabled={busyId === item.animal.id}
                    onClick={() => runQuickAction(item.animal, item.quickAction)}
                    className={
                      'rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition disabled:opacity-50 ' +
                      item.btnStyle
                    }
                  >
                    {busyId === item.animal.id ? 'Guardando...' : item.btnLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedAnimal && (
        <Animal360Modal
          animal={selectedAnimal}
          onClose={() => setSelectedAnimal(null)}
          onEdit={() => {
            setSelectedAnimal(null);
            navigate('/hato');
          }}
          onDelete={async (a) => {
            if (!activeFarmId) return;
            if (!window.confirm('¿Eliminar a ' + a.name + '?')) return;
            await container.deleteAnimalUseCase.execute(activeFarmId, a.id);
            setSelectedAnimal(null);
          }}
          onJumpToEvent={(a) => {
            setSelectedAnimal(null);
            setQuickPrefill({ animalId: a.id, eventType: 'Ordeño' });
            navigate('/registro');
          }}
        />
      )}
    </div>
  );
}
