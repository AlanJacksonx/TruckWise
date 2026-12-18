import { useState, useEffect, useCallback } from 'react';
import { Truck, Plus, Search, CheckCircle, AlertTriangle, ArrowLeft, UserCircle, Sun, Moon, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

export default function Vehicles() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ plate: '', model: '', year: '', capacity: '20', userId: '' });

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
      const [trucksRes, driversRes] = await Promise.all([
        api.get('/trucks'),
        api.get(`/users/drivers/${adminUser.id}`),
      ]);
      setVehicles(trucksRes.data || []);
      setDrivers(driversRes.data || []);
    } catch {
      addToast('error', 'Erro ao carregar veículos da frota.');
    } finally {
      setIsLoading(false);
    }
  }, [adminUser, addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/trucks', {
        plate: newVehicle.plate.toUpperCase(),
        model: newVehicle.model,
        year: parseInt(newVehicle.year),
        capacity: parseFloat(newVehicle.capacity),
        ...(newVehicle.userId ? { userId: newVehicle.userId } : {}),
      });
      setShowModal(false);
      setNewVehicle({ plate: '', model: '', year: '', capacity: '20', userId: '' });
      addToast('success', 'Veículo cadastrado na frota com sucesso!');
      fetchData();
    } catch (e: any) {
      addToast('error', e.response?.data?.message || 'Erro ao salvar veículo (verifique se a placa já existe).');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDriverName = (userId: string | null) => {
    if (!userId) return 'Sem Motorista';
    const driver = drivers.find((d) => d.id === userId);
    return driver ? driver.name : 'Motorista Vinculado';
  };

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
              <Truck className="text-primary-600 dark:text-primary-500" /> Gestão de Frota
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
              <Plus size={20} /> Cadastrar Veículo
            </button>
          </div>
        </header>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm transition-colors">
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-900">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar placa ou modelo..."
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600"
              />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              Total: {filteredVehicles.length} veículos
            </span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">Placa</th>
                <th className="p-4 font-bold">Modelo (Ano)</th>
                <th className="p-4 font-bold">Capacidade</th>
                <th className="p-4 font-bold">Motorista Responsável</th>
                <th className="p-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-800 animate-pulse">
                    <td colSpan={5} className="p-4">
                      <div className="h-5 bg-zinc-800 rounded w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500 dark:text-zinc-500">
                    Nenhum veículo encontrado.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <td className="p-4 font-bold text-slate-800 dark:text-white">{v.plate}</td>
                    <td className="p-4 text-slate-600 dark:text-zinc-400">
                      {v.model} ({v.year})
                    </td>
                    <td className="p-4 text-slate-600 dark:text-zinc-400">{v.capacity} t</td>
                    <td className="p-4 text-slate-600 dark:text-zinc-300 flex items-center gap-2 font-medium">
                      <UserCircle size={18} className="text-primary-500" /> {getDriverName(v.userId)}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold flex items-center w-fit gap-1 ${
                          v.status === 'AVAILABLE'
                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/10 dark:text-primary-400'
                            : v.status === 'IN_USE'
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400'
                            : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {v.status === 'AVAILABLE' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                        {v.status}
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
              <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Cadastrar Novo Veículo</h2>
              <form onSubmit={handleAddVehicle} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Placa</label>
                    <input
                      required
                      value={newVehicle.plate}
                      onChange={(e) => setNewVehicle({ ...newVehicle, plate: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                      placeholder="JKL-3456"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Ano</label>
                    <input
                      required
                      type="number"
                      value={newVehicle.year}
                      onChange={(e) => setNewVehicle({ ...newVehicle, year: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                      placeholder="2024"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    Modelo do Caminhão
                  </label>
                  <input
                    required
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="Ex: Scania R450"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">
                      Capacidade (t)
                    </label>
                    <input
                      required
                      type="number"
                      value={newVehicle.capacity}
                      onChange={(e) => setNewVehicle({ ...newVehicle, capacity: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                      placeholder="Ex: 28"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">
                      Motorista (opcional)
                    </label>
                    <select
                      value={newVehicle.userId}
                      onChange={(e) => setNewVehicle({ ...newVehicle, userId: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    >
                      <option value="">Sem vínculo</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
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
