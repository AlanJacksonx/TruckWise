export type PrioridadeAlerta = 'alta' | 'media' | 'baixa';

export interface Alerta {
  id: string;
  titulo: string;
  descricao: string;
  horario: string;
  prioridade: PrioridadeAlerta;
  lido: boolean;
}