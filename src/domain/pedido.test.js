import {
  lucroPedidoCentavos,
  saldoPedidoCentavos,
  temPagamentoPendente,
  totalPedidoCentavos,
  validarPedido,
} from './pedido';

// Fábricas de dados de teste: um item e um pedido válidos, que cada teste pode alterar.
const item = (extra = {}) => ({
  produtoId: 'p1',
  nome: 'Brigadeiro',
  quantidade: 10,
  precoUnitarioCentavos: 250,
  custoUnitarioCentavos: 90,
  ...extra,
});

const pedido = (extra = {}) => ({
  id: 'x',
  clienteId: 'c1',
  dataRetirada: '2026-12-05',
  horaRetirada: '15:00',
  itens: [item()],
  observacoes: '',
  formaPagamento: null,
  valorPagoCentavos: 0,
  ...extra,
});

describe('cálculos do pedido', () => {
  test('total = soma de quantidade × preço', () => {
    const p = pedido({ itens: [item(), item({ quantidade: 2, precoUnitarioCentavos: 1200 })] });
    expect(totalPedidoCentavos(p)).toBe(2500 + 2400);
  });

  test('quantidade fracionada arredonda para centavos inteiros', () => {
    const p = pedido({ itens: [item({ quantidade: 0.5, precoUnitarioCentavos: 6501 })] });
    expect(totalPedidoCentavos(p)).toBe(3251);
  });

  test('saldo e pagamento pendente', () => {
    expect(saldoPedidoCentavos(pedido({ valorPagoCentavos: 1000 }))).toBe(1500);
    expect(temPagamentoPendente(pedido({ valorPagoCentavos: 1000 }))).toBe(true);
    expect(temPagamentoPendente(pedido({ valorPagoCentavos: 2500 }))).toBe(false);
  });

  test('lucro = total − custo', () => {
    expect(lucroPedidoCentavos(pedido())).toBe(2500 - 900);
  });

  test('lucro é null quando falta o custo de algum item', () => {
    const p = pedido({ itens: [item({ custoUnitarioCentavos: null })] });
    expect(lucroPedidoCentavos(p)).toBeNull();
  });
});

describe('validarPedido', () => {
  test('pedido válido não tem erros', () => {
    expect(validarPedido(pedido())).toEqual([]);
  });

  test('exige pelo menos um item', () => {
    expect(validarPedido(pedido({ itens: [] }))).toContain('Adicione pelo menos um item.');
  });

  test('rejeita data inexistente', () => {
    expect(validarPedido(pedido({ dataRetirada: '2026-02-30' }))).toContain(
      'Informe uma data de retirada válida.'
    );
  });

  test('exige a forma de pagamento quando há valor pago', () => {
    expect(validarPedido(pedido({ valorPagoCentavos: 1000 }))).toContain(
      'Informe a forma de pagamento.'
    );
    expect(validarPedido(pedido({ valorPagoCentavos: 1000, formaPagamento: 'pix' }))).toEqual([]);
  });

  test('rejeita quantidade zero', () => {
    expect(validarPedido(pedido({ itens: [item({ quantidade: 0 })] }))).toContain(
      'Item 1: a quantidade deve ser maior que zero.'
    );
  });
});

import { formatarQuantidade } from './pedido';

test('formatarQuantidade usa vírgula decimal', () => {
  expect(formatarQuantidade(1.5)).toBe('1,5');
  expect(formatarQuantidade(2)).toBe('2');
});