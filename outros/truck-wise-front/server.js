import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json()); // Permite receber dados no formato JSON

// O nosso "Banco de Dados" em memória
let trucks = [
  { id: 1, plate: 'PLK-9087', model: 'Volvo FH 540', year: 2023, driver: 'Carlos Eduardo', status: 'Em Rota' },
  { id: 2, plate: 'ABC-1234', model: 'Scania R450', year: 2021, driver: 'João Emanuel', status: 'Manutenção' },
];

let trips = [];

// ==========================================
// ROTAS DE VEÍCULOS (TRUCKS)
// ==========================================
// ... dentro do server.js, substitua o app.post('/trucks') por este:

app.post('/trucks', (req, res) => {
  const { plate, model, year, driver } = req.body;
  
  const newTruck = { 
    id: trucks.length + 1, 
    plate, 
    model, 
    year, 
    driver: driver || 'Sem Motorista', // Garante que salve o nome do motorista
    status: 'Disponível' 
  };
  
  trucks.push(newTruck);
  console.log('✅ Veículo salvo com motorista:', newTruck); // Log para você ver no terminal que salvou
  res.status(201).json(newTruck);
});

// ==========================================
// ROTAS DE VIAGENS (TRIPS)
// ==========================================
app.get('/trips', (req, res) => {
  res.json(trips);
});

app.post('/trips', (req, res) => {
  const newTrip = { 
    id: `TRK-00${trips.length + 1}`, 
    ...req.body, 
    status: 'Aguardando Início' 
  };
  trips.push(newTrip);
  res.status(201).json(newTrip);
});

// Inicia o Backend na porta 3001 (para não brigar com o Vite nem com o NestJS)
app.listen(3001, () => {
  console.log('✅ Backend da Torre de Controle rodando na porta 3001');
});