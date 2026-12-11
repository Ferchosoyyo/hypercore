export interface ChangelogRelease {
  version: string;
  date: string;
  isLatest?: boolean;
  changes: string[];
}

export const CURRENT_VERSION = 'BETA V.0.2.2';

/**
 * Historical update registry.
 * Always prepend new versions at index 0 so the latest version appears at the top
 * and older versions remain accessible when scrolling down.
 */
export const CHANGELOG_HISTORY: ChangelogRelease[] = [
  {
    version: 'HYPERCORE BETA V.0.2.2',
    date: '11 Dic 2026',
    isLatest: true,
    changes: [
      'Animación de introducción rediseñada a 60 fps: trazo continuo y simétrico del hipercubo isométrico, separación limpia de vértices y transformación fluida de las 9 barras directamente en cada letra del logotipo HYPERCORE fiel a la referencia.',
      'Marcos cuadrados en combate y formación: eliminados los marcos redondos que recortaban las esquinas de los campeones; ahora el campeón activo y los aliados se muestran en marcos cuadrados ajustados al panel de arte oficial (conservando nombre, ilustración completa y estadísticas de Ataque/Defensa sin cortes).',
      'Ajuste de proporciones exactas en cartas de Core, Habilidad y pilas en mesa/mano para evitar recortes laterales en los bordes de las cartas.',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.2.1',
    date: '11 Dic 2026',
    changes: [
      'Nueva animación de apertura de Hypercore recreada en código ligero al iniciar la página y nueva ventana histórica de Novedades.',
      'Interfaz de inicio rediseñada y simplificada con botón central Jugar para entrar a Multijugador, Vs. IA, Modo Personalizado y Modo Tester.',
      'Nuevo Modo Personalizado (jugable tanto Vs. IA como en Multijugador entre 2 dispositivos): selección manual de campeones (mínimo 20 entre todas las expansiones), configuración de cantidad de cartas de Habilidad o modo sin cartas de Habilidad (manteniendo activas las habilidades propias de los campeones), Modo Extendido 10 vs. 10 campeones, robo configurable de 5 a 10 cartas por combate y Modo Ataque y Defensa simultáneos (donde se suman ambos puntajes y gana la suma más alta).',
      'Nuevo Modo Tester: simulador directo de 1 solo combate en reglas normales contra un Bot, permitiendo elegir manualmente el campeón y los Cores o cartas de Habilidad exactas de tu mano.',
      'Rediseño completo de la Arena de Combate y Selección de Campeones con medallones estilo Hypercore, nueva Pila de Robo (muestra únicamente el número de cartas restantes) y nueva Pila de Descarte interactiva (muestra la cantidad descartada y permite abrirla para ver todas las cartas).',
      'Mejora de mecánica — Reutilización universal de Cores y contadores de activación: cada Core en tu mesa aplica simultáneamente para tu Base, las habilidades de tu campeón y tus cartas de Habilidad. Al activar varias veces tu Base o una habilidad con múltiples Cores, aparece un indicador numérico (2, 3, …) directamente sobre la Base y sobre cada habilidad.',
      'Corrección de error visual en Multicore (Carta Morada): corregidos los iconos y colores al elegir elemento para que coincidan siempre con las cartas oficiales (Rojo = Ataque, Verde = Defensa, Amarillo = Inteligencia, Azul = Velocidad y Morado = Multicore).',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.1.5',
    date: '10 Dic 2026',
    changes: [
      'Implementada la elección estratégica de una única estadística activa por combate en modo normal (Ataque o Defensa), permitiendo duelos Ataque vs. Defensa, Ataque vs. Ataque o Defensa vs. Defensa.',
      'Ajustadas las activaciones múltiples de Base: cada Core Rojo o Verde adicional suma una activación más de tu Base al puntaje sin multiplicar el valor Base original del campeón.',
      'Corregida la regla de anulación con carta Verde o Morada: solo pueden usarse desde la mano para eliminar una Roja rival (una carta ya colocada en mesa no puede usarse después para eliminar Rojas rivales).',
      'Añadido selector completo al jugar una Carta Morada para elegir usarla como Morada, como otro color o para eliminar una Roja rival activa en mesa.',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.1.0',
    date: '10 Dic 2026',
    changes: [
      'Lanzamiento inicial de Hypercore para navegador y teléfono con las 4 expansiones oficiales (80 Campeones y 80 Habilidades).',
      'Salas Multijugador en tiempo real entre 2 dispositivos mediante código de sala y código QR.',
      'Modo de práctica contra Guardián IA, fase de Rebobinado, desempate automático robando nuevas cartas y galería completa de las 160 cartas.',
    ],
  },
];
