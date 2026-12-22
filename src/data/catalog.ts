import { assetUrl } from '../assetUrl';
import type { AbilityCardDef, ChampionCardDef, ExpansionId } from '../types/game';

export const EXPANSIONS_META: { id: ExpansionId; name: string; subtitle: string }[] = [
  { id: 'exp1', name: 'El Legado de los Ancestros', subtitle: 'Expansión 1 · 20 Campeones + 20 Habilidades' },
  { id: 'exp2', name: 'El Ascenso de las Bestias', subtitle: 'Expansión 2 · 20 Campeones + 20 Habilidades' },
  { id: 'exp3', name: 'Los Guerreros Olvidados', subtitle: 'Expansión 3 · 20 Campeones + 20 Habilidades' },
  { id: 'exp4', name: 'Guardianes del Hypernúcleo', subtitle: 'Expansión 4 · 20 Campeones + 20 Habilidades' },
];

const RAW_CHAMPIONS: ChampionCardDef[] = [
  {
    "id": "exp1_camp_01",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "AUREO",
    "editionNumber": "01/40",
    "image": "/cards/exp1/campeones/exp1_camp_01.webp",
    "baseAttack": 1400,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+2500 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "inteligencia"
        ],
        "text": "Hypernova: Se activa cuando el jugador acumule 5 [inteligencia]."
      }
    ]
  },
  {
    "id": "exp1_camp_02",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "MEOWRLIN",
    "editionNumber": "02/40",
    "image": "/cards/exp1/campeones/exp1_camp_02.webp",
    "baseAttack": 1800,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1600 de Buff por [velocidad] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "defensa",
          "velocidad"
        ],
        "text": "+1500 de Daño por cada habilidad activa en esta pelea."
      }
    ]
  },
  {
    "id": "exp1_camp_03",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "JOIM",
    "editionNumber": "03/40",
    "image": "/cards/exp1/campeones/exp1_camp_03.webp",
    "baseAttack": 1600,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "+1600 de Defensa +800 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "velocidad",
          "velocidad"
        ],
        "text": "+1000 de Buff por Aliado vivo"
      }
    ]
  },
  {
    "id": "exp1_camp_04",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "KALPAS",
    "editionNumber": "04/40",
    "image": "/cards/exp1/campeones/exp1_camp_04.webp",
    "baseAttack": 1600,
    "baseDefense": 1700,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "ataque"
        ],
        "text": "+1900 de Buff +1000 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "velocidad",
          "inteligencia"
        ],
        "text": "Drena +2000 de Defensa"
      }
    ]
  },
  {
    "id": "exp1_camp_05",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "SAIA",
    "editionNumber": "17/40",
    "image": "/cards/exp1/campeones/exp1_camp_05.webp",
    "baseAttack": 1500,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1500 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1700 de Defensa"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "inteligencia",
          "inteligencia"
        ],
        "text": "Maestría de las Artes: Busca en el mazo cualquier Habilidad y utilizala sin activar su combinación y rebarajea."
      }
    ]
  },
  {
    "id": "exp1_camp_06",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "URANUS",
    "editionNumber": "18/40",
    "image": "/cards/exp1/campeones/exp1_camp_06.webp",
    "baseAttack": 1000,
    "baseDefense": 1700,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1400 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "ataque"
        ],
        "text": "Anula un [defensa] rival +1600 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "velocidad",
          "velocidad"
        ],
        "text": "Daño Base X3"
      }
    ]
  },
  {
    "id": "exp1_camp_07",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "JAENA",
    "editionNumber": "19/40",
    "image": "/cards/exp1/campeones/exp1_camp_07.webp",
    "baseAttack": 1500,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1400 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1700 de Daño."
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "multicore",
          "inteligencia"
        ],
        "text": "Incansable: Si ganas este combate, en el próximo puedes utilizar una habilidad de este campeón sin activar su combinación."
      }
    ]
  },
  {
    "id": "exp1_camp_08",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "IMOA",
    "editionNumber": "20/40",
    "image": "/cards/exp1/campeones/exp1_camp_08.webp",
    "baseAttack": 1100,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "velocidad"
        ],
        "text": "+300 de Daño por [inteligencia] en mesa. Saca 1 carta extra del mazo: [velocidad] o [inteligencia] (X2) / [defensa] o [ataque] (X3) / [multicore] o Core oscuro (X4)."
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "velocidad"
        ],
        "text": "Anula la Defensa rival +3000 de Daño"
      }
    ]
  },
  {
    "id": "exp1_camp_09",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "GEOS",
    "editionNumber": "05/40",
    "image": "/cards/exp1/campeones/exp1_camp_09.webp",
    "baseAttack": 1500,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1400 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "inteligencia"
        ],
        "text": "+1800 de Buff +500 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "inteligencia"
        ],
        "text": "Anula 1 habilidad rival +1000 de Buff"
      }
    ]
  },
  {
    "id": "exp1_camp_10",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "HANAGABE",
    "editionNumber": "06/40",
    "image": "/cards/exp1/campeones/exp1_camp_10.webp",
    "baseAttack": 900,
    "baseDefense": 900,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "ataque"
        ],
        "text": "+1400 de Buff Roba 700 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "inteligencia",
          "velocidad"
        ],
        "text": "Se cambia con un campeón enemigo por este combate +1000 de Buff"
      }
    ]
  },
  {
    "id": "exp1_camp_11",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "IRIS",
    "editionNumber": "07/40",
    "image": "/cards/exp1/campeones/exp1_camp_11.webp",
    "baseAttack": 1100,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "multicore"
        ],
        "text": "+2000 de Buff por [multicore] o Core oscuro en mesa."
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "ataque",
          "defensa"
        ],
        "text": "Expansión sombría: -500 a de todas las habilidades del campeón rival durante este combate y le produce el estado alterado \"plaga\"."
      }
    ]
  },
  {
    "id": "exp1_camp_12",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "KOUSEN",
    "editionNumber": "08/40",
    "image": "/cards/exp1/campeones/exp1_camp_12.webp",
    "baseAttack": 1300,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1600 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "multicore"
        ],
        "text": "+1500 de Buff por [multicore] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "inteligencia",
          "defensa"
        ],
        "text": "Saca 1 carta extra del mazo y gana Daño: Hab, [velocidad] o [inteligencia] +1500 / [ataque] o [multicore] +2000 / Core oscuro +3000."
      }
    ]
  },
  {
    "id": "exp1_camp_13",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "KILLIAN",
    "editionNumber": "09/40",
    "image": "/cards/exp1/campeones/exp1_camp_13.webp",
    "baseAttack": 1600,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "defensa"
        ],
        "text": "+1000 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "velocidad",
          "inteligencia"
        ],
        "text": "Ritual Chamánico: Sacrifica una invocación de tu formación, si lo haces, destruye un campeón enemigo."
      }
    ]
  },
  {
    "id": "exp1_camp_14",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "MYLENOS",
    "editionNumber": "10/40",
    "image": "/cards/exp1/campeones/exp1_camp_14.webp",
    "baseAttack": 1400,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "Roba +500 de Defensa Base"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1200 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "ataque",
          "inteligencia"
        ],
        "text": "Gana daño o defensa según las combinaciones en mesa: [inteligencia][velocidad][ataque] +3000 Daño / [defensa][multicore] +3000 Defensa / [ataque][ataque][multicore] +2000 Buff"
      }
    ]
  },
  {
    "id": "exp1_camp_15",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "THERA",
    "editionNumber": "11/40",
    "image": "/cards/exp1/campeones/exp1_camp_15.webp",
    "baseAttack": 1800,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1200 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "inteligencia"
        ],
        "text": "Roba 1 carta del mazo +1200 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "velocidad",
          "inteligencia"
        ],
        "text": "Marca Santa: Selecciona un campeón aliado, si muere causará +1600 de Buff a los aliados."
      }
    ]
  },
  {
    "id": "exp1_camp_16",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "JOSHUA",
    "editionNumber": "12/40",
    "image": "/cards/exp1/campeones/exp1_camp_16.webp",
    "baseAttack": 1600,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1700 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "multicore"
        ],
        "text": "Anula una habilidad rival y obtiene +1400 de Buff."
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "inteligencia"
        ],
        "text": "Desgarre Lunar: +500 de Buff por [velocidad] en pila de descarte, si acumula 10 gana +1000 de Buff extra."
      }
    ]
  },
  {
    "id": "exp1_camp_17",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "ALLUVION",
    "editionNumber": "13/40",
    "image": "/cards/exp1/campeones/exp1_camp_17.webp",
    "baseAttack": 2000,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1600 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "inteligencia",
          "inteligencia"
        ],
        "text": "+2000 de Defensa por [inteligencia] en mesa."
      }
    ]
  },
  {
    "id": "exp1_camp_18",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "ESTELLA",
    "editionNumber": "14/40",
    "image": "/cards/exp1/campeones/exp1_camp_18.webp",
    "baseAttack": 1300,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+800 de Daño Base"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "defensa"
        ],
        "text": "+1500 de Buff por [defensa] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "multicore",
          "defensa"
        ],
        "text": "Inmunidad a todos los estados alterados."
      }
    ]
  },
  {
    "id": "exp1_camp_19",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "SERUS",
    "editionNumber": "15/40",
    "image": "/cards/exp1/campeones/exp1_camp_19.webp",
    "baseAttack": 1200,
    "baseDefense": 1700,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1200 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "velocidad"
        ],
        "text": "+1200 de Daño por [defensa] en mesa."
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "ataque",
          "ataque"
        ],
        "text": "Iruzen: Si pierde, reinicia el combate y pelea usando el Valor Base opuesto al anterior."
      }
    ]
  },
  {
    "id": "exp1_camp_20",
    "expansionId": "exp1",
    "cardType": "campeon",
    "name": "UDAYAN",
    "editionNumber": "16/40",
    "image": "/cards/exp1/campeones/exp1_camp_20.webp",
    "baseAttack": 1900,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1300 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "+1300 de Daño por cada [ataque] en tu mesa."
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "velocidad",
          "multicore"
        ],
        "text": "Oposición de Fuerzas: Si el enemigo posee más cartas en mesa al activar esta habilidad, ganas +2500 de Daño. Si tú posees más cartas, ganas +2500 de Defensa. Si poseen la misma cantidad ganas +3500 de Buff."
      }
    ]
  },
  {
    "id": "exp2_camp_01",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "TOBIAS",
    "editionNumber": "01/40",
    "image": "/cards/exp2/campeones/exp2_camp_01.webp",
    "baseAttack": 1600,
    "baseDefense": 2000,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1500 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "ataque"
        ],
        "text": "+1700 de Buff +800 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "ataque"
        ],
        "text": "+2000 de Defensa a todos los aliados"
      }
    ]
  },
  {
    "id": "exp2_camp_02",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "LOYD",
    "editionNumber": "02/40",
    "image": "/cards/exp2/campeones/exp2_camp_02.webp",
    "baseAttack": 1700,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "Roba 800 de Defensa Base"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "multicore"
        ],
        "text": "+1500 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "ataque",
          "defensa"
        ],
        "text": "Anula un Core rival +1000 Buff"
      }
    ]
  },
  {
    "id": "exp2_camp_03",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "RYGAR",
    "editionNumber": "03/40",
    "image": "/cards/exp2/campeones/exp2_camp_03.webp",
    "baseAttack": 1300,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "ataque"
        ],
        "text": "+1700 de Daño Roba +600 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "inteligencia",
          "ataque"
        ],
        "text": "Roba 2 cores al rival +1000 de Buff"
      }
    ]
  },
  {
    "id": "exp2_camp_04",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "PHILL",
    "editionNumber": "04/40",
    "image": "/cards/exp2/campeones/exp2_camp_04.webp",
    "baseAttack": 1400,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1700 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "Roba +500 de Defensa Base +1500 Buff"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "defensa"
        ],
        "text": "Roba 2000 de Daño Activo"
      }
    ]
  },
  {
    "id": "exp2_camp_05",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "CHASE",
    "editionNumber": "17/40",
    "image": "/cards/exp2/campeones/exp2_camp_05.webp",
    "baseAttack": 1400,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "ataque"
        ],
        "text": "Roba 2 cartas al mazo +1600 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "velocidad",
          "defensa"
        ],
        "text": "Cada [defensa] que juegues durante este combate marca a un campeon enemigo y anula un [ataque] al iniciar su combate (Una marca por campeón)."
      }
    ]
  },
  {
    "id": "exp2_camp_06",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "DYLIOR",
    "editionNumber": "18/40",
    "image": "/cards/exp2/campeones/exp2_camp_06.webp",
    "baseAttack": 1500,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1100 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "inteligencia"
        ],
        "text": "+1200 de Daño y lanza Torbellino"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "defensa",
          "multicore"
        ],
        "text": "Maximizar: Aumenta +1500 Tus Valores Base si tu enemigo usa una Base mayor a la tuya."
      }
    ]
  },
  {
    "id": "exp2_camp_07",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "HOFMYR",
    "editionNumber": "19/40",
    "image": "/cards/exp2/campeones/exp2_camp_07.webp",
    "baseAttack": 1400,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "defensa"
        ],
        "text": "+1600 de Daño por [inteligencia] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "inteligencia",
          "defensa"
        ],
        "text": "Escudo Runico: Gana +1000 de Defensa por cada carta que ambos jugadores hayan rebobinado al inicio de este combate."
      }
    ]
  },
  {
    "id": "exp2_camp_08",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "SHAKKA",
    "editionNumber": "20/40",
    "image": "/cards/exp2/campeones/exp2_camp_08.webp",
    "baseAttack": 1600,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "inteligencia"
        ],
        "text": "+3000 de Daño por cada carta de habilidad desechada"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "ataque",
          "inteligencia"
        ],
        "text": "Grito de guerra: +1500 de Daño cuando mata (Acumulativo)."
      }
    ]
  },
  {
    "id": "exp2_camp_09",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "KOI-KHAN",
    "editionNumber": "05/40",
    "image": "/cards/exp2/campeones/exp2_camp_09.webp",
    "baseAttack": 1400,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1500 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "defensa"
        ],
        "text": "+1500 de Buff Roba 800 de Defensa"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "defensa",
          "defensa"
        ],
        "text": "Somnolencia +1500 de Daño"
      }
    ]
  },
  {
    "id": "exp2_camp_10",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "DANKU",
    "editionNumber": "06/40",
    "image": "/cards/exp2/campeones/exp2_camp_10.webp",
    "baseAttack": 1200,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1600 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "+600 Critico por [inteligencia] en mesa. Saca 1 carta extra del mazo (X2/X3/X4)."
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "defensa",
          "multicore"
        ],
        "text": "Mimetismo: Puede cambiar el color de sus [multicore] en mesa para utilizar habilidades rivales."
      }
    ]
  },
  {
    "id": "exp2_camp_11",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "CORUH",
    "editionNumber": "07/40",
    "image": "/cards/exp2/campeones/exp2_camp_11.webp",
    "baseAttack": 2000,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1700 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "multicore"
        ],
        "text": "Anula el Daño Base causado por [ataque] rival +700 Buff."
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "multicore",
          "multicore"
        ],
        "text": "+2000 de Buff por aliado caído"
      }
    ]
  },
  {
    "id": "exp2_camp_12",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "JOAQUIN",
    "editionNumber": "08/40",
    "image": "/cards/exp2/campeones/exp2_camp_12.webp",
    "baseAttack": 1400,
    "baseDefense": 1900,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1600 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "Anula el Daño Base causado por [ataque] rival."
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "defensa",
          "ataque"
        ],
        "text": "Cosecha los cores [inteligencia] del combate, cada uno acumula +500 de Defensa por encuentro."
      }
    ]
  },
  {
    "id": "exp2_camp_13",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "HYDREN",
    "editionNumber": "09/40",
    "image": "/cards/exp2/campeones/exp2_camp_13.webp",
    "baseAttack": 1700,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1000 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "defensa"
        ],
        "text": "+600 de Buff +800 de Daño"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "multicore"
        ],
        "text": "Núcleo antimagia y ambos jugadores sacan 5 cartas del mazo."
      }
    ]
  },
  {
    "id": "exp2_camp_14",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "BRYON",
    "editionNumber": "10/40",
    "image": "/cards/exp2/campeones/exp2_camp_14.webp",
    "baseAttack": 1700,
    "baseDefense": 1900,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1800 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "defensa"
        ],
        "text": "+1500 de Daño Roba 500 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "defensa",
          "defensa"
        ],
        "text": "Velocidad de Dios: Se activa cuando el jugador acumule 5 [velocidad]."
      }
    ]
  },
  {
    "id": "exp2_camp_15",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "EL OBSERVADOR",
    "editionNumber": "11/40",
    "image": "/cards/exp2/campeones/exp2_camp_15.webp",
    "baseAttack": 1800,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1400 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "velocidad"
        ],
        "text": "Anula un [inteligencia] rival +1600 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "inteligencia",
          "velocidad"
        ],
        "text": "Causa 4000 de Ceguera"
      }
    ]
  },
  {
    "id": "exp2_camp_16",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "ORLANDO",
    "editionNumber": "12/40",
    "image": "/cards/exp2/campeones/exp2_camp_16.webp",
    "baseAttack": 1400,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1800 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "inteligencia"
        ],
        "text": "+500 de Defensa Base +1600 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "defensa",
          "inteligencia"
        ],
        "text": "Defensa Total X3"
      }
    ]
  },
  {
    "id": "exp2_camp_17",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "OBIDON",
    "editionNumber": "13/40",
    "image": "/cards/exp2/campeones/exp2_camp_17.webp",
    "baseAttack": 1800,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1600 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "inteligencia"
        ],
        "text": "+400 de Daño por [ataque] en mesa. Saca 1 carta extra del mazo: [velocidad] o [inteligencia] (X2) / [defensa] o [ataque] (X3) / [multicore] o Core oscuro (X4)."
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "defensa",
          "velocidad"
        ],
        "text": "+2000 de Defensa por [velocidad] en mesa"
      }
    ]
  },
  {
    "id": "exp2_camp_18",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "GIGAS",
    "editionNumber": "14/40",
    "image": "/cards/exp2/campeones/exp2_camp_18.webp",
    "baseAttack": 1500,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+900 de Defensa Base"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "multicore"
        ],
        "text": "Roba una carta al mazo +1600 de Daño"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "ataque",
          "defensa"
        ],
        "text": "Rompemuros: Aplica -300 de Defensa Base al campeón enemigo en combate por cada [defensa] en tu mesa."
      }
    ]
  },
  {
    "id": "exp2_camp_19",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "BELEAL",
    "editionNumber": "15/40",
    "image": "/cards/exp2/campeones/exp2_camp_19.webp",
    "baseAttack": 1700,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "ataque"
        ],
        "text": "+500 de Daño Base +800 Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "inteligencia",
          "ataque"
        ],
        "text": "Aliento fulminante: Gana +1000 de Daño por cada carta en la mano de ambos jugadores al lanzar la habilidad."
      }
    ]
  },
  {
    "id": "exp2_camp_20",
    "expansionId": "exp2",
    "cardType": "campeon",
    "name": "DANKAIA",
    "editionNumber": "16/40",
    "image": "/cards/exp2/campeones/exp2_camp_20.webp",
    "baseAttack": 1300,
    "baseDefense": 2000,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+500 de Defensa Base"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "defensa"
        ],
        "text": "Anula un Core rival y obtiene +1300 de Daño."
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "inteligencia"
        ],
        "text": "Rompe espadas: Si el Daño del enemigo no supera por 2000 a tu Defensa, su Daño se ve reducido a la mitad."
      }
    ]
  },
  {
    "id": "exp3_camp_01",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "SANDORA",
    "editionNumber": "01/40",
    "image": "/cards/exp3/campeones/exp3_camp_01.webp",
    "baseAttack": 1300,
    "baseDefense": 1800,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "multicore"
        ],
        "text": "+3000 de Buff por habilidad desechada"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "inteligencia",
          "multicore"
        ],
        "text": "Duelo al azar: Ambos jugadores sacan 5 cartas del mazo [velocidad] 1 pts [inteligencia] 2 pts [defensa] 3 pts [ataque] 4 pts [multicore] 5 pts"
      }
    ]
  },
  {
    "id": "exp3_camp_02",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "RYUKEN",
    "editionNumber": "02/40",
    "image": "/cards/exp3/campeones/exp3_camp_02.webp",
    "baseAttack": 1200,
    "baseDefense": 1800,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1200 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "velocidad"
        ],
        "text": "Refleja el Daño causado por [ataque] rival"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "defensa",
          "ataque"
        ],
        "text": "Balancer: 1- Iguala las bases de ambos jugadores. O 2- Suma una de sus bases a otra."
      }
    ]
  },
  {
    "id": "exp3_camp_03",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "LEONORA",
    "editionNumber": "04/40",
    "image": "/cards/exp3/campeones/exp3_camp_03.webp",
    "baseAttack": 1700,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "ataque"
        ],
        "text": "+1700 Daño por habilidad descartada"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "defensa",
          "velocidad"
        ],
        "text": "Intimidación: Gana +100 de Buff por cada carta en la pila de descarte."
      }
    ]
  },
  {
    "id": "exp3_camp_04",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "BENGLI",
    "editionNumber": "03/40",
    "image": "/cards/exp3/campeones/exp3_camp_04.webp",
    "baseAttack": 1200,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1400 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "defensa"
        ],
        "text": "Roba 500 de Defensa base +1200 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "multicore",
          "defensa"
        ],
        "text": "Sonata del Alba +1500 de Buff"
      }
    ]
  },
  {
    "id": "exp3_camp_05",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "ZENKO",
    "editionNumber": "05/40",
    "image": "/cards/exp3/campeones/exp3_camp_05.webp",
    "baseAttack": 1700,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "velocidad"
        ],
        "text": "+1300 de Defensa por [velocidad] en mesa."
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "inteligencia",
          "defensa"
        ],
        "text": "Invoca un señuelo que cubre a un campeón aliado con su vida."
      }
    ]
  },
  {
    "id": "exp3_camp_06",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "ZAGK",
    "editionNumber": "06/40",
    "image": "/cards/exp3/campeones/exp3_camp_06.webp",
    "baseAttack": 1200,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1000 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "+1700 de Daño por [ataque] en mesa."
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "ataque"
        ],
        "text": "Anula Daño +3000 de Defensa"
      }
    ]
  },
  {
    "id": "exp3_camp_07",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "CAPIREON",
    "editionNumber": "08/40",
    "image": "/cards/exp3/campeones/exp3_camp_07.webp",
    "baseAttack": 1000,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "Roba +500 de Daño Base"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "velocidad"
        ],
        "text": "+900 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "inteligencia",
          "multicore"
        ],
        "text": "Drenado de Daño Activo"
      }
    ]
  },
  {
    "id": "exp3_camp_08",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "YAGATO",
    "editionNumber": "07/40",
    "image": "/cards/exp3/campeones/exp3_camp_08.webp",
    "baseAttack": 1500,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa",
          "defensa"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore"
        ],
        "text": "+2000 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "multicore",
          "ataque"
        ],
        "text": "Necromancia: Acumula 5 [ataque] durante el juego para resucitar un campeón caído."
      }
    ]
  },
  {
    "id": "exp3_camp_09",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "EL ERRANTE",
    "editionNumber": "09/40",
    "image": "/cards/exp3/campeones/exp3_camp_09.webp",
    "baseAttack": 1600,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1200 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "inteligencia"
        ],
        "text": "+1200 de Daño por [inteligencia] en mesa."
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "multicore",
          "inteligencia"
        ],
        "text": "Voltea todos los campeones enemigos boca abajo, intercambia sus posiciones y roba 300 de Daño Base a cada uno."
      }
    ]
  },
  {
    "id": "exp3_camp_10",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "ARTHURUS",
    "editionNumber": "10/40",
    "image": "/cards/exp3/campeones/exp3_camp_10.webp",
    "baseAttack": 1800,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "multicore"
        ],
        "text": "+1600 de Buff por [inteligencia] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "multicore"
        ],
        "text": "Petrificación: Convierte en piedra 2 cartas al azar de la mano del enemigo anulandolas por completo."
      }
    ]
  },
  {
    "id": "exp3_camp_11",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "CAEL",
    "editionNumber": "12/40",
    "image": "/cards/exp3/campeones/exp3_camp_11.webp",
    "baseAttack": 1600,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1500 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "velocidad"
        ],
        "text": "Anula un Core rival y obtiene +1700 de Buff."
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "inteligencia",
          "velocidad"
        ],
        "text": "Control Temporal: Al perder el combate puede rebobinarlo e iniciarlo nuevamente +1000 de Buff (1 uso)."
      }
    ]
  },
  {
    "id": "exp3_camp_12",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "NARUBI",
    "editionNumber": "11/40",
    "image": "/cards/exp3/campeones/exp3_camp_12.webp",
    "baseAttack": 1700,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1300 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "ataque"
        ],
        "text": "Anula un [ataque] rival +1500 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "velocidad",
          "defensa"
        ],
        "text": "Marca de la Agonía: Selecciona un campeón enemigo, si muere los rivales tendrán -1500 [ataque] o [defensa]."
      }
    ]
  },
  {
    "id": "exp3_camp_13",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "DESMOND",
    "editionNumber": "13/40",
    "image": "/cards/exp3/campeones/exp3_camp_13.webp",
    "baseAttack": 1300,
    "baseDefense": 1400,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1600 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "inteligencia"
        ],
        "text": "Roba 2 cartas del mazo +1100 Buff."
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "ataque",
          "multicore"
        ],
        "text": "Onda Expansiva: Gana +600 de Daño por cada carta sobrante de la mano acumulada boca abajo durante el juego."
      }
    ]
  },
  {
    "id": "exp3_camp_14",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "LAURIE",
    "editionNumber": "14/40",
    "image": "/cards/exp3/campeones/exp3_camp_14.webp",
    "baseAttack": 900,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1000 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "inteligencia"
        ],
        "text": "Roba 600 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "ataque",
          "velocidad"
        ],
        "text": "El jugador busca 4 cartas del mazo (una oculta). El rival intenta adivinarla; si falla, el jugador gana +3500 de Daño."
      }
    ]
  },
  {
    "id": "exp3_camp_15",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "MERCURIO",
    "editionNumber": "16/40",
    "image": "/cards/exp3/campeones/exp3_camp_15.webp",
    "baseAttack": 1600,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1200 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "ataque"
        ],
        "text": "+1300 de Defensa +500 Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "defensa",
          "ataque"
        ],
        "text": "Erupcion: Causa quemadura en los enemigos -1500 de Defensa hasta que el rival juegue 3 [velocidad]."
      }
    ]
  },
  {
    "id": "exp3_camp_16",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "HAO",
    "editionNumber": "15/40",
    "image": "/cards/exp3/campeones/exp3_camp_16.webp",
    "baseAttack": 1300,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "velocidad"
        ],
        "text": "Torbellino +1200 de Defensa"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "defensa",
          "inteligencia"
        ],
        "text": "Terremoto +2000 de Buff"
      }
    ]
  },
  {
    "id": "exp3_camp_17",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "SIR REMOLA",
    "editionNumber": "17/40",
    "image": "/cards/exp3/campeones/exp3_camp_17.webp",
    "baseAttack": 2000,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1000 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "ataque"
        ],
        "text": "Anula un [multicore] rival +1000 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "multicore",
          "multicore"
        ],
        "text": "Ejército vegetal: Si hay 10 o más [multicore] en ambas pilas de descartes, el lanzador obtiene +4500 Buff."
      }
    ]
  },
  {
    "id": "exp3_camp_18",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "ALBERDO",
    "editionNumber": "18/40",
    "image": "/cards/exp3/campeones/exp3_camp_18.webp",
    "baseAttack": 1200,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1300 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "Roba +500 de Defensa Base +1100 Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "ataque",
          "inteligencia"
        ],
        "text": "Sinfonía reversa: Convierte los Debuffs del equipo en Buff x2 Gana +1000 Buff por cada uno convertido."
      }
    ]
  },
  {
    "id": "exp3_camp_19",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "REAGAN",
    "editionNumber": "20/40",
    "image": "/cards/exp3/campeones/exp3_camp_19.webp",
    "baseAttack": 1200,
    "baseDefense": 900,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1400 Buff"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "ataque"
        ],
        "text": "-1500 Debuff al campeón enemigo"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "velocidad",
          "ataque"
        ],
        "text": "Daga veloz: -2000 Debuff a un enemigo en la retaguardia y gana +1600 de Daño."
      }
    ]
  },
  {
    "id": "exp3_camp_20",
    "expansionId": "exp3",
    "cardType": "campeon",
    "name": "PARASYTE",
    "editionNumber": "19/40",
    "image": "/cards/exp3/campeones/exp3_camp_20.webp",
    "baseAttack": 1400,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1700 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "defensa"
        ],
        "text": "Roba 2 cartas del mazo +1200 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "velocidad",
          "defensa"
        ],
        "text": "+1000 de Veneno al rival por [defensa] en mesa"
      }
    ]
  },
  {
    "id": "exp4_camp_01",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "SPARK",
    "editionNumber": "01/40",
    "image": "/cards/exp4/campeones/exp4_camp_01.webp",
    "baseAttack": 1700,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1200 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "multicore"
        ],
        "text": "Refleja el Daño causado por [ataque] rival"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "defensa",
          "defensa"
        ],
        "text": "+2000 de Daño por [ataque] en mesa"
      }
    ]
  },
  {
    "id": "exp4_camp_02",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "FOLIATH",
    "editionNumber": "02/40",
    "image": "/cards/exp4/campeones/exp4_camp_02.webp",
    "baseAttack": 1600,
    "baseDefense": 2000,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1000 de Buff por [defensa] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "defensa",
          "inteligencia"
        ],
        "text": "+1000 de Daño por [velocidad] en mesa."
      }
    ]
  },
  {
    "id": "exp4_camp_03",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "TURLEY",
    "editionNumber": "03/40",
    "image": "/cards/exp4/campeones/exp4_camp_03.webp",
    "baseAttack": 1700,
    "baseDefense": 1800,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "multicore"
        ],
        "text": "Roba +1000 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "ataque",
          "multicore"
        ],
        "text": "Fuerza aliada: Se suma la base de 2 campeones aliados."
      }
    ]
  },
  {
    "id": "exp4_camp_04",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "KUJATA",
    "editionNumber": "04/40",
    "image": "/cards/exp4/campeones/exp4_camp_04.webp",
    "baseAttack": 1600,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "inteligencia"
        ],
        "text": "+2200 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "ataque",
          "defensa"
        ],
        "text": "Arborificación: Se activa cuando el rival acumule 5 [defensa]."
      }
    ]
  },
  {
    "id": "exp4_camp_05",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "FERGUS",
    "editionNumber": "17/40",
    "image": "/cards/exp4/campeones/exp4_camp_05.webp",
    "baseAttack": 1400,
    "baseDefense": 1800,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+1300 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "defensa"
        ],
        "text": "+1200 de Daño +600 Buff"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "inteligencia",
          "defensa"
        ],
        "text": "Misil depurador: Por cada core [inteligencia] que hayas jugado durante este combate, puedes anular cualquier carta rival en mesa."
      }
    ]
  },
  {
    "id": "exp4_camp_06",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "KUROBE",
    "editionNumber": "05/40",
    "image": "/cards/exp4/campeones/exp4_camp_06.webp",
    "baseAttack": 1900,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+2000 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "velocidad"
        ],
        "text": "+400 Critico por [velocidad] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "ataque",
          "velocidad"
        ],
        "text": "Harakiri: Se suicida para acabar con su rival."
      }
    ]
  },
  {
    "id": "exp4_camp_07",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "PLASMA",
    "editionNumber": "06/40",
    "image": "/cards/exp4/campeones/exp4_camp_07.webp",
    "baseAttack": 1900,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "ataque"
        ],
        "text": "+2000 de Buff"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "multicore"
        ],
        "text": "Conserva tus cartas no utilizadas para la siguiente mano."
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "velocidad",
          "multicore"
        ],
        "text": "+1000 de Daño a todos los aliados"
      }
    ]
  },
  {
    "id": "exp4_camp_08",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "PORTAHUESOS",
    "editionNumber": "07/40",
    "image": "/cards/exp4/campeones/exp4_camp_08.webp",
    "baseAttack": 1500,
    "baseDefense": 1900,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1400 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "inteligencia"
        ],
        "text": "+1900 de Defensa +600 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "ataque",
          "ataque"
        ],
        "text": "Roba 2 Cores del mazo +1000 de Daño"
      }
    ]
  },
  {
    "id": "exp4_camp_09",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "HORAJI",
    "editionNumber": "08/40",
    "image": "/cards/exp4/campeones/exp4_camp_09.webp",
    "baseAttack": 1700,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "ataque"
        ],
        "text": "+1700 de Daño y -600 de Buff."
      },
      {
        "tier": 3,
        "cores": [
          "inteligencia",
          "defensa",
          "ataque"
        ],
        "text": "Furia: +500 Daño Base al rival y anula sus habilidades."
      }
    ]
  },
  {
    "id": "exp4_camp_10",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "BOREAS",
    "editionNumber": "09/40",
    "image": "/cards/exp4/campeones/exp4_camp_10.webp",
    "baseAttack": 1500,
    "baseDefense": 1200,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1500 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "ataque"
        ],
        "text": "+1500 de Buff Roba 600 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "ataque",
          "ataque"
        ],
        "text": "Aplica Congelación +1500 de Defensa"
      }
    ]
  },
  {
    "id": "exp4_camp_11",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "CENTRYON",
    "editionNumber": "10/40",
    "image": "/cards/exp4/campeones/exp4_camp_11.webp",
    "baseAttack": 1600,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "ataque"
        ],
        "text": "+1500 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "defensa",
          "ataque"
        ],
        "text": "+1000 de Sangrado al rival por [ataque] en mesa"
      }
    ]
  },
  {
    "id": "exp4_camp_12",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "ENRU",
    "editionNumber": "11/40",
    "image": "/cards/exp4/campeones/exp4_camp_12.webp",
    "baseAttack": 1700,
    "baseDefense": 1500,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1700 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "defensa"
        ],
        "text": "+1700 de Buff +500 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "ataque"
        ],
        "text": "+1800 de Daño por cada habilidad activa del rival."
      }
    ]
  },
  {
    "id": "exp4_camp_13",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "YUN-RO",
    "editionNumber": "12/40",
    "image": "/cards/exp4/campeones/exp4_camp_13.webp",
    "baseAttack": 1900,
    "baseDefense": 1000,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "defensa"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "ataque",
          "inteligencia"
        ],
        "text": "+2000 de Buff Conserva hasta 3 cores que no haya usado"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "ataque",
          "defensa"
        ],
        "text": "+2000 de Defensa por [defensa] en mesa."
      }
    ]
  },
  {
    "id": "exp4_camp_14",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "ASPORAS",
    "editionNumber": "13/40",
    "image": "/cards/exp4/campeones/exp4_camp_14.webp",
    "baseAttack": 1300,
    "baseDefense": 1700,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1400 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "velocidad",
          "defensa"
        ],
        "text": "+1900 de Buff +800 de Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "inteligencia",
          "defensa"
        ],
        "text": "-500 de Debuff a todos los rivales por [defensa] en mesa."
      }
    ]
  },
  {
    "id": "exp4_camp_15",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "JUNE",
    "editionNumber": "14/40",
    "image": "/cards/exp4/campeones/exp4_camp_15.webp",
    "baseAttack": 1500,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "multicore"
        ],
        "text": "+1400 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa",
          "velocidad"
        ],
        "text": "+2000 de Buff +600 Daño Base"
      },
      {
        "tier": 3,
        "cores": [
          "velocidad",
          "multicore",
          "velocidad"
        ],
        "text": "+5000 de Daño por cortar combo rival"
      }
    ]
  },
  {
    "id": "exp4_camp_16",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "ILLIBER",
    "editionNumber": "15/40",
    "image": "/cards/exp4/campeones/exp4_camp_16.webp",
    "baseAttack": 1300,
    "baseDefense": 1100,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1800 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "velocidad"
        ],
        "text": "Refleja el Daño causado por [ataque] rival"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "inteligencia",
          "multicore"
        ],
        "text": "Magia chivetica: Se activa cuando ambos jugadores acumulen 4 [multicore]."
      }
    ]
  },
  {
    "id": "exp4_camp_17",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "CLARYTH",
    "editionNumber": "16/40",
    "image": "/cards/exp4/campeones/exp4_camp_17.webp",
    "baseAttack": 2000,
    "baseDefense": 1600,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "velocidad"
        ],
        "text": "+1600 de Daño"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "multicore"
        ],
        "text": "+1700 de Buff +600 de Defensa Base"
      },
      {
        "tier": 3,
        "cores": [
          "ataque",
          "velocidad",
          "defensa"
        ],
        "text": "Absorbe 3000 de Daño"
      }
    ]
  },
  {
    "id": "exp4_camp_18",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "GREYAS",
    "editionNumber": "18/40",
    "image": "/cards/exp4/campeones/exp4_camp_18.webp",
    "baseAttack": 1700,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+500 de Daño Base"
      },
      {
        "tier": 2,
        "cores": [
          "inteligencia",
          "multicore"
        ],
        "text": "Anula un [defensa] rival +1500 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "velocidad",
          "ataque"
        ],
        "text": "Guante de Tirano: Si el enemigo rebobina su siguiente mano, el campeón en batalla recibe -3000 Debuff."
      }
    ]
  },
  {
    "id": "exp4_camp_19",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "UNHIR",
    "editionNumber": "19/40",
    "image": "/cards/exp4/campeones/exp4_camp_19.webp",
    "baseAttack": 1500,
    "baseDefense": 1800,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "defensa"
        ],
        "text": "+500 de Defensa Base +1800 de Buff"
      },
      {
        "tier": 3,
        "cores": [
          "multicore",
          "ataque"
        ],
        "text": "Rompe escudo +3000 de Daño"
      }
    ]
  },
  {
    "id": "exp4_camp_20",
    "expansionId": "exp4",
    "cardType": "campeon",
    "name": "MARIEL",
    "editionNumber": "20/40",
    "image": "/cards/exp4/campeones/exp4_camp_20.webp",
    "baseAttack": 1800,
    "baseDefense": 1300,
    "skills": [
      {
        "tier": 1,
        "cores": [
          "inteligencia"
        ],
        "text": "+1200 de Defensa"
      },
      {
        "tier": 2,
        "cores": [
          "multicore",
          "defensa"
        ],
        "text": "+1000 de Daño por cada [defensa] en mesa"
      },
      {
        "tier": 3,
        "cores": [
          "defensa",
          "defensa",
          "defensa"
        ],
        "text": "Disparo letal: El rival descarta todas las Habilidades activas o inactivas de su mano y tablero y sufre -500 Debuff por cada una."
      }
    ]
  }
];

const RAW_ABILITIES: AbilityCardDef[] = [
  {
    "id": "exp1_hab_01",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "RITUAL OSCURO",
    "editionNumber": "33/40",
    "image": "/cards/exp1/habilidades/exp1_hab_01.webp",
    "cores": [
      "inteligencia",
      "defensa",
      "velocidad",
      "ataque",
      "multicore",
      "inteligencia"
    ],
    "text": "Si esta combinación aparece en mesa, durante este combate podrás invocar un campeón extra para tu equipo."
  },
  {
    "id": "exp1_hab_02",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "BARRERA MÁGICA",
    "editionNumber": "34/40",
    "image": "/cards/exp1/habilidades/exp1_hab_02.webp",
    "cores": [],
    "text": "Si se juega esta carta en fase de defensor el jugador obtiene +3000 de Defensa."
  },
  {
    "id": "exp1_hab_03",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "MUÑECO VUDÚ",
    "editionNumber": "35/40",
    "image": "/cards/exp1/habilidades/exp1_hab_03.webp",
    "cores": [],
    "text": "Los cores jugados junto con esta carta no podrán ser utilizados por ningún jugador durante este combate (si se prohíben todos los cores ambos campeones mueren)"
  },
  {
    "id": "exp1_hab_04",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "CETRO PURIFICADOR",
    "editionNumber": "36/40",
    "image": "/cards/exp1/habilidades/exp1_hab_04.webp",
    "cores": [
      "multicore"
    ],
    "text": "Cada jugador barajea los campeones en mesa de su rival y los coloca boca abajo, luego deberán adivinar cuál es su campeón en combate, quien acierte ganará +3000 de Buff + \"Inmunidad\", quién falle recibe - 1500 Debuff + \"Plaga\" para el campeón seleccionado."
  },
  {
    "id": "exp1_hab_05",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "AHUYENTADOR DE ESPÍRITUS",
    "editionNumber": "37/40",
    "image": "/cards/exp1/habilidades/exp1_hab_05.webp",
    "cores": [
      "velocidad",
      "inteligencia"
    ],
    "text": "Gana +1500 de Defensa, Anula las invocaciones en mesa + 1000 de Buff por cada unidad anulada."
  },
  {
    "id": "exp1_hab_06",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "INTEGRACIÓN",
    "editionNumber": "38/40",
    "image": "/cards/exp1/habilidades/exp1_hab_06.webp",
    "cores": [],
    "text": "Toma 5 cartas del tope de tu mazo y descartalas, luego utiliza la próxima habilidad sin cumplir su requisito de core (Aplica para combate vigente o próximo)."
  },
  {
    "id": "exp1_hab_07",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "JURAMENTO DE LOS DÉBILES",
    "editionNumber": "39/40",
    "image": "/cards/exp1/habilidades/exp1_hab_07.webp",
    "cores": [
      "defensa"
    ],
    "text": "Por cada core desechado gana +1500 de Buff, si es un Multicore vale +2000."
  },
  {
    "id": "exp1_hab_08",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "GUARDIÁN DE LA LUNA",
    "editionNumber": "40/40",
    "image": "/cards/exp1/habilidades/exp1_hab_08.webp",
    "cores": [
      "inteligencia",
      "multicore"
    ],
    "text": "Invocación (700 Daño / 800 Defensa). Lluvia de estrellas: -1500 Debuff al enemigo por cada [inteligencia] en mesa."
  },
  {
    "id": "exp1_hab_09",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "ELEMENTALISMO SIMPLE",
    "editionNumber": "21/40",
    "image": "/cards/exp1/habilidades/exp1_hab_09.webp",
    "cores": [
      "velocidad",
      "defensa"
    ],
    "text": "Gana +300 de Buff por cada carta en mesa (Cuentan campeones, Cores, Habilidades)."
  },
  {
    "id": "exp1_hab_10",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "ESPEJO",
    "editionNumber": "22/40",
    "image": "/cards/exp1/habilidades/exp1_hab_10.webp",
    "cores": [
      "multicore",
      "defensa",
      "velocidad"
    ],
    "text": "Refleja el total del Daño Activo recibido."
  },
  {
    "id": "exp1_hab_11",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "POCIÓN DE BUFF",
    "editionNumber": "23/40",
    "image": "/cards/exp1/habilidades/exp1_hab_11.webp",
    "cores": [
      "multicore"
    ],
    "text": "Recibe +2000 de Buff durante este combate."
  },
  {
    "id": "exp1_hab_12",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "PRESTIDIGITACIÓN",
    "editionNumber": "24/40",
    "image": "/cards/exp1/habilidades/exp1_hab_12.webp",
    "cores": [
      "inteligencia",
      "inteligencia"
    ],
    "text": "Saca 2 cartas del mazo. Tu rival las ve y debes adivinar su color. Si acierta: descarta ambas y gana +5000 de Daño."
  },
  {
    "id": "exp1_hab_13",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "PREMONICIÓN",
    "editionNumber": "25/40",
    "image": "/cards/exp1/habilidades/exp1_hab_13.webp",
    "cores": [
      "defensa",
      "multicore"
    ],
    "text": "Prohibe al rival jugar un Core específico a elección del jugador durante este combate."
  },
  {
    "id": "exp1_hab_14",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "INMUNIDAD",
    "editionNumber": "26/40",
    "image": "/cards/exp1/habilidades/exp1_hab_14.webp",
    "cores": [
      "inteligencia",
      "inteligencia"
    ],
    "text": "Brinda a uno de tus campeones protección contra estados alterados como: Veneno, Sangrado, Ceguera, Congelación, Furia, Arborificacion, Maldición y Chiveo. (Durante todo el juego)"
  },
  {
    "id": "exp1_hab_15",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "CONGELACIÓN",
    "editionNumber": "27/40",
    "image": "/cards/exp1/habilidades/exp1_hab_15.webp",
    "cores": [
      "velocidad",
      "velocidad"
    ],
    "text": "El enemigo no podrá rebobinar su mano en el siguiente combate."
  },
  {
    "id": "exp1_hab_16",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "METEORO",
    "editionNumber": "28/40",
    "image": "/cards/exp1/habilidades/exp1_hab_16.webp",
    "cores": [
      "inteligencia"
    ],
    "text": "Causa 1800 de Daño a uno de los campeones del rival."
  },
  {
    "id": "exp1_hab_17",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "JARRÓN DE LA FORTUNA",
    "editionNumber": "29/40",
    "image": "/cards/exp1/habilidades/exp1_hab_17.webp",
    "cores": [
      "defensa",
      "defensa"
    ],
    "text": "Saca 3 cartas extra del mazo."
  },
  {
    "id": "exp1_hab_18",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "MAGIA CHIVETICA",
    "editionNumber": "30/40",
    "image": "/cards/exp1/habilidades/exp1_hab_18.webp",
    "cores": [
      "ataque",
      "ataque"
    ],
    "text": "Cuando ambos jugadores acumulen 4 [multicore] durante la partida, podras convertir a un campeon rival en Gallina, bajando sus valores a la mitad (Se puede interrumpir al no completar la acumulación si se rebarajea el mazo o cancelarse con \"Inmunidad\")."
  },
  {
    "id": "exp1_hab_19",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "ARBORIFICACIÓN",
    "editionNumber": "31/40",
    "image": "/cards/exp1/habilidades/exp1_hab_19.webp",
    "cores": [
      "inteligencia",
      "multicore",
      "defensa"
    ],
    "text": "Cuando el enemigo acumule 5 [defensa] durante el juego podras escoger uno de sus campeones para inhabilitarlo del juego (Se puede interrumpir al no completar la acumulación si se rebarajea el mazo)."
  },
  {
    "id": "exp1_hab_20",
    "expansionId": "exp1",
    "cardType": "habilidad",
    "name": "LIBRO ARCANO",
    "editionNumber": "32/40",
    "image": "/cards/exp1/habilidades/exp1_hab_20.webp",
    "cores": [
      "inteligencia",
      "ataque"
    ],
    "text": "Recibe aumento de +1500 de Daño por cada [inteligencia] en mesa."
  },
  {
    "id": "exp2_hab_01",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "FRUTO DE LA DESGRACIA",
    "editionNumber": "33/40",
    "image": "/cards/exp2/habilidades/exp2_hab_01.webp",
    "cores": [
      "multicore"
    ],
    "text": "Anula un Core [multicore] o Core oscuro del enemigo. Al hacerlo, el jugador gana +1800 de Buff."
  },
  {
    "id": "exp2_hab_02",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "ESPADA ILUSORIA",
    "editionNumber": "34/40",
    "image": "/cards/exp2/habilidades/exp2_hab_02.webp",
    "cores": [
      "ataque",
      "multicore",
      "inteligencia"
    ],
    "text": "Gana +500 de Daño por cada [inteligencia] en la pila de descarte, si acumula más de 10 gana +1000 adicional."
  },
  {
    "id": "exp2_hab_03",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "INFILTRACIÓN",
    "editionNumber": "35/40",
    "image": "/cards/exp2/habilidades/exp2_hab_03.webp",
    "cores": [],
    "text": "Solo se activa en fase de atacante. El enemigo te muestra 3 cartas de su mano."
  },
  {
    "id": "exp2_hab_04",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "INTIMIDACIÓN",
    "editionNumber": "36/40",
    "image": "/cards/exp2/habilidades/exp2_hab_04.webp",
    "cores": [
      "defensa",
      "defensa"
    ],
    "text": "Gana +100 de Buff por cada carta en tu pila de descartes."
  },
  {
    "id": "exp2_hab_05",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "PERFORACIÓN",
    "editionNumber": "21/40",
    "image": "/cards/exp2/habilidades/exp2_hab_05.webp",
    "cores": [
      "multicore",
      "multicore"
    ],
    "text": "Ignora la Defensa Total rival durante este combate."
  },
  {
    "id": "exp2_hab_06",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "TERREMOTO",
    "editionNumber": "22/40",
    "image": "/cards/exp2/habilidades/exp2_hab_06.webp",
    "cores": [
      "ataque",
      "multicore"
    ],
    "text": "Elimina todas las cartas activas en mesa de este combate, rebarajea el mazo y ambos jugadores deben sacar una mano nueva."
  },
  {
    "id": "exp2_hab_07",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "APILADOR DE BASURA",
    "editionNumber": "23/40",
    "image": "/cards/exp2/habilidades/exp2_hab_07.webp",
    "cores": [],
    "text": "Solo si es la primera carta jugada en mesa: deshace la mano y saca 5 nuevas cartas (la mano nueva no puede rebobinarse)."
  },
  {
    "id": "exp2_hab_08",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "CALDERO DE DELICIAS",
    "editionNumber": "24/40",
    "image": "/cards/exp2/habilidades/exp2_hab_08.webp",
    "cores": [
      "multicore",
      "defensa",
      "ataque"
    ],
    "text": "Gana +300 de Buff por cada core acumulado en mesa y descartes."
  },
  {
    "id": "exp2_hab_09",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "FUERZA INESPERADA",
    "editionNumber": "25/40",
    "image": "/cards/exp2/habilidades/exp2_hab_09.webp",
    "cores": [
      "multicore"
    ],
    "text": "Si el enemigo posee más cartas en mano que tú, ganas +3000 de Buff."
  },
  {
    "id": "exp2_hab_10",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "CAMBIO DE FORMACIÓN",
    "editionNumber": "26/40",
    "image": "/cards/exp2/habilidades/exp2_hab_10.webp",
    "cores": [
      "ataque",
      "ataque"
    ],
    "text": "Cambia a tu campeón actual por otro de tu equipo sin alterar la formación. Puede usarse en tu formación o en la del rival."
  },
  {
    "id": "exp2_hab_11",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "DUELO DE ESPADAS",
    "editionNumber": "27/40",
    "image": "/cards/exp2/habilidades/exp2_hab_11.webp",
    "cores": [
      "inteligencia",
      "multicore",
      "velocidad"
    ],
    "text": "Ambos jugadores obtienen una mano extra en este combate."
  },
  {
    "id": "exp2_hab_12",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "LLUVIA DE ESPORAS",
    "editionNumber": "28/40",
    "image": "/cards/exp2/habilidades/exp2_hab_12.webp",
    "cores": [
      "defensa",
      "defensa",
      "defensa"
    ],
    "text": "El rival obtiene un Debuff de -500 a todos los campeones por [defensa] en mesa."
  },
  {
    "id": "exp2_hab_13",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "FUERZA ALIADA",
    "editionNumber": "29/40",
    "image": "/cards/exp2/habilidades/exp2_hab_13.webp",
    "cores": [
      "multicore"
    ],
    "text": "Este campeón se suma la base de dos campeones aliados durante una pelea."
  },
  {
    "id": "exp2_hab_14",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "RELEVO ALIADO",
    "editionNumber": "30/40",
    "image": "/cards/exp2/habilidades/exp2_hab_14.webp",
    "cores": [
      "inteligencia"
    ],
    "text": "El campeón actual se intercambia con uno de los 5 campeones que no elegiste. No aplica para el campeón en combate."
  },
  {
    "id": "exp2_hab_15",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "ROMPEMUROS",
    "editionNumber": "31/40",
    "image": "/cards/exp2/habilidades/exp2_hab_15.webp",
    "cores": [
      "ataque"
    ],
    "text": "Reduce la Defensa Base del rival -300 por cada [defensa] que el jugador baje a la mesa."
  },
  {
    "id": "exp2_hab_16",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "BANDERA DE EQUIPO",
    "editionNumber": "32/40",
    "image": "/cards/exp2/habilidades/exp2_hab_16.webp",
    "cores": [
      "defensa",
      "ataque",
      "defensa"
    ],
    "text": "Gana +1500 de Buff por cada aliado vivo."
  },
  {
    "id": "exp2_hab_17",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "NÚCLEO ANTIMAGIA",
    "editionNumber": "37/40",
    "image": "/cards/exp2/habilidades/exp2_hab_17.webp",
    "cores": [
      "ataque"
    ],
    "text": "Las habilidades quedan suspendidas en este combate, ambos jugadores deben luchar únicamente con su Daño/Defensa Base."
  },
  {
    "id": "exp2_hab_18",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "VELOCIDAD DE DIOS",
    "editionNumber": "38/40",
    "image": "/cards/exp2/habilidades/exp2_hab_18.webp",
    "cores": [
      "ataque",
      "defensa",
      "velocidad"
    ],
    "text": "Al acumular 5 [velocidad] durante la partida podrás realizar una evasión perfecta de Daño Total."
  },
  {
    "id": "exp2_hab_19",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "RUGIDO DE BESTIA",
    "editionNumber": "39/40",
    "image": "/cards/exp2/habilidades/exp2_hab_19.webp",
    "cores": [
      "ataque",
      "velocidad"
    ],
    "text": "El campeón enemigo gana +500 de Daño Base pero se anulan sus habilidades en este combate."
  },
  {
    "id": "exp2_hab_20",
    "expansionId": "exp2",
    "cardType": "habilidad",
    "name": "BESTIA RÚNICA",
    "editionNumber": "40/40",
    "image": "/cards/exp2/habilidades/exp2_hab_20.webp",
    "cores": [
      "defensa",
      "multicore"
    ],
    "text": "Invocación (800 Daño / 800 Defensa). Fortaleza: Gana +800 de Defensa por cada [defensa] en mesa."
  },
  {
    "id": "exp3_hab_01",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "CAMBIO ELEMENTAL",
    "editionNumber": "21/40",
    "image": "/cards/exp3/habilidades/exp3_hab_01.webp",
    "cores": [],
    "text": "En la fase de atacante el jugador puede cambiar su mano por la de su contrincante al inicio de su turno."
  },
  {
    "id": "exp3_hab_02",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "DRENADO",
    "editionNumber": "22/40",
    "image": "/cards/exp3/habilidades/exp3_hab_02.webp",
    "cores": [
      "defensa"
    ],
    "text": "Roba la Defensa Total Activa del enemigo."
  },
  {
    "id": "exp3_hab_03",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "HYPERNOVA",
    "editionNumber": "24/40",
    "image": "/cards/exp3/habilidades/exp3_hab_03.webp",
    "cores": [
      "defensa",
      "inteligencia",
      "defensa"
    ],
    "text": "Acumula 5 [inteligencia] durante la partida para desatar está habilidad destructiva que ocasiona 8000 de daño (Se puede interrumpir al no completar la acumulación si se rebarajea el mazo)."
  },
  {
    "id": "exp3_hab_04",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "ROMPE ESPADAS",
    "editionNumber": "23/40",
    "image": "/cards/exp3/habilidades/exp3_hab_04.webp",
    "cores": [
      "velocidad",
      "multicore"
    ],
    "text": "Si el Daño del enemigo no está por encima de 2000 a tu Defensa este se ve reducido a la mitad."
  },
  {
    "id": "exp3_hab_05",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "HARAKIRI",
    "editionNumber": "25/40",
    "image": "/cards/exp3/habilidades/exp3_hab_05.webp",
    "cores": [
      "ataque",
      "ataque",
      "ataque"
    ],
    "text": "El jugador puede eliminar uno de sus campeones para sacar del juego a un campeón enemigo."
  },
  {
    "id": "exp3_hab_06",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "MAREMOTO",
    "editionNumber": "26/40",
    "image": "/cards/exp3/habilidades/exp3_hab_06.webp",
    "cores": [
      "velocidad",
      "velocidad"
    ],
    "text": "Saca 1 carta del mazo y gana Daño: Hab +1000 / [inteligencia] +1500 / [velocidad] +1800 / [defensa] +2200 / [ataque] +2800 / [multicore] +3400 / Core oscuro +4000."
  },
  {
    "id": "exp3_hab_07",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "GRITO DE GUERRA",
    "editionNumber": "28/40",
    "image": "/cards/exp3/habilidades/exp3_hab_07.webp",
    "cores": [
      "velocidad",
      "ataque"
    ],
    "text": "Cada vez que consigue una victoria este campeón se suma un modificador de +1500 de Daño Activo permanente que además es acumulativo."
  },
  {
    "id": "exp3_hab_08",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "TORBELLINO",
    "editionNumber": "27/40",
    "image": "/cards/exp3/habilidades/exp3_hab_08.webp",
    "cores": [
      "velocidad"
    ],
    "text": "Ambos jugadores roban 1 carta extra al mazo y luego lo rebarajean."
  },
  {
    "id": "exp3_hab_09",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "CURACIÓN AMPLIFICADA",
    "editionNumber": "29/40",
    "image": "/cards/exp3/habilidades/exp3_hab_09.webp",
    "cores": [
      "defensa",
      "ataque"
    ],
    "text": "Multiplica la Defensa Total Activa del jugador x2."
  },
  {
    "id": "exp3_hab_10",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "BENDICIÓN",
    "editionNumber": "30/40",
    "image": "/cards/exp3/habilidades/exp3_hab_10.webp",
    "cores": [
      "ataque",
      "defensa",
      "inteligencia"
    ],
    "text": "Todos los aliados obtienen +1000 de Buff para el resto del juego permanentemente."
  },
  {
    "id": "exp3_hab_11",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "ALIENTO DE DRAGÓN",
    "editionNumber": "32/40",
    "image": "/cards/exp3/habilidades/exp3_hab_11.webp",
    "cores": [
      "defensa"
    ],
    "text": "Permite anular un Core rival en mesa y ganar +1500 de Daño."
  },
  {
    "id": "exp3_hab_12",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "PUÑO RELÁMPAGO",
    "editionNumber": "31/40",
    "image": "/cards/exp3/habilidades/exp3_hab_12.webp",
    "cores": [
      "ataque"
    ],
    "text": "Aumenta +1000 de Daño Activo al utilizarse."
  },
  {
    "id": "exp3_hab_13",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "ACUMULACIÓN DE ENERGÍA",
    "editionNumber": "33/40",
    "image": "/cards/exp3/habilidades/exp3_hab_13.webp",
    "cores": [],
    "text": "Solo se activa en fase de Defensor. En el siguiente combate roba dos cartas más."
  },
  {
    "id": "exp3_hab_14",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "BARRIL DE PÓLVORA",
    "editionNumber": "34/40",
    "image": "/cards/exp3/habilidades/exp3_hab_14.webp",
    "cores": [
      "ataque"
    ],
    "text": "Si tu enemigo posee más campeones que tu, ganas +2000 de Daño."
  },
  {
    "id": "exp3_hab_15",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "TARRO DE CADÁVERES",
    "editionNumber": "36/40",
    "image": "/cards/exp3/habilidades/exp3_hab_15.webp",
    "cores": [
      "ataque",
      "velocidad",
      "ataque"
    ],
    "text": "Gana +1500 de Buff por cada aliado caído."
  },
  {
    "id": "exp3_hab_16",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "GUANTE DE TIRANO",
    "editionNumber": "35/40",
    "image": "/cards/exp3/habilidades/exp3_hab_16.webp",
    "cores": [
      "ataque",
      "defensa"
    ],
    "text": "Si el enemigo rebobina su siguiente mano recibe -3000 de Debuff."
  },
  {
    "id": "exp3_hab_17",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "ANHELO DE VICTORIA",
    "editionNumber": "37/40",
    "image": "/cards/exp3/habilidades/exp3_hab_17.webp",
    "cores": [],
    "text": "Sólo se puede activar si el jugador tiene 1 campeón restante +1500 de aumento en ambas bases."
  },
  {
    "id": "exp3_hab_18",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "ARCO RELÁMPAGO",
    "editionNumber": "38/40",
    "image": "/cards/exp3/habilidades/exp3_hab_18.webp",
    "cores": [
      "multicore"
    ],
    "text": "Gana +800 de Valor Base en [ataque] y [defensa], además de anular una habilidad del campeón rival."
  },
  {
    "id": "exp3_hab_19",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "SUCUBUS",
    "editionNumber": "40/40",
    "image": "/cards/exp3/habilidades/exp3_hab_19.webp",
    "cores": [
      "velocidad",
      "multicore"
    ],
    "text": "Invocación (500 Daño / 600 Defensa). Enamorar: Se suma el Valor Base de cualquier campeón enemigo por cada [velocidad] en mesa."
  },
  {
    "id": "exp3_hab_20",
    "expansionId": "exp3",
    "cardType": "habilidad",
    "name": "MAESTRÍA DE LAS ARTES",
    "editionNumber": "39/40",
    "image": "/cards/exp3/habilidades/exp3_hab_20.webp",
    "cores": [],
    "text": "En tu turno desecha está carta, busca en tu mazo cualquier habilidad, traela a tu mano y barajea."
  },
  {
    "id": "exp4_hab_01",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "ERUPCIÓN",
    "editionNumber": "33/40",
    "image": "/cards/exp4/habilidades/exp4_hab_01.webp",
    "cores": [
      "inteligencia",
      "inteligencia"
    ],
    "text": "Causa \"Quemadura\" al enemigo (-1500 de Defensa a todos sus campeones hasta que baje 3 [velocidad] a la mesa para apagar el fuego)."
  },
  {
    "id": "exp4_hab_02",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "VENENO",
    "editionNumber": "21/40",
    "image": "/cards/exp4/habilidades/exp4_hab_02.webp",
    "cores": [
      "defensa",
      "inteligencia"
    ],
    "text": "El rival obtiene un -1000 de Debuff por cada [defensa] en mesa."
  },
  {
    "id": "exp4_hab_03",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "CORTE IMPARABLE",
    "editionNumber": "22/40",
    "image": "/cards/exp4/habilidades/exp4_hab_03.webp",
    "cores": [
      "velocidad",
      "inteligencia"
    ],
    "text": "No podrán anular o devolver tu Daño Total Activo durante este combate."
  },
  {
    "id": "exp4_hab_04",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "POCIÓN MALDITA",
    "editionNumber": "23/40",
    "image": "/cards/exp4/habilidades/exp4_hab_04.webp",
    "cores": [
      "velocidad",
      "ataque",
      "multicore"
    ],
    "text": "-1000 de Daño para todos los campeones del rival durante todo el juego (puede cancelarse con \"Bendición\" o \"Inmunidad\")."
  },
  {
    "id": "exp4_hab_05",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "MAREO",
    "editionNumber": "24/40",
    "image": "/cards/exp4/habilidades/exp4_hab_05.webp",
    "cores": [
      "velocidad"
    ],
    "text": "Anula una habilidad de tu enemigo durante este combate."
  },
  {
    "id": "exp4_hab_06",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "REFLEJO",
    "editionNumber": "25/40",
    "image": "/cards/exp4/habilidades/exp4_hab_06.webp",
    "cores": [
      "multicore",
      "inteligencia"
    ],
    "text": "Devuelve la totalidad del daño recibido por los [ataque] del enemigo en este combate (no aplica al daño de habilidad)."
  },
  {
    "id": "exp4_hab_07",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "SEÑUELO",
    "editionNumber": "26/40",
    "image": "/cards/exp4/habilidades/exp4_hab_07.webp",
    "cores": [
      "velocidad",
      "velocidad",
      "velocidad"
    ],
    "text": "Invoca a un señuelo que protege con su vida a un campeón del equipo al momento de perder un combate."
  },
  {
    "id": "exp4_hab_08",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "SONATA DEL ALBA",
    "editionNumber": "27/40",
    "image": "/cards/exp4/habilidades/exp4_hab_08.webp",
    "cores": [
      "inteligencia",
      "inteligencia",
      "inteligencia"
    ],
    "text": "Cuando el jugador acumule 1 Core de cada tipo entrara en funcionamiento, brindando +2000 de Buff a todos los aliados durante 1 pelea cada uno."
  },
  {
    "id": "exp4_hab_09",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "SOMNOLENCIA",
    "editionNumber": "28/40",
    "image": "/cards/exp4/habilidades/exp4_hab_09.webp",
    "cores": [
      "inteligencia",
      "velocidad",
      "ataque"
    ],
    "text": "El rival debe cambiar de campeón durante este combate conservando su misma mano, el puede elegir por cuál."
  },
  {
    "id": "exp4_hab_10",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "ENREDADERA MORTAL",
    "editionNumber": "29/40",
    "image": "/cards/exp4/habilidades/exp4_hab_10.webp",
    "cores": [
      "defensa"
    ],
    "text": "Elije el próximo campeón a combatir del enemigo, si no obedece sufre -1500 de Debuff + \"Veneno\" por cada [defensa] en mesa en esa pelea."
  },
  {
    "id": "exp4_hab_11",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "DAGA VELOZ",
    "editionNumber": "30/40",
    "image": "/cards/exp4/habilidades/exp4_hab_11.webp",
    "cores": [
      "velocidad"
    ],
    "text": "-2000 Debuff a un enemigo en la retaguardia."
  },
  {
    "id": "exp4_hab_12",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "ESCUDO CHAMÁNICO",
    "editionNumber": "31/40",
    "image": "/cards/exp4/habilidades/exp4_hab_12.webp",
    "cores": [
      "defensa",
      "multicore",
      "inteligencia"
    ],
    "text": "Gana +500 de Defensa por cada [defensa] en la pila de descarte, si acumula más de 10 gana +1000 adicional."
  },
  {
    "id": "exp4_hab_13",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "INCANSABLE",
    "editionNumber": "32/40",
    "image": "/cards/exp4/habilidades/exp4_hab_13.webp",
    "cores": [
      "ataque",
      "inteligencia"
    ],
    "text": "Si vences en está pelea, en la próxima puedes utilizar una habilidad de este campeón sin requisito de core."
  },
  {
    "id": "exp4_hab_14",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "EXPANSIÓN SOMBRÍA",
    "editionNumber": "34/40",
    "image": "/cards/exp4/habilidades/exp4_hab_14.webp",
    "cores": [
      "multicore"
    ],
    "text": "Reduce -500 el efecto de todas las habilidades del rival durante este combate y produce el estado \"Plaga\" en el campeón enemigo."
  },
  {
    "id": "exp4_hab_15",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "TALISMÁN DE SANDORA",
    "editionNumber": "35/40",
    "image": "/cards/exp4/habilidades/exp4_hab_15.webp",
    "cores": [
      "inteligencia",
      "multicore",
      "defensa"
    ],
    "text": "Ambos jugadores descartan sus manos y luego roban 5 cartas del mazo, cada core que roben tiene un valor: 1 [velocidad] 2 [inteligencia] 3 [defensa] 4 [ataque] 5 [multicore] Gana la pelea quien obtenga más puntos."
  },
  {
    "id": "exp4_hab_16",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "NECROMANCIA",
    "editionNumber": "36/40",
    "image": "/cards/exp4/habilidades/exp4_hab_16.webp",
    "cores": [
      "multicore",
      "ataque",
      "defensa"
    ],
    "text": "Reúne 5 cores [ataque] y resucita un campeón aliado caído."
  },
  {
    "id": "exp4_hab_17",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "MÁQUINA DEL TIEMPO",
    "editionNumber": "37/40",
    "image": "/cards/exp4/habilidades/exp4_hab_17.webp",
    "cores": [
      "inteligencia",
      "ataque",
      "velocidad"
    ],
    "text": "Reinicia el combate ganando +2000 de Buff."
  },
  {
    "id": "exp4_hab_18",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "LLAMA DE LA LOCURA",
    "editionNumber": "38/40",
    "image": "/cards/exp4/habilidades/exp4_hab_18.webp",
    "cores": [
      "ataque",
      "defensa",
      "velocidad"
    ],
    "text": "Los campeones enemigos pierden -200 de Daño Base, adicionalmente voltealos boca abajo e intercambia sus posiciones."
  },
  {
    "id": "exp4_hab_19",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "SAQUEO",
    "editionNumber": "39/40",
    "image": "/cards/exp4/habilidades/exp4_hab_19.webp",
    "cores": [
      "inteligencia",
      "defensa"
    ],
    "text": "Roba 2 cartas de la mano rival. Si este no posee cartas en su mano, el lanzador roba 3 cartas del mazo."
  },
  {
    "id": "exp4_hab_20",
    "expansionId": "exp4",
    "cardType": "habilidad",
    "name": "CABALLERO PENITENTE",
    "editionNumber": "40/40",
    "image": "/cards/exp4/habilidades/exp4_hab_20.webp",
    "cores": [
      "ataque",
      "multicore"
    ],
    "text": "Invocación (800 Daño / 700 Defensa). Ejecución miserable: Causa +900 de Daño por cada [ataque] en mesa."
  }
];

export const CHAMPIONS_CATALOG: ChampionCardDef[] = RAW_CHAMPIONS.map((c) => ({ ...c, image: assetUrl(c.image) }));
export const ABILITIES_CATALOG: AbilityCardDef[] = RAW_ABILITIES.map((a) => ({ ...a, image: assetUrl(a.image) }));

export const CHAMPIONS_BY_ID: Record<string, ChampionCardDef> = Object.fromEntries(
  CHAMPIONS_CATALOG.map((c) => [c.id, c])
);

export const ABILITIES_BY_ID: Record<string, AbilityCardDef> = Object.fromEntries(
  ABILITIES_CATALOG.map((a) => [a.id, a])
);
