import { useState, useEffect } from 'react';
import { Truck, Plus, Search, CheckCircle, AlertTriangle, ArrowLeft, UserCircle, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([
    { id: 1, plate: 'PLK-9087', model: 'Volvo FH 540', year: 2023, driver: 'Carlos Eduardo', status: 'Em Rota' },
    { id: 2, plate: 'ABC-1234', model: 'Scania R450', year: 2021, driver: 'João Emanuel', status: 'Manutenção' },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ plate: '', model: '', year: '', driver: '' });

  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setVehicles([...vehicles, { id: vehicles.length + 1, plate: newVehicle.plate.toUpperCase(), model: newVehicle.model, year: parseInt(newVehicle.year), driver: newVehicle.driver || 'Sem Motorista', status: 'Disponível' }]);
    setShowModal(false);
    setNewVehicle({ plate: '', model: '', year: '', driver: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-8 font-sans transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <Link to="/dashboard" className="text-slate-500 dark:text-zinc-400 flex items-center gap-2 text-sm font-bold mb-2 hover:text-slate-800 dark:hover:text-white transition-colors"><ArrowLeft size={16} /> Voltar ao Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3"><Truck className="text-emerald-600 dark:text-emerald-500" /> Gestão de Frota</h1>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-white dark:bg-zinc-900">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setShowModal(true)} className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-lg">
              <Plus size={20} /> Cadastrar Veículo
            </button>
          </div>
        </header>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm transition-colors">
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-900">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" size={18} />
              <input type="text" placeholder="Buscar placa ou motorista..." className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg text-sm outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">Total: {vehicles.length} veículos</span>
          </div>
          
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-sm border-b border-slate-200 dark:border-zinc-800">
                <th className="p-4 font-bold">Placa</th>
                <th className="p-4 font-bold">Modelo (Ano)</th>
                <th className="p-4 font-bold">Motorista Responsável</th>
                <th className="p-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="p-4 font-bold text-slate-800 dark:text-white">{v.plate}</td>
                  <td className="p-4 text-slate-600 dark:text-zinc-400">{v.model} ({v.year})</td>
                  <td className="p-4 text-slate-600 dark:text-zinc-300 flex items-center gap-2 font-medium"><UserCircle size={18} className="text-emerald-500" /> {v.driver}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center w-fit gap-1 ${v.status === 'Em Rota' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : v.status === 'Manutenção' ? 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400' : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'}`}>
                      {v.status === 'Manutenção' ? <AlertTriangle size={12}/> : <CheckCircle size={12}/>}
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-200 dark:border-zinc-800 w-full max-w-md animate-in fade-in zoom-in-95">
              <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Cadastrar Frota e Equipe</h2>
              <form onSubmit={handleAddVehicle} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Placa</label>
                    <input required value={newVehicle.plate} onChange={e => setNewVehicle({...newVehicle, plate: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="ABC-1234" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Ano</label>
                    <input required type="number" value={newVehicle.year} onChange={e => setNewVehicle({...newVehicle, year: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="2024" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Modelo do Caminhão</label>
                  <input required value={newVehicle.model} onChange={e => setNewVehicle({...newVehicle, model: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="Ex: Scania R450" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-zinc-400 mb-1">Nome do Motorista</label>
                  <input value={newVehicle.driver} onChange={e => setNewVehicle({...newVehicle, driver: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" placeholder="Ex: Carlos Eduardo" />
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-500 dark:text-zinc-400 font-bold hover:text-slate-800 dark:hover:text-white">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black font-bold rounded-lg transition-transform active:scale-95">Salvar Cadastro</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}