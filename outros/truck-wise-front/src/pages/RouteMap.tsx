import { useState } from 'react';
import { MapPin, Navigation, ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Correção do ícone padrão do Leaflet no React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Componente auxiliar para re-centralizar o mapa quando a rota muda
function ChangeView({ bounds }: { bounds: L.LatLngBoundsExpression | null }) {
  const map = useMap();
  if (bounds) map.fitBounds(bounds, { padding: [50, 50] });
  return null;
}

export default function RouteMap() {
  // Coordenadas padrão (Currais Novos/RN)
  const defaultCenter: [number, number] = [-6.2605, -36.5164];
  
  const [originLat, setOriginLat] = useState('-6.2605');
  const [originLng, setOriginLng] = useState('-36.5164');
  const [destLat, setDestLat] = useState('-6.2000');
  const [destLng, setDestLng] = useState('-36.4500');

  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [mapBounds, setMapBounds] = useState<L.LatLngBoundsExpression | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{distance: string, duration: string} | null>(null);

  const handleGenerateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // API gratuita do OSRM (Atenção: O formato da URL é Lng,Lat e não Lat,Lng)
      const response = await axios.get(
        `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`
      );

      const data = response.data;
      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        
        // O GeoJSON inverte as coordenadas (Lng, Lat). Precisamos arrumar para o Leaflet (Lat, Lng)
        const coordinates = route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
        
        setRouteCoords(coordinates);
        
        // Converte distância (metros -> km) e duração (segundos -> minutos)
        setRouteInfo({
          distance: (route.distance / 1000).toFixed(1),
          duration: Math.round(route.duration / 60).toString()
        });

        // Cria a "caixa" visual para o mapa dar zoom exato na rota inteira
        const bounds = L.latLngBounds(coordinates);
        setMapBounds(bounds);
      }
    } catch (error) {
      alert("Erro ao calcular a rota. Verifique as coordenadas digitadas.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Painel Lateral */}
      <div className="w-[420px] bg-white shadow-2xl z-20 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-100">
          <Link to="/dashboard" className="text-blue-600 flex items-center gap-2 text-sm font-bold mb-4 hover:underline">
            <ArrowLeft size={16} /> Voltar ao Dashboard
          </Link>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Navigation className="text-blue-600" /> Roteirizador Avançado
          </h2>
          <p className="text-sm text-slate-500 mt-1">Integração OSRM Direcional (Gratuita)</p>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <form onSubmit={handleGenerateRoute} className="space-y-6">
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-blue-500 bg-white"></div> Partida (Coordenadas)
              </label>
              <div className="flex gap-3">
                <input required value={originLat} onChange={(e) => setOriginLat(e.target.value)} placeholder="Latitude" className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500" />
                <input required value={originLng} onChange={(e) => setOriginLng(e.target.value)} placeholder="Longitude" className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                <MapPin size={14} className="text-red-500" /> Destino (Coordenadas)
              </label>
              <div className="flex gap-3">
                <input required value={destLat} onChange={(e) => setDestLat(e.target.value)} placeholder="Latitude" className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500" />
                <input required value={destLng} onChange={(e) => setDestLng(e.target.value)} placeholder="Longitude" className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Navigation size={20} />}
              Traçar Rota no Mapa
            </button>
          </form>

          {/* Resultado do Cálculo */}
          {routeInfo && (
            <div className="mt-8 bg-emerald-50 border border-emerald-200 p-5 rounded-xl animate-in fade-in slide-in-from-bottom-2">
              <h3 className="text-sm font-bold text-emerald-800 mb-3">Estimativa da Viagem</h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-emerald-600 uppercase font-bold">Distância</p>
                  <p className="text-2xl font-black text-emerald-700">{routeInfo.distance} <span className="text-sm font-medium">km</span></p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-600 uppercase font-bold">Tempo (Trânsito Livre)</p>
                  <p className="text-2xl font-black text-emerald-700">{routeInfo.duration} <span className="text-sm font-medium">min</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Área do Mapa (React Leaflet) */}
      <div className="flex-1 relative z-10">
        <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
          <ChangeView bounds={mapBounds} />
          
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* A famosa linha curva-a-curva */}
          {routeCoords.length > 0 && (
            <>
              <Polyline positions={routeCoords} color="#6366f1" weight={6} opacity={0.8} />
              
              <Marker position={[parseFloat(originLat), parseFloat(originLng)]}>
                <Popup>Ponto de Partida</Popup>
              </Marker>
              
              <Marker position={[parseFloat(destLat), parseFloat(destLng)]}>
                <Popup>Destino Final</Popup>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}