export function mapTipoEvento(tipo, otro) {
  return tipo === 'Otro' && otro
    ? `Otro – ${otro}`
    : tipo;
}
