import { Module } from '@nestjs/common';
import { CadastroService } from './cadastro.service';
import { CadastroController } from './cadastro.controller';

@Module({
  providers: [CadastroService],
  controllers: [CadastroController]
})
export class CadastroModule {}
