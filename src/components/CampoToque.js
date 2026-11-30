import { Text, TextInput, View } from 'react-native';
import { cores } from '../theme';
import { estilosCampo as e } from './estilosComuns';

export default function Campo({ rotulo, ...props }) {
  return (
    <View style={e.grupo}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <TextInput
        placeholderTextColor={cores.textoSuave}
        style={[e.caixa, props.multiline && { minHeight: 80, textAlignVertical: 'top' }]}
        {...props}
      />
    </View>
  );
}