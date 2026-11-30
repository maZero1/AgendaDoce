/**
 * @typedef {Object} Cliente
 * @property {string} id
 * @property {string} nome
 * @property {string} telefone
 */

/**
 * @typedef {Object} Produto
 * @property {string} id
 * @property {string} nome
 * @property {number} precoCentavos
 * @property {number|null} custoCentavos
 * @property {string} unidade
 */

/**
 * @typedef {Object} ItemPedido
 * @property {string} produtoId
 * @property {string} nome
 * @property {number} quantidade
 * @property {number} precoUnitarioCentavos
 * @property {number|null} custoUnitarioCentavos
 */

/** @typedef {'pix'|'dinheiro'|'cartao'|'outro'} FormaPagamento */

/**
 * @typedef {Object} Pedido
 * @property {string} id
 * @property {string} clienteId
 * @property {string} dataRetirada
 * @property {string|null} horaRetirada
 * @property {ItemPedido[]} itens
 * @property {string} observacoes
 * @property {FormaPagamento|null} formaPagamento
 * @property {number} valorPagoCentavos
 */

export const FORMAS_PAGAMENTO = ['pix', 'dinheiro', 'cartao', 'outro'];

export const ROTULOS_PAGAMENTO = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  cartao: 'Cartão',
  outro: 'Outro',
};