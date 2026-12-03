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
import { centavosParaTexto, formatarCentavos, reaisParaCentavos } from '../../domain/dinheiro';
import { cores } from '../../theme';

const RASCUNHO_VAZIO = {
  id: undefined,
  nome: '',
  precoTexto: '',
  custoTexto: '',
  unidade: 'un',
};

export default function ProdutosScreen() {
  const [produtos, setProdutos] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const lista = await repositorios.produtos.listar();
    setProdutos(lista);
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

  function abrirEdicao(produto) {
    setRascunho({
      id: produto.id,
      nome: produto.nome,
      precoTexto: centavosParaTexto(produto.precoCentavos),
      custoTexto: produto.custoCentavos != null ? centavosParaTexto(produto.custoCentavos) : '',
      unidade: produto.unidade ?? 'un',
    });
    setErro('');
    setModalAberto(true);
  }

  function definir(campo) {
    return (valor) => setRascunho((anterior) => ({ ...anterior, [campo]: valor }));
  }

  async function salvar() {
    const nome = rascunho.nome.trim();
    const precoCentavos = reaisParaCentavos(rascunho.precoTexto);
    const custoTexto = rascunho.custoTexto.trim();
    const custoCentavos = custoTexto === '' ? null : reaisParaCentavos(custoTexto);

    if (!nome) {
      setErro('Informe o nome do produto.');
      return;
    }
    if (precoCentavos === null || precoCentavos < 0) {
      setErro('Informe um preço de venda válido.');
      return;
    }
    if (custoTexto !== '' && (custoCentavos === null || custoCentavos < 0)) {
      setErro('Informe um custo válido ou deixe em branco.');
      return;
    }

    setSalvando(true);
    try {
      await repositorios.produtos.salvar({
        id: rascunho.id,
        nome,
        precoCentavos,
        custoCentavos,
        unidade: rascunho.unidade.trim() || 'un',
      });
      setModalAberto(false);
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao() {
    Alert.alert('Excluir produto', 'Deseja remover este produto do catálogo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await repositorios.produtos.excluir(rascunho.id);
          setModalAberto(false);
          await carregar();
        },
      },
    ]);
  }

  return (
    <View style={estilos.tela}>
      <FlatList
        data={produtos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum produto cadastrado.</Text>}
        renderItem={({ item }) => (
          <Pressable style={estilos.cartao} onPress={() => abrirEdicao(item)}>
            <View style={estilos.linha}>
              <Text style={estilos.nome}>{item.nome}</Text>
              <Text style={estilos.preco}>
                {formatarCentavos(item.precoCentavos)}
                {item.unidade ? ` / ${item.unidade}` : ''}
              </Text>
            </View>
            <Text style={estilos.custo}>
              {item.custoCentavos != null
                ? `Custo: ${formatarCentavos(item.custoCentavos)}`
                : 'Custo não informado'}
            </Text>
          </Pressable>
        )}
      />

      <Pressable style={estilos.botaoFlutuante} onPress={abrirNovo}>
        <Text style={estilos.botaoTexto}>+ Novo produto</Text>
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
                {rascunho.id ? 'Editar produto' : 'Novo produto'}
              </Text>

              {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

              <Campo
                rotulo="Nome"
                placeholder="Ex.: Brigadeiro gourmet"
                value={rascunho.nome}
                onChangeText={definir('nome')}
              />
              <View style={estilos.linhaCampos}>
                <View style={estilos.metade}>
                  <Campo
                    rotulo="Preço (R$)"
                    placeholder="0,00"
                    keyboardType="decimal-pad"
                    value={rascunho.precoTexto}
                    onChangeText={definir('precoTexto')}
                  />
                </View>
                <View style={estilos.metade}>
                  <Campo
                    rotulo="Custo (opcional)"
                    placeholder="0,00"
                    keyboardType="decimal-pad"
                    value={rascunho.custoTexto}
                    onChangeText={definir('custoTexto')}
                  />
                </View>
              </View>
              <Campo
                rotulo="Unidade"
                placeholder="Ex.: un, kg, cento, caixa"
                value={rascunho.unidade}
                onChangeText={definir('unidade')}
              />

              <Pressable
                style={[estilos.botaoSalvar, salvando && estilos.desativado]}
                onPress={salvar}
                disabled={salvando}
              >
                <Text style={estilos.botaoTexto}>{salvando ? 'Salvando…' : 'Salvar'}</Text>
              </Pressable>

              {rascunho.id ? (
                <Pressable style={estilos.botaoExcluir} onPress={confirmarExclusao}>
                  <Text style={estilos.botaoExcluirTexto}>Excluir produto</Text>
                </Pressable>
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
  preco: { fontSize: 15, fontWeight: '700', color: cores.primaria },
  custo: { marginTop: 4, fontSize: 13, color: cores.textoSuave },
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
  linhaCampos: { flexDirection: 'row', gap: 12 },
  metade: { flex: 1 },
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
});