import { planejarNotificacoes } from './regras';

const pedido = (extra = {}) => ({
  id: 'x',
  clienteId: 'c1',
  dataRetirada: '2026-12-10',
  horaRetirada: '15:00',
  itens: [{ produtoId: 'p1', nome: 'Brigadeiro', quantidade: 10, precoUnitarioCentavos: 250, custoUnitarioCentavos: 90 }],
  observacoes: '',
  formaPagamento: null,
  valorPagoCentavos: 0,
  ...extra,
});

const agora = new Date(2026, 11, 5, 12, 0); 

test('retirada futura com saldo: lembrete 1 dia antes e cobrança na hora da retirada', () => {
  const plano = planejarNotificacoes(pedido(), 'Ana', agora);
  expect(plano.map((n) => n.id)).toEqual(['pedido-x-prazo', 'pedido-x-pagamento']);
  expect(plano[0].quando).toEqual(new Date(2026, 11, 9, 15, 0));
  expect(plano[1].quando).toEqual(new Date(2026, 11, 10, 15, 0));
});

test('retirada futura já paga: só o lembrete', () => {
  const plano = planejarNotificacoes(pedido({ valorPagoCentavos: 2500 }), 'Ana', agora);
  expect(plano.map((n) => n.id)).toEqual(['pedido-x-prazo']);
});

test('retirada passada com saldo: só a cobrança diária', () => {
  const plano = planejarNotificacoes(pedido({ dataRetirada: '2026-12-01' }), 'Ana', agora);
  expect(plano).toHaveLength(1);
  expect(plano[0]).toMatchObject({ id: 'pedido-x-pagamento', diaria: true });
});

test('retirada passada e paga: nenhuma notificação', () => {
  const plano = planejarNotificacoes(pedido({ dataRetirada: '2026-12-01', valorPagoCentavos: 2500 }), 'Ana', agora);
  expect(plano).toEqual([]);
});

test('sem horário, a referência é 08:00', () => {
  const plano = planejarNotificacoes(pedido({ horaRetirada: null }), 'Ana', agora);
  expect(plano[0].quando).toEqual(new Date(2026, 11, 9, 8, 0));
});

test('lembrete que já passou não é agendado', () => {
  const tarde = new Date(2026, 11, 10, 8, 0); 
  const plano = planejarNotificacoes(pedido(), 'Ana', tarde);
  expect(plano.map((n) => n.id)).toEqual(['pedido-x-pagamento']);
});