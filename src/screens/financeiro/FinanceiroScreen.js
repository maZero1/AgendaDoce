import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import PedidoCard from '../../components/PedidoCard';
import { repositorios } from '../../data';
import { formatarCentavos } from '../../domain/dinheiro';
import {
  lucroPedidoCentavos,
  saldoPedidoCentavos,
  temPagamentoPendente,
  totalPedidoCentavos,
} from '../../domain/pedido';
import { cores } from '../../theme';

function CardResumo({ rotulo, valor, cor }) {
  return (
    <View style={estilos.card}>
      <Text style={estilos.cardRotulo}>{rotulo}</Text>
      <Text style={[estilos.cardValor, cor && { color: cor }]}>{valor}</Text>
    </View>
  );
}

export default function FinanceiroScreen({ navigation }) {
  const [pedidos, setPedidos] = useState([]);
  const [nomes, setNomes] = useState({});

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const [listaPedidos, listaClientes] = await Promise.all([
          repositorios.pedidos.listar(),
          repositorios.clientes.listar(),
        ]);
        if (!ativo) return;
        setPedidos(listaPedidos);
        setNomes(Object.fromEntries(listaClientes.map((cliente) => [cliente.id, cliente.nome])));
      })();
      return () => {
        ativo = false;
      };
    }, [])
  );

  const resumo = useMemo(() => {
    let faturado = 0;
    let recebido = 0;
    let pendente = 0;
    let lucro = 0;
    let semCusto = 0;

    for (const pedido of pedidos) {
      faturado += totalPedidoCentavos(pedido);
      recebido += pedido.valorPagoCentavos;
      pendente += Math.max(0, saldoPedidoCentavos(pedido));

      const lucroPedido = lucroPedidoCentavos(pedido);
      if (lucroPedido === null) {
        semCusto += 1;
      } else {
        lucro += lucroPedido;
      }
    }

    return { faturado, recebido, pendente, lucro, semCusto };
  }, [pedidos]);

  const pendentes = useMemo(() => pedidos.filter(temPagamentoPendente), [pedidos]);

  return (
    <View style={estilos.tela}>
      <FlatList
        data={pendentes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        ListHeaderComponent={
          <View>
            <View style={estilos.grade}>
              <CardResumo
                rotulo="Total recebido"
                valor={formatarCentavos(resumo.recebido)}
                cor={cores.sucesso}
              />
              <CardResumo
                rotulo="A receber"
                valor={formatarCentavos(resumo.pendente)}
                cor={resumo.pendente > 0 ? cores.erro : cores.sucesso}
              />
              <CardResumo
                rotulo="Faturamento total"
                valor={formatarCentavos(resumo.faturado)}
              />
              <CardResumo
                rotulo="Lucro estimado"
                valor={formatarCentavos(resumo.lucro)}
                cor={cores.primaria}
              />
            </View>

            {resumo.semCusto > 0 && (
              <Text style={estilos.aviso}>
                {resumo.semCusto === 1
                  ? '1 pedido está sem custo cadastrado nos itens e não entrou no cálculo do lucro.'
                  : `${resumo.semCusto} pedidos estão sem custo cadastrado nos itens e não entraram no cálculo do lucro.`}
              </Text>
            )}

            <Text style={estilos.secao}>
              Pagamentos pendentes ({pendentes.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={estilos.vazio}>Nenhum pagamento pendente no momento.</Text>
        }
        renderItem={({ item }) => (
          <PedidoCard
            pedido={item}
            nomeCliente={nomes[item.clienteId]}
            aoPressionar={() => navigation.navigate('PedidoDetalhe', { pedidoId: item.id })}
          />
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  lista: { padding: 16, paddingBottom: 32 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '48%',
    backgroundColor: cores.superficie,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 12,
  },
  cardRotulo: { fontSize: 13, color: cores.textoSuave },
  cardValor: { marginTop: 6, fontSize: 18, fontWeight: '700', color: cores.texto },
  aviso: { marginTop: 10, fontSize: 12, color: cores.textoSuave },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginTop: 20, marginBottom: 10 },
  vazio: { textAlign: 'center', color: cores.textoSuave, marginTop: 16 },
});