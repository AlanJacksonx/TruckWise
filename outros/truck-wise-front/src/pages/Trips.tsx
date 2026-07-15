import { useState, useEffect } from 'react';
import { Route, Navigation, ArrowLeft, MapPin, Package, Clock, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Trips() {
  const [showForm, setShowForm] = useState(false);
  const [trips, setTrips] = useState([{ id: 'TRK-001', origin: 'Centro de Distribuição - RN', dest: 'Cliente Alpha - PB', driver: 'Carlos Eduardo', date: '15/07/2026', status: 'Em Andamento' }]);
  const [newTrip, setNewTrip] = useState({ origin: '', dest: '', driver: '', date: '' });

  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    setTrips([{ id: `TRK-00${trips.length + 2}`, origin: newTrip.origin, dest: newTrip.dest, driver: newTrip.driver, date: newTrip.date, status: 'Aguardando Início' }, ...trips]);
    setShowForm(false);
    setNewTrip({ origin: '', dest: '', driver: '', date: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-8 font-sans transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <Link to="/dashboard" className="text-slate-500 dark:text-zinc-400 flex items-center gap-2 text-sm font-bold mb-2 hover:text-slate-800 dark:hover:text-white transition-colors"><ArrowLeft size={16} /> Voltar ao Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3"><Route className="text-emerald-600 dark:text-emerald-500" /> Gestão de Viagens</h1>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-white dark:bg-zinc-900">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-lg">
              {showForm ? 'Fechar Formulário' : 'Criar Nova Viagem'}
            </button>
          </div>
        </header>

        {showForm && (
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 mb-8 animate-in fade-in slide-in-from-top-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-zinc-800 pb-2">Despachar Nova Viagem</h2>
            <form onSubmit={handleCreateTrip} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wide flex items-center gap-2"><MapPin size={16}/> Rota</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Origem</label>
                  <input required value={newTrip.origin} onChange={e => setNewTrip({...newTrip, origin: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="Ex: Currais Novos, RN" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Destino</label>
                  <input required value={newTrip.dest} onChange={e => setNewTrip({...newTrip, dest: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="Ex: Natal, RN" />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wide flex items-center gap-2"><Package size={16}/> Atribuição</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Motorista</label>
                  <select required value={newTrip.driver} onChange={e => setNewTrip({...newTrip, driver: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white">
                    <option value="">Selecione um funcionário...</option>
                    <option value="Carlos Eduardo">Carlos (PLK-9087)</option>
                    <option value="João Emanuel">João (ABC-1234)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">Data Prevista</label>
                  <input required type="date" value={newTrip.date} onChange={e => setNewTrip({...newTrip, date: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white dark:[color-scheme:dark]" />
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end mt-4 border-t border-slate-100 dark:border-zinc-800 pt-4">
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-transform active:scale-95 shadow">
                  <Navigation size={18} /> Confirmar e Despachar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm transition-colors">
           <div className="p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900">
             <h3 className="font-bold text-slate-800 dark:text-white">Histórico de Viagens</h3>
           </div>
           
           <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">ID Rota</th>
                <th className="p-4 font-bold">Trajeto</th>
                <th className="p-4 font-bold">Motorista</th>
                <th className="p-4 font-bold">Data</th>
                <th className="p-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => (
                <tr key={trip.id} className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="p-4 font-bold text-slate-800 dark:text-white">{trip.id}</td>
                  <td className="p-4 text-slate-600 dark:text-zinc-300 font-medium">{trip.origin} <br/><span className="text-xs text-emerald-600 dark:text-emerald-500">➜ {trip.dest}</span></td>
                  <td className="p-4 text-slate-600 dark:text-zinc-400">{trip.driver}</td>
                  <td className="p-4 text-slate-600 dark:text-zinc-400 flex items-center gap-1 mt-2"><Clock size={14}/> {trip.date}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${trip.status === 'Em Andamento' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'}`}>
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}