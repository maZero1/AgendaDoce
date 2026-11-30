import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { repositorios } from '../data';
import { HORA_COBRANCA, idPagamento, idPrazo, planejarNotificacoes } from './regras';

const CANAL = 'pedidos';
const { DATE, DAILY } = Notifications.SchedulableTriggerInputTypes;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function prepararNotificacoes() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Pedidos',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  if (!atual.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function agendar(item) {
  const gatilho = item.diaria
    ? { type: DAILY, hour: HORA_COBRANCA, minute: 0, channelId: CANAL }
    : { type: DATE, date: item.quando, channelId: CANAL };

  await Notifications.scheduleNotificationAsync({
    identifier: item.id,
    content: { title: item.titulo, body: item.corpo },
    trigger: gatilho,
  });
}

async function agendarPedido(pedido, nomeCliente) {
  for (const item of planejarNotificacoes(pedido, nomeCliente)) await agendar(item);
}

export async function cancelarNotificacoesDoPedido(pedidoId) {
  await Notifications.cancelScheduledNotificationAsync(idPrazo(pedidoId));
  await Notifications.cancelScheduledNotificationAsync(idPagamento(pedidoId));
}

export async function sincronizarNotificacoesDoPedido(pedido, nomeCliente) {
  await cancelarNotificacoesDoPedido(pedido.id);
  await agendarPedido(pedido, nomeCliente);
}

export async function reagendarTodas() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const [pedidos, clientes] = await Promise.all([repositorios.pedidos.listar(), repositorios.clientes.listar()]);
  const nomes = Object.fromEntries(clientes.map((cliente) => [cliente.id, cliente.nome]));
  for (const pedido of pedidos) await agendarPedido(pedido, nomes[pedido.clienteId]);
}