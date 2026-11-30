import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import PedidoCard from '../../components/PedidoCard';
import { repositorios } from '../../data';
import { formatarDataBR, hojeISO } from '../../domain/datas';
import { cores } from '../../theme';
import { montarMarcacoes } from './marcacoes';

export default function AgendaScreen({ navigation }) {
  const [dia, setDia] = useState(hojeISO());
  const [contagem, setContagem] = useState({});
  const [pedidos, setPedidos] = useState([]);
  const [nomes, setNomes] = useState({});

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const [porData, doDia, clientes] = await Promise.all([
          repositorios.pedidos.contarPorData(),
          repositorios.pedidos.listarPorData(dia),
          repositorios.clientes.listar(),
        ]);
        if (!ativo) return;
        setContagem(porData);
        setPedidos(doDia);
        setNomes(Object.fromEntries(clientes.map((cliente) => [cliente.id, cliente.nome])));
      })();
      return () => {
        ativo = false;
      };
    }, [dia])
  );

  const marcacoes = useMemo(() => montarMarcacoes(contagem, dia), [contagem, dia]);

  return (
    <View style={estilos.tela}>
      <Calendar
        current={dia}
        markedDates={marcacoes}
        onDayPress={(selecionado) => setDia(selecionado.dateString)}
        theme={{ todayTextColor: cores.primaria, arrowColor: cores.primaria }}
      />
      <Text style={estilos.titulo}>
        {formatarDataBR(dia)} · {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
      </Text>
      <FlatList
        data={pedidos}
        keyExtractor={(pedido) => pedido.id}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum pedido neste dia.</Text>}
        renderItem={({ item }) => (
          <PedidoCard
            pedido={item}
            nomeCliente={nomes[item.clienteId]}
            aoPressionar={() => navigation.navigate('PedidoDetalhe', { pedidoId: item.id })}
          />
        )}
      />
      <Pressable style={estilos.botao} onPress={() => navigation.navigate('PedidoForm', { dataRetirada: dia })}>
        <Text style={estilos.botaoTexto}>+ Novo pedido</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  titulo: { fontSize: 16, fontWeight: '600', color: cores.texto, paddingHorizontal: 16, paddingTop: 12 },
  lista: { padding: 16, paddingBottom: 90 },
  vazio: { textAlign: 'center', color: cores.textoSuave, marginTop: 24 },
  botao: { position: 'absolute', bottom: 16, alignSelf: 'center', backgroundColor: cores.primaria, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 28, elevation: 4 },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});