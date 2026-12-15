import { useState } from 'react';
import { Pencil, PlusCircle, ShieldAlert, Trash2, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Animal } from '@domain/entities/Animal';
import { useAppStore } from '@presentation/store/useAppStore';

interface Animal360ModalProps {
  animal: Animal;
  onClose: () => void;
  onEdit: (animal: Animal) => void;
  onDelete: (animal: Animal) => void;
  onJumpToEvent: (animal: Animal) => void;
}

type ModalTab = 'resumen' | 'genealogia' | 'rentabilidad' | 'historial';

export function Animal360Modal({
  animal,
  onClose,
  onEdit,
  onDelete,
  onJumpToEvent
}: Animal360ModalProps) {
  const [tab, setTab] = useState<ModalTab>('resumen');
  const milkPriceUsd = useAppStore((s) => s.milkPriceUsd);

  const chartData = (animal.history7d || [0, 0, 0, 0, 0, 0, 0]).map((val, idx, arr) => ({
    day: idx === arr.length - 1 ? 'Hoy' : idx === arr.length - 2 ? 'Ayer' : 'D-' + (arr.length - 1 - idx),
    value: val
  }));

  const dailyIncome =
    animal.type === 'Leche'
      ? animal.withdrawalDays > 0
        ? 0
        : animal.dailyProductionLiters * milkPriceUsd
      : 4.2;
  const margin = dailyIncome - animal.dailyFeedCostUsd;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-2 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-emerald-950 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-700 bg-emerald-900 text-lg font-bold">
              {animal.type === 'Leche' ? 'L' : 'C'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">{animal.name}</h2>
                <span className="rounded-full border border-emerald-700 bg-emerald-900 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
                  {animal.tagNumber}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-emerald-200/90">
                {animal.breed} • {animal.lot} • {animal.status}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(animal)}
              title="Editar ficha"
              className="rounded-xl p-2 text-emerald-200 hover:bg-emerald-900 hover:text-white"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(animal)}
              title="Eliminar animal"
              className="rounded-xl p-2 text-rose-300 hover:bg-rose-900/50 hover:text-white"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-emerald-200 hover:bg-emerald-900 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-4">
          {(
            [
              ['resumen', 'Resumen & Curva'],
              ['genealogia', 'Genealogía'],
              ['rentabilidad', 'Rentabilidad'],
              ['historial', 'Historial (' + animal.events.length + ')']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={
                'border-b-2 px-4 py-3 text-xs font-semibold whitespace-nowrap transition sm:text-sm ' +
                (tab === id
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800')
              }
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {tab === 'resumen' && (
            <>
              {animal.withdrawalDays > 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-800">
                  <ShieldAlert className="h-6 w-6 shrink-0 text-red-600" />
                  <div className="text-xs sm:text-sm">
                    <strong className="block">
                      ADVERTENCIA DE RETIRO ACTIVO ({animal.withdrawalDays} días)
                    </strong>
                    {animal.type === 'Leche'
                      ? 'Descartar leche. No mezclar en tanque frío.'
                      : 'Animal en periodo de resguardo sanitario.'}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {animal.type === 'Leche' ? 'PRODUCCIÓN' : 'PESO ACTUAL'}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {animal.type === 'Leche'
                      ? animal.dailyProductionLiters.toFixed(1) + ' L/d'
                      : animal.weightKg + ' kg'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">COND. CORPORAL</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {animal.bodyCondition.toFixed(2)} / 5.0
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {animal.type === 'Leche' ? 'DÍAS EN LECHE' : 'GESTACIÓN'}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {animal.type === 'Leche' ? animal.del + ' d' : animal.gestationDays + ' d'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">ÚLTIMO PARTO</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {animal.lastCalvingDate || '-'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-700 uppercase">
                  {animal.type === 'Leche'
                    ? 'Historial de Producción (Últimos 7 registros)'
                    : 'Evolución de Peso (Últimos 7 registros)'}
                </h4>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {tab === 'genealogia' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2">
                <div className="rounded-xl border-2 border-emerald-500 bg-white p-4 text-center shadow-sm">
                  <span className="text-xs font-bold text-emerald-600 uppercase">Animal Actual</span>
                  <div className="mt-1 text-lg font-extrabold text-slate-900">{animal.name}</div>
                  <div className="font-mono text-xs text-slate-500">
                    {animal.tagNumber} • {animal.breed}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5">
                    <div className="text-[11px] font-bold text-blue-700 uppercase">Padre (Toro)</div>
                    <div className="mt-1 text-sm font-bold text-slate-900">
                      {animal.sire || 'No registrado'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-pink-200 bg-pink-50 p-3.5">
                    <div className="text-[11px] font-bold text-pink-700 uppercase">Madre</div>
                    <div className="mt-1 text-sm font-bold text-slate-900">
                      {animal.dam || 'No registrada'}
                    </div>
                  </div>
                </div>
              </div>
              {animal.rfidCode && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
                  Identificador electrónico RFID:{' '}
                  <strong className="font-mono text-slate-900">{animal.rfidCode}</strong>
                </div>
              )}
            </div>
          )}

          {tab === 'rentabilidad' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-xs font-semibold text-emerald-700">Ingreso Diario Est.</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-900">
                    {'$' + dailyIncome.toFixed(2)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-700">
                    {animal.type === 'Leche'
                      ? animal.dailyProductionLiters.toFixed(1) + ' L x $' + milkPriceUsd.toFixed(2)
                      : 'Valorización peso diario'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold text-slate-600">Costo Diario</div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900">
                    {'$' + animal.dailyFeedCostUsd.toFixed(2)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">Alimentación y sanidad</div>
                </div>
                <div
                  className={
                    'rounded-xl border p-4 ' +
                    (margin >= 0 ? 'border-blue-200 bg-blue-50' : 'border-red-200 bg-red-50')
                  }
                >
                  <div
                    className={
                      'text-xs font-semibold ' + (margin >= 0 ? 'text-blue-700' : 'text-red-700')
                    }
                  >
                    Margen Neto Diario
                  </div>
                  <div
                    className={
                      'mt-1 text-2xl font-extrabold ' +
                      (margin >= 0 ? 'text-blue-900' : 'text-red-800')
                    }
                  >
                    {(margin >= 0 ? '+' : '') + '$' + margin.toFixed(2)}
                  </div>
                  <div
                    className={
                      'mt-0.5 text-[11px] ' + (margin >= 0 ? 'text-blue-700' : 'text-red-700')
                    }
                  >
                    {margin >= 0 ? 'Sobre punto de equilibrio' : 'Bajo punto de equilibrio'}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                Proyección mensual estimada:{' '}
                <strong className="text-slate-900">
                  {(margin >= 0 ? '+' : '') + '$' + (margin * 30).toFixed(2)} / mes
                </strong>
              </div>
            </div>
          )}

          {tab === 'historial' && (
            <div className="space-y-3">
              {animal.events.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">Sin eventos registrados.</p>
              ) : (
                animal.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{ev.type}</span>
                        <span className="font-mono text-xs text-slate-500">{ev.date}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{ev.detail}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            onClick={() => onJumpToEvent(animal)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 sm:flex-none"
          >
            <PlusCircle className="h-4 w-4" />
            Registrar Evento
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
