import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { cores } from '../theme';
import CampoToque from './CampoToque';
import { estilosModal as m } from './estilosComuns';

export default function SeletorModal({ rotulo, opcoes, valorId, aoSelecionar, placeholder = 'Selecionar' }) {
  const [aberto, setAberto] = useState(false);
  const atual = opcoes.find((opcao) => opcao.id === valorId);

  return (
    <>
      <CampoToque rotulo={rotulo} texto={atual?.rotulo} placeholder={placeholder} aoPressionar={() => setAberto(true)} />
      <Modal visible={aberto} transparent animationType="slide" onRequestClose={() => setAberto(false)}>
        <View style={m.fundo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAberto(false)} />
          <View style={m.folha}>
            <FlatList
              data={opcoes}
              keyExtractor={(opcao) => opcao.id}
              ListEmptyComponent={<Text style={estilos.vazio}>Nenhuma opção cadastrada.</Text>}
              renderItem={({ item }) => (
                <Pressable
                  style={estilos.opcao}
                  onPress={() => {
                    aoSelecionar(item.id);
                    setAberto(false);
                  }}
                >
                  <Text style={estilos.texto}>{item.rotulo}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const estilos = StyleSheet.create({
  opcao: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: cores.borda },
  texto: { fontSize: 16, color: cores.texto },
  vazio: { textAlign: 'center', color: cores.textoSuave, padding: 16 },
});