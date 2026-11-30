const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const doisDigitos = (n) => String(n).padStart(2, '0');

export function paraISO(data) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export function hojeISO() {
  return paraISO(new Date());
}

export function ehDataISO(texto) {
  if (typeof texto !== 'string' || !REGEX_DATA.test(texto)) return false;
  const [ano, mes, dia] = texto.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

export function ehHoraHHMM(texto) {
  return typeof texto === 'string' && REGEX_HORA.test(texto);
}

export function adicionarDias(dataISO, dias) {
  const [ano, mes, dia] = dataISO.split('-').map(Number);
  return paraISO(new Date(ano, mes - 1, dia + dias));
}

export function formatarDataBR(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function dataHoraLocal(dataISO, hora = '00:00') {
  const [ano, mes, dia] = dataISO.split('-').map(Number);
  const [horas, minutos] = hora.split(':').map(Number);
  return new Date(ano, mes - 1, dia, horas, minutos);
}

export function mascararHora(texto) {
  const digitos = texto.replace(/\D/g, '').slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}:${digitos.slice(2)}` : digitos;
}