import { useState, type FormEvent } from 'react';
import { Sprout } from 'lucide-react';
import type { FarmType } from '@domain/entities/Farm';
import { container } from '@infrastructure/di/container';
import { useAppStore } from '@presentation/store/useAppStore';

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [farmName, setFarmName] = useState('');
  const [location, setLocation] = useState('');
  const [farmType, setFarmType] = useState<FarmType>('lecheria');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const setActiveFarmId = useAppStore((s) => s.setActiveFarmId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await container.authRepository.signIn(email, password);
      } else {
        const res = await container.authRepository.signUp(email, password, {
          name: farmName,
          location,
          type: farmType,
          dailyGoalLiters: 250
        });
        setActiveFarmId(res.farm.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo autenticar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-emerald-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-emerald-900 bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-emerald-400">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-emerald-950">
              HatoSync <span className="text-emerald-600">Pro</span>
            </h1>
            <p className="text-xs text-slate-500">
              {mode === 'login' ? 'Acceso multi-finca en tiempo real' : 'Crea tu cuenta y tu finca'}
            </p>
          </div>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <input
            type="email"
            required
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Contraseña (mín. 6 caracteres)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />

          {mode === 'register' && (
            <>
              <input
                required
                placeholder="Nombre de tu finca (ej. Hacienda La Pradera)"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  placeholder="Ubicación (ej. Machachi)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <select
                  value={farmType}
                  onChange={(e) => setFarmType(e.target.value as FarmType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="lecheria">Lechería</option>
                  <option value="carne">Carne</option>
                  <option value="mixta">Mixta</option>
                </select>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting
              ? 'Conectando...'
              : mode === 'login'
                ? 'Iniciar Sesión'
                : 'Crear Cuenta y Finca'}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="mt-4 w-full text-center text-xs font-semibold text-emerald-700 hover:underline"
        >
          {mode === 'login'
            ? '¿No tienes cuenta? Registra tu finca aquí'
            : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </div>
    </div>
  );
}
