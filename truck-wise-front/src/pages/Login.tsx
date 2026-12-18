import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, LayoutDashboard, Zap, Sun, Moon } from 'lucide-react';
import { AUTH_URL } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Dark mode como padrão da Torre de Controle
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Credenciais inválidas');
      }

      if (data.user.role !== 'ADMIN') {
        throw new Error('Acesso restrito apenas para Administradores.');
      }

      localStorage.setItem('adminUser', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (error: any) {
      setErrorMsg(error.message || 'Erro ao conectar no servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex items-center justify-center p-4 font-sans relative overflow-hidden transition-colors duration-300">
      <button
        onClick={() => setIsDark(!isDark)}
        className="absolute top-6 right-6 p-3 rounded-full bg-white dark:bg-zinc-900 text-slate-800 dark:text-primary-500 shadow-lg border border-slate-200 dark:border-zinc-800 transition-all hover:scale-110 z-50"
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-primary-600 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[150px] opacity-20"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[160px] opacity-15"></div>

      <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200 dark:border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md z-10 transition-colors duration-300">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary-50 dark:bg-primary-500/10 p-4 rounded-2xl mb-4 border border-primary-100 dark:border-primary-500/20">
            <ShieldCheck size={40} className="text-primary-600 dark:text-primary-500" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-wide">
            TRUCK<span className="text-primary-600 dark:text-primary-500">WISE</span>
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-xs mt-2 font-bold uppercase tracking-widest">
            Torre de Controle • IA & Telemetria
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-zinc-400 mb-1">
              E-mail Corporativo
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-600"
                placeholder="admin@truckwise.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-zinc-400 mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-600"
                placeholder="••••••••"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 p-3 rounded-xl border border-red-200 dark:border-red-500/30 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 text-white dark:text-black font-bold py-3 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:hover:scale-100"
          >
            {isLoading ? 'Autenticando...' : 'Acessar Torre de Controle'} <LayoutDashboard size={18} />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between">
          <span className="border-b border-slate-200 dark:border-zinc-800 w-1/4"></span>
          <span className="text-xs text-center text-slate-400 dark:text-zinc-500 uppercase font-bold tracking-wider">
            Acesso Rápido
          </span>
          <span className="border-b border-slate-200 dark:border-zinc-800 w-1/4"></span>
        </div>

        <button
          type="button"
          onClick={() => {
            setEmail('admin@truckwise.com');
            setPassword('123');
          }}
          className="w-full mt-5 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-950 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white font-bold py-3 px-4 rounded-xl border border-slate-200 dark:border-zinc-800 transition-all flex items-center justify-center gap-2"
        >
          <Zap size={18} className="text-primary-500" /> Preencher como Admin (Demo)
        </button>
      </div>
    </div>
  );
}
