import { Database, ShieldAlert } from 'lucide-react';

export function ConfigMissingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-xl rounded-2xl border border-emerald-800/60 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-4 flex items-center gap-3 text-emerald-400">
          <ShieldAlert className="h-7 w-7" />
          <h1 className="text-xl font-bold">Modo Producción Activo — Falta .env.local</h1>
        </div>
        <p className="text-sm text-slate-300">
          Crea el archivo{' '}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">.env.local</code> en
          la raíz con tus 6 llaves de Firebase y reinicia{' '}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">npm run dev</code>.
        </p>
        <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
          <Database className="h-4 w-4 text-emerald-500" />
          <span>Habilita Authentication (Email/Password) y Cloud Firestore con firestore.rules.</span>
        </div>
      </div>
    </div>
  );
}
