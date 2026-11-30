
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  CalendarDays,
  CakeSlice,
  Users,
  Wallet
} from 'lucide-react-native';

import AgendaScreen from '../screens/agenda/agendaScreen';
import ClientesScreen from '../screens/clientes/ClientesScreen';
import FinanceiroScreen from '../screens/financeiro/FinanceiroScreen';
import ProdutosScreen from '../screens/produtos/ProdutosScreen';
import { cores } from '../theme';

const Aba = createBottomTabNavigator();

export default function AbasNavigator() {
  return (
    <Aba.Navigator
      screenOptions={{
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: '#8A8A8A',
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#EAEAEA',
          elevation: 0,
          height: 65,
          paddingBottom: 8,
          paddingTop: 5,
        },
      }}
    >
      <Aba.Screen
        name="Agenda"
        component={AgendaScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      />

      <Aba.Screen
        name="Produtos"
        component={ProdutosScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <CakeSlice color={color} size={size} />
          ),
        }}
      />

      <Aba.Screen
        name="Clientes"
        component={ClientesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Users color={color} size={size} />
          ),
        }}
      />

      <Aba.Screen
        name="Financeiro"
        component={FinanceiroScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Wallet color={color} size={size} />
          ),
        }}
      />
    </Aba.Navigator>
  );
}
