import { useState, useEffect, useCallback } from 'react';
import { UserCircle, Plus, Search, CheckCircle, ArrowLeft, Sun, Moon, Loader2, Phone, CreditCard, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

export default function Drivers() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newDriver, setNewDriver] = useState({ name: '', email: '', password: '', cnh: '', phone: '' });

  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, message }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const user = localStorage.getItem('adminUser');
    if (!user) {
      navigate('/');
      return;
    }
    setAdminUser(JSON.parse(user));
  }, [navigate]);

  const fetchData = useCallback(async () => {
    if (!adminUser) return;
    try {
      const res = await api.get(`/users/drivers/${adminUser.id}`);
      setDrivers(res.data || []);
    } catch {
      addToast('error', 'Erro ao carregar equipe de motoristas.');
    } finally {
      setIsLoading(false);
    }
  }, [adminUser, addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/users', {
        name: newDriver.name,
        email: newDriver.email,
        password: newDriver.password,
        cnh: newDriver.cnh || undefined,
        phone: newDriver.phone || undefined,
        role: 'DRIVER',
        status: 'AVAILABLE',
        managerId: adminUser.id,
      });
      setShowModal(false);
      setNewDriver({ name: '', email: '', password: '', cnh: '', phone: '' });
      addToast('success', 'Motorista cadastrado com sucesso!');
      fetchData();
    } catch (e: any) {
      addToast('error', e.response?.data?.message || 'Erro ao salvar motorista (e-mail pode já existir).');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusLabel = (s?: string) =>
    s === 'IN_ROUTE' ? 'Em Rota' : s === 'RESTING' ? 'Descanso' : 'Disponível';

  const filteredDrivers = drivers.filter((d) => {
    const matchText =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.cnh || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || (d.status || 'AVAILABLE') === statusFilter;
    return matchText && matchStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-8 font-sans transition-colors duration-300">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <Link
              to="/dashboard"
              className="text-slate-500 dark:text-zinc-400 flex items-center gap-2 text-sm font-bold mb-2 hover:text-slate-800 dark:hover:text-white transition-colors"
            >
              <ArrowLeft size={16} /> Voltar ao Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
              <UserCircle className="text-primary-600 dark:text-primary-500" /> Gestão de Motoristas
            </h1>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-white dark:bg-zinc-900"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 text-white dark:text-black px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-lg"
            >
              <Plus size={20} /> Cadastrar Motorista
            </button>
          </div>
        </header>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm transition-colors">
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-wrap gap-4 justify-between items-center bg-slate-50 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nome, e-mail ou CNH..."
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600"
                />
              </div>
              <div className="flex gap-1.5">
                {(['ALL', 'IN_ROUTE', 'AVAILABLE', 'RESTING'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      statusFilter === st
                        ? 'bg-primary-500 text-black'
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {st === 'ALL' ? 'Todos' : statusLabel(st)}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              Total: {filteredDrivers.length} motoristas
            </span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">Motorista</th>
                <th className="p-4 font-bold">CNH</th>
                <th className="p-4 font-bold">Telefone</th>
                <th className="p-4 font-bold">Veículo Vinculado</th>
                <th className="p-4 font-bold">Viagens</th>
                <th className="p-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-800 animate-pulse">
                    <td colSpan={6} className="p-4">
                      <div className="h-5 bg-zinc-800 rounded w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-zinc-500">
                    Nenhum motorista encontrado.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((d) => (
                  <tr
                    key={d.id}
                    className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <td className="p-4">
                      <p className="font-bold text-slate-800 dark:text-white">{d.name}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">{d.email}</p>
                    </td>
                    <td className="p-4 text-xs font-mono text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard size={13} className="text-zinc-500" /> {d.cnh || '—'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={13} className="text-zinc-500" /> {d.phone || '—'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-zinc-300">
                      {d.trucks?.[0] ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Truck size={14} className="text-primary-500" /> {d.trucks[0].plate}
                        </span>
                      ) : (
                        <span className="text-zinc-500">Sem veículo</span>
                      )}
                    </td>
                    <td className="p-4 text-sm font-bold text-white">{d._count?.trips ?? 0}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          d.status === 'IN_ROUTE'
                            ? 'bg-primary-500/15 text-primary-400'
                            : d.status === 'RESTING'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-sky-500/15 text-sky-400'
                        }`}
                      >
                        <CheckCircle size={12} /> {statusLabel(d.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Cadastrar Novo Motorista</h2>
              <form onSubmit={handleAddDriver} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    Nome Completo
                  </label>
                  <input
                    required
                    value={newDriver.name}
                    onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="Ex: Lucas Oliveira"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">CNH</label>
                    <input
                      value={newDriver.cnh}
                      onChange={(e) => setNewDriver({ ...newDriver, cnh: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                      placeholder="04829104821 (E)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Telefone</label>
                    <input
                      value={newDriver.phone}
                      onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                      placeholder="(84) 99999-0000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">E-mail</label>
                  <input
                    required
                    type="email"
                    value={newDriver.email}
                    onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="motorista@truckwise.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    Senha Inicial
                  </label>
                  <input
                    required
                    type="password"
                    value={newDriver.password}
                    onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-slate-500 dark:text-zinc-400 font-bold hover:text-slate-800 dark:hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 text-white dark:text-black font-bold rounded-lg transition-transform active:scale-95 disabled:opacity-70 flex items-center gap-2"
                  >
                    {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                    Salvar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
