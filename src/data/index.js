import { criarRepositorioEmMemoria } from './memoria/criarRepositorioEmMemoria';
import { criarRepositorioPedidosEmMemoria } from './memoria/criarRepositorioPedidos';
import { clientesIniciais, pedidosIniciais, produtosIniciais } from './memoria/dadosIniciais';
import { criarRepositoriosSQLite } from './sqlite/repositorios'; //NOVO

const USAR_SQLITE = true;

export const repositorios = USAR_SQLITE
  ? criarRepositoriosSQLite()
  : {
      clientes: criarRepositorioEmMemoria(clientesIniciais),
      produtos: criarRepositorioEmMemoria(produtosIniciais),
      pedidos: criarRepositorioPedidosEmMemoria(pedidosIniciais),
    };