import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Campo from '../../components/Campo';
import { estilosModal as m } from '../../components/estilosComuns';
import { repositorios } from '../../data';
import { formatarDataBR } from '../../domain/datas';
import { formatarCentavos } from '../../domain/dinheiro';
import { saldoPedidoCentavos, totalPedidoCentavos } from '../../domain/pedido';
import { cores } from '../../theme';

const RASCUNHO_VAZIO = {
  id: undefined,
  nome: '',
  telefone: '',
};

export default function ClientesScreen({ navigation }) {
  const [clientes, setClientes] = useState([]);
  const [pedidosPorCliente, setPedidosPorCliente] = useState({});
  const [modalAberto, setModalAberto] = useState(false);
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const [listaClientes, listaPedidos] = await Promise.all([
      repositorios.clientes.listar(),
      repositorios.pedidos.listar(),
    ]);

    const agrupados = {};
    for (const pedido of listaPedidos) {
      if (!agrupados[pedido.clienteId]) agrupados[pedido.clienteId] = [];
      agrupados[pedido.clienteId].push(pedido);
    }

    setClientes(listaClientes);
    setPedidosPorCliente(agrupados);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  function abrirNovo() {
    setRascunho(RASCUNHO_VAZIO);
    setErro('');
    setModalAberto(true);
  }

  function abrirEdicao(cliente) {
    setRascunho({
      id: cliente.id,
      nome: cliente.nome,
      telefone: cliente.telefone ?? '',
    });
    setErro('');
    setModalAberto(true);
  }

  function definir(campo) {
    return (valor) => setRascunho((anterior) => ({ ...anterior, [campo]: valor }));
  }

  async function salvar() {
    const nome = rascunho.nome.trim();
    if (!nome) {
      setErro('Informe o nome do cliente.');
      return;
    }

    setSalvando(true);
    try {
      await repositorios.clientes.salvar({
        id: rascunho.id,
        nome,
        telefone: rascunho.telefone.trim(),
      });
      setModalAberto(false);
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao() {
    Alert.alert('Excluir cliente', 'Os pedidos já cadastrados não serão apagados.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await repositorios.clientes.excluir(rascunho.id);
          setModalAberto(false);
          await carregar();
        },
      },
    ]);
  }

  const historico = rascunho.id ? pedidosPorCliente[rascunho.id] ?? [] : [];

  return (
    <View style={estilos.tela}>
      <FlatList
        data={clientes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum cliente cadastrado.</Text>}
        renderItem={({ item }) => {
          const pedidos = pedidosPorCliente[item.id] ?? [];
          const pendente = pedidos.reduce(
            (soma, pedido) => soma + Math.max(0, saldoPedidoCentavos(pedido)),
            0
          );

          return (
            <Pressable style={estilos.cartao} onPress={() => abrirEdicao(item)}>
              <View style={estilos.linha}>
                <Text style={estilos.nome}>{item.nome}</Text>
                <Text style={estilos.qtd}>
                  {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
                </Text>
              </View>
              <Text style={estilos.telefone}>{item.telefone || 'Sem telefone'}</Text>
              {pendente > 0 && (
                <Text style={estilos.pendente}>Pendente: {formatarCentavos(pendente)}</Text>
              )}
            </Pressable>
          );
        }}
      />

      <Pressable style={estilos.botaoFlutuante} onPress={abrirNovo}>
        <Text style={estilos.botaoTexto}>+ Novo cliente</Text>
      </Pressable>

      <Modal
        visible={modalAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalAberto(false)}
      >
        <KeyboardAvoidingView
          style={m.fundo}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalAberto(false)} />
          <View style={m.folha}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={estilos.modalTitulo}>
                {rascunho.id ? 'Detalhes do cliente' : 'Novo cliente'}
              </Text>

              {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

              <Campo
                rotulo="Nome"
                placeholder="Nome completo"
                value={rascunho.nome}
                onChangeText={definir('nome')}
              />
              <Campo
                rotulo="Telefone"
                placeholder="(00) 90000-0000"
                keyboardType="phone-pad"
                value={rascunho.telefone}
                onChangeText={definir('telefone')}
              />

              <Pressable
                style={[estilos.botaoSalvar, salvando && estilos.desativado]}
                onPress={salvar}
                disabled={salvando}
              >
                <Text style={estilos.botaoTexto}>{salvando ? 'Salvando…' : 'Salvar'}</Text>
              </Pressable>

              {rascunho.id ? (
                <>
                  <Pressable style={estilos.botaoExcluir} onPress={confirmarExclusao}>
                    <Text style={estilos.botaoExcluirTexto}>Excluir cliente</Text>
                  </Pressable>

                  <Text style={estilos.secao}>Histórico de pedidos</Text>
                  {historico.length === 0 ? (
                    <Text style={estilos.suave}>Nenhum pedido registrado para este cliente.</Text>
                  ) : (
                    historico.map((pedido) => {
                      const saldo = saldoPedidoCentavos(pedido);
                      return (
                        <Pressable
                          key={pedido.id}
                          style={estilos.itemHistorico}
                          onPress={() => {
                            setModalAberto(false);
                            navigation.navigate('PedidoDetalhe', { pedidoId: pedido.id });
                          }}
                        >
                          <View style={estilos.linha}>
                            <Text style={estilos.historicoData}>
                              {formatarDataBR(pedido.dataRetirada)}
                              {pedido.horaRetirada ? ` às ${pedido.horaRetirada}` : ''}
                            </Text>
                            <Text style={estilos.historicoValor}>
                              {formatarCentavos(totalPedidoCentavos(pedido))}
                            </Text>
                          </View>
                          <Text style={saldo > 0 ? estilos.pendente : estilos.pago}>
                            {saldo > 0 ? `Falta ${formatarCentavos(saldo)}` : 'Pago'}
                          </Text>
                        </Pressable>
                      );
                    })
                  )}
                </>
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  lista: { padding: 16, paddingBottom: 90 },
  vazio: { textAlign: 'center', color: cores.textoSuave, marginTop: 24 },
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 12,
    marginBottom: 10,
  },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: 16, fontWeight: '600', color: cores.texto, flexShrink: 1, paddingRight: 8 },
  qtd: { fontSize: 13, color: cores.primaria, fontWeight: '600' },
  telefone: { marginTop: 4, fontSize: 14, color: cores.textoSuave },
  pendente: { marginTop: 4, fontSize: 13, color: cores.erro, fontWeight: '600' },
  pago: { marginTop: 4, fontSize: 13, color: cores.sucesso, fontWeight: '600' },
  botaoFlutuante: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    backgroundColor: cores.primaria,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    elevation: 4,
  },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  modalTitulo: { fontSize: 18, fontWeight: '700', color: cores.texto, marginBottom: 12 },
  erro: { color: cores.erro, marginBottom: 10, fontWeight: '500' },
  botaoSalvar: {
    backgroundColor: cores.primaria,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  desativado: { opacity: 0.6 },
  botaoExcluir: { padding: 12, alignItems: 'center', marginTop: 6 },
  botaoExcluirTexto: { color: cores.erro, fontWeight: '600' },
  secao: { fontSize: 15, fontWeight: '700', color: cores.texto, marginTop: 14, marginBottom: 8 },
  suave: { color: cores.textoSuave, marginBottom: 8 },
  itemHistorico: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  historicoData: { fontSize: 14, fontWeight: '600', color: cores.texto },
  historicoValor: { fontSize: 14, fontWeight: '600', color: cores.texto },
});