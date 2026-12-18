import { useState, useEffect, useCallback } from 'react';
import {
  Route,
  Navigation,
  ArrowLeft,
  MapPin,
  Package,
  Clock,
  Sun,
  Moon,
  Loader2,
  Play,
  CheckCircle2,
  Download,
  Search,
  Eye,
  X,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

export default function Trips() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [trips, setTrips] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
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

  const filteredTrips = trips.filter((trip) => {
    const q = searchTerm.toLowerCase();
    const matchText =
      trip.origin.toLowerCase().includes(q) ||
      trip.destination.toLowerCase().includes(q) ||
      getDriverName(trip).toLowerCase().includes(q) ||
      getTruckPlate(trip).toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || trip.status === statusFilter;
    return matchText && matchStatus;
  });

  const handleExportCSV = () => {
    const header = 'ID,Origem,Destino,Motorista,Placa,Status,Pacotes,OcupacaoIA\n';
    const rows = filteredTrips
      .map((t) => {
        const occ = t.cargos?.[0]?.occupancyPercentage ?? '-';
        return `"${t.id}","${t.origin}","${t.destination}","${getDriverName(t)}","${getTruckPlate(t)}","${t.status}",${t.packagesRemaining},"${occ}%"`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truckwise-viagens-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', `Exportadas ${filteredTrips.length} viagens em CSV!`);
  };

  const statusBadge = (status: string) => {
    if (status === 'IN_PROGRESS') return 'bg-primary-500/15 text-primary-400';
    if (status === 'DELAYED') return 'bg-red-500/15 text-red-400';
    if (status === 'PENDING') return 'bg-amber-500/15 text-amber-400';
    return 'bg-zinc-800 text-zinc-300';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-8 font-sans transition-colors duration-300">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-wrap gap-4 justify-between items-center mb-8">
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
          <div className="flex gap-3">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-primary-400 font-bold text-sm flex items-center gap-2"
            >
              <Download size={16} /> Exportar CSV
            </button>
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
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 flex flex-wrap gap-4 justify-between items-center">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar rota, motorista ou placa..."
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600"
                />
              </div>
              <div className="flex gap-1.5">
                {(['ALL', 'IN_PROGRESS', 'DELAYED', 'PENDING', 'COMPLETED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      statusFilter === st
                        ? 'bg-primary-500 text-black'
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {st === 'ALL' ? 'Todas' : st}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-xs font-bold text-zinc-500">{filteredTrips.length} viagens</span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">Trajeto</th>
                <th className="p-4 font-bold">Motorista</th>
                <th className="p-4 font-bold">Placa</th>
                <th className="p-4 font-bold">Última IA</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold text-right">Ações</th>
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
              ) : filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Nenhuma viagem encontrada.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => {
                  const lastCargo = trip.cargos?.[0];
                  return (
                    <tr
                      key={trip.id}
                      onClick={() => setSelectedTrip(trip)}
                      className="cursor-pointer border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                      <td className="p-4 text-slate-600 dark:text-zinc-200 font-medium">
                        {trip.origin} <br />
                        <span className="text-xs text-primary-600 dark:text-primary-500">➜ {trip.destination}</span>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-zinc-300 font-bold">{getDriverName(trip)}</td>
                      <td className="p-4 font-mono text-xs text-slate-600 dark:text-zinc-400">
                        {getTruckPlate(trip)}
                      </td>
                      <td className="p-4 text-xs">
                        {lastCargo ? (
                          <span className="font-bold text-primary-400">
                            {lastCargo.occupancyPercentage}% ({Math.round(lastCargo.confidence * 100)}%)
                          </span>
                        ) : (
                          <span className="text-zinc-500">Aguardando</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusBadge(trip.status)}`}>
                          {trip.status}
                        </span>
                      </td>
                      <td
                        className="p-4 text-right space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {trip.status === 'PENDING' && (
                          <button
                            onClick={() => handleUpdateStatus(trip.id, 'IN_PROGRESS')}
                            className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 inline-flex items-center gap-1"
                          >
                            <Play size={12} /> Iniciar
                          </button>
                        )}
                        {(trip.status === 'IN_PROGRESS' || trip.status === 'DELAYED') && (
                          <button
                            onClick={() => handleUpdateStatus(trip.id, 'COMPLETED')}
                            className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700 inline-flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Concluir
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedTrip(trip)}
                          className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-zinc-800 text-primary-400 hover:bg-zinc-700 inline-flex items-center gap-1"
                        >
                          <Eye size={12} /> Detalhes
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Modal de Detalhes da Viagem */}
        {selectedTrip && (
          <div
            onClick={() => setSelectedTrip(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 w-full max-w-2xl shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start border-b border-zinc-800 pb-4">
                <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusBadge(selectedTrip.status)}`}>
                    {selectedTrip.status}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-2">
                    {selectedTrip.origin} → {selectedTrip.destination}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Motorista: <strong>{getDriverName(selectedTrip)}</strong> • Veículo:{' '}
                    <strong className="font-mono">{getTruckPlate(selectedTrip)}</strong> • Pacotes restantes:{' '}
                    <strong>{selectedTrip.packagesRemaining}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTrip(null)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase mb-3 flex items-center gap-1.5">
                    <Activity size={14} className="text-primary-500" /> Leituras de Carga (IA)
                  </h3>
                  {selectedTrip.cargos?.length ? (
                    <div className="space-y-2.5">
                      {selectedTrip.cargos.map((c: any) => (
                        <div key={c.id} className="text-xs">
                          <div className="flex justify-between mb-1">
                            <span className="font-bold text-white">{c.occupancyPercentage}% ocupação</span>
                            <span className="text-zinc-500">Confiança {Math.round(c.confidence * 100)}%</span>
                          </div>
                          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500"
                              style={{ width: `${Math.min(100, c.occupancyPercentage)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">Nenhuma leitura de IA registrada.</p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase mb-3 flex items-center gap-1.5">
                    <MapPin size={14} className="text-primary-500" /> Histórico de Telemetria GPS
                  </h3>
                  {selectedTrip.locations?.length ? (
                    <div className="space-y-2 text-xs">
                      {selectedTrip.locations.slice(0, 5).map((l: any) => (
                        <div key={l.id} className="flex justify-between text-zinc-300 font-mono">
                          <span>
                            {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)}
                          </span>
                          <span className="text-zinc-500 flex items-center gap-1">
                            <Clock size={11} />
                            {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">Sem registros de coordenadas.</p>
                  )}
                </div>
              </div>

              {selectedTrip.alerts?.length > 0 && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase mb-2.5 flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-amber-400" /> Timeline de Alertas
                  </h3>
                  <div className="space-y-2">
                    {selectedTrip.alerts.map((a: any) => (
                      <div key={a.id} className="text-xs border-l-2 border-primary-500 pl-3 py-1">
                        <p className="font-bold text-white">{a.title}</p>
                        <p className="text-zinc-400">{a.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
