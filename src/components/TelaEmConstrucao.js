import { StyleSheet, Text, View } from 'react-native';
import { cores } from '../theme';

export default function TelaEmConstrucao({ titulo }) {
  return (
    <View style={estilos.centro}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.suave}>Em construção</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  titulo: { fontSize: 20, fontWeight: '600', color: cores.texto },
  suave: { marginTop: 4, color: cores.textoSuave },
});