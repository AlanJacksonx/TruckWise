import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Map as MapIcon,
  Activity,
  Truck,
  AlertTriangle,
  CheckCircle,
  Search,
  Bell,
  LogOut,
  Route,
  Sun,
  Moon,
  UserCircle,
  Check,
  Download,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

export default function Dashboard() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapBbox, setMapBbox] = useState('-37.60,-8.30,-34.50,-5.00');
  const [mapRegion, setMapRegion] = useState('Nordeste • BR-101 / BR-226');

  const [isLoading, setIsLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [stats, setStats] = useState({
    activeTrips: 0,
    avgOccupancy: 0,
    scansCount: 0,
    alertsCount: 0,
  });
  const [fleetBreakdown, setFleetBreakdown] = useState({ inUse: 0, available: 0, maintenance: 0, total: 0 });
  const [tripBreakdown, setTripBreakdown] = useState({ inProgress: 0, completed: 0, pending: 0, delayed: 0 });
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);
  const [allTrips, setAllTrips] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, message }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const user = localStorage.getItem('adminUser');
    if (!user) {
      navigate('/');
      return;
    }
    setAdminUser(JSON.parse(user));
  }, [navigate]);

  const fetchDashboardData = useCallback(async () => {
    if (!adminUser) return;
    try {
      const [tripsRes, alertsRes, driversRes, trucksRes, cargoStatsRes] = await Promise.all([
        api.get('/trips'),
        api.get('/alerts'),
        api.get(`/users/drivers/${adminUser.id}`),
        api.get('/trucks'),
        api.get('/cargo/stats').catch(() => ({ data: { avgOccupancy: 0, totalScans: 0, recentScans: [] } })),
      ]);

      const trips = tripsRes.data || [];
      const allAlerts = alertsRes.data || [];
      const drivers = driversRes.data || [];
      const trucks = trucksRes.data || [];
      const cargoStats = cargoStatsRes.data || { avgOccupancy: 0, totalScans: 0, recentScans: [] };

      setAllTrips(trips);

      const driverIds = drivers.map((d: any) => d.id);
      const activeTrips = trips.filter((t: any) => t.status === 'IN_PROGRESS' || t.status === 'DELAYED').length;

      setTripBreakdown({
        inProgress: trips.filter((t: any) => t.status === 'IN_PROGRESS').length,
        completed: trips.filter((t: any) => t.status === 'COMPLETED').length,
        pending: trips.filter((t: any) => t.status === 'PENDING').length,
        delayed: trips.filter((t: any) => t.status === 'DELAYED').length,
      });

      setFleetBreakdown({
        inUse: trucks.filter((t: any) => t.status === 'IN_USE').length,
        available: trucks.filter((t: any) => t.status === 'AVAILABLE').length,
        maintenance: trucks.filter((t: any) => t.status === 'MAINTENANCE').length,
        total: trucks.length,
      });

      const myAlerts = allAlerts
        .filter((a: any) => {
          if (!a.trip) return true;
          return driverIds.length === 0 || driverIds.includes(a.trip.driverId);
        })
        .map((a: any) => {
          const driver = drivers.find((d: any) => d.id === a.trip?.driverId);
          return {
            ...a,
            driverName: a.trip?.driver?.name || driver?.name || 'Central',
          };
        });

      const criticalAlerts = myAlerts.filter(
        (a: any) => !a.isRead && (a.type === 'danger' || a.type === 'warning'),
      );

      setStats({
        activeTrips,
        avgOccupancy: cargoStats.avgOccupancy ?? 0,
        scansCount: cargoStats.totalScans ?? 0,
        alertsCount: criticalAlerts.length,
      });

      setRecentScans((cargoStats.recentScans || []).slice(0, 8).reverse());
      setRecentAlerts(myAlerts.slice(0, 8));
      setApiOnline(true);
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard', error);
      setApiOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, [adminUser]);

  useEffect(() => {
    if (adminUser) {
      fetchDashboardData();
      const interval = setInterval(fetchDashboardData, 10000);
      return () => clearInterval(interval);
    }
  }, [adminUser, fetchDashboardData]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleMarkAsRead = async (alertId: string) => {
    try {
      await api.put(`/alerts/${alertId}/read`);
      addToast('success', 'Alerta marcado como lido.');
      fetchDashboardData();
    } catch {
      addToast('error', 'Não foi possível atualizar o alerta.');
    }
  };

  const handleExportCSV = () => {
    const header = 'ID,Origem,Destino,Motorista,Placa,Status,Pacotes,UltimaOcupacaoIA\n';
    const rows = allTrips
      .map((t) => {
        const lastOcc = t.cargos?.[0]?.occupancyPercentage ?? '-';
        return `"${t.id}","${t.origin}","${t.destination}","${t.driver?.name || ''}","${t.truck?.plate || ''}","${t.status}",${t.packagesRemaining},"${lastOcc}%"`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truckwise-operacao-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Relatório CSV exportado com sucesso!');
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      const coords = searchQuery.split(',');
      if (coords.length === 2) {
        const lat = parseFloat(coords[0].trim());
        const lng = parseFloat(coords[1].trim());
        if (!isNaN(lat) && !isNaN(lng)) {
          setMapBbox(`${lng - 0.04},${lat - 0.04},${lng + 0.04},${lat + 0.04}`);
          setMapRegion(`Coord: ${lat.toFixed(3)}, ${lng.toFixed(3)}`);
          addToast('info', 'Mapa centralizado na coordenada informada.');
          return;
        }
      }
      addToast('error', 'Informe coordenadas válidas no formato: latitude, longitude');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    navigate('/');
  };

  // Cálculo do gráfico Donut de status da frota
  const totalFleet = Math.max(fleetBreakdown.total, 1);
  const inUsePct = Math.round((fleetBreakdown.inUse / totalFleet) * 100);
  const availPct = Math.round((fleetBreakdown.available / totalFleet) * 100);
  const maintPct = Math.max(0, 100 - inUsePct - availPct);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 font-sans overflow-hidden transition-colors duration-300">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <aside className="w-64 lg:w-72 bg-slate-900 dark:bg-zinc-950 border-r border-slate-800 dark:border-zinc-900 flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center justify-center border-b border-slate-800 dark:border-zinc-900 px-6">
          <h1 className="text-2xl font-bold tracking-wider text-white w-full">
            TRUCK<span className="text-primary-500">WISE</span>
          </h1>
        </div>

        <div className="p-6">
          <p className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-4">
            Menu Principal
          </p>
          <nav className="space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-3 bg-primary-500/10 text-primary-400 rounded-xl border border-primary-500/20 font-medium transition-colors"
            >
              <LayoutDashboard size={20} /> Visão Geral
            </Link>
            <Link
              to="/rotas"
              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white"
            >
              <MapIcon size={20} /> Mapa Avançado
            </Link>
            <Link
              to="/viagens"
              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white"
            >
              <Route size={20} /> Gestão de Viagens
            </Link>
            <Link
              to="/veiculos"
              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white"
            >
              <Truck size={20} /> Gestão de Frota
            </Link>
            <Link
              to="/motoristas"
              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white"
            >
              <UserCircle size={20} /> Equipe de Motoristas
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800 dark:border-zinc-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-colors text-slate-500 dark:text-zinc-500"
          >
            <LogOut size={20} /> Sair do Sistema
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-20 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-900 flex items-center justify-between px-8 z-10 shrink-0 transition-colors">
          <div className="relative w-72 lg:w-[26rem]">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
              size={18}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Buscar Lat, Lng (ex: -6.26, -36.51) + Enter..."
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:ring-1 focus:ring-primary-500 text-sm outline-none transition-all text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600"
            />
          </div>
          <div className="flex items-center gap-5">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-primary-400 flex items-center gap-2 transition-colors"
            >
              <Download size={15} /> Exportar CSV
            </button>
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border ${
                apiOnline
                  ? 'bg-primary-50 dark:bg-primary-500/10 border-primary-100 dark:border-primary-500/20'
                  : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    apiOnline ? 'bg-primary-400' : 'bg-red-400'
                  }`}
                ></span>
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    apiOnline ? 'bg-primary-500' : 'bg-red-500'
                  }`}
                ></span>
              </span>
              <span
                className={`text-xs font-bold uppercase tracking-wide ${
                  apiOnline ? 'text-primary-700 dark:text-primary-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {apiOnline ? 'APIs Online' : 'Reconectando...'}
              </span>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white transition-colors"
              >
                <Bell size={20} />
                {stats.alertsCount > 0 && (
                  <span className="absolute top-1 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full"></span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute top-12 right-0 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl p-4 z-50">
                  <h4 className="font-bold text-slate-800 dark:text-white mb-2">Notificações Recentes</h4>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {recentAlerts.slice(0, 5).map((a) => (
                      <div
                        key={a.id}
                        className="text-sm border-b border-slate-100 dark:border-zinc-800 pb-2 last:border-0 last:pb-0"
                      >
                        <p
                          className={`font-bold ${
                            a.type === 'danger'
                              ? 'text-red-500'
                              : a.type === 'warning'
                              ? 'text-yellow-500'
                              : 'text-primary-500'
                          }`}
                        >
                          {a.title}
                        </p>
                        <p className="text-slate-600 dark:text-zinc-400 text-xs">{a.message}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="mt-3 w-full text-center text-sm text-primary-500 font-bold hover:underline"
                  >
                    Fechar
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 border-l border-slate-200 dark:border-zinc-800 pl-5">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  {adminUser?.name || 'Administrador'}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Torre de Controle</p>
              </div>
              <div className="h-10 w-10 bg-primary-600 dark:bg-primary-500 rounded-full flex items-center justify-center text-white dark:text-black font-bold shadow-md">
                {adminUser?.name?.substring(0, 2).toUpperCase() || 'AD'}
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-8 flex-1 overflow-y-auto space-y-6">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Visão Geral da Operação</h2>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Monitoramento em tempo real de visão computacional, ocupação de carga e telemetria GPS.
              </p>
            </div>
            <div className="flex gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20">
                {tripBreakdown.inProgress} Em Rota
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {tripBreakdown.delayed} Atrasadas
              </span>
              <span className="px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                {tripBreakdown.completed} Concluídas
              </span>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 animate-pulse h-28"
                />
              ))
            ) : (
              <>
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 relative overflow-hidden group shadow-sm">
                  <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-60 text-slate-800 dark:text-zinc-800">
                    <Truck size={90} />
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">
                    Viagens Ativas
                  </p>
                  <div className="flex items-baseline gap-2 relative z-10">
                    <p className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.activeTrips}</p>
                    <span className="text-xs font-bold text-primary-500">de {allTrips.length} totais</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 relative overflow-hidden group shadow-sm">
                  <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-60 text-slate-800 dark:text-zinc-800">
                    <Activity size={90} />
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">
                    Ocupação Média (IA)
                  </p>
                  <div className="flex items-baseline gap-2 relative z-10">
                    <p className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.avgOccupancy}%</p>
                    <span className="text-xs font-semibold text-primary-500">Frota ativa</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 relative overflow-hidden group shadow-sm">
                  <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-60 text-slate-800 dark:text-zinc-800">
                    <CheckCircle size={90} />
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">
                    Escaneamentos IA
                  </p>
                  <div className="flex items-baseline gap-2 relative z-10">
                    <p className="text-4xl font-extrabold text-slate-800 dark:text-white">{stats.scansCount}</p>
                    <span className="text-xs font-semibold text-zinc-500">Inspeções</span>
                  </div>
                </div>

                <div className="bg-red-50 dark:bg-zinc-900 p-5 rounded-2xl border border-red-200 dark:border-red-900/50 relative overflow-hidden group shadow-sm">
                  <div className="absolute -right-4 -top-4 text-red-100 dark:text-zinc-800">
                    <AlertTriangle size={90} />
                  </div>
                  <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-2 uppercase tracking-wide relative z-10">
                    Alertas Críticos
                  </p>
                  <div className="flex items-baseline gap-2 relative z-10">
                    <p className="text-4xl font-extrabold text-red-700 dark:text-white">{stats.alertsCount}</p>
                    <span className="text-xs font-semibold text-red-500">Não lidos</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Gráficos Analíticos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <BarChart3 size={18} className="text-primary-500" /> Histórico de Ocupação por Escaneamento (IA)
                  </h3>
                  <p className="text-xs text-zinc-500">Últimas leituras de visão computacional nas caçambas</p>
                </div>
                <span className="text-xs font-bold text-primary-400 bg-primary-500/10 px-2.5 py-1 rounded-full">
                  Média: {stats.avgOccupancy}%
                </span>
              </div>
              <div className="h-44 flex items-end gap-3 pt-4">
                {recentScans.map((scan: any) => {
                  const pct = Math.max(6, Math.min(100, scan.occupancyPercentage));
                  const barColor =
                    pct >= 70 ? 'bg-primary-500' : pct >= 40 ? 'bg-amber-400' : 'bg-red-500';
                  return (
                    <div key={scan.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[11px] font-bold text-zinc-300">{scan.occupancyPercentage}%</span>
                      <div className="w-full bg-zinc-950 rounded-t-lg h-32 flex items-end overflow-hidden border border-zinc-800/80">
                        <div
                          className={`w-full ${barColor} rounded-t-md transition-all duration-500`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono truncate max-w-full">
                        {scan.transactionId?.slice(-4) || 'IA'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
                  <PieChart size={18} className="text-primary-500" /> Status da Frota
                </h3>
                <p className="text-xs text-zinc-500 mb-5">{fleetBreakdown.total} caminhões monitorados</p>
              </div>

              <div className="flex items-center gap-6">
                <div
                  className="w-28 h-28 rounded-full shrink-0 flex items-center justify-center relative"
                  style={{
                    background: `conic-gradient(#00DB99 0% ${inUsePct}%, #38bdf8 ${inUsePct}% ${inUsePct + availPct}%, #f59e0b ${inUsePct + availPct}% 100%)`,
                  }}
                >
                  <div className="w-20 h-20 rounded-full bg-white dark:bg-zinc-900 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-slate-800 dark:text-white">{inUsePct}%</span>
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Em uso</span>
                  </div>
                </div>

                <div className="space-y-2.5 flex-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary-500"></span> Em Operação
                    </span>
                    <span className="font-bold text-white">{fleetBreakdown.inUse}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Disponíveis
                    </span>
                    <span className="font-bold text-white">{fleetBreakdown.available}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-zinc-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Manutenção
                    </span>
                    <span className="font-bold text-white">{fleetBreakdown.maintenance} ({maintPct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mapa + Feed de IA */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[420px]">
            <div className="xl:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-900">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <MapIcon size={18} className="text-primary-500" /> Rastreamento (Ao vivo)
                </h3>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-3 py-1 rounded-full">
                    {mapRegion}
                  </span>
                  <Link to="/rotas" className="text-xs font-bold text-primary-500 hover:underline">
                    Abrir Mapa Completo →
                  </Link>
                </div>
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-zinc-950 relative min-h-[340px]">
                <iframe
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapBbox}&layer=mapnik`}
                  className="absolute inset-0"
                  style={{
                    filter: isDark
                      ? 'invert(90%) hue-rotate(180deg) brightness(85%) contrast(105%)'
                      : 'contrast(1.05) brightness(0.98)',
                  }}
                ></iframe>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Activity size={18} className="text-primary-500" /> Feed de Alertas IA
                </h3>
                <span className="text-xs text-zinc-500 font-semibold">{recentAlerts.length} eventos</span>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto flex-1 max-h-[380px]">
                {recentAlerts.map((alert: any) => (
                  <div
                    key={alert.id}
                    className={`p-3.5 border rounded-xl transition-opacity ${alert.isRead ? 'opacity-60' : ''} ${
                      alert.type === 'danger'
                        ? 'bg-red-50 dark:bg-zinc-950 border-red-200 dark:border-red-900/40'
                        : alert.type === 'warning'
                        ? 'bg-yellow-50 dark:bg-zinc-950 border-yellow-200 dark:border-yellow-900/40'
                        : 'bg-emerald-50 dark:bg-zinc-950 border-emerald-200 dark:border-emerald-900/40'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <span className="font-bold text-xs text-slate-800 dark:text-white flex items-center gap-1.5">
                        <AlertTriangle
                          size={14}
                          className={
                            alert.type === 'danger'
                              ? 'text-red-500 shrink-0'
                              : alert.type === 'warning'
                              ? 'text-yellow-500 shrink-0'
                              : 'text-primary-500 shrink-0'
                          }
                        />
                        {alert.title}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-black/5 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 shrink-0">
                        {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{alert.message}</p>
                    <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/5 flex justify-between items-center">
                      <button
                        onClick={() => navigate('/motoristas')}
                        className="text-xs font-bold text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:underline"
                      >
                        <UserCircle size={13} /> {alert.driverName}
                      </button>
                      {!alert.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="text-xs font-semibold text-zinc-400 hover:text-primary-400 flex items-center gap-1"
                        >
                          <Check size={12} /> Marcar lido
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
