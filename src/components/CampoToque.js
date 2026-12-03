import { Pressable, Text, View } from 'react-native';
import { estilosCampo as e } from './estilosComuns';

export default function CampoToque({ rotulo, texto, placeholder, aoPressionar }) {
  return (
    <View style={e.grupo}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <Pressable style={e.caixa} onPress={aoPressionar}>
        <Text style={texto ? e.texto : e.placeholder}>{texto || placeholder}</Text>
      </Pressable>
    </View>
  );
}