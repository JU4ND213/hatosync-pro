import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRightLeft,
  Baby,
  Droplets,
  HeartPulse,
  Moon,
  Save,
  Scale,
  Stethoscope,
  Syringe
} from 'lucide-react';
import type { EventType } from '@domain/entities/Animal';
import type { AnimalEventPayload } from '@application/animal/LogAnimalEventUseCase';
import { container } from '@infrastructure/di/container';
import { useHerd } from '@presentation/hooks/useHerd';
import { useAppStore } from '@presentation/store/useAppStore';

const QUICK_EVENTS: Array<{ id: EventType; icon: typeof Droplets; color: string }> = [
  { id: 'Ordeño', icon: Droplets, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  {
    id: 'Celo / Inseminación',
    icon: HeartPulse,
    color: 'text-blue-600 bg-blue-50 border-blue-200'
  },
  {
    id: 'Chequeo de Preñez',
    icon: Stethoscope,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200'
  },
  { id: 'Parto', icon: Baby, color: 'text-pink-600 bg-pink-50 border-pink-200' },
  {
    id: 'Salud / Tratamiento',
    icon: Syringe,
    color: 'text-red-600 bg-red-50 border-red-200'
  },
  { id: 'Secado', icon: Moon, color: 'text-slate-600 bg-slate-100 border-slate-200' },
  { id: 'Pesaje / CC', icon: Scale, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  {
    id: 'Cambio de Lote',
    icon: ArrowRightLeft,
    color: 'text-teal-600 bg-teal-50 border-teal-200'
  }
];

export function QuickLogPage() {
  const { activeFarmId, quickPrefill, setQuickPrefill, addToast } = useAppStore();
  const { animals } = useHerd(activeFarmId);

  const [mode, setMode] = useState<'individual' | 'batch'>('individual');
  const [eventType, setEventType] = useState<EventType>(quickPrefill?.eventType ?? 'Ordeño');
  const [animalId, setAnimalId] = useState<string>(quickPrefill?.animalId ?? '');
  const [batchIds, setBatchIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [liters, setLiters] = useState('28.0');
  const [session, setSession] = useState('Total Diario');
  const [bull, setBull] = useState('');
  const [technician, setTechnician] = useState('');
  const [pregnancyResult, setPregnancyResult] = useState<'Positivo' | 'Negativo'>('Positivo');
  const [gestationDays, setGestationDays] = useState('45');
  const [calfSex, setCalfSex] = useState('Hembra');
  const [calvingEase, setCalvingEase] = useState('Normal (Sin asistencia)');
  const [treatment, setTreatment] = useState('');
  const [withdrawalDays, setWithdrawalDays] = useState('5');
  const [dryProtocol, setDryProtocol] = useState('Sellador interno + Antibiótico de secado');
  const [weightKg, setWeightKg] = useState('560');
  const [bodyCondition, setBodyCondition] = useState('3.5');
  const [newLot, setNewLot] = useState('Lote Alta Producción');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (quickPrefill) {
      setAnimalId(quickPrefill.animalId);
      setEventType(quickPrefill.eventType);
      setMode('individual');
      setQuickPrefill(null);
    }
  }, [quickPrefill, setQuickPrefill]);

  useEffect(() => {
    if (!animalId && animals.length > 0) {
      setAnimalId(animals[0].id);
    }
  }, [animals, animalId]);

  const toggleBatchId = (id: string) => {
    setBatchIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAllBatch = () => {
    if (batchIds.length === animals.length) {
      setBatchIds([]);
    } else {
      setBatchIds(animals.map((a) => a.id));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetAnimals =
      mode === 'individual'
        ? animals.filter((a) => a.id === animalId)
        : animals.filter((a) => batchIds.includes(a.id));

    if (targetAnimals.length === 0) {
      addToast('Selecciona al menos un animal para registrar el evento.', 'warning');
      return;
    }

    const payload: AnimalEventPayload = {
      liters: Number(liters) || 0,
      session,
      bull,
      technician,
      pregnancyResult,
      gestationDays: Number(gestationDays) || 45,
      calfSex,
      calvingEase,
      treatment,
      withdrawalDays: Number(withdrawalDays) || 0,
      dryProtocol,
      weightKg: Number(weightKg) || 500,
      bodyCondition: Number(bodyCondition) || 3.5,
      newLot,
      notes
    };

    setSaving(true);
    try {
      await container.logAnimalEventUseCase.execute(targetAnimals, eventType, payload);
      addToast(
        eventType +
          ' guardado en Firestore para ' +
          targetAnimals.length +
          ' animal' +
          (targetAnimals.length > 1 ? 'es' : '') +
          '.'
      );
      setNotes('');
      setBatchIds([]);
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Error guardando evento', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Registro Rápido de Campo
          </h2>
          <p className="text-sm text-slate-500">
            Registra eventos individuales o masivos sincronizados al instante con Firestore.
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl bg-slate-200/80 p-1">
          <button
            type="button"
            onClick={() => setMode('individual')}
            className={
              'rounded-lg px-4 py-2 text-xs font-bold transition ' +
              (mode === 'individual' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600')
            }
          >
            Individual
          </button>
          <button
            type="button"
            onClick={() => setMode('batch')}
            className={
              'rounded-lg px-4 py-2 text-xs font-bold transition ' +
              (mode === 'batch' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600')
            }
          >
            Por Lote (Batch)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {QUICK_EVENTS.map(({ id, icon: Icon, color }) => {
          const selected = eventType === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setEventType(id)}
              className={
                'flex flex-col justify-between gap-2 rounded-2xl border-2 p-3.5 text-left transition ' +
                (selected
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300')
              }
            >
              <div className={'flex h-9 w-9 items-center justify-center rounded-xl border ' + color}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs leading-tight font-bold text-slate-800 sm:text-sm">
                {id}
              </span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Detalles: <span className="text-emerald-700">{eventType}</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            {mode === 'batch' ? 'Modo Masivo (' + batchIds.length + ' sel.)' : 'Modo Individual'}
          </span>
        </div>

        {animals.length === 0 ? (
          <p className="rounded-xl bg-amber-50 p-4 text-xs font-medium text-amber-800">
            Primero registra al menos un animal en la pestaña "Hato y Ficha 360°".
          </p>
        ) : mode === 'individual' ? (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Seleccionar Animal *
            </label>
            <select
              required
              value={animalId}
              onChange={(e) => setAnimalId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tagNumber} — {a.name} ({a.breed} | {a.status})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Seleccionar Animales del Lote *
              </label>
              <button
                type="button"
                onClick={toggleAllBatch}
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                {batchIds.length === animals.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
              </button>
            </div>
            <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2 sm:grid-cols-2">
              {animals.map((a) => (
                <label
                  key={a.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2 hover:border-emerald-400"
                >
                  <input
                    type="checkbox"
                    checked={batchIds.includes(a.id)}
                    onChange={() => toggleBatchId(a.id)}
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    {a.tagNumber} - {a.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {eventType === 'Ordeño' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Litros Ordeñados (L) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={liters}
                  onChange={(e) => setLiters(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Turno</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option>Total Diario</option>
                  <option>Ordeño Mañana</option>
                  <option>Ordeño Tarde</option>
                </select>
              </div>
            </>
          )}

          {eventType === 'Celo / Inseminación' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Toro / Código Semen *
                </label>
                <input
                  required
                  value={bull}
                  onChange={(e) => setBull(e.target.value)}
                  placeholder="Ej. TORO-SUPREMO H99"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Inseminador</label>
                <input
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  placeholder="Ej. Dr. Carlos Méndez"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          {eventType === 'Chequeo de Preñez' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Resultado *</label>
                <select
                  value={pregnancyResult}
                  onChange={(e) => setPregnancyResult(e.target.value as 'Positivo' | 'Negativo')}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                >
                  <option value="Positivo">Positivo (Preñada)</option>
                  <option value="Negativo">Negativo (Vacía)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Días de Gestación Est.
                </label>
                <input
                  type="number"
                  min="25"
                  max="280"
                  value={gestationDays}
                  onChange={(e) => setGestationDays(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          {eventType === 'Parto' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sexo de la Cría
                </label>
                <select
                  value={calfSex}
                  onChange={(e) => setCalfSex(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option>Hembra</option>
                  <option>Macho</option>
                  <option>Gemelos</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Facilidad de Parto
                </label>
                <select
                  value={calvingEase}
                  onChange={(e) => setCalvingEase(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option>Normal (Sin asistencia)</option>
                  <option>Asistencia leve</option>
                  <option>Distocia / Veterinario</option>
                </select>
              </div>
            </>
          )}

          {eventType === 'Salud / Tratamiento' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Diagnóstico / Medicamento *
                </label>
                <input
                  required
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  placeholder="Ej. Mastitis - Cefalexina"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-red-700">
                  Días de Retiro Leche/Carne *
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  required
                  value={withdrawalDays}
                  onChange={(e) => setWithdrawalDays(e.target.value)}
                  className="w-full rounded-xl border border-red-300 bg-red-50/40 px-3.5 py-2.5 text-sm font-bold text-red-800"
                />
              </div>
            </>
          )}

          {eventType === 'Secado' && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Protocolo de Secado
              </label>
              <input
                value={dryProtocol}
                onChange={(e) => setDryProtocol(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          {eventType === 'Pesaje / CC' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Peso (kg) *</label>
                <input
                  type="number"
                  min="30"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Condición Corporal (1.0 - 5.0) *
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="1"
                  max="5"
                  required
                  value={bodyCondition}
                  onChange={(e) => setBodyCondition(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          {eventType === 'Cambio de Lote' && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nuevo Lote / Corral *
              </label>
              <select
                value={newLot}
                onChange={(e) => setNewLot(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              >
                <option>Lote Alta Producción</option>
                <option>Lote Media Producción</option>
                <option>Lote Baja Producción</option>
                <option>Corral Maternidad</option>
                <option>Corral Enfermería</option>
                <option>Potrero Engorde 1</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Observaciones (Opcional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas adicionales de campo..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving || animals.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          {saving ? 'Guardando en Firestore...' : 'Guardar Registro'}
        </button>
      </form>
    </div>
  );
}
