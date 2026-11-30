import { repositorios } from '../data';
import { validarPedido } from '../domain/pedido';

import { cancelarNotificacoesDoPedido, sincronizarNotificacoesDoPedido } from '../notifications/notificacoes';

async function tentar(acao) {
  try {
    await acao();
  } catch (erro) {
    console.warn('Alertas do pedido não atualizados:', erro);
  }
}

export async function salvarPedido(pedido) {
  const erros = validarPedido(pedido);
  if (erros.length > 0) return { ok: false, erros };

  const salvo = await repositorios.pedidos.salvar(pedido);

  await tentar(async () => {
    const cliente = await repositorios.clientes.buscarPorId(salvo.clienteId);
    await sincronizarNotificacoesDoPedido(salvo, cliente?.nome);
  });

  return { ok: true, pedido: salvo };
}

export async function excluirPedido(id) {
  await repositorios.pedidos.excluir(id);
  await tentar(() => cancelarNotificacoesDoPedido(id)); // NOVO
}