import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  }); 

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Escutando na porta 3000 e liberado para a rede local (0.0.0.0)
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();