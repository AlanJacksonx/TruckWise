import { useState, useEffect, useCallback } from 'react';
import { MapPin, Navigation, ArrowLeft, Loader2, Sun, Moon, Radio } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api } from '../api';
import { ToastContainer, type ToastMessage } from '../components/Toast';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function ChangeView({ bounds }: { bounds: L.LatLngBoundsExpression | null }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [50, 50] });
  }, [bounds, map]);
  return null;
}

export default function RouteMap() {
  const navigate = useNavigate();
  const defaultCenter: [number, number] = [-6.2605, -36.5164];
  const [originLat, setOriginLat] = useState('-6.2605');
  const [originLng, setOriginLng] = useState('-36.5164');
  const [destLat, setDestLat] = useState('-5.7945');
  const [destLng, setDestLng] = useState('-35.2110');
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [mapBounds, setMapBounds] = useState<L.LatLngBoundsExpression | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [liveLocations, setLiveLocations] = useState<any[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light');

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, message }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('adminUser')) {
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const loadTelemetry = async () => {
      try {
        const res = await api.get('/locations');
        const locs = res.data || [];
        // Mantém a posição mais recente de cada viagem
        const latestByTrip = new Map<string, any>();
        for (const loc of locs) {
          if (!latestByTrip.has(loc.tripId)) {
            latestByTrip.set(loc.tripId, loc);
          }
        }
        setLiveLocations(Array.from(latestByTrip.values()));
      } catch {
        // Silencioso no polling
      }
    };
    loadTelemetry();
    const timer = setInterval(loadTelemetry, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleGenerateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.get(
        `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`,
      );
      const data = response.data;
      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map(
          (coord: number[]) => [coord[1], coord[0]] as [number, number],
        );
        setRouteCoords(coordinates);
        setRouteInfo({
          distance: (route.distance / 1000).toFixed(1),
          duration: Math.round(route.duration / 60).toString(),
        });
        setMapBounds(L.latLngBounds(coordinates));
        addToast('success', 'Rota OSRM calculada com sucesso!');
      } else {
        addToast('error', 'Não foi possível encontrar uma rota para essas coordenadas.');
      }
    } catch {
      addToast('error', 'Erro ao consultar serviço de roteirização OSRM.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <div className="w-[420px] bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 z-20 flex flex-col shrink-0 shadow-2xl transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center">
          <div>
            <Link
              to="/dashboard"
              className="text-slate-500 dark:text-zinc-400 flex items-center gap-2 text-sm font-bold mb-4 hover:text-slate-800 dark:hover:text-white transition-colors"
            >
              <ArrowLeft size={16} /> Voltar ao Dashboard
            </Link>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Navigation className="text-primary-600 dark:text-primary-500" /> Roteirizador & Telemetria
            </h2>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-slate-50 dark:bg-zinc-950"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          <form onSubmit={handleGenerateRoute} className="space-y-4">
            <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
              <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase mb-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-primary-500 bg-transparent"></div> Partida
              </label>
              <div className="flex gap-3">
                <input
                  required
                  value={originLat}
                  onChange={(e) => setOriginLat(e.target.value)}
                  placeholder="Lat"
                  className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                />
                <input
                  required
                  value={originLng}
                  onChange={(e) => setOriginLng(e.target.value)}
                  placeholder="Lng"
                  className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
              <label className="block text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase mb-3 flex items-center gap-2">
                <MapPin size={14} className="text-primary-500" /> Destino
              </label>
              <div className="flex gap-3">
                <input
                  required
                  value={destLat}
                  onChange={(e) => setDestLat(e.target.value)}
                  placeholder="Lat"
                  className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                />
                <input
                  required
                  value={destLng}
                  onChange={(e) => setDestLng(e.target.value)}
                  placeholder="Lng"
                  className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-lg outline-none text-sm focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400 disabled:bg-slate-300 dark:disabled:bg-zinc-700 text-white dark:text-black font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Navigation size={20} />} Traçar Rota
            </button>
          </form>

          {routeInfo && (
            <div className="bg-primary-50 dark:bg-primary-500/10 border border-primary-200 dark:border-primary-500/20 p-5 rounded-xl">
              <h3 className="text-sm font-bold text-primary-800 dark:text-primary-400 mb-3">Estimativa da Viagem</h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-primary-600 dark:text-zinc-400 uppercase font-bold">Distância</p>
                  <p className="text-2xl font-black text-primary-700 dark:text-white">
                    {routeInfo.distance}{' '}
                    <span className="text-sm font-medium text-primary-600 dark:text-zinc-400">km</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-primary-600 dark:text-zinc-400 uppercase font-bold">Tempo</p>
                  <p className="text-2xl font-black text-primary-700 dark:text-white">
                    {routeInfo.duration}{' '}
                    <span className="text-sm font-medium text-primary-600 dark:text-zinc-400">min</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
            <h3 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase mb-3 flex items-center gap-2">
              <Radio size={14} className="text-primary-500 animate-pulse" /> Veículos com Telemetria ({liveLocations.length})
            </h3>
            {liveLocations.length === 0 ? (
              <p className="text-xs text-zinc-500">Aguardando sinais GPS...</p>
            ) : (
              <div className="space-y-2">
                {liveLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setOriginLat(String(loc.latitude));
                      setOriginLng(String(loc.longitude));
                      setMapBounds(
                        L.latLngBounds([
                          [loc.latitude - 0.05, loc.longitude - 0.05],
                          [loc.latitude + 0.05, loc.longitude + 0.05],
                        ]),
                      );
                    }}
                    className="w-full text-left p-3 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-primary-500/50 transition-colors"
                  >
                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                      {loc.trip?.truck?.plate || 'Veículo'} • {loc.trip?.driver?.name || 'Motorista'}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {loc.trip?.origin} → {loc.trip?.destination}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 relative z-10">
        <MapContainer center={defaultCenter} zoom={10} style={{ height: '100%', width: '100%' }}>
          <ChangeView bounds={mapBounds} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
            url={
              isDark
                ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
            }
          />

          {liveLocations.map((loc) => (
            <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
              <Popup>
                <strong>{loc.trip?.truck?.plate || 'Caminhão'}</strong>
                <br />
                Motorista: {loc.trip?.driver?.name || 'N/A'}
                <br />
                Rota: {loc.trip?.origin} → {loc.trip?.destination}
              </Popup>
            </Marker>
          ))}

          {routeCoords.length > 0 && (
            <>
              <Polyline positions={routeCoords} color="#00DB99" weight={6} opacity={0.85} />
              <Marker position={[parseFloat(originLat), parseFloat(originLng)]}>
                <Popup>Partida</Popup>
              </Marker>
              <Marker position={[parseFloat(destLat), parseFloat(destLng)]}>
                <Popup>Destino</Popup>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
