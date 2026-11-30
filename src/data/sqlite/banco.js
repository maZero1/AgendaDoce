import * as SQLite from 'expo-sqlite';

const NOME_ARQUIVO = 'agendadoce.db';
let aberto = null;

export function abrirBanco(aoCriar) {
  if (!aberto) {
    aberto = iniciar(aoCriar).catch((erro) => {
      aberto = null; 
      throw erro;
    });
  }
  return aberto;
}

async function iniciar(aoCriar) {
  const db = await SQLite.openDatabaseAsync(NOME_ARQUIVO);
  await db.execAsync("PRAGMA journal_mode = 'wal'; PRAGMA foreign_keys = ON;");

  const { user_version: versao } = await db.getFirstAsync('PRAGMA user_version');

  if (versao < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE clientes (
          id TEXT PRIMARY KEY NOT NULL,
          nome TEXT NOT NULL,
          telefone TEXT
        );
        CREATE TABLE produtos (
          id TEXT PRIMARY KEY NOT NULL,
          nome TEXT NOT NULL,
          preco_centavos INTEGER NOT NULL,
          custo_centavos INTEGER,
          unidade TEXT
        );
        CREATE TABLE pedidos (
          id TEXT PRIMARY KEY NOT NULL,
          cliente_id TEXT NOT NULL,
          data_retirada TEXT NOT NULL,
          hora_retirada TEXT,
          observacoes TEXT NOT NULL DEFAULT '',
          forma_pagamento TEXT,
          valor_pago_centavos INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE itens_pedido (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          pedido_id TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
          produto_id TEXT NOT NULL,
          nome TEXT NOT NULL,
          quantidade REAL NOT NULL,
          preco_unitario_centavos INTEGER NOT NULL,
          custo_unitario_centavos INTEGER
        );
        CREATE INDEX idx_pedidos_data ON pedidos(data_retirada);
        CREATE INDEX idx_itens_pedido ON itens_pedido(pedido_id);
        PRAGMA user_version = 1;
      `);
    });
    if (aoCriar) await aoCriar(db);
  }

  return db;
}