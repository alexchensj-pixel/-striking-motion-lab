// El botón de elegir un vídeo del móvil, y qué se le dice si algo no va. Lo usan el análisis y la comparación.
export const AVISOS = {
  'no-se-abre': 'Este vídeo no se puede abrir en este navegador. Prueba desde el móvil en el que lo recibiste.',
  tarda: 'El vídeo está tardando mucho en abrirse. Vuelve a elegirlo.',
  'sin-red': 'No se ha podido preparar el análisis: falla la conexión.',
  'no-puede': 'Aquí no puedo analizar el vídeo. Puedes repasarlo tú: te pregunto yo.',
  nadie: 'Ahí no encuentro a nadie. Toca encima de ti, o mueve la barra hasta que se te vea entero.',
  'no-avanza': 'El vídeo se ha quedado parado. Vuelve a elegirlo.',
};
export function Elegir({ alElegir, alIr, fantasma, clase = `msml__btn${fantasma ? ' msml__btn--ghost' : ''}`, children }) {
  return <label className={`${clase} msml__elegir`} onPointerDown={alIr}>{children}<input type="file" accept="video/*" onChange={(e) => { const [f] = e.target.files; e.target.value = ''; if (f) alElegir(f); }} /></label>;
}
