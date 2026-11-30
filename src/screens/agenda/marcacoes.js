import { cores } from '../../theme';

export function montarMarcacoes(contagemPorData, selecionado) {
  const marcacoes = {};
  for (const data of Object.keys(contagemPorData)) {
    marcacoes[data] = { marked: true, dotColor: cores.primaria };
  }
  marcacoes[selecionado] = {
    ...marcacoes[selecionado],
    selected: true,
    selectedColor: cores.primaria,
  };
  return marcacoes;
}