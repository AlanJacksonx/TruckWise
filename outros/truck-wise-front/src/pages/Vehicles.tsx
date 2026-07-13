import { useState } from 'react';
import { Truck, Plus, Search, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([
    { id: 1, plate: 'PLK-9087', model: 'Volvo FH 540', year: 2023, status: 'Em Rota' },
    { id: 2, plate: 'ABC-1234', model: 'Scania R450', year: 2021, status: 'Manutenção' },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ plate: '', model: '', year: '' });

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setVehicles([...vehicles, { 
      id: vehicles.length + 1, 
      plate: newVehicle.plate.toUpperCase(), 
      model: newVehicle.model, 
      year: parseInt(newVehicle.year), 
      status: 'Disponível' 
    }]);
    setShowModal(false);
    setNewVehicle({ plate: '', model: '', year: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <Link to="/dashboard" className="text-blue-600 flex items-center gap-2 text-sm font-bold mb-2 hover:underline">
              <ArrowLeft size={16} /> Voltar ao Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <Truck className="text-blue-600" /> Gestão de Frota
            </h1>
          </div>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg">
            <Plus size={20} /> Novo Veículo
          </button>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Buscar placa..." className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <span className="text-sm font-medium text-slate-500">Total: {vehicles.length} veículos</span>
          </div>
          
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="p-4 font-bold">Placa</th>
                <th className="p-4 font-bold">Modelo</th>
                <th className="p-4 font-bold">Ano</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-800">{v.plate}</td>
                  <td className="p-4 text-slate-600">{v.model}</td>
                  <td className="p-4 text-slate-600">{v.year}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center w-fit gap-1 ${
                      v.status === 'Em Rota' ? 'bg-blue-100 text-blue-700' : 
                      v.status === 'Manutenção' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {v.status === 'Manutenção' ? <AlertTriangle size={12}/> : <CheckCircle size={12}/>}
                      {v.status}
                    </span>
                  </td>
                  <td className="p-4 text-blue-600 text-sm font-bold cursor-pointer hover:underline">Editar</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Simples de Cadastro */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md">
              <h2 className="text-xl font-bold mb-4 text-slate-800">Cadastrar Novo Veículo</h2>
              <form onSubmit={handleAddVehicle} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Placa (Mercosul)</label>
                  <input required value={newVehicle.plate} onChange={e => setNewVehicle({...newVehicle, plate: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none" placeholder="ABC-1234" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Modelo do Caminhão</label>
                  <input required value={newVehicle.model} onChange={e => setNewVehicle({...newVehicle, model: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none" placeholder="Ex: Scania R450" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Ano de Fabricação</label>
                  <input required type="number" value={newVehicle.year} onChange={e => setNewVehicle({...newVehicle, year: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg outline-none" placeholder="2024" />
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md">Salvar Veículo</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}