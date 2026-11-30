import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PedidoDetalheScreen from '../screens/pedidos/PedidoDetalheScreen';
import PedidoFormScreen from '../screens/pedidos/PedidoFormScreen';
import { cores } from '../theme';
import AbasNavigator from './AbasNavigator';

const Pilha = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Pilha.Navigator screenOptions={{ headerTintColor: cores.primaria }}>
      <Pilha.Screen name="Abas" component={AbasNavigator} options={{ headerShown: false }} />
      <Pilha.Screen
        name="PedidoForm"
        component={PedidoFormScreen}
        options={({ route }) => ({ title: route.params?.pedidoId ? 'Editar pedido' : 'Novo pedido' })}
      />
      <Pilha.Screen name="PedidoDetalhe" component={PedidoDetalheScreen} options={{ title: 'Pedido' }} />
    </Pilha.Navigator>
  );
}