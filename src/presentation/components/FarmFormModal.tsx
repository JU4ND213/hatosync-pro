import { useState, type FormEvent } from 'react';
import { Building2, X } from 'lucide-react';
import type { FarmType } from '@domain/entities/Farm';
import type { CreateFarmInput } from '@domain/repositories/IAuthRepository';

interface FarmFormModalProps {
  onClose: () => void;
  onSubmit: (input: CreateFarmInput) => Promise<void>;
}

export function FarmFormModal({ onClose, onSubmit }: FarmFormModalProps) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<FarmType>('lecheria');
  const [dailyGoalLiters, setDailyGoalLiters] = useState('250');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        name,
        location,
        type,
        dailyGoalLiters: Number(dailyGoalLiters) || 0
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la finca.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-emerald-950 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold">Registrar Nueva Finca</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && <p className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nombre de la Finca / Hacienda *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Hacienda La Pradera"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Ubicación</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. Machachi, Pichincha"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Enfoque</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FarmType)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="lecheria">Lechería</option>
                <option value="carne">Carne / Engorde</option>
                <option value="mixta">Doble Propósito</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Meta Diaria (L)
              </label>
              <input
                type="number"
                min="0"
                value={dailyGoalLiters}
                onChange={(e) => setDailyGoalLiters(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
              {saving ? 'Creando...' : 'Guardar Finca'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
