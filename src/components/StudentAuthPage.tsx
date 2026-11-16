import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { EduConnetLogo } from './EduConnetLogo';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';

interface StudentAuthPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

type Mode = 'signup' | 'signin';

const ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Correo o contrasena incorrectos.',
  'User already registered': 'Ya existe una cuenta con este correo. Inicia sesion.',
  'A user with this email address has already been registered': 'Ya existe una cuenta con este correo. Inicia sesion.',
  'Email not confirmed': 'Tu correo aun no esta confirmado. Revisa tu bandeja de entrada.',
};

function translateError(message: string): string {
  if (message.includes('provider is not enabled') || message.includes('Unsupported provider')) {
    return 'El inicio de sesion con Google todavia no esta activado en este sitio.';
  }
  return ERROR_MESSAGES[message] ?? 'No pudimos completar la operacion. Intenta de nuevo.';
}

export function StudentAuthPage({ onBack, onSuccess }: StudentAuthPageProps) {
  const { signUpWithEmail, signInWithEmail, signInWithGoogle, isAnonymous } = useAuth();
  const [mode, setMode] = useState<Mode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationSent, setConfirmationSent] = useState(false);

  const isSignup = mode === 'signup';

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignup && password.length < 6) {
      setError('La contrasena debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    setError('');
    const result = isSignup
      ? await signUpWithEmail(email, password)
      : { ...(await signInWithEmail(email, password)), needsConfirmation: false };
    setLoading(false);
    if (result.error) {
      setError(translateError(result.error));
      return;
    }
    if (result.needsConfirmation) {
      setConfirmationSent(true);
      return;
    }
    onSuccess();
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    const { error: err } = await signInWithGoogle();
    if (err) {
      setLoading(false);
      setError(translateError(err));
    }
  };

  const inputClass = 'w-full pl-10 pr-4 py-3 border rounded-xl text-sm bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/25 focus:border-brand-600 transition-all';

  if (confirmationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50/50 p-5">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-brand-100 p-8 text-center animate-scale-in">
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Mail className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Revisa tu correo</h1>
          <p className="text-sm text-slate-500 mt-2">
            Enviamos un enlace de confirmacion a {email}. Confirma tu cuenta y luego inicia sesion.
          </p>
          <button
            onClick={() => { setConfirmationSent(false); switchMode('signin'); }}
            className="w-full mt-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-colors"
          >
            Ir a iniciar sesion
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-50/50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-md mx-auto px-5 h-16 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Volver
          </button>
          <EduConnetLogo size="sm" variant="light" />
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-brand-900/5 border border-brand-100 overflow-hidden animate-scale-in">
          <div className="bg-brand-900 px-8 pt-8 pb-7 text-white">
            <h1 className="text-2xl font-bold">{isSignup ? 'Crea tu cuenta' : 'Inicia sesion'}</h1>
            <p className="mt-2 text-sm text-brand-200">
              {isSignup
                ? 'Guarda tus postulaciones y mensajes para verlos desde cualquier dispositivo.'
                : 'Accede a tus postulaciones y mensajes guardados.'}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div role="tablist" className="grid grid-cols-2 p-1 bg-brand-50 rounded-xl mb-6">
              {([
                { id: 'signup', label: 'Crear cuenta' },
                { id: 'signin', label: 'Iniciar sesion' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => switchMode(tab.id)}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    mode === tab.id ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full py-3 border border-slate-200 hover:bg-brand-50/60 disabled:opacity-50 text-slate-700 font-medium rounded-xl transition-colors flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continuar con Google
            </button>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium">o con tu correo</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700">Correo electronico</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700">Contrasena</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSignup ? 'Minimo 6 caracteres' : 'Tu contrasena'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? 'Ocultar contrasena' : 'Mostrar contrasena'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {isSignup ? <CheckCircle className="w-4 h-4" /> : null}
                    {isSignup ? 'Crear cuenta' : 'Iniciar sesion'}
                  </>
                )}
              </button>
            </form>

            {isAnonymous && !isSignup && (
              <p className="text-xs text-slate-500 text-center mt-5">
                Si inicias sesion con una cuenta existente, las postulaciones hechas en esta sesion de invitado no se transferiran.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
