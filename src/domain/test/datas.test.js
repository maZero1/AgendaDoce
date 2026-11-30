import { adicionarDias, ehDataISO, ehHoraHHMM, formatarDataBR } from './datas';

test('ehDataISO aceita só datas reais', () => {
  expect(ehDataISO('2026-12-05')).toBe(true);
  expect(ehDataISO('2026-02-30')).toBe(false);
  expect(ehDataISO('05/12/2026')).toBe(false);
});

test('ehHoraHHMM valida o formato', () => {
  expect(ehHoraHHMM('09:30')).toBe(true);
  expect(ehHoraHHMM('24:00')).toBe(false);
  expect(ehHoraHHMM('9:30')).toBe(false);
});

test('adicionarDias atravessa mês e ano', () => {
  expect(adicionarDias('2026-12-30', 3)).toBe('2027-01-02');
  expect(adicionarDias('2026-03-01', -1)).toBe('2026-02-28');
});

test('formatarDataBR troca para dia/mês/ano', () => {
  expect(formatarDataBR('2026-12-05')).toBe('05/12/2026');
});

import { mascararHora } from './datas';
test('mascararHora põe os dois pontos e ignora lixo', () => {
  expect(mascararHora('1530')).toBe('15:30');
  expect(mascararHora('153')).toBe('15:3');
  expect(mascararHora('15')).toBe('15');
  expect(mascararHora('a1b5:30')).toBe('15:30');
});