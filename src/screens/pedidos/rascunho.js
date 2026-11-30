import { hojeISO } from '../../domain/datas';
import { centavosParaTexto, reaisParaCentavos } from '../../domain/dinheiro';

const paraNumero = (texto) => {
  const limpo = String(texto).trim().replace(',', '.');
  return limpo === '' ? NaN : Number(limpo);
};

export function rascunhoInicial(dataRetirada) {
  return {
    id: undefined,
    clienteId: null,
    dataRetirada: dataRetirada ?? hojeISO(),
    hora: '',
    itens: [],
    observacoes: '',
    formaPagamento: null,
    pagoTexto: '',
  };
}

export function novoItemDeProduto(produto) {
  return {
    produtoId: produto.id,
    nome: produto.nome,
    quantidadeTexto: '1',
    precoTexto: centavosParaTexto(produto.precoCentavos),
    custoUnitarioCentavos: produto.custoCentavos ?? null,
  };
}

export function pedidoParaRascunho(pedido) {
  return {
    id: pedido.id,
    clienteId: pedido.clienteId,
    dataRetirada: pedido.dataRetirada,
    hora: pedido.horaRetirada ?? '',
    itens: pedido.itens.map((item) => ({
      produtoId: item.produtoId,
      nome: item.nome,
      quantidadeTexto: String(item.quantidade).replace('.', ','),
      precoTexto: centavosParaTexto(item.precoUnitarioCentavos),
      custoUnitarioCentavos: item.custoUnitarioCentavos,
    })),
    observacoes: pedido.observacoes,
    formaPagamento: pedido.formaPagamento,
    pagoTexto: pedido.valorPagoCentavos > 0 ? centavosParaTexto(pedido.valorPagoCentavos) : '',
  };
}

export function montarPedido(rascunho) {
  const pagoTexto = rascunho.pagoTexto.trim();
  const valorPago = pagoTexto === '' ? 0 : reaisParaCentavos(pagoTexto);

  return {
    id: rascunho.id,
    clienteId: rascunho.clienteId,
    dataRetirada: rascunho.dataRetirada,
    horaRetirada: rascunho.hora.trim() === '' ? null : rascunho.hora.trim(),
    itens: rascunho.itens.map((item) => ({
      produtoId: item.produtoId,
      nome: item.nome,
      quantidade: paraNumero(item.quantidadeTexto),
      precoUnitarioCentavos: reaisParaCentavos(item.precoTexto) ?? NaN,
      custoUnitarioCentavos: item.custoUnitarioCentavos,
    })),
    observacoes: rascunho.observacoes.trim(),
    formaPagamento: rascunho.formaPagamento,
    valorPagoCentavos: valorPago ?? NaN,
  };
}