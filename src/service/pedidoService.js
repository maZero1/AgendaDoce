import { repositorios } from '../data';
import { validarPedido } from '../domain/pedido';

export async function salvarPedido(pedido) {
  const erros = validarPedido(pedido);
  if (erros.length > 0) return { ok: false, erros };

  const salvo = await repositorios.pedidos.salvar(pedido);
  return { ok: true, pedido: salvo };
}

export async function excluirPedido(id) {
  await repositorios.pedidos.excluir(id);
}