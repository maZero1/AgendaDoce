import { dataHoraLocal, formatarDataBR } from '../domain/datas';
import { formatarCentavos } from '../domain/dinheiro';
import { saldoPedidoCentavos, temPagamentoPendente } from '../domain/pedido';

export const HORA_PADRAO = '08:00'; 
export const ANTECEDENCIA_MINUTOS = 24 * 60; 
export const HORA_COBRANCA = 9; 

export const idPrazo = (pedidoId) => `pedido-${pedidoId}-prazo`;
export const idPagamento = (pedidoId) => `pedido-${pedidoId}-pagamento`;


export function planejarNotificacoes(pedido, nomeCliente, agora = new Date()) {
  const quem = nomeCliente ?? 'Cliente';
  const momento = dataHoraLocal(pedido.dataRetirada, pedido.horaRetirada ?? HORA_PADRAO);
  const plano = [];

  const lembrete = new Date(momento.getTime() - ANTECEDENCIA_MINUTOS * 60 * 1000);
  if (lembrete > agora) {
    const quando = `${formatarDataBR(pedido.dataRetirada)}${pedido.horaRetirada ? ` às ${pedido.horaRetirada}` : ''}`;
    plano.push({
      id: idPrazo(pedido.id),
      titulo: 'Pedido chegando',
      corpo: `${quem} retira em ${quando}`,
      quando: lembrete,
    });
  }

  if (temPagamentoPendente(pedido)) {
    const base = {
      id: idPagamento(pedido.id),
      titulo: 'Pagamento pendente',
      corpo: `${quem} ainda deve ${formatarCentavos(saldoPedidoCentavos(pedido))}`,
    };
    plano.push(momento > agora ? { ...base, quando: momento } : { ...base, diaria: true });
  }

  return plano;
}