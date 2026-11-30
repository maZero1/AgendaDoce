import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { repositorios } from '../../data';
import { formatarDataBR } from '../../domain/datas';
import { formatarCentavos } from '../../domain/dinheiro';
import { ROTULOS_PAGAMENTO } from '../../domain/modelos';
import {
  formatarQuantidade, lucroPedidoCentavos, saldoPedidoCentavos, totalItemCentavos, totalPedidoCentavos,
} from '../../domain/pedido';
import { excluirPedido } from '../../services/pedidosService';
import { cores } from '../../theme';

function Linha({ rotulo, valor, forte, cor }) {
  return (
    <View style={estilos.linha}>
      <Text style={[estilos.rotulo, forte && estilos.forte]}>{rotulo}</Text>
      <Text style={[estilos.valor, forte && estilos.forte, cor && { color: cor }]}>{valor}</Text>
    </View>
  );
}

export default function PedidoDetalheScreen({ route, navigation }) {
  const { pedidoId } = route.params;
  const [pedido, setPedido] = useState(null);
  const [cliente, setCliente] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const encontrado = await repositorios.pedidos.buscarPorId(pedidoId);
        const dono = encontrado ? await repositorios.clientes.buscarPorId(encontrado.clienteId) : null;
        if (ativo) {
          setPedido(encontrado);
          setCliente(dono);
        }
      })();
      return () => {
        ativo = false;
      };
    }, [pedidoId])
  );

  function confirmarExclusao() {
    Alert.alert('Excluir pedido', 'Essa ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await excluirPedido(pedidoId);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!pedido) {
    return <Text style={estilos.carregando}>Pedido não encontrado.</Text>;
  }

  const saldo = saldoPedidoCentavos(pedido);
  const lucro = lucroPedidoCentavos(pedido);

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>{cliente?.nome ?? 'Cliente removido'}</Text>
      {cliente?.telefone ? <Text style={estilos.suave}>{cliente.telefone}</Text> : null}
      <Text style={estilos.suave}>
        Retirada em {formatarDataBR(pedido.dataRetirada)}
        {pedido.horaRetirada ? ` às ${pedido.horaRetirada}` : ''}
      </Text>

      <Text style={estilos.secao}>Itens</Text>
      {pedido.itens.map((item, indice) => (
        <Linha
          key={indice}
          rotulo={`${formatarQuantidade(item.quantidade)}× ${item.nome}`}
          valor={formatarCentavos(totalItemCentavos(item))}
        />
      ))}

      <View style={estilos.divisor} />
      <Linha forte rotulo="Total" valor={formatarCentavos(totalPedidoCentavos(pedido))} />
      <Linha
        rotulo={pedido.formaPagamento ? `Pago (${ROTULOS_PAGAMENTO[pedido.formaPagamento]})` : 'Pago'}
        valor={formatarCentavos(pedido.valorPagoCentavos)}
      />
      <Linha rotulo="Falta receber" valor={formatarCentavos(saldo)} cor={saldo > 0 ? cores.erro : cores.sucesso} />
      <Linha rotulo="Lucro" valor={lucro === null ? 'informe o custo dos produtos' : formatarCentavos(lucro)} />

      {pedido.observacoes ? (
        <>
          <Text style={estilos.secao}>Observações</Text>
          <Text style={estilos.texto}>{pedido.observacoes}</Text>
        </>
      ) : null}

      <Pressable style={estilos.botao} onPress={() => navigation.navigate('PedidoForm', { pedidoId })}>
        <Text style={estilos.botaoTexto}>Editar</Text>
      </Pressable>
      <Pressable style={estilos.botaoExcluir} onPress={confirmarExclusao}>
        <Text style={estilos.botaoExcluirTexto}>Excluir pedido</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, paddingBottom: 40 },
  carregando: { padding: 16, color: cores.textoSuave },
  titulo: { fontSize: 22, fontWeight: '700', color: cores.texto },
  suave: { color: cores.textoSuave, marginTop: 2 },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginTop: 20, marginBottom: 6 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  rotulo: { color: cores.texto, flexShrink: 1, paddingRight: 8 },
  valor: { color: cores.texto },
  forte: { fontWeight: '700', fontSize: 16 },
  divisor: { height: 1, backgroundColor: cores.borda, marginVertical: 8 },
  texto: { color: cores.texto },
  botao: { backgroundColor: cores.primaria, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 24 },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  botaoExcluir: { padding: 14, alignItems: 'center', marginTop: 8 },
  botaoExcluirTexto: { color: cores.erro, fontWeight: '600' },
});