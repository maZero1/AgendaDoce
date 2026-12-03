import { ehDataISO, ehHoraHHMM } from './datas';
import { FORMAS_PAGAMENTO } from './modelos';

export function totalItemCentavos(item) {
  return Math.round(item.quantidade * item.precoUnitarioCentavos);
}

export function totalPedidoCentavos(pedido) {
  return pedido.itens.reduce((soma, item) => soma + totalItemCentavos(item), 0);
}

export function saldoPedidoCentavos(pedido) {
  return totalPedidoCentavos(pedido) - pedido.valorPagoCentavos;
}

export function temPagamentoPendente(pedido) {
  return saldoPedidoCentavos(pedido) > 0;
}

export function custoPedidoCentavos(pedido) {
  let soma = 0;
  for (const item of pedido.itens) {
    if (item.custoUnitarioCentavos == null) return null;
    soma += Math.round(item.quantidade * item.custoUnitarioCentavos);
  }
  return soma;
}

export function lucroPedidoCentavos(pedido) {
  const custo = custoPedidoCentavos(pedido);
  return custo === null ? null : totalPedidoCentavos(pedido) - custo;
}

export function validarPedido(pedido) {
  const erros = [];

  if (!pedido.clienteId) erros.push('Escolha o cliente.');
  if (!ehDataISO(pedido.dataRetirada)) erros.push('Informe uma data de retirada válida.');
  if (pedido.horaRetirada != null && !ehHoraHHMM(pedido.horaRetirada)) {
    erros.push('O horário deve estar no formato HH:MM.');
  }

  const temItens = Array.isArray(pedido.itens) && pedido.itens.length > 0;

  if (!temItens) {
    erros.push('Adicione pelo menos um item.');
  } else {
    pedido.itens.forEach((item, indice) => {
      const numero = indice + 1;
      if (!(item.quantidade > 0)) {
        erros.push(`Item ${numero}: a quantidade deve ser maior que zero.`);
      }
      if (!Number.isInteger(item.precoUnitarioCentavos) || item.precoUnitarioCentavos < 0) {
        erros.push(`Item ${numero}: o preço é inválido.`);
      }
    });
  }

  const total = temItens ? totalPedidoCentavos(pedido) : NaN;

  if (!Number.isInteger(pedido.valorPagoCentavos) || pedido.valorPagoCentavos < 0) {
    erros.push('O valor pago é inválido.');
  } else if (Number.isFinite(total) && pedido.valorPagoCentavos > total) {
    erros.push('O valor pago não pode ser maior que o total do pedido.');
  } else if (pedido.valorPagoCentavos > 0 && !FORMAS_PAGAMENTO.includes(pedido.formaPagamento)) {
    erros.push('Informe a forma de pagamento.');
  }

  return erros;
}

export function formatarQuantidade(quantidade) {
  return String(quantidade).replace('.', ',');
}