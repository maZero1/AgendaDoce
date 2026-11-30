import { criarRepositorioEmMemoria } from './criarRepositorioEmMemoria';

const porHorario = (a, b) =>
  (a.horaRetirada ?? '99:99').localeCompare(b.horaRetirada ?? '99:99');

export function criarRepositorioPedidosEmMemoria(dadosIniciais = []) {
  const base = criarRepositorioEmMemoria(dadosIniciais);

  return {
    ...base,

    async listarPorData(dataISO) {
      const todos = await base.listar();
      return todos.filter((pedido) => pedido.dataRetirada === dataISO).sort(porHorario);
    },

    async contarPorData() {
      const todos = await base.listar();
      const contagem = {};
      for (const pedido of todos) {
        contagem[pedido.dataRetirada] = (contagem[pedido.dataRetirada] ?? 0) + 1;
      }
      return contagem;
    },
  };
}