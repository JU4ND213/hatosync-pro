import { useState, type FormEvent } from 'react';
import { PlusCircle, X } from 'lucide-react';
import type { Animal, AnimalStatus, AnimalType } from '@domain/entities/Animal';
import type { SaveAnimalInput } from '@application/animal/SaveAnimalUseCase';

interface AnimalFormModalProps {
  farmId: string;
  initial?: Animal | null;
  onClose: () => void;
  onSubmit: (data: SaveAnimalInput) => Promise<void>;
}

export function AnimalFormModal({ farmId, initial, onClose, onSubmit }: AnimalFormModalProps) {
  const [tagNumber, setTagNumber] = useState(initial?.tagNumber ?? '');
  const [rfidCode, setRfidCode] = useState(initial?.rfidCode ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<AnimalType>(initial?.type ?? 'Leche');
  const [breed, setBreed] = useState(initial?.breed ?? 'Holstein');
  const [lot, setLot] = useState(initial?.lot ?? 'Lote Alta Producción');
  const [status, setStatus] = useState<AnimalStatus>(initial?.status ?? 'En Ordeño');
  const [dailyProductionLiters, setDailyProductionLiters] = useState(
    String(initial?.dailyProductionLiters ?? 24)
  );
  const [weightKg, setWeightKg] = useState(String(initial?.weightKg ?? 540));
  const [bodyCondition, setBodyCondition] = useState(String(initial?.bodyCondition ?? 3.5));
  const [calvings, setCalvings] = useState(String(initial?.calvings ?? 1));
  const [del, setDel] = useState(String(initial?.del ?? 30));
  const [gestationDays, setGestationDays] = useState(String(initial?.gestationDays ?? 0));
  const [withdrawalDays, setWithdrawalDays] = useState(String(initial?.withdrawalDays ?? 0));
  const [dailyFeedCostUsd, setDailyFeedCostUsd] = useState(
    String(initial?.dailyFeedCostUsd ?? 6.4)
  );
  const [sire, setSire] = useState(initial?.sire ?? '');
  const [dam, setDam] = useState(initial?.dam ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        id: initial?.id,
        farmId,
        tagNumber,
        rfidCode,
        name,
        type,
        breed,
        lot,
        status,
        calvings: Number(calvings) || 0,
        del: Number(del) || 0,
        dailyProductionLiters: Number(dailyProductionLiters) || 0,
        weightKg: Number(weightKg) || 500,
        bodyCondition: Number(bodyCondition) || 3.5,
        withdrawalDays: Number(withdrawalDays) || 0,
        gestationDays: Number(gestationDays) || 0,
        sire,
        dam,
        dailyFeedCostUsd: Number(dailyFeedCostUsd) || 0,
        existing: initial
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando en Firestore');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-sm">
      <div className="my-4 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-emerald-950 px-5 py-4 text-white">
          <h3 className="flex items-center gap-2 text-base font-bold">
            <PlusCircle className="h-5 w-5 text-emerald-400" />
            {initial ? 'Editar Animal — ' + initial.name : 'Registrar Nuevo Animal'}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[82vh] space-y-4 overflow-y-auto p-5">
          {error && <p className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Arete / ID *</label>
              <input
                required
                value={tagNumber}
                onChange={(e) => setTagNumber(e.target.value)}
                placeholder="Ej. EC-0201"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Aurora"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Código RFID</label>
              <input
                value={rfidCode}
                onChange={(e) => setRfidCode(e.target.value)}
                placeholder="982000412000201"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tipo *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AnimalType)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Leche">Leche</option>
                <option value="Carne">Carne</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Raza *</label>
              <select
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Holstein">Holstein</option>
                <option value="Jersey">Jersey</option>
                <option value="Pardo Suizo">Pardo Suizo</option>
                <option value="Angus">Angus</option>
                <option value="Brahman">Brahman</option>
                <option value="Mestizo">Mestizo</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Lote / Corral</label>
              <input
                value={lot}
                onChange={(e) => setLot(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Estado Actual</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AnimalStatus)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="En Ordeño">En Ordeño</option>
                <option value="Preñada">Preñada</option>
                <option value="Inseminada">Inseminada</option>
                <option value="Seca">Seca</option>
                <option value="En Tratamiento">En Tratamiento</option>
                <option value="Engorde">Engorde (Carne)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Producción Diaria (L)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={dailyProductionLiters}
                onChange={(e) => setDailyProductionLiters(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Peso Actual (kg)</label>
              <input
                type="number"
                min="20"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Condición Corporal (1-5)
              </label>
              <input
                type="number"
                step="0.25"
                min="1"
                max="5"
                value={bodyCondition}
                onChange={(e) => setBodyCondition(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Días en Leche (DEL)
              </label>
              <input
                type="number"
                min="0"
                value={del}
                onChange={(e) => setDel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Partos</label>
              <input
                type="number"
                min="0"
                value={calvings}
                onChange={(e) => setCalvings(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Días de Gestación
              </label>
              <input
                type="number"
                min="0"
                max="290"
                value={gestationDays}
                onChange={(e) => setGestationDays(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Días de Retiro Sanitario
              </label>
              <input
                type="number"
                min="0"
                value={withdrawalDays}
                onChange={(e) => setWithdrawalDays(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Costo Diario (USD)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={dailyFeedCostUsd}
                onChange={(e) => setDailyFeedCostUsd(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Padre (Toro)</label>
              <input
                value={sire}
                onChange={(e) => setSire(e.target.value)}
                placeholder="Ej. TORO-TITÁN 404"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Madre</label>
              <input
                value={dam}
                onChange={(e) => setDam(e.target.value)}
                placeholder="Ej. EC-0045 (Brisa)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar en Firestore'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
