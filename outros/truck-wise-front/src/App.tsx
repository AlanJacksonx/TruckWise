import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Driver from './pages/Driver';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import RouteMap from './pages/RouteMap';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Agora o sistema começa pelo Login */}
        <Route path="/" element={<Login />} />
        
        {/* Modulos do Sistema */}
        <Route path="/motorista" element={<Driver />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/veiculos" element={<Vehicles />} />
        <Route path="/rotas" element={<RouteMap />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;