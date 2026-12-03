import './src/config/calendario';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react'; // NOVO
import { prepararNotificacoes, reagendarTodas } from './src/notifications/notificacoes'; // NOVO
import RootNavigator from './src/navigation/RootNavigator';
import { LogBox } from 'react-native';

LogBox.ignoreLogs(['Function components cannot be given refs']);

export default function App() {
  useEffect(() => {
    prepararNotificacoes()
      .then(() => reagendarTodas())
      .catch((erro) => console.warn('Notificações indisponíveis:', erro));
  }, []);

  return (
    <NavigationContainer>
      <RootNavigator />
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}