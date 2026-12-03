import { formatarCentavos, reaisParaCentavos } from './dinheiro';

describe('reaisParaCentavos', () => {
  test('converte o formato brasileiro', () => {
    expect(reaisParaCentavos('12,50')).toBe(1250);
    expect(reaisParaCentavos('R$ 1.250,00')).toBe(125000);
  });

  test('aceita ponto decimal quando não há vírgula', () => {
    expect(reaisParaCentavos('7.5')).toBe(750);
  });

  test('não sofre com imprecisão de ponto flutuante', () => {
    expect(reaisParaCentavos('1,15')).toBe(115);
  });   

  test('rejeita texto inválido', () => {
    expect(reaisParaCentavos('abc')).toBeNull();
    expect(reaisParaCentavos('')).toBeNull();
  });
});

describe('formatarCentavos', () => {
  test('formata em reais', () => {
    expect(formatarCentavos(125000)).toBe('R$ 1.250,00');
    expect(formatarCentavos(0)).toBe('R$ 0,00');
    expect(formatarCentavos(5)).toBe('R$ 0,05');
    expect(formatarCentavos(-1999)).toBe('-R$ 19,99');
  });
});

import { centavosParaTexto } from './dinheiro';
test('centavosParaTexto e reaisParaCentavos são inversas', () => {
  expect(centavosParaTexto(1250)).toBe('12,50');
  expect(centavosParaTexto(5)).toBe('0,05');
  expect(reaisParaCentavos(centavosParaTexto(125000))).toBe(125000);
});