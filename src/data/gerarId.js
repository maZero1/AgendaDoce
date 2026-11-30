let contador = 0;

export function gerarId() {
  contador += 1;
  return `${Date.now().toString(36)}-${contador}`;
}