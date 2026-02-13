export const TIPO_AYUDA_MAP = {
  1: 'Ayuda Médica',
  2: 'Fallecimiento',
  3: 'Préstamo',
  4: 'Otros',
};

export function mapTipoAyuda(tipo, descOtros) {
  if (tipo === 4 && descOtros) {
    return `Otros – ${descOtros}`;
  }

  return TIPO_AYUDA_MAP[tipo] || 'No especificado';
}
