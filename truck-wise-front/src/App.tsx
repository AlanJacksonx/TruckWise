import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import RouteMap from './pages/RouteMap';
import Trips from './pages/Trips';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/veiculos" element={<Vehicles />} />
        <Route path="/motoristas" element={<Drivers />} />
        <Route path="/rotas" element={<RouteMap />} />
        <Route path="/viagens" element={<Trips />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;