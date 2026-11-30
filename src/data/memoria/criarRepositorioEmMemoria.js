import { gerarId } from '../gerarId';

const copiar = (valor) => JSON.parse(JSON.stringify(valor));

export function criarRepositorioEmMemoria(dadosIniciais = []) {
  let registros = copiar(dadosIniciais);

  return {
    async listar() {
      return copiar(registros);
    },

    async buscarPorId(id) {
      const encontrado = registros.find((registro) => registro.id === id);
      return encontrado ? copiar(encontrado) : null;
    },

    async salvar(registro) {
      const salvo = { ...copiar(registro), id: registro.id ?? gerarId() };
      const indice = registros.findIndex((existente) => existente.id === salvo.id);
      if (indice >= 0) registros[indice] = salvo;
      else registros.push(salvo);
      return copiar(salvo);
    },

    async excluir(id) {
      registros = registros.filter((registro) => registro.id !== id);
    },
  };
}