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

  console.log('🌱 Criando usuários (Admin e Motoristas)...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@truckwise.com',
      password: '123',
      name: 'Administrador Central',
      role: 'ADMIN',
    },
  });

  const driver1 = await prisma.user.create({
    data: {
      email: 'motorista@truckwise.com',
      password: '123',
      name: 'João Emanuel',
      role: 'DRIVER',
      managerId: admin.id,
    },
  });

  const driver2 = await prisma.user.create({
    data: {
      email: 'carlos@truckwise.com',
      password: '123',
      name: 'Carlos Eduardo',
      role: 'DRIVER',
      managerId: admin.id,
    },
  });

  const driver3 = await prisma.user.create({
    data: {
      email: 'ana@truckwise.com',
      password: '123',
      name: 'Ana Beatriz Silva',
      role: 'DRIVER',
      managerId: admin.id,
    },
  });

  console.log('🚛 Criando frota de caminhões e câmeras IoT...');
  const truck1 = await prisma.truck.create({
    data: {
      plate: 'ABC-1234',
      model: 'Volvo FH 540',
      year: 2023,
      capacity: 30.5,
      status: 'IN_USE',
      userId: driver1.id,
      camera: {
        create: {
          name: 'Câmera Caçamba #01 (ESP32-CAM)',
          ipAddress: '192.168.4.1',
        },
      },
    },
  });

  const truck2 = await prisma.truck.create({
    data: {
      plate: 'DEF-5678',
      model: 'Scania R450 Highline',
      year: 2024,
      capacity: 28.0,
      status: 'IN_USE',
      userId: driver2.id,
      camera: {
        create: {
          name: 'Câmera Baú #02 (ESP32-CAM)',
          ipAddress: '192.168.4.2',
        },
      },
    },
  });

  const truck3 = await prisma.truck.create({
    data: {
      plate: 'GHI-9012',
      model: 'Mercedes-Benz Actros 2651',
      year: 2022,
      capacity: 32.0,
      status: 'AVAILABLE',
      userId: driver3.id,
      camera: {
        create: {
          name: 'Câmera Baú #03 (ESP32-CAM)',
          ipAddress: '192.168.4.3',
        },
      },
    },
  });

  console.log('🛣️ Criando viagens (ativas, pendente e concluída)...');
  const trip1 = await prisma.trip.create({
    data: {
      origin: 'CD Natal, RN',
      destination: 'Currais Novos, RN',
      status: 'IN_PROGRESS',
      packagesRemaining: 4,
      truckId: truck1.id,
      driverId: driver1.id,
      startedAt: new Date(Date.now() - 95 * 60000),
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      origin: 'Currais Novos, RN',
      destination: 'Caicó, RN',
      status: 'IN_PROGRESS',
      packagesRemaining: 2,
      truckId: truck2.id,
      driverId: driver2.id,
      startedAt: new Date(Date.now() - 40 * 60000),
    },
  });

  await prisma.trip.create({
    data: {
      origin: 'Mossoró, RN',
      destination: 'Natal, RN',
      status: 'PENDING',
      packagesRemaining: 6,
      truckId: truck3.id,
      driverId: driver3.id,
    },
  });

  await prisma.trip.create({
    data: {
      origin: 'Campina Grande, PB',
      destination: 'Currais Novos, RN',
      status: 'COMPLETED',
      packagesRemaining: 0,
      truckId: truck1.id,
      driverId: driver1.id,
      startedAt: new Date(Date.now() - 26 * 3600000),
      completedAt: new Date(Date.now() - 22 * 3600000),
    },
  });

  console.log('📍 Criando logs de telemetria GPS...');
  await prisma.location.createMany({
    data: [
      { latitude: -6.2605, longitude: -36.5164, tripId: trip1.id, timestamp: new Date(Date.now() - 2 * 60000) },
      { latitude: -6.2412, longitude: -36.4981, tripId: trip1.id, timestamp: new Date(Date.now() - 10 * 60000) },
      { latitude: -6.4583, longitude: -37.0978, tripId: trip2.id, timestamp: new Date(Date.now() - 3 * 60000) },
      { latitude: -6.3820, longitude: -36.8904, tripId: trip2.id, timestamp: new Date(Date.now() - 15 * 60000) },
    ],
  });

  console.log('🤖 Criando registros de análise de carga da IA...');
  await prisma.cargo.createMany({
    data: [
      {
        transactionId: 'TW-SEED001',
        tripId: trip1.id,
        hasCargo: true,
        occupancyPercentage: 88,
        confidence: 0.94,
        latitude: -6.2605,
        longitude: -36.5164,
        analyzedAt: new Date(Date.now() - 8 * 60000),
      },
      {
        transactionId: 'TW-SEED002',
        tripId: trip1.id,
        hasCargo: true,
        occupancyPercentage: 84,
        confidence: 0.91,
        latitude: -6.2412,
        longitude: -36.4981,
        analyzedAt: new Date(Date.now() - 25 * 60000),
      },
      {
        transactionId: 'TW-SEED003',
        tripId: trip2.id,
        hasCargo: true,
        occupancyPercentage: 76,
        confidence: 0.89,
        latitude: -6.4583,
        longitude: -37.0978,
        analyzedAt: new Date(Date.now() - 14 * 60000),
      },
    ],
  });

  console.log('🚨 Criando alertas de IA associados às viagens...');
  await prisma.alert.createMany({
    data: [
      {
        type: 'danger',
        title: 'Movimentação Brusca na Carga',
        message: 'A IA identificou um deslocamento anormal na carreta Volvo FH (ABC-1234) próximo à BR-226.',
        tripId: trip1.id,
        createdAt: new Date(Date.now() - 5 * 60000),
      },
      {
        type: 'warning',
        title: 'Desvio de Rota Identificado',
        message: 'Desvio temporário detectado na rota Currais Novos → Caicó. Trajeto recalculado automaticamente.',
        tripId: trip2.id,
        createdAt: new Date(Date.now() - 12 * 60000),
      },
      {
        type: 'info',
        title: 'Inspeção de Carga Validada (88%)',
        message: 'Visão computacional confirmou integridade e ocupação estável na caçamba (confiança 94%).',
        tripId: trip1.id,
        createdAt: new Date(Date.now() - 30 * 60000),
      },
    ],
  });

  console.log('✅ Seed completo concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
