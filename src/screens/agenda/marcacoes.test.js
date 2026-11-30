import { montarMarcacoes } from './marcacoes';

test('marca os dias com pedido e destaca o selecionado', () => {
  const marcacoes = montarMarcacoes({ '2026-12-05': 2 }, '2026-12-06');
  expect(marcacoes['2026-12-05'].marked).toBe(true);
  expect(marcacoes['2026-12-06'].selected).toBe(true);
  expect(marcacoes['2026-12-06'].marked).toBeUndefined();
});

test('o dia selecionado com pedido mantém o pontinho', () => {
  const marcacoes = montarMarcacoes({ '2026-12-05': 1 }, '2026-12-05');
  expect(marcacoes['2026-12-05']).toMatchObject({ marked: true, selected: true });
});