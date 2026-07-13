import { useState } from 'react';
import { LayoutDashboard, Map as MapIcon, Activity, Truck, AlertTriangle, CheckCircle, Search, Bell, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Coordenadas iniciais ajustadas para a região da busca da imagem
  const [mapBbox, setMapBbox] = useState("-36.79,-6.31,-36.75,-6.27");
  const [mapRegion, setMapRegion] = useState("Currais Novos / RN");

  // Função que detecta quando o usuário aperta 'Enter' na barra de busca
  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      // Tenta identificar se o usuário digitou coordenadas (Lat, Lng)
      const coords = searchQuery.split(',');
      
      if (coords.length === 2) {
        const lat = parseFloat(coords[0].trim());
        const lng = parseFloat(coords[1].trim());
        
        if (!isNaN(lat) && !isNaN(lng)) {
          // Calcula a "caixa" (Bounding Box) do OpenStreetMap ao redor do ponto
          const minLon = lng - 0.02;
          const maxLon = lng + 0.02;
          const minLat = lat - 0.02;
          const maxLat = lat + 0.02;
          
          setMapBbox(`${minLon},${minLat},${maxLon},${maxLat}`);
          setMapRegion("Busca por Coordenada");
        }
      } else {
        // Se for texto (ex: nome de rua), avisa que precisa de integração via API para texto
        alert("Para busca por texto, a API do Google Maps precisará ser ativada no Backend. Tente buscar por coordenadas: -6.29, -36.77");
      }
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      
      {/* Sidebar - AGORA COM LINKS REAIS */}
      <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col shadow-2xl z-20 shrink-0">
        <div className="h-20 flex items-center justify-center border-b border-slate-800 px-6">
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 w-full">
            TRUCK<span className="text-white">WISE</span>
          </h1>
        </div>
        
        <div className="p-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Menu Principal</p>
          <nav className="space-y-2">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-blue-600/10 text-blue-400 rounded-xl border border-blue-500/20 font-medium transition-colors">
              <LayoutDashboard size={20} /> Visão Geral
            </Link>
            <Link to="/rotas" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-200">
              <MapIcon size={20} /> Mapa em Tempo Real
            </Link>
            <a href="#" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-200 cursor-not-allowed opacity-50">
              <Activity size={20} /> Relatórios de IA
            </a>
            <Link to="/veiculos" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-200">
              <Truck size={20} /> Gestão de Frota
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-colors text-slate-400">
            <LogOut size={20} /> Sair do Sistema
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Topbar - BARRA DE BUSCA FUNCIONAL */}
        <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 z-10 shrink-0 border-b border-slate-200">
          <div className="relative w-[28rem]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Buscar Lat, Lng e aperte Enter..." 
              className="w-full pl-12 pr-4 py-2.5 bg-slate-100/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white text-sm outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">APIs Online</span>
            </div>
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell size={22} />
              <span className="absolute top-1 right-1.5 h-2.5 w-2.5 bg-red-500 border-2 border-white rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-slate-700">Administrador</p>
                <p className="text-xs text-slate-500">Logística Central</p>
              </div>
              <div className="h-10 w-10 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 flex-1 overflow-y-auto bg-slate-50">
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Visão Geral da Operação</h2>
            <p className="text-slate-500">Acompanhamento em tempo real das análises de IA e geolocalização.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Truck size={100} /></div>
              <p className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide relative z-10">Veículos em Rota</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800">42</p>
                <span className="text-sm font-medium text-emerald-500">+3 hoje</span>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Activity size={100} /></div>
              <p className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide relative z-10">Ocupação Média</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800">84%</p>
                <span className="text-sm font-medium text-emerald-500">Ideal</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><CheckCircle size={100} /></div>
              <p className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide relative z-10">Escaneamentos (IA)</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold text-slate-800">128</p>
                <span className="text-sm font-medium text-slate-400">Últimas 24h</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-2xl shadow-md border border-red-600 flex flex-col text-white relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform"><AlertTriangle size={100} /></div>
              <p className="text-sm font-bold text-red-100 mb-2 uppercase tracking-wide relative z-10">Alertas Críticos</p>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="text-4xl font-extrabold">2</p>
                <span className="text-sm font-medium text-red-200">Requer atenção</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 min-h-[500px]">
            {/* MAPA DINÂMICO */}
            <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <MapIcon size={20} className="text-blue-600" /> Rastreamento Geográfico (Ao vivo)
                </h3>
                <span className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  Região: {mapRegion}
                </span>
              </div>
              <div className="flex-1 bg-slate-200 relative">
                 <iframe 
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  scrolling="no" 
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapBbox}&layer=mapnik`}
                  className="absolute inset-0"
                  style={{ filter: "contrast(1.05) brightness(0.98)" }}
                ></iframe>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Activity size={20} className="text-blue-600" /> Feed de IA (Tempo Real)
                </h3>
              </div>
              
              <div className="p-5 space-y-4 overflow-y-auto flex-1">
                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-slate-800 flex items-center gap-2"><Truck size={16} className="text-emerald-600"/> PLK-9087</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">Agora</span>
                  </div>
                  <p className="text-sm text-slate-600 flex items-center gap-1">
                    <CheckCircle size={16} className="text-emerald-500" />
                    Leitura de imagem aprovada.
                  </p>
                  <p className="text-sm mt-1 text-slate-700 font-medium ml-5">Ocupação: <span className="text-emerald-600 font-bold">78%</span></p>
                </div>

                <div className="p-4 bg-red-50 border border-red-200 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-slate-800 flex items-center gap-2"><Truck size={16} className="text-red-600"/> ABC-1234</span>
                    <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded">Há 15 min</span>
                  </div>
                  <p className="text-sm text-slate-800 font-medium flex items-center gap-1">
                    <AlertTriangle size={16} className="text-red-600" />
                    Alerta de Carga
                  </p>
                  <p className="text-sm mt-1 text-slate-600 ml-5">Queda drástica de ocupação fora de rota autorizada.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}