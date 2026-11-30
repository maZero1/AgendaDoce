import { StyleSheet } from 'react-native';
import { cores } from '../theme';

export const estilosCampo = StyleSheet.create({
  grupo: { marginBottom: 14 },
  rotulo: { fontSize: 13, color: cores.textoSuave, marginBottom: 4 },
  caixa: {
    borderWidth: 1, borderColor: cores.borda, borderRadius: 8, backgroundColor: cores.superficie,
    paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, justifyContent: 'center', fontSize: 16, color: cores.texto,
  },
  texto: { fontSize: 16, color: cores.texto },
  placeholder: { fontSize: 16, color: cores.textoSuave },
});

export const estilosModal = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  folha: { backgroundColor: cores.superficie, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, maxHeight: '75%' },
});