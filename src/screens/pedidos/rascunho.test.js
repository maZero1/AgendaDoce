import { validarPedido } from '../../domain/pedido';
import { montarPedido, novoItemDeProduto, pedidoParaRascunho, rascunhoInicial } from './rascunho';

const produto = { id: 'p1', nome: 'Brigadeiro', precoCentavos: 250, custoCentavos: 90, unidade: 'un' };

test('converte os textos do formulário em um pedido válido', () => {
  const rascunho = {
    ...rascunhoInicial('2026-12-05'),
    clienteId: 'c1',
    hora: '15:30',
    pagoTexto: '10,00',
    formaPagamento: 'pix',
    itens: [{ ...novoItemDeProduto(produto), quantidadeTexto: '2,5' }],
  };
  const pedido = montarPedido(rascunho);

  expect(pedido.itens[0]).toMatchObject({ quantidade: 2.5, precoUnitarioCentavos: 250, custoUnitarioCentavos: 90 });
  expect(pedido).toMatchObject({ horaRetirada: '15:30', valorPagoCentavos: 1000 });
  expect(validarPedido(pedido)).toEqual([]);
});

test('hora vazia vira null e valor pago vazio vira zero', () => {
  const pedido = montarPedido(rascunhoInicial('2026-12-05'));
  expect(pedido.horaRetirada).toBeNull();
  expect(pedido.valorPagoCentavos).toBe(0);
});

test('preço inválido é barrado pela validação', () => {
  const item = { ...novoItemDeProduto(produto), precoTexto: 'abc' };
  const pedido = montarPedido({ ...rascunhoInicial('2026-12-05'), clienteId: 'c1', itens: [item] });
  expect(validarPedido(pedido)).toContain('Item 1: o preço é inválido.');
});

test('pedido -> rascunho -> pedido não perde nada', () => {
  const original = {
    id: 'x',
    clienteId: 'c1',
    dataRetirada: '2026-12-05',
    horaRetirada: '15:00',
    itens: [{ produtoId: 'p1', nome: 'Brigadeiro', quantidade: 0.5, precoUnitarioCentavos: 250, custoUnitarioCentavos: 90 }],
    observacoes: 'Tema unicórnio',
    formaPagamento: 'pix',
    valorPagoCentavos: 1000,
  };
  expect(montarPedido(pedidoParaRascunho(original))).toEqual(original);
});