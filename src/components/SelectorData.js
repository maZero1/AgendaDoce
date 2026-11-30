import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { formatarDataBR } from '../domain/datas';
import { cores } from '../theme';
import CampoToque from './CampoToque';
import { estilosModal as m } from './estilosComuns';

export default function SeletorData({ rotulo, valor, aoSelecionar }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <CampoToque rotulo={rotulo} texto={formatarDataBR(valor)} aoPressionar={() => setAberto(true)} />
      <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
        <View style={m.fundo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAberto(false)} />
          <View style={m.folha}>
            <Calendar
              current={valor}
              markedDates={{ [valor]: { selected: true, selectedColor: cores.primaria } }}
              onDayPress={(dia) => {
                aoSelecionar(dia.dateString);
                setAberto(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}