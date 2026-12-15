// Paleta de la isla. Los tonos "suave"/"oscuro" son mezclas de los mismos colores.
export const C = {
  nieve: '#FAFCFD',
  calafate: '#3B2E5A',
  lago: '#1F6F8B',
  cielo: '#CFE8F3',
  coiron: '#F2C14E',
  notro: '#D9472B',
  musgo: '#5E9A5B',
  // derivados
  coironOscuro: '#D9A23E',
  coironClaro: '#FBE6B0',
  musgoOscuro: '#4A7F4A',
  lagoClaro: '#5E9DB3',
  montana: '#A9C3D3',
  tronco: '#5A4668',
} as const;

export type NombreColor = keyof typeof C;
