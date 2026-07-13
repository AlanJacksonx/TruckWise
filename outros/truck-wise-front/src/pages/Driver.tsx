import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Camera, MapPin, CheckCircle2, Circle, Truck, Loader2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Driver() {
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setResult(null);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('latitude', '-23.55052'); 
    formData.append('longitude', '-46.633308');

    try {
      const response = await axios.post('http://localhost:3000/api/cargo/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data.record);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || 'Falha ao conectar com o servidor. Verifique se o backend está rodando.');
      console.error(error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen shadow-2xl relative font-sans flex flex-col">
      <header className="bg-gradient-to-r from-blue-700 to-blue-800 text-white p-6 shadow-md rounded-b-3xl">
        <div className="flex items-center justify-between mb-2">
          <Link to="/" className="text-blue-200 hover:text-white text-sm font-medium transition-colors">
            ← Voltar
          </Link>
          <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center text-lg font-bold backdrop-blur-sm border border-white/30">
            AL
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-wide">Truck Wise</h1>
          <p className="text-blue-200 text-sm flex items-center gap-2 mt-1 bg-blue-900/30 w-fit px-3 py-1 rounded-full border border-blue-500/30">
            <Truck size={14} /> Veículo: PLK-9087
          </p>
        </div>
      </header>

      <main className="p-6 flex-1 space-y-6">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-blue-50 p-3 rounded-xl text-blue-600 border border-blue-100">
              <MapPin size={24} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-lg">Próxima Parada</h2>
              <p className="text-sm text-slate-500">Centro de Distribuição - SP</p>
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-sm text-slate-600 font-medium text-center border border-slate-100">
            Previsão de chegada: <span className="text-blue-600 font-bold text-base">14:30</span>
          </div>
        </div>

        <div className="space-y-4">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-4 px-4 rounded-2xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 transition-all active:scale-95"
          >
            {isUploading ? <Loader2 size={24} className="animate-spin" /> : <Camera size={24} />}
            <span className="text-lg">{isUploading ? 'Processando IA...' : 'Escanear Carga (IA)'}</span>
          </button>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 flex gap-3 animate-in fade-in slide-in-from-bottom-2">
              <AlertCircle size={24} className="shrink-0" />
              <p className="text-sm">{errorMsg}</p>
            </div>
          )}

          {result && (
            <div className={`p-5 rounded-2xl border flex items-start gap-4 animate-in fade-in zoom-in-95 duration-300 shadow-sm ${result.cargoStatus.hasCargo ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-yellow-50 border-yellow-200 text-yellow-900'}`}>
              <CheckCircle2 size={28} className={result.cargoStatus.hasCargo ? 'text-emerald-500' : 'text-yellow-500'} />
              <div>
                <h3 className="font-bold text-lg mb-1">Leitura Aprovada</h3>
                <p className="text-sm mb-1">Ocupação detectada: <strong className="text-lg">{result.cargoStatus.occupancyPercentage}%</strong></p>
                <p className="text-xs opacity-70">Transação ID: {result.transactionId}</p>
              </div>
            </div>
          )}
        </div>

        <div>
          <h3 className="font-bold text-slate-700 mb-3 ml-1 text-lg">Checklist de Viagem</h3>
          <ul className="space-y-3 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <li className="flex items-center gap-3 text-sm">
              <CheckCircle2 className="text-blue-600 shrink-0" size={22} />
              <span className="line-through text-slate-400">Inspeção veicular de saída</span>
            </li>
            <li className="flex items-center gap-3 text-sm">
              <Circle className="text-slate-300 shrink-0" size={22} />
              <span className="text-slate-700 font-medium">Confirmar desembarque no cliente A</span>
            </li>
            <li className="flex items-center gap-3 text-sm">
              <Circle className="text-slate-300 shrink-0" size={22} />
              <span className="text-slate-700 font-medium">Registrar abastecimento</span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}