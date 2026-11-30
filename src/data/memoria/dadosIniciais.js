import { adicionarDias, hojeISO } from '../../domain/datas';

const hoje = hojeISO();

export const clientesIniciais = [
  { id: 'c1', nome: 'Ana Souza', telefone: '(00) 90000-0001' },
  { id: 'c2', nome: 'Carlos Lima', telefone: '(00) 90000-0002' },
  { id: 'c3', nome: 'Marina Costa', telefone: '(00) 90000-0003' },
];

export const produtosIniciais = [
  { id: 'p1', nome: 'Brigadeiro', precoCentavos: 250, custoCentavos: 90, unidade: 'un' },
  { id: 'p2', nome: 'Beijinho', precoCentavos: 250, custoCentavos: 85, unidade: 'un' },
  { id: 'p3', nome: 'Bolo de chocolate', precoCentavos: 6500, custoCentavos: 2200, unidade: 'kg' },
  { id: 'p4', nome: 'Pastelão', precoCentavos: 1200, custoCentavos: null, unidade: 'un' }, // sem custo
];

export const pedidosIniciais = [
  {
    id: 'ped1',
    clienteId: 'c1',
    dataRetirada: hoje,
    horaRetirada: '15:00',
    itens: [
      { produtoId: 'p3', nome: 'Bolo de chocolate', quantidade: 3, precoUnitarioCentavos: 6500, custoUnitarioCentavos: 2200 },
    ],
    observacoes: 'Tema unicórnio, dois andares',
    formaPagamento: 'pix',
    valorPagoCentavos: 19500,
  },
  {
    id: 'ped2',
    clienteId: 'c2',
    dataRetirada: hoje,
    horaRetirada: null,
    itens: [
      { produtoId: 'p1', nome: 'Brigadeiro', quantidade: 100, precoUnitarioCentavos: 250, custoUnitarioCentavos: 90 },
    ],
    observacoes: '',
    formaPagamento: null,
    valorPagoCentavos: 0,
  },
  {
    id: 'ped3',
    clienteId: 'c3',
    dataRetirada: adicionarDias(hoje, 1),
    horaRetirada: '10:30',
    itens: [
      { produtoId: 'p1', nome: 'Brigadeiro', quantidade: 50, precoUnitarioCentavos: 250, custoUnitarioCentavos: 90 },
      { produtoId: 'p2', nome: 'Beijinho', quantidade: 50, precoUnitarioCentavos: 250, custoUnitarioCentavos: 85 },
    ],
    observacoes: 'Embalar em caixas de 25',
    formaPagamento: 'dinheiro',
    valorPagoCentavos: 12500,
  },
  {
    id: 'ped4',
    clienteId: 'c1',
    dataRetirada: adicionarDias(hoje, 3),
    horaRetirada: '09:00',
    itens: [
      { produtoId: 'p4', nome: 'Pastelão', quantidade: 30, precoUnitarioCentavos: 1200, custoUnitarioCentavos: null },
    ],
    observacoes: '',
    formaPagamento: 'cartao',
    valorPagoCentavos: 36000,
  },
  {
    id: 'ped5',
    clienteId: 'c2',
    dataRetirada: adicionarDias(hoje, -2),
    horaRetirada: '16:00',
    itens: [
      { produtoId: 'p2', nome: 'Beijinho', quantidade: 40, precoUnitarioCentavos: 250, custoUnitarioCentavos: 85 },
    ],
    observacoes: '',
    formaPagamento: null,
    valorPagoCentavos: 0,
  },
];