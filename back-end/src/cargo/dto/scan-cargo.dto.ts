import { IsNumberString, IsNotEmpty } from 'class-validator';

export class ScanCargoDto {
  @IsNumberString({}, { message: 'A latitude deve ser uma coordenada válida.' })
  @IsNotEmpty({ message: 'A latitude é obrigatória.' })
  latitude: string;

  @IsNumberString({}, { message: 'A longitude deve ser uma coordenada válida.' })
  @IsNotEmpty({ message: 'A longitude é obrigatória.' })
  longitude: string;

  @IsNotEmpty({ message: 'O ID da viagem é obrigatório.' })
  tripId: string;
}
