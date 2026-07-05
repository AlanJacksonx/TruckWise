import { getDb } from './database';

export type RotaStatus = 'pendente' | 'em_transito' | 'concluida';

export type Rota = {
  id: number;
  descricao: string;
  origem: string;
  destino: string;
  status: RotaStatus;
  criadoEm: string;
};

export async function prepararDadosIniciais() {
  const db = await getDb();
  const resultado = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM rotas');

  if (resultado && resultado.total > 0) return;

  const rotasIniciais = [
    { descricao: 'Entrega Matriz', origem: 'Parnamirim/RN', destino: 'Currais Novos/RN', status: 'em_transito' },
    { descricao: 'Carga Industrial', origem: 'Natal/RN', destino: 'Mossoró/RN', status: 'pendente' }
  ];

  for (const rota of rotasIniciais) {
    await db.runAsync(
      `INSERT INTO rotas (descricao, origem, destino, status, criado_em) VALUES (?, ?, ?, ?, ?)`,
      [rota.descricao, rota.origem, rota.destino, rota.status, new Date().toISOString()]
    );
  }
}

export async function listarRotas(): Promise<Rota[]> {
  const db = await getDb();
  return db.getAllAsync<Rota>(`
    SELECT id, descricao, origem, destino, status, criado_em AS criadoEm 
    FROM rotas 
    ORDER BY id DESC
  `);
}