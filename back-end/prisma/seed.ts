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

  console.log('🌱 Criando usuários (Motorista e Admin)...');
  const driver = await prisma.user.create({
    data: {
      email: 'motorista@truckwise.com',
      password: '123',
      name: 'João Emanuel',
      role: 'DRIVER',
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@truckwise.com',
      password: '123',
      name: 'Administrador Central',
      role: 'ADMIN',
    },
  });

  console.log('🚛 Criando caminhão e câmera...');
  const truck = await prisma.truck.create({
    data: {
      plate: 'ABC-1234',
      model: 'Volvo FH',
      year: 2021,
      capacity: 30.5,
      status: 'AVAILABLE',
      userId: driver.id,
      camera: {
        create: {
          name: 'Câmera Traseira Caçamba',
          ipAddress: '192.168.4.1'
        }
      }
    },
  });

  console.log('🛣️ Criando viagem inicial...');
  const trip = await prisma.trip.create({
    data: {
      origin: 'CD São Paulo',
      destination: 'Currais Novos',
      status: 'IN_PROGRESS',
      truckId: truck.id,
      driverId: driver.id,
      startedAt: new Date(),
    },
  });

  console.log('🚨 Criando alertas mockados associados à viagem...');
  await prisma.alert.createMany({
    data: [
      {
        type: 'danger',
        title: 'Movimentação Brusca na Carga',
        message: 'A IA identificou um deslocamento anormal na carreta.',
        tripId: trip.id,
        createdAt: new Date(Date.now() - 5 * 60000), // 5 min atrás
      },
      {
        type: 'warning',
        title: 'Desvio de Rota Identificado',
        message: 'Você saiu da rota planejada BR-116. O sistema recalculou o trajeto.',
        tripId: trip.id,
        createdAt: new Date(Date.now() - 12 * 60000), // 12 min atrás
      },
      {
        type: 'info',
        title: 'Condição Climática Adversa',
        message: 'Chuva forte detectada no percurso a 30km. Reduza a velocidade.',
        tripId: trip.id,
        createdAt: new Date(Date.now() - 60 * 60000), // 1 hora atrás
      },
    ],
  });

  console.log('✅ Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
