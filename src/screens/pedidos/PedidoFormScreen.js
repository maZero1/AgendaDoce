import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Campo from '../../components/Campo';
import SeletorData from '../../components/SeletorData';
import SeletorModal from '../../components/SeletorModal';
import { repositorios } from '../../data';
import { mascararHora } from '../../domain/datas';
import { formatarCentavos } from '../../domain/dinheiro';
import { FORMAS_PAGAMENTO, ROTULOS_PAGAMENTO } from '../../domain/modelos';
import { saldoPedidoCentavos, totalPedidoCentavos } from '../../domain/pedido';
import { salvarPedido } from '../../services/pedidosService';
import { cores } from '../../theme';
import { montarPedido, novoItemDeProduto, pedidoParaRascunho, rascunhoInicial } from './rascunho';

const OPCOES_PAGAMENTO = FORMAS_PAGAMENTO.map((forma) => ({ id: forma, rotulo: ROTULOS_PAGAMENTO[forma] }));
const dinheiroOuTraco = (centavos) => (Number.isFinite(centavos) ? formatarCentavos(centavos) : '—');

export default function PedidoFormScreen({ route, navigation }) {
  const { pedidoId, dataRetirada } = route.params ?? {};
  const [r, setR] = useState(() => rascunhoInicial(dataRetirada));
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [erros, setErros] = useState([]);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    (async () => {
      const [listaClientes, listaProdutos, pedido] = await Promise.all([
        repositorios.clientes.listar(),
        repositorios.produtos.listar(),
        pedidoId ? repositorios.pedidos.buscarPorId(pedidoId) : null,
      ]);
      if (!ativo) return;
      setClientes(listaClientes);
      setProdutos(listaProdutos);
      if (pedido) setR(pedidoParaRascunho(pedido));
    })();
    return () => {
      ativo = false;
    };
  }, [pedidoId]);

  const definir = (campo) => (valor) => setR((anterior) => ({ ...anterior, [campo]: valor }));

  const adicionarItem = (produtoId) => {
    const produto = produtos.find((p) => p.id === produtoId);
    if (produto) setR((anterior) => ({ ...anterior, itens: [...anterior.itens, novoItemDeProduto(produto)] }));
  };
  const alterarItem = (indice, campo, valor) =>
    setR((anterior) => ({
      ...anterior,
      itens: anterior.itens.map((item, i) => (i === indice ? { ...item, [campo]: valor } : item)),
    }));
  const removerItem = (indice) =>
    setR((anterior) => ({ ...anterior, itens: anterior.itens.filter((_, i) => i !== indice) }));

  async function salvar() {
    setSalvando(true);
    try {
      const resultado = await salvarPedido(montarPedido(r));
      if (!resultado.ok) {
        setErros(resultado.erros);
        return;
      }
      navigation.goBack();
    } finally {
      setSalvando(false);
    }
  }

  const pedidoAtual = montarPedido(r);

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      {erros.length > 0 && (
        <View style={estilos.erros}>
          {erros.map((erro) => (
            <Text key={erro} style={estilos.erroTexto}>• {erro}</Text>
          ))}
        </View>
      )}

      <SeletorModal
        rotulo="Cliente"
        placeholder="Escolher cliente"
        opcoes={clientes.map((cliente) => ({ id: cliente.id, rotulo: cliente.nome }))}
        valorId={r.clienteId}
        aoSelecionar={definir('clienteId')}
      />
      <SeletorData rotulo="Data de retirada" valor={r.dataRetirada} aoSelecionar={definir('dataRetirada')} />
      <Campo
        rotulo="Horário (opcional)"
        placeholder="HH:MM"
        keyboardType="number-pad"
        maxLength={5}
        value={r.hora}
        onChangeText={(texto) => definir('hora')(mascararHora(texto))}
      />

      <Text style={estilos.secao}>Itens</Text>
      {r.itens.map((item, indice) => (
        <View key={`${item.produtoId}-${indice}`} style={estilos.item}>
          <View style={estilos.itemTopo}>
            <Text style={estilos.itemNome}>{item.nome}</Text>
            <Pressable onPress={() => removerItem(indice)}>
              <Text style={estilos.remover}>Remover</Text>
            </Pressable>
          </View>
          <View style={estilos.itemCampos}>
            <View style={estilos.metade}>
              <Campo
                rotulo="Quantidade"
                keyboardType="decimal-pad"
                value={item.quantidadeTexto}
                onChangeText={(texto) => alterarItem(indice, 'quantidadeTexto', texto)}
              />
            </View>
            <View style={estilos.metade}>
              <Campo
                rotulo="Preço unitário (R$)"
                keyboardType="decimal-pad"
                value={item.precoTexto}
                onChangeText={(texto) => alterarItem(indice, 'precoTexto', texto)}
              />
            </View>
          </View>
        </View>
      ))}
      <SeletorModal
        placeholder="+ Adicionar item"
        opcoes={produtos.map((produto) => ({
          id: produto.id,
          rotulo: `${produto.nome} · ${formatarCentavos(produto.precoCentavos)}`,
        }))}
        valorId={null}
        aoSelecionar={adicionarItem}
      />

      <Text style={estilos.secao}>Pagamento</Text>
      <Campo
        rotulo="Valor pago (R$)"
        placeholder="0,00"
        keyboardType="decimal-pad"
        value={r.pagoTexto}
        onChangeText={definir('pagoTexto')}
      />
      <SeletorModal
        rotulo="Forma de pagamento"
        placeholder="Escolher"
        opcoes={OPCOES_PAGAMENTO}
        valorId={r.formaPagamento}
        aoSelecionar={definir('formaPagamento')}
      />
      <Campo
        rotulo="Observações"
        multiline
        placeholder="Ex.: tema unicórnio, dois andares"
        value={r.observacoes}
        onChangeText={definir('observacoes')}
      />

      <View style={estilos.resumo}>
        <Text style={estilos.resumoLinha}>Total: {dinheiroOuTraco(totalPedidoCentavos(pedidoAtual))}</Text>
        <Text style={estilos.resumoLinha}>Falta receber: {dinheiroOuTraco(saldoPedidoCentavos(pedidoAtual))}</Text>
      </View>

      <Pressable style={[estilos.botao, salvando && estilos.botaoDesativado]} onPress={salvar} disabled={salvando}>
        <Text style={estilos.botaoTexto}>{salvando ? 'Salvando…' : 'Salvar pedido'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, paddingBottom: 40 },
  erros: { backgroundColor: '#FFF0F0', borderColor: cores.erro, borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 14 },
  erroTexto: { color: cores.erro },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginTop: 8, marginBottom: 8 },
  item: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, borderRadius: 10, padding: 12, marginBottom: 10 },
  itemTopo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemNome: { fontWeight: '600', color: cores.texto },
  remover: { color: cores.erro },
  itemCampos: { flexDirection: 'row', gap: 12 },
  metade: { flex: 1 },
  resumo: { backgroundColor: cores.superficie, borderRadius: 10, borderWidth: 1, borderColor: cores.borda, padding: 12, marginBottom: 16 },
  resumoLinha: { fontSize: 16, color: cores.texto, marginVertical: 2 },
  botao: { backgroundColor: cores.primaria, borderRadius: 10, padding: 14, alignItems: 'center' },
  botaoDesativado: { opacity: 0.6 },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});