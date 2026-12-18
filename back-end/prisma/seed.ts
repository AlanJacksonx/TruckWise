import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Limpando banco de dados...');
  await prisma.alert.deleteMany();
  await prisma.location.deleteMany();
  await prisma.cargo.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.camera.deleteMany();
  await prisma.truck.deleteMany();
  await prisma.user.deleteMany();

  console.log('🌱 Criando Administrador e 8 Motoristas...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@truckwise.com',
      password: '123',
      name: 'Administrador Central',
      role: 'ADMIN',
      phone: '(84) 99900-1000',
      status: 'AVAILABLE',
    },
  });

  const driversSpec = [
    { email: 'motorista@truckwise.com', name: 'João Emanuel', cnh: '04829104821 (E)', phone: '(84) 99812-3401', status: 'IN_ROUTE' },
    { email: 'carlos@truckwise.com', name: 'Carlos Eduardo', cnh: '05918273645 (E)', phone: '(84) 99744-8821', status: 'IN_ROUTE' },
    { email: 'ana@truckwise.com', name: 'Ana Beatriz Silva', cnh: '07129384756 (D)', phone: '(81) 99611-2230', status: 'IN_ROUTE' },
    { email: 'roberto@truckwise.com', name: 'Roberto Alves', cnh: '03219485761 (E)', phone: '(85) 99855-1920', status: 'IN_ROUTE' },
    { email: 'fernanda@truckwise.com', name: 'Fernanda Costa', cnh: '08475619283 (E)', phone: '(11) 99432-7712', status: 'IN_ROUTE' },
    { email: 'marcos@truckwise.com', name: 'Marcos Vinícius', cnh: '06543219874 (D)', phone: '(71) 99123-4567', status: 'AVAILABLE' },
    { email: 'juliana@truckwise.com', name: 'Juliana Mendes', cnh: '09182736455 (E)', phone: '(83) 99321-8890', status: 'AVAILABLE' },
    { email: 'tiago@truckwise.com', name: 'Tiago Ferreira', cnh: '02938475610 (E)', phone: '(84) 99201-4433', status: 'RESTING' },
  ];

  const drivers: any[] = [];
  for (const d of driversSpec) {
    drivers.push(
      await prisma.user.create({
        data: {
          ...d,
          password: '123',
          role: 'DRIVER',
          managerId: admin.id,
        },
      }),
    );
  }

  console.log('🚛 Criando 8 Caminhões (Mercosul) e Câmeras IoT...');
  const trucksSpec = [
    { plate: 'TWX-1A23', model: 'Volvo FH 540 Globetrotter', year: 2024, capacity: 32.0, status: 'IN_USE', driverIdx: 0, cam: 'ESP32-CAM #01 Baú Traseiro', ip: '192.168.4.11' },
    { plate: 'QRN-4B56', model: 'Scania R450 Highline', year: 2023, capacity: 30.0, status: 'IN_USE', driverIdx: 1, cam: 'ESP32-CAM #02 Caçamba', ip: '192.168.4.12' },
    { plate: 'RNE-7C89', model: 'Mercedes-Benz Actros 2651', year: 2024, capacity: 33.5, status: 'IN_USE', driverIdx: 2, cam: 'ESP32-CAM #03 Sider', ip: '192.168.4.13' },
    { plate: 'KLP-2D34', model: 'DAF XF 530 FTT', year: 2023, capacity: 31.0, status: 'IN_USE', driverIdx: 3, cam: 'ESP32-CAM #04 Frigorífico', ip: '192.168.4.14' },
    { plate: 'BRA-9E10', model: 'Iveco S-Way 540', year: 2025, capacity: 34.0, status: 'IN_USE', driverIdx: 4, cam: 'ESP32-CAM #05 Baú Carga Seca', ip: '192.168.4.15' },
    { plate: 'MNO-5F67', model: 'MAN TGX 29.480', year: 2022, capacity: 29.5, status: 'AVAILABLE', driverIdx: 5, cam: 'ESP32-CAM #06 Caçamba', ip: '192.168.4.16' },
    { plate: 'XYZ-8G90', model: 'Volkswagen Meteor 29.520', year: 2024, capacity: 31.5, status: 'AVAILABLE', driverIdx: 6, cam: 'ESP32-CAM #07 Baú Interno', ip: '192.168.4.17' },
    { plate: 'JHK-3H12', model: 'Volvo FMX 500', year: 2021, capacity: 28.0, status: 'MAINTENANCE', driverIdx: 7, cam: 'ESP32-CAM #08 Graneleiro', ip: '192.168.4.18' },
  ];

  const trucks: any[] = [];
  for (const t of trucksSpec) {
    trucks.push(
      await prisma.truck.create({
        data: {
          plate: t.plate,
          model: t.model,
          year: t.year,
          capacity: t.capacity,
          status: t.status,
          userId: drivers[t.driverIdx].id,
          camera: {
            create: {
              name: t.cam,
              ipAddress: t.ip,
            },
          },
        },
      }),
    );
  }

  console.log('🛣️ Criando 12 Viagens em rotas reais brasileiras...');
  const now = Date.now();
  const min = 60000;
  const hr = 3600000;

  const tripsSpec = [
    { origin: 'Natal, RN', destination: 'Recife, PE', status: 'IN_PROGRESS', packages: 5, idx: 0, start: now - 95 * min, end: null, pts: [[-5.7945, -35.2110], [-6.5420, -35.1200], [-7.1195, -34.8450], [-7.6210, -34.9100]] },
    { origin: 'Currais Novos, RN', destination: 'Fortaleza, CE', status: 'IN_PROGRESS', packages: 4, idx: 1, start: now - 140 * min, end: null, pts: [[-6.2605, -36.5164], [-5.8810, -37.2100], [-5.1878, -37.3441], [-4.5620, -37.7690]] },
    { origin: 'Mossoró, RN', destination: 'Salvador, BA', status: 'DELAYED', packages: 3, idx: 2, start: now - 6 * hr, end: null, pts: [[-5.1878, -37.3441], [-8.0476, -34.8770], [-10.9472, -37.0731]] },
    { origin: 'São Paulo, SP', destination: 'Curitiba, PR', status: 'IN_PROGRESS', packages: 7, idx: 3, start: now - 180 * min, end: null, pts: [[-23.5505, -46.6333], [-24.4961, -47.8449], [-25.1020, -48.8510]] },
    { origin: 'Campina Grande, PB', destination: 'João Pessoa, PB', status: 'IN_PROGRESS', packages: 2, idx: 4, start: now - 45 * min, end: null, pts: [[-7.2306, -35.8811], [-7.1850, -35.4200], [-7.1195, -34.8450]] },
    { origin: 'Recife, PE', destination: 'Maceió, AL', status: 'PENDING', packages: 6, idx: 5, start: null, end: null, pts: [[-8.0476, -34.8770]] },
    { origin: 'Fortaleza, CE', destination: 'Teresina, PI', status: 'PENDING', packages: 8, idx: 6, start: null, end: null, pts: [[-3.7172, -38.5433]] },
    { origin: 'Currais Novos, RN', destination: 'Caicó, RN', status: 'COMPLETED', packages: 0, idx: 0, start: now - 26 * hr, end: now - 23 * hr, pts: [[-6.2605, -36.5164], [-6.4583, -37.0978]] },
    { origin: 'Belo Horizonte, MG', destination: 'Rio de Janeiro, RJ', status: 'COMPLETED', packages: 0, idx: 1, start: now - 38 * hr, end: now - 31 * hr, pts: [[-19.9167, -43.9345], [-21.7642, -43.3503], [-22.9068, -43.1729]] },
    { origin: 'Goiânia, GO', destination: 'Brasília, DF', status: 'COMPLETED', packages: 0, idx: 2, start: now - 48 * hr, end: now - 45 * hr, pts: [[-16.6869, -49.2648], [-15.7975, -47.8919]] },
    { origin: 'Porto Alegre, RS', destination: 'Florianópolis, SC', status: 'COMPLETED', packages: 0, idx: 3, start: now - 60 * hr, end: now - 53 * hr, pts: [[-30.0346, -51.2177], [-27.5954, -48.5480]] },
    { origin: 'Aracaju, SE', destination: 'Natal, RN', status: 'DELAYED', packages: 3, idx: 7, start: now - 10 * hr, end: null, pts: [[-10.9472, -37.0731], [-9.6658, -35.7353]] },
  ];

  const trips: any[] = [];
  for (const ts of tripsSpec) {
    const trip = await prisma.trip.create({
      data: {
        origin: ts.origin,
        destination: ts.destination,
        status: ts.status,
        packagesRemaining: ts.packages,
        truckId: trucks[ts.idx].id,
        driverId: drivers[ts.idx].id,
        startedAt: ts.start ? new Date(ts.start) : null,
        completedAt: ts.end ? new Date(ts.end) : null,
      },
    });
    trips.push({ trip, pts: ts.pts });

    for (let i = 0; i < ts.pts.length; i++) {
      await prisma.location.create({
        data: {
          latitude: ts.pts[i][0],
          longitude: ts.pts[i][1],
          tripId: trip.id,
          timestamp: new Date(now - (ts.pts.length - i) * 12 * min),
        },
      });
    }
  }

  console.log('🤖 Criando 24 Análises de Carga por IA...');
  const cargoSamples = [
    { tripIdx: 0, occ: 94, conf: 0.96, has: true, ago: 4 },
    { tripIdx: 0, occ: 91, conf: 0.94, has: true, ago: 22 },
    { tripIdx: 0, occ: 88, conf: 0.92, has: true, ago: 48 },
    { tripIdx: 1, occ: 82, conf: 0.93, has: true, ago: 7 },
    { tripIdx: 1, occ: 79, conf: 0.90, has: true, ago: 35 },
    { tripIdx: 1, occ: 85, conf: 0.95, has: true, ago: 70 },
    { tripIdx: 2, occ: 18, conf: 0.89, has: false, ago: 11 },
    { tripIdx: 2, occ: 45, conf: 0.87, has: true, ago: 55 },
    { tripIdx: 2, occ: 76, conf: 0.91, has: true, ago: 120 },
    { tripIdx: 3, occ: 92, conf: 0.95, has: true, ago: 9 },
    { tripIdx: 3, occ: 90, conf: 0.94, has: true, ago: 40 },
    { tripIdx: 3, occ: 87, conf: 0.92, has: true, ago: 90 },
    { tripIdx: 4, occ: 74, conf: 0.91, has: true, ago: 6 },
    { tripIdx: 4, occ: 78, conf: 0.93, has: true, ago: 28 },
    { tripIdx: 7, occ: 86, conf: 0.94, has: true, ago: 1400 },
    { tripIdx: 7, occ: 0, conf: 0.92, has: false, ago: 1380 },
    { tripIdx: 8, occ: 95, conf: 0.97, has: true, ago: 2100 },
    { tripIdx: 8, occ: 64, conf: 0.88, has: true, ago: 1950 },
    { tripIdx: 9, occ: 81, conf: 0.92, has: true, ago: 2700 },
    { tripIdx: 9, occ: 42, conf: 0.86, has: true, ago: 2650 },
    { tripIdx: 10, occ: 89, conf: 0.94, has: true, ago: 3300 },
    { tripIdx: 10, occ: 55, conf: 0.89, has: true, ago: 3200 },
    { tripIdx: 11, occ: 31, conf: 0.85, has: true, ago: 18 },
    { tripIdx: 11, occ: 68, conf: 0.90, has: true, ago: 95 },
  ];

  for (let i = 0; i < cargoSamples.length; i++) {
    const c = cargoSamples[i];
    const tEntry = trips[c.tripIdx];
    const lastPt = tEntry.pts[tEntry.pts.length - 1];
    await prisma.cargo.create({
      data: {
        transactionId: `TW-IA${String(i + 1).padStart(4, '0')}`,
        tripId: tEntry.trip.id,
        hasCargo: c.has,
        occupancyPercentage: c.occ,
        confidence: c.conf,
        latitude: lastPt[0],
        longitude: lastPt[1],
        analyzedAt: new Date(now - c.ago * min),
        createdAt: new Date(now - c.ago * min),
      },
    });
  }

  console.log('🚨 Criando 12 Alertas Inteligentes (lidos e não lidos)...');
  const alertsSpec = [
    { type: 'danger', title: 'Queda Brusca de Ocupação (-58%)', message: 'IA detectou redução súbita de 76% para 18% na rota Mossoró → Salvador (RNE-7C89) fora de ponto de descarga.', tripIdx: 2, isRead: false, ago: 5 },
    { type: 'danger', title: 'Movimentação Anômala na Carga', message: 'Deslocamento lateral acima do limite detectado na carreta Volvo FH 540 (TWX-1A23) na BR-101.', tripIdx: 0, isRead: false, ago: 11 },
    { type: 'warning', title: 'Veículo Parado Fora de Rota', message: 'Scania R450 (QRN-4B56) permaneceu estacionado por 28 min fora da área de apoio em Mossoró.', tripIdx: 1, isRead: false, ago: 19 },
    { type: 'warning', title: 'Atraso Previsto na Entrega', message: 'Congestionamento na BR-101 Sul elevou o ETA da viagem Aracaju → Natal em +42 min.', tripIdx: 11, isRead: false, ago: 26 },
    { type: 'info', title: 'Inspeção de Carga Validada (94%)', message: 'Visão computacional confirmou integridade total da carga na rota Natal → Recife (confiança 96%).', tripIdx: 0, isRead: false, ago: 33 },
    { type: 'warning', title: 'Manutenção Preventiva Agendada', message: 'Volvo FMX 500 (JHK-3H12) atingiu 120.000 km — revisão de freios e sensores IoT programada.', tripIdx: 11, isRead: false, ago: 50 },
    { type: 'info', title: 'Telemetria Sincronizada (BR-116)', message: 'DAF XF 530 (KLP-2D34) passou pelo posto de controle em Registro/SP com 92% de ocupação.', tripIdx: 3, isRead: true, ago: 75 },
    { type: 'info', title: 'Partida Confirmada pelo Motorista', message: 'Fernanda Costa iniciou a viagem Campina Grande → João Pessoa com câmera IoT online.', tripIdx: 4, isRead: true, ago: 92 },
    { type: 'warning', title: 'Oscilação de Sinal 4G/ESP32', message: 'Câmera ESP32-CAM #02 reconectou automaticamente após 2 min de sombra de sinal.', tripIdx: 1, isRead: true, ago: 130 },
    { type: 'info', title: 'Entrega Finalizada com Sucesso', message: 'Viagem Currais Novos → Caicó concluída com 100% dos pacotes entregues e caçamba vazia confirmada.', tripIdx: 7, isRead: true, ago: 1380 },
    { type: 'info', title: 'Relatório de Eficiência Gerado', message: 'Rota Belo Horizonte → Rio de Janeiro obteve índice de ocupação médio de 95%.', tripIdx: 8, isRead: true, ago: 1900 },
    { type: 'warning', title: 'Condição Climática Adversa', message: 'Chuva intensa registrada na Serra do Cafezal (SP → PR). Recomendação de redução de velocidade enviada.', tripIdx: 3, isRead: false, ago: 15 },
  ];

  for (const a of alertsSpec) {
    await prisma.alert.create({
      data: {
        type: a.type,
        title: a.title,
        message: a.message,
        tripId: trips[a.tripIdx].trip.id,
        isRead: a.isRead,
        createdAt: new Date(now - a.ago * min),
      },
    });
  }

  console.log('✅ Seed completo de produção aplicado: 1 Admin, 8 Motoristas, 8 Caminhões, 12 Viagens, 24 Análises IA e 12 Alertas!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
