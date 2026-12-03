export function reaisParaCentavos(texto) {
  if (typeof texto !== 'string') return null;

  let limpo = texto.replace(/R\$/gi, '').replace(/\s/g, '');
  if (limpo === '') return null;

  if (limpo.includes(',')) {
    limpo = limpo.replace(/\./g, '').replace(',', '.');
  }

  if (!/^-?\d+(\.\d+)?$/.test(limpo)) return null;

  return Math.round(Number(limpo) * 100);
}

export function formatarCentavos(centavos) {
  const negativo = centavos < 0;
  const absoluto = Math.abs(Math.round(centavos));
  const reais = Math.floor(absoluto / 100);
  const resto = String(absoluto % 100).padStart(2, '0');
  const milhares = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}R$ ${milhares},${resto}`;
}

export function centavosParaTexto(centavos) {
  const absoluto = Math.abs(centavos);
  const resto = String(absoluto % 100).padStart(2, '0');
  return `${centavos < 0 ? '-' : ''}${Math.floor(absoluto / 100)},${resto}`;
}