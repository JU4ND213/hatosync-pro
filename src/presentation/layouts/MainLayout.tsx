import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Building2,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Plus,
  PlusCircle,
  Sprout,
  Sun,
  Wifi,
  WifiOff
} from 'lucide-react';
import type { AuthUser, Farm } from '@domain/entities/Farm';
import type { CreateFarmInput } from '@domain/repositories/IAuthRepository';
import { container } from '@infrastructure/di/container';
import { FarmFormModal } from '@presentation/components/FarmFormModal';
import { ToastContainer } from '@presentation/components/ToastContainer';
import { useHerd } from '@presentation/hooks/useHerd';
import { useNetworkStatus } from '@presentation/hooks/useNetworkStatus';
import { useAppStore } from '@presentation/store/useAppStore';

export interface LayoutContext {
  farms: Farm[];
  activeFarm: Farm | null;
  openNewFarmModal: () => void;
}

interface MainLayoutProps {
  user: AuthUser;
  farms: Farm[];
  farmsLoaded: boolean;
  onCreateFarm: (input: CreateFarmInput) => Promise<Farm | null>;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Inicio', icon: LayoutDashboard },
  { to: '/acciones', label: 'Listas de Acción', shortLabel: 'Acciones', icon: CheckSquare },
  { to: '/hato', label: 'Hato y Ficha 360°', shortLabel: 'Hato', icon: ClipboardList },
  { to: '/registro', label: 'Registro Rápido', shortLabel: 'Registrar', icon: PlusCircle },
  { to: '/finanzas', label: 'Finanzas', shortLabel: 'Finanzas', icon: DollarSign }
];

export function MainLayout({ user, farms, farmsLoaded, onCreateFarm }: MainLayoutProps) {
  const { activeFarmId, setActiveFarmId, fieldMode, toggleFieldMode } = useAppStore();
  const isOnline = useNetworkStatus();
  const { animals, actions } = useHerd(activeFarmId);
  const [farmModalOpen, setFarmModalOpen] = useState(false);

  const activeFarm = farms.find((f) => f.id === activeFarmId) ?? null;

  return (
    <div
      className={
        'flex min-h-screen flex-col pb-nav-safe lg:flex-row lg:pb-0 ' +
        (fieldMode ? 'farmer-mode bg-white' : 'bg-slate-50')
      }
    >
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-emerald-950 text-slate-100 shadow-xl lg:flex">
        <div className="flex items-center gap-3 border-b border-emerald-900/80 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/20 text-emerald-400">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg leading-tight font-extrabold tracking-tight text-white">
              HatoSync <span className="text-emerald-400">Pro</span>
            </h1>
            <p className="text-[11px] font-medium text-emerald-300/80">Gestión Ganadera IA</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ' +
                (isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/30'
                  : 'text-emerald-100/80 hover:bg-emerald-900/70 hover:text-white')
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </span>
              {to === '/acciones' && actions.length > 0 && (
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
                  {actions.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-emerald-900/80 p-4">
          <div className="flex items-center justify-between rounded-xl bg-emerald-900/50 p-3 text-xs text-emerald-200/90">
            <span className="flex items-center gap-2">
              <span
                className={
                  'h-2 w-2 rounded-full ' +
                  (isOnline ? 'animate-pulse bg-emerald-400' : 'bg-amber-400')
                }
              />
              <span>{isOnline ? 'Firestore Live' : 'Caché Offline'}</span>
            </span>
            <span className="font-semibold text-white">{animals.length} cab.</span>
          </div>
          <div className="truncate px-1 text-[11px] text-emerald-300/70">{user.email}</div>
          <button
            onClick={() => container.authRepository.signOut()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs text-emerald-300/80 transition hover:bg-emerald-900/60 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen w-full flex-1 flex-col overflow-x-hidden lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-emerald-400 lg:hidden">
                <Sprout className="h-5 w-5" />
              </div>

              {farms.length > 0 ? (
                <div className="flex max-w-md flex-1 items-center gap-2">
                  <div className="relative flex-1">
                    <select
                      value={activeFarmId ?? ''}
                      onChange={(e) => setActiveFarmId(e.target.value)}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-100 py-2 pr-9 pl-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200/70 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      {farms.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} {f.location ? '(' + f.location + ')' : ''}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                  <button
                    onClick={() => setFarmModalOpen(true)}
                    title="Agregar otra finca"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Nueva Finca</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setFarmModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Building2 className="h-4 w-4" />
                  {farmsLoaded ? 'Crear mi primera finca' : 'Cargando fincas...'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ' +
                  (isOnline
                    ? 'border-slate-200 bg-slate-50 text-slate-700'
                    : 'border-amber-300 bg-amber-100 text-amber-900')
                }
              >
                {isOnline ? (
                  <Wifi className="h-4 w-4 text-emerald-600" />
                ) : (
                  <WifiOff className="h-4 w-4 text-amber-700" />
                )}
                <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline (Caché)'}</span>
              </span>

              <button
                onClick={toggleFieldMode}
                className={
                  'flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ' +
                  (fieldMode
                    ? 'border-emerald-700 bg-emerald-600 text-white shadow-md'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100')
                }
              >
                <Sun className="h-4 w-4" />
                <span>Modo Campo</span>
              </button>

              <button
                onClick={() => container.authRepository.signOut()}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                title="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 lg:p-8">
          {farmsLoaded && farms.length === 0 ? (
            <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Building2 className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Aún no tienes una finca registrada
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Crea tu primera finca o hacienda para habilitar el inventario del hato, registro de
                ordeño, alertas IA y finanzas en Firestore.
              </p>
              <button
                onClick={() => setFarmModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Crear mi primera finca
              </button>
            </div>
          ) : (
            <Outlet
              context={
                {
                  farms,
                  activeFarm,
                  openNewFarmModal: () => setFarmModalOpen(true)
                } satisfies LayoutContext
              }
            />
          )}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white px-1 pt-1.5 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.05)] lg:hidden">
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              'relative flex min-w-[60px] flex-col items-center justify-center rounded-xl px-2 py-1 transition ' +
              (isActive ? 'font-bold text-emerald-700' : 'text-slate-500 hover:text-slate-800')
            }
          >
            {({ isActive }) => (
              <>
                <div className={'rounded-xl p-1.5 ' + (isActive ? 'bg-emerald-100' : '')}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-0.5 text-[11px]">{shortLabel}</span>
                {to === '/acciones' && actions.length > 0 && (
                  <span className="absolute top-0.5 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                    {actions.length}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {farmModalOpen && (
        <FarmFormModal
          onClose={() => setFarmModalOpen(false)}
          onSubmit={async (input) => {
            await onCreateFarm(input);
          }}
        />
      )}

      <ToastContainer />
    </div>
  );
}
