import { clientesIniciais, pedidosIniciais, produtosIniciais } from '../memoria/dadosIniciais';
import { gerarId } from '../gerarId';
import { abrirBanco } from './banco';

const SEMEAR_EXEMPLOS = true;

const CAMPOS = {
  clientes: [
    ['id', 'id'],
    ['nome', 'nome'],
    ['telefone', 'telefone'],
  ],
  produtos: [
    ['id', 'id'],
    ['nome', 'nome'],
    ['precoCentavos', 'preco_centavos'],
    ['custoCentavos', 'custo_centavos'],
    ['unidade', 'unidade'],
  ],
};

function gravar(db, tabela, registro) {
  const campos = CAMPOS[tabela];
  const colunas = campos.map(([, coluna]) => coluna);
  const atualizacoes = colunas
    .filter((coluna) => coluna !== 'id')
    .map((coluna) => `${coluna} = excluded.${coluna}`);

  return db.runAsync(
    `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${colunas.map(() => '?').join(', ')})
     ON CONFLICT(id) DO UPDATE SET ${atualizacoes.join(', ')}`,
    ...campos.map(([propriedade]) => registro[propriedade] ?? null)
  );
}

function criarCrud(abrir, tabela) {
  const campos = CAMPOS[tabela];
  const deLinha = (linha) =>
    Object.fromEntries(campos.map(([propriedade, coluna]) => [propriedade, linha[coluna]]));

  return {
    async listar() {
      const db = await abrir();
      return (await db.getAllAsync(`SELECT * FROM ${tabela} ORDER BY nome COLLATE NOCASE`)).map(deLinha);
    },
    async buscarPorId(id) {
      const db = await abrir();
      const linha = await db.getFirstAsync(`SELECT * FROM ${tabela} WHERE id = ?`, id);
      return linha ? deLinha(linha) : null;
    },
    async salvar(registro) {
      const db = await abrir();
      const salvo = { ...registro, id: registro.id ?? gerarId() };
      await gravar(db, tabela, salvo);
      return salvo;
    },
    async excluir(id) {
      const db = await abrir();
      await db.runAsync(`DELETE FROM ${tabela} WHERE id = ?`, id);
    },
  };
}

async function gravarPedido(db, pedido) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO pedidos (id, cliente_id, data_retirada, hora_retirada, observacoes, forma_pagamento, valor_pago_centavos)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET cliente_id = excluded.cliente_id, data_retirada = excluded.data_retirada,
         hora_retirada = excluded.hora_retirada, observacoes = excluded.observacoes,
         forma_pagamento = excluded.forma_pagamento, valor_pago_centavos = excluded.valor_pago_centavos`,
      pedido.id,
      pedido.clienteId,
      pedido.dataRetirada,
      pedido.horaRetirada,
      pedido.observacoes,
      pedido.formaPagamento,
      pedido.valorPagoCentavos
    );
    await db.runAsync('DELETE FROM itens_pedido WHERE pedido_id = ?', pedido.id);
    for (const item of pedido.itens) {
      await db.runAsync(
        `INSERT INTO itens_pedido (pedido_id, produto_id, nome, quantidade, preco_unitario_centavos, custo_unitario_centavos)
         VALUES (?, ?, ?, ?, ?, ?)`,
        pedido.id,
        item.produtoId,
        item.nome,
        item.quantidade,
        item.precoUnitarioCentavos,
        item.custoUnitarioCentavos
      );
    }
  });
}

async function lerPedidos(db, filtro = '', ...parametros) {
  const linhas = await db.getAllAsync(
    `SELECT p.* FROM pedidos p ${filtro} ORDER BY p.data_retirada, p.hora_retirada IS NULL, p.hora_retirada`,
    ...parametros
  );
  const linhasItens = await db.getAllAsync(
    `SELECT i.* FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id ${filtro} ORDER BY i.id`,
    ...parametros
  );

  const itensPorPedido = {};
  for (const linha of linhasItens) {
    if (!itensPorPedido[linha.pedido_id]) itensPorPedido[linha.pedido_id] = [];
    itensPorPedido[linha.pedido_id].push({
      produtoId: linha.produto_id,
      nome: linha.nome,
      quantidade: linha.quantidade,
      precoUnitarioCentavos: linha.preco_unitario_centavos,
      custoUnitarioCentavos: linha.custo_unitario_centavos,
    });
  }

  return linhas.map((linha) => ({
    id: linha.id,
    clienteId: linha.cliente_id,
    dataRetirada: linha.data_retirada,
    horaRetirada: linha.hora_retirada,
    observacoes: linha.observacoes,
    formaPagamento: linha.forma_pagamento,
    valorPagoCentavos: linha.valor_pago_centavos,
    itens: itensPorPedido[linha.id] ?? [],
  }));
}

function criarRepositorioPedidos(abrir) {
  return {
    async listar() {
      return lerPedidos(await abrir());
    },
    async buscarPorId(id) {
      const [pedido] = await lerPedidos(await abrir(), 'WHERE p.id = ?', id);
      return pedido ?? null;
    },
    async listarPorData(dataISO) {
      return lerPedidos(await abrir(), 'WHERE p.data_retirada = ?', dataISO);
    },
    async contarPorData() {
      const db = await abrir();
      const linhas = await db.getAllAsync(
        'SELECT data_retirada AS data, COUNT(*) AS total FROM pedidos GROUP BY data_retirada'
      );
      return Object.fromEntries(linhas.map((linha) => [linha.data, linha.total]));
    },
    async salvar(pedido) {
      const db = await abrir();
      const salvo = { ...pedido, id: pedido.id ?? gerarId() };
      await gravarPedido(db, salvo);
      return salvo;
    },
    async excluir(id) {
      const db = await abrir();
      await db.runAsync('DELETE FROM pedidos WHERE id = ?', id);
    },
  };
}

async function semear(db) {
  for (const cliente of clientesIniciais) await gravar(db, 'clientes', cliente);
  for (const produto of produtosIniciais) await gravar(db, 'produtos', produto);
  for (const pedido of pedidosIniciais) await gravarPedido(db, pedido);
}

export function criarRepositoriosSQLite() {
  const abrir = () => abrirBanco(SEMEAR_EXEMPLOS ? semear : undefined);
  return {
    clientes: criarCrud(abrir, 'clientes'),
    produtos: criarCrud(abrir, 'produtos'),
    pedidos: criarRepositorioPedidos(abrir),
  };
}