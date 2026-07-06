import * as SQLite from 'expo-sqlite';

let database: SQLite.SQLiteDatabase | null = null;

export async function getDb() {
  if (database) return database;

  database = await SQLite.openDatabaseAsync('truckwise.db');

  // Criação da tabela de rotas com restrições e validações nativas
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS rotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao TEXT NOT NULL,
      origem TEXT NOT NULL,
      destino TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pendente', 'em_transito', 'concluida')),
      criado_em TEXT NOT NULL
    );
  `);

  return database;
}