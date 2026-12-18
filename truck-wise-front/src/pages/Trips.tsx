import { useState, useEffect, useCallback } from 'react';
import { Route, Navigation, ArrowLeft, MapPin, Package, Clock, Sun, Moon, Loader2, Play, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

export default function Trips() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [trips, setTrips] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [adminUser, setAdminUser] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newTrip, setNewTrip] = useState({ origin: '', dest: '', driverId: '', truckId: '' });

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
      const [tripsRes, driversRes, trucksRes] = await Promise.all([
        api.get('/trips'),
        api.get(`/users/drivers/${adminUser.id}`),
        api.get('/trucks'),
      ]);
      setTrips(tripsRes.data || []);
      setDrivers(driversRes.data || []);
      setTrucks(trucksRes.data || []);
    } catch {
      addToast('error', 'Erro ao carregar histórico de viagens.');
    } finally {
      setIsLoading(false);
    }
  }, [adminUser, addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/trips', {
        origin: newTrip.origin,
        destination: newTrip.dest,
        driverId: newTrip.driverId,
        truckId: newTrip.truckId,
      });
      setShowForm(false);
      setNewTrip({ origin: '', dest: '', driverId: '', truckId: '' });
      addToast('success', 'Nova viagem despachada com sucesso!');
      fetchData();
    } catch {
      addToast('error', 'Erro ao despachar viagem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (tripId: string, status: string) => {
    try {
      await api.put(`/trips/${tripId}/status`, { status });
      addToast('success', `Status atualizado para ${status}.`);
      fetchData();
    } catch {
      addToast('error', 'Falha ao atualizar status da viagem.');
    }
  };

  const getDriverName = (trip: any) => {
    if (trip.driver?.name) return trip.driver.name;
    const d = drivers.find((drv) => drv.id === trip.driverId);
    return d ? d.name : 'Desconhecido';
  };

  const getTruckPlate = (trip: any) => {
    if (trip.truck?.plate) return trip.truck.plate;
    const t = trucks.find((trk) => trk.id === trip.truckId);
    return t ? t.plate : 'Desconhecido';
  };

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
              <Route className="text-primary-600 dark:text-primary-500" /> Gestão de Viagens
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
              onClick={() => setShowForm(!showForm)}
              className="bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 text-white dark:text-black px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-lg"
            >
              {showForm ? 'Fechar Formulário' : 'Criar Nova Viagem'}
            </button>
          </div>
        </header>

        {showForm && (
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 mb-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-zinc-800 pb-2">
              Despachar Nova Viagem
            </h2>
            <form onSubmit={handleCreateTrip} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary-600 dark:text-primary-500 uppercase tracking-wide flex items-center gap-2">
                  <MapPin size={16} /> Rota
                </h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Origem</label>
                  <input
                    required
                    value={newTrip.origin}
                    onChange={(e) => setNewTrip({ ...newTrip, origin: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="Ex: Currais Novos, RN"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Destino</label>
                  <input
                    required
                    value={newTrip.dest}
                    onChange={(e) => setNewTrip({ ...newTrip, dest: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                    placeholder="Ex: Natal, RN"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-primary-600 dark:text-primary-500 uppercase tracking-wide flex items-center gap-2">
                  <Package size={16} /> Atribuição
                </h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Motorista</label>
                  <select
                    required
                    value={newTrip.driverId}
                    onChange={(e) => setNewTrip({ ...newTrip, driverId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                  >
                    <option value="">Selecione um motorista...</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    Caminhão (Placa)
                  </label>
                  <select
                    required
                    value={newTrip.truckId}
                    onChange={(e) => setNewTrip({ ...newTrip, truckId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                  >
                    <option value="">Selecione um caminhão...</option>
                    {trucks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.plate} - {t.model}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end mt-4 border-t border-slate-100 dark:border-zinc-800 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 text-white dark:text-black font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-transform active:scale-95 shadow disabled:opacity-70"
                >
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Navigation size={18} />}
                  Confirmar e Despachar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm transition-colors">
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 dark:text-white">Histórico de Viagens</h3>
            <span className="text-xs font-bold text-zinc-500">{trips.length} viagens registradas</span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">Trajeto</th>
                <th className="p-4 font-bold">Motorista</th>
                <th className="p-4 font-bold">Placa</th>
                <th className="p-4 font-bold">Data</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-800 animate-pulse">
                    <td colSpan={6} className="p-4">
                      <div className="h-5 bg-zinc-800 rounded w-full"></div>
                    </td>
                  </tr>
                ))
              ) : trips.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Nenhuma viagem encontrada.
                  </td>
                </tr>
              ) : (
                trips.map((trip) => (
                  <tr
                    key={trip.id}
                    className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <td className="p-4 text-slate-600 dark:text-zinc-300 font-medium">
                      {trip.origin} <br />
                      <span className="text-xs text-primary-600 dark:text-primary-500">➜ {trip.destination}</span>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-zinc-400 font-bold">{getDriverName(trip)}</td>
                    <td className="p-4 text-slate-600 dark:text-zinc-400">{getTruckPlate(trip)}</td>
                    <td className="p-4 text-slate-600 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={14} /> {new Date(trip.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          trip.status === 'IN_PROGRESS'
                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/10 dark:text-primary-400'
                            : trip.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                            : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {trip.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {trip.status === 'PENDING' && (
                        <button
                          onClick={() => handleUpdateStatus(trip.id, 'IN_PROGRESS')}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 inline-flex items-center gap-1"
                        >
                          <Play size={12} /> Iniciar
                        </button>
                      )}
                      {trip.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleUpdateStatus(trip.id, 'COMPLETED')}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700 inline-flex items-center gap-1"
                        >
                          <CheckCircle2 size={12} /> Concluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
