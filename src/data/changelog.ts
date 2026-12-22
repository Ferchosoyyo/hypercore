export interface ChangelogRelease {
  version: string;
  date: string;
  isLatest?: boolean;
  changes: string[];
}

export const CURRENT_VERSION = 'BETA V.0.2.3';

/**
 * Historical update registry.
 * Always prepend new versions at index 0 so the latest version appears at the top
 * and older versions remain accessible when scrolling down.
 */
export const CHANGELOG_HISTORY: ChangelogRelease[] = [
  {
    version: 'HYPERCORE BETA V.0.2.3',
    date: '22 Dic 2026',
    isLatest: true,
    changes: [
      'Temporizador de 60 segundos por turno para cada jugador (puedes cambiarlo o activar "Tiempo libre" en el modo Personalizado).',
      'Iconos claros de Atacante (⚔️) y Defensor (🛡️) para identificar rápido quién empieza cada combate.',
      'Botón "Elegir 5 al azar" al armar tu equipo por si prefieres no escoger manualmente.',
      'Nuevos emoticonos en partida: Fuego, Risa a carcajadas, Llanto, Chill, Hurry y Sorprendido.',
      'Botón para reportar errores directamente al equipo de Saia Team.',
      'Correcciones y ajustes en cartas del catálogo oficial.',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.2.2',
    date: '11 Dic 2026',
    changes: [
      'Animación de inicio más fluida con el logo de Hypercore.',
      'Marcos cuadrados en combate para ver tus campeones completos sin cortes.',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.2.1',
    date: '11 Dic 2026',
    changes: [
      'Nuevo menú de Jugar con Multijugador, Vs. IA, Modo Personalizado (10 vs. 10, reglas libres, 5 a 10 cartas) y Modo Tester.',
      'Nuevo tablero de combate con Pila de Robo y Pila de Descarte interactiva.',
      'Cada Core en mesa ahora activa todas tus habilidades compatibles al mismo tiempo y muestra contadores en pantalla.',
      'Corregidos los colores e iconos del Multicore (Morado).',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.1.5',
    date: '10 Dic 2026',
    changes: [
      'En modo normal eliges si juegas el combate con Ataque o con Defensa.',
      'Cada Core Rojo o Verde suma una vez más tu Base al puntaje.',
      'Las cartas Verdes o Moradas solo eliminan Rojas rivales directamente desde tu mano.',
    ],
  },
  {
    version: 'HYPERCORE BETA V.0.1.0',
    date: '10 Dic 2026',
    changes: [
      'Lanzamiento inicial con las 4 expansiones (80 Campeones y 80 Habilidades) y salas multijugador por código o QR.',
    ],
  },
];
