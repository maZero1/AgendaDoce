import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatarCentavos } from '../domain/dinheiro';
import { formatarQuantidade, saldoPedidoCentavos, temPagamentoPendente, totalPedidoCentavos } from '../domain/pedido';
import { cores } from '../theme';

export default function PedidoCard({ pedido, nomeCliente, aoPressionar }) {
  const resumo = pedido.itens.map((item) => `${formatarQuantidade(item.quantidade)}× ${item.nome}`).join(', ');

  return (
    <Pressable style={estilos.cartao} onPress={aoPressionar}>
      <View style={estilos.linha}>
        <Text style={estilos.hora}>{pedido.horaRetirada ?? 'Sem horário'}</Text>
        <Text style={estilos.total}>{formatarCentavos(totalPedidoCentavos(pedido))}</Text>
      </View>
      <Text style={estilos.cliente}>{nomeCliente ?? 'Cliente removido'}</Text>
      <Text style={estilos.itens} numberOfLines={2}>{resumo}</Text>
      {temPagamentoPendente(pedido) && (
        <Text style={estilos.pendente}>Falta receber {formatarCentavos(saldoPedidoCentavos(pedido))}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: { backgroundColor: cores.superficie, borderRadius: 10, borderWidth: 1, borderColor: cores.borda, padding: 12, marginBottom: 10 },
  linha: { flexDirection: 'row', justifyContent: 'space-between' },
  hora: { fontWeight: '700', color: cores.primaria },
  total: { fontWeight: '600', color: cores.texto },
  cliente: { marginTop: 4, fontSize: 16, color: cores.texto },
  itens: { marginTop: 2, color: cores.textoSuave },
  pendente: { marginTop: 6, color: cores.erro, fontWeight: '600' },
});