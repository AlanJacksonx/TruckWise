import { useState, useEffect } from 'react';
import { LayoutDashboard, Map as MapIcon, Activity, Truck, AlertTriangle, CheckCircle, Search, Bell, LogOut, Route, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mapBbox, setMapBbox] = useState("-36.79,-6.31,-36.75,-6.27");
  const [mapRegion, setMapRegion] = useState("Currais Novos / RN");

  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      const coords = searchQuery.split(',');
      if (coords.length === 2) {
        const lat = parseFloat(coords[0].trim());
        const lng = parseFloat(coords[1].trim());
        if (!isNaN(lat) && !isNaN(lng)) {
          setMapBbox(`${lng - 0.02},${lat - 0.02},${lng + 0.02},${lat + 0.02}`);
          setMapRegion("Busca por Coordenada");
        }
      }
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 font-sans overflow-hidden transition-colors duration-300">
      
      <aside className="w-72 bg-slate-900 dark:bg-zinc-950 border-r border-slate-800 dark:border-zinc-900 flex flex-col z-20 shrink-0">
        <div className="h-20 flex items-center justify-center border-b border-slate-800 dark:border-zinc-900 px-6">
          <h1 className="text-2xl font-bold tracking-wider text-white w-full">
            TRUCK<span className="text-emerald-500">WISE</span>
          </h1>
        </div>
        
        <div className="p-6">
          <p className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-4">Menu Principal</p>
          <nav className="space-y-2">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 font-medium transition-colors">
              <LayoutDashboard size={20} /> Visão Geral
            </Link>
            <Link to="/rotas" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white">
              <MapIcon size={20} /> Mapa Avançado
            </Link>
            <Link to="/viagens" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white">
              <Route size={20} /> Gestão de Viagens
            </Link>
            <Link to="/veiculos" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 dark:hover:bg-zinc-900 rounded-xl transition-colors text-slate-400 dark:text-zinc-400 hover:text-white">
              <Truck size={20} /> Frota e Motoristas
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800 dark:border-zinc-900">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-colors text-slate-500 dark:text-zinc-500">
            <LogOut size={20} /> Sair do Sistema
          </Link>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-20 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-900 flex items-center justify-between px-8 z-10 shrink-0 transition-colors">
          <div className="relative w-[28rem]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
            <input 
              type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch}
              placeholder="Buscar Lat, Lng e aperte Enter..." 
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:ring-1 focus:ring-emerald-500 text-sm outline-none transition-all text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600"
            />
          </div>
          <div className="flex items-center gap-6">
            <button onClick={() => setIsDark(!isDark)} className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white transition-colors">
              {isDark ? <Sun size={22} /> : <Moon size={22} />}
            </button>
            <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 rounded-full border border-emerald-100 dark:border-emerald-500/20">
              <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">APIs Online</span>
            </div>
            <button className="relative p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white transition-colors">
              <Bell size={22} />
              <span className="absolute top-1 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 dark:border-zinc-800 pl-6">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-slate-800 dark:text-white">Administrador</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Logística Central</p>
              </div>
              <div className="h-10 w-10 bg-emerald-600 dark:bg-emerald-500 rounded-full flex items-center justify-center text-white dark:text-black font-bold shadow-md">AD</div>
            </div>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-y-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Visão Geral da Operação</h2>
            <p className="text-slate-500 dark:text-zinc-400">Acompanhamento em tempo real das análises de IA e geolocalização.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col relative overflow-hidden group shadow-sm">
              <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-100 text-slate-800 dark:text-zinc-800 group-hover:scale-110 transition-transform"><Truck size={100} /></div>
              <p className="text-sm font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">Veículos em Rota</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800 dark:text-white">42</p>
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-500">+3 hoje</span>
              </div>
            </div>
            
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col relative overflow-hidden group shadow-sm">
              <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-100 text-slate-800 dark:text-zinc-800 group-hover:scale-110 transition-transform"><Activity size={100} /></div>
              <p className="text-sm font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">Ocupação Média</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800 dark:text-white">84%</p>
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-500">Ideal</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col relative overflow-hidden group shadow-sm">
              <div className="absolute -right-4 -top-4 opacity-5 dark:opacity-100 text-slate-800 dark:text-zinc-800 group-hover:scale-110 transition-transform"><CheckCircle size={100} /></div>
              <p className="text-sm font-bold text-slate-500 dark:text-zinc-400 mb-2 uppercase tracking-wide relative z-10">Escaneamentos (IA)</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800 dark:text-white">128</p>
                <span className="text-sm font-medium text-slate-400 dark:text-zinc-500">Últimas 24h</span>
              </div>
            </div>

            <div className="bg-red-50 dark:bg-zinc-900 p-6 rounded-2xl border border-red-200 dark:border-red-900/50 flex flex-col relative overflow-hidden group shadow-sm">
              <div className="absolute -right-4 -top-4 text-red-100 dark:text-zinc-800 group-hover:scale-110 transition-transform"><AlertTriangle size={100} /></div>
              <p className="text-sm font-bold text-red-600 dark:text-red-400 mb-2 uppercase tracking-wide relative z-10">Alertas Críticos</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-red-700 dark:text-white">2</p>
                <span className="text-sm font-medium text-red-500">Requer atenção</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 min-h-[500px]">
            <div className="xl:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col shadow-sm">
              <div className="p-5 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-900">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><MapIcon size={20} className="text-emerald-600 dark:text-emerald-500" /> Rastreamento (Ao vivo)</h3>
                <span className="text-xs font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-3 py-1 rounded-full">Região: {mapRegion}</span>
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-zinc-950 relative">
                 <iframe 
                  width="100%" height="100%" frameBorder="0" scrolling="no" 
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapBbox}&layer=mapnik`}
                  className="absolute inset-0"
                  style={{ filter: isDark ? "invert(90%) hue-rotate(180deg) brightness(85%) contrast(105%)" : "contrast(1.05) brightness(0.98)" }}
                ></iframe>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col shadow-sm">
              <div className="p-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><Activity size={20} className="text-emerald-600 dark:text-emerald-500" /> Feed de IA</h3>
              </div>
              
              <div className="p-5 space-y-4 overflow-y-auto flex-1">
                <div className="p-4 bg-emerald-50 dark:bg-zinc-950 border border-emerald-100 dark:border-zinc-800 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><Truck size={16} className="text-emerald-600 dark:text-emerald-500"/> PLK-9087</span>
                    <span className="text-xs font-bold text-white dark:text-black bg-emerald-600 dark:bg-emerald-500 px-2 py-0.5 rounded">Agora</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 flex items-center gap-1"><CheckCircle size={16} className="text-emerald-500" /> Leitura aprovada.</p>
                  <p className="text-sm mt-1 text-slate-700 dark:text-zinc-300 ml-5">Ocupação: <span className="text-emerald-600 dark:text-emerald-400 font-bold">78%</span></p>
                </div>

                <div className="p-4 bg-red-50 dark:bg-zinc-950 border border-red-200 dark:border-red-900/30 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><Truck size={16} className="text-red-600 dark:text-red-500"/> ABC-1234</span>
                    <span className="text-xs font-bold text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-500/10 px-2 py-0.5 rounded">Há 15 min</span>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-white font-medium flex items-center gap-1"><AlertTriangle size={16} className="text-red-600 dark:text-red-500" /> Alerta de Carga</p>
                  <p className="text-sm mt-1 text-slate-600 dark:text-zinc-400 ml-5">Queda drástica de ocupação fora de rota autorizada.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}