import { useState, useEffect } from 'react';
import { MapPin, Navigation, ArrowLeft, Loader2, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function ChangeView({ bounds }: { bounds: L.LatLngBoundsExpression | null }) {
  const map = useMap();
  if (bounds) map.fitBounds(bounds, { padding: [50, 50] });
  return null;
}

export default function RouteMap() {
  const defaultCenter: [number, number] = [-6.2605, -36.5164];
  const [originLat, setOriginLat] = useState('-6.2605');
  const [originLng, setOriginLng] = useState('-36.5164');
  const [destLat, setDestLat] = useState('-6.2000');
  const [destLng, setDestLng] = useState('-36.4500');
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [mapBounds, setMapBounds] = useState<L.LatLngBoundsExpression | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{distance: string, duration: string} | null>(null);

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

  const handleGenerateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.get(`https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`);
      const data = response.data;
      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
        setRouteCoords(coordinates);
        setRouteInfo({ distance: (route.distance / 1000).toFixed(1), duration: Math.round(route.duration / 60).toString() });
        setMapBounds(L.latLngBounds(coordinates));
      }
    } catch (error) {
      alert("Erro ao calcular a rota.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
      <div className="w-[420px] bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 z-20 flex flex-col shrink-0 shadow-2xl transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center">
          <div>
            <Link to="/dashboard" className="text-slate-500 dark:text-zinc-400 flex items-center gap-2 text-sm font-bold mb-4 hover:text-slate-800 dark:hover:text-white transition-colors">
              <ArrowLeft size={16} /> Voltar ao Dashboard
            </Link>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Navigation className="text-emerald-600 dark:text-emerald-500" /> Roteirizador</h2>
          </div>
          <button onClick={() => setIsDark(!isDark)} className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-slate-50 dark:bg-zinc-950">
             {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <form onSubmit={handleGenerateRoute} className="space-y-6">
            <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
              <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase mb-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-emerald-500 bg-transparent"></div> Partida
              </label>
              <div className="flex gap-3">
                <input required value={originLat} onChange={(e) => setOriginLat(e.target.value)} placeholder="Lat" className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" />
                <input required value={originLng} onChange={(e) => setOriginLng(e.target.value)} placeholder="Lng" className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
              <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase mb-3 flex items-center gap-2"><MapPin size={14} className="text-emerald-500" /> Destino</label>
              <div className="flex gap-3">
                <input required value={destLat} onChange={(e) => setDestLat(e.target.value)} placeholder="Lat" className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" />
                <input required value={destLng} onChange={(e) => setDestLng(e.target.value)} placeholder="Lng" className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-white" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 disabled:bg-slate-300 dark:disabled:bg-zinc-700 text-white dark:text-black font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Navigation size={20} />} Traçar Rota
            </button>
          </form>

          {routeInfo && (
            <div className="mt-8 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-5 rounded-xl animate-in fade-in">
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 mb-3">Estimativa da Viagem</h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-emerald-600 dark:text-zinc-400 uppercase font-bold">Distância</p>
                  <p className="text-2xl font-black text-emerald-700 dark:text-white">{routeInfo.distance} <span className="text-sm font-medium text-emerald-600 dark:text-zinc-400">km</span></p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-600 dark:text-zinc-400 uppercase font-bold">Tempo</p>
                  <p className="text-2xl font-black text-emerald-700 dark:text-white">{routeInfo.duration} <span className="text-sm font-medium text-emerald-600 dark:text-zinc-400">min</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 relative z-10">
        <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
          <ChangeView bounds={mapBounds} />
          
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
            url={isDark 
              ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
              : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"}
          />

          {routeCoords.length > 0 && (
            <>
              <Polyline positions={routeCoords} color="#10b981" weight={6} opacity={0.8} />
              <Marker position={[parseFloat(originLat), parseFloat(originLng)]}><Popup>Partida</Popup></Marker>
              <Marker position={[parseFloat(destLat), parseFloat(destLng)]}><Popup>Destino</Popup></Marker>
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}