import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ScanLine, Search, ShieldAlert } from 'lucide-react';
import type { Animal } from '@domain/entities/Animal';
import { container } from '@infrastructure/di/container';
import { Animal360Modal } from '@presentation/components/Animal360Modal';
import { AnimalFormModal } from '@presentation/components/AnimalFormModal';
import { useHerd } from '@presentation/hooks/useHerd';
import { useAppStore } from '@presentation/store/useAppStore';

const STATUS_BADGE: Record<string, string> = {
  'En Ordeño': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Preñada: 'bg-blue-100 text-blue-800 border-blue-200',
  Inseminada: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Seca: 'bg-slate-200 text-slate-700 border-slate-300',
  'En Tratamiento': 'bg-red-100 text-red-800 border-red-200',
  Engorde: 'bg-amber-100 text-amber-800 border-amber-200'
};

export function HerdPage() {
  const navigate = useNavigate();
  const { activeFarmId, addToast, setQuickPrefill } = useAppStore();
  const { animals, loading } = useHerd(activeFarmId);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [typeFilter, setTypeFilter] = useState('Todos');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Animal | null>(null);
  const [selected, setSelected] = useState<Animal | null>(null);

  useEffect(() => {
    return container.rfidScanner.startListening((code) => {
      setSearch(code);
      const exact = animals.find(
        (a) =>
          a.rfidCode?.toLowerCase() === code.toLowerCase() ||
          a.tagNumber.toLowerCase() === code.toLowerCase()
      );
      if (exact) {
        setSelected(exact);
        addToast('RFID detectado: ' + exact.name + ' (' + exact.tagNumber + ')', 'info');
      } else {
        addToast('Código RFID leído: ' + code, 'info');
      }
    });
  }, [animals, addToast]);

  const filtered = animals.filter((a) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.tagNumber.toLowerCase().includes(q) ||
      a.breed.toLowerCase().includes(q) ||
      a.lot.toLowerCase().includes(q) ||
      (a.rfidCode?.toLowerCase().includes(q) ?? false);
    const matchesStatus = statusFilter === 'Todos' || a.status === statusFilter;
    const matchesType = typeFilter === 'Todos' || a.type === typeFilter;
    return matchesQuery && matchesStatus && matchesType;
  });

  if (!activeFarmId) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Hato y Ficha 360°
          </h2>
          <p className="text-sm text-slate-500">
            Haz clic en cualquier animal para ver su curva, genealogía, rentabilidad o editarlo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-blue-700">
            <ScanLine className="h-4 w-4" /> Lector RFID HID Listo
          </span>
          <button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Nuevo Animal
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por Arete, RFID, nombre, raza o lote..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-4 pl-10 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 md:w-auto"
          >
            <option value="Todos">Todos los estados</option>
            <option value="En Ordeño">En Ordeño</option>
            <option value="Preñada">Preñada</option>
            <option value="Inseminada">Inseminada</option>
            <option value="Seca">Seca</option>
            <option value="En Tratamiento">En Tratamiento</option>
            <option value="Engorde">Engorde</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 md:w-auto"
          >
            <option value="Todos">Tipo: Todos</option>
            <option value="Leche">Leche</option>
            <option value="Carne">Carne</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Cargando inventario desde Firestore...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          <p className="font-bold text-slate-700">No hay animales en esta vista</p>
          <p className="mt-1 text-xs">
            Pulsa "Nuevo Animal" para comenzar a registrar tu inventario real.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <div
              key={a.id}
              onClick={() => setSelected(a)}
              className="farmer-card flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900">{a.name}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                      {a.tagNumber}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {a.breed} • {a.lot}
                  </p>
                </div>
                <span
                  className={
                    'rounded-full border px-2.5 py-1 text-[11px] font-bold ' +
                    (STATUS_BADGE[a.status] ?? 'border-slate-200 bg-slate-100 text-slate-700')
                  }
                >
                  {a.status}
                </span>
              </div>

              {a.withdrawalDays > 0 && (
                <div className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                  <ShieldAlert className="h-4 w-4 shrink-0" /> Retiro activo: {a.withdrawalDays}{' '}
                  días
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-2 text-center">
                <div className="rounded-xl bg-slate-50 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">
                    {a.type === 'Leche' ? 'LECHE/DÍA' : 'PESO'}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {a.type === 'Leche'
                      ? a.dailyProductionLiters.toFixed(1) + ' L'
                      : a.weightKg + ' kg'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">
                    {a.type === 'Leche' ? 'DEL' : 'CC'}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {a.type === 'Leche' ? a.del + ' d' : a.bodyCondition.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">PARTOS</div>
                  <div className="text-sm font-extrabold text-slate-900">{a.calvings}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <AnimalFormModal
          farmId={activeFarmId}
          initial={editing}
          onClose={() => setFormOpen(false)}
          onSubmit={async (data) => {
            await container.saveAnimalUseCase.execute(data);
            addToast(
              editing
                ? 'Animal ' + data.name + ' actualizado en Firestore.'
                : 'Animal ' + data.name + ' registrado en Firestore.'
            );
          }}
        />
      )}

      {selected && (
        <Animal360Modal
          animal={animals.find((x) => x.id === selected.id) ?? selected}
          onClose={() => setSelected(null)}
          onEdit={(a) => {
            setSelected(null);
            setEditing(a);
            setFormOpen(true);
          }}
          onDelete={async (a) => {
            if (!window.confirm('¿Eliminar a ' + a.name + ' permanentemente de Firestore?')) return;
            await container.deleteAnimalUseCase.execute(activeFarmId, a.id);
            setSelected(null);
            addToast('Animal ' + a.name + ' eliminado.', 'info');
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
