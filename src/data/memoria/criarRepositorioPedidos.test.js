import { criarRepositorioPedidosEmMemoria } from './criarRepositorioPedidos';

const pedidoBase = (id, dataRetirada, horaRetirada) => ({
  id,
  clienteId: 'c1',
  dataRetirada,
  horaRetirada,
  itens: [],
  observacoes: '',
  formaPagamento: null,
  valorPagoCentavos: 0,
});

const criarRepositorio = () =>
  criarRepositorioPedidosEmMemoria([
    pedidoBase('a', '2026-12-05', null),
    pedidoBase('b', '2026-12-05', '09:00'),
    pedidoBase('c', '2026-12-06', '08:00'),
  ]);

test('lista os pedidos do dia por horário, deixando os sem horário por último', async () => {
  const doDia = await criarRepositorio().listarPorData('2026-12-05');
  expect(doDia.map((pedido) => pedido.id)).toEqual(['b', 'a']);
});

test('conta os pedidos por data', async () => {
  expect(await criarRepositorio().contarPorData()).toEqual({
    '2026-12-05': 2,
    '2026-12-06': 1,
  });
});

test('salvar gera id para registro novo e excluir remove', async () => {
  const repositorio = criarRepositorio();
  const salvo = await repositorio.salvar(pedidoBase(undefined, '2026-12-07', null));
  expect(salvo.id).toBeTruthy();
  await repositorio.excluir(salvo.id);
  expect(await repositorio.buscarPorId(salvo.id)).toBeNull();
});