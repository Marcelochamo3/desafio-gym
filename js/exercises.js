// Biblioteca base de ejercicios de Desafío Gimnasio con videos explicativos y técnica
window.DEFAULT_EXERCISES = [
  {
    id: "pecho-press-banca",
    name: "Press de Banca Plano con Barra",
    muscle: "Pecho",
    videoUrl: "https://www.youtube.com/watch?v=rT7DgCr-3pg",
    tips: "Escápulas retraídas contra el banco, pies firmes en el suelo. Bajá la barra controlada al centro del pecho y empujá explosivo sin rebotar.",
    defaultSets: "4",
    defaultReps: "8-10",
    defaultRest: "90s"
  },
  {
    id: "pecho-press-inclinado",
    name: "Press Inclinado con Mancuernas",
    muscle: "Pecho",
    videoUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
    tips: "Banco a 30°-45°. Codos ligeramente cerrados (no a 90°), bajá estirando bien el pectoral superior y subí juntando sin chocar las mancuernas.",
    defaultSets: "3",
    defaultReps: "10-12",
    defaultRest: "75s"
  },
  {
    id: "pecho-aperturas",
    name: "Aperturas en Polea / Peck Deck",
    muscle: "Pecho",
    videoUrl: "https://www.youtube.com/watch?v=Z57CtFmRMxA",
    tips: "Mantené una semiflexión fija en los codos. Abrí controlando el estiramiento y cerrá apretando el pecho 1 segundo al frente.",
    defaultSets: "3",
    defaultReps: "12-15",
    defaultRest: "60s"
  },
  {
    id: "espalda-jalon-pecho",
    name: "Jalón al Pecho en Polea Alta",
    muscle: "Espalda",
    videoUrl: "https://www.youtube.com/watch?v=CAwf7n6Luuc",
    tips: "Pecho arriba, tirá de los codos hacia abajo y atrás buscando la parte alta del pecho. Evitá balancear la espalda baja.",
    defaultSets: "4",
    defaultReps: "10-12",
    defaultRest: "75s"
  },
  {
    id: "espalda-remo-polea",
    name: "Remo Sentado en Polea Baja",
    muscle: "Espalda",
    videoUrl: "https://www.youtube.com/watch?v=GZbfZ033f74",
    tips: "Espalda recta, llevá el agarre hacia el ombligo juntando las escápulas al final del recorrido. Controlá el regreso.",
    defaultSets: "4",
    defaultReps: "10-12",
    defaultRest: "75s"
  },
  {
    id: "espalda-remo-mancuerna",
    name: "Remo Unilateral con Mancuerna",
    muscle: "Espalda",
    videoUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
    tips: "Apoyá mano y rodilla en el banco con torso paralelo al suelo. Llevá la mancuerna hacia la cadera, no hacia el hombro.",
    defaultSets: "3",
    defaultReps: "10-12 c/l",
    defaultRest: "60s"
  },
  {
    id: "piernas-sentadilla",
    name: "Sentadilla Libre con Barra",
    muscle: "Piernas",
    videoUrl: "https://www.youtube.com/watch?v=ultWZbUMPL8",
    tips: "Pies al ancho de hombros, rodillas alineadas con la punta de los pies. Bajá rompiendo el paralelo manteniendo el core firme.",
    defaultSets: "4",
    defaultReps: "8-10",
    defaultRest: "120s"
  },
  {
    id: "piernas-prensa",
    name: "Prensa de Piernas 45°",
    muscle: "Piernas",
    videoUrl: "https://www.youtube.com/watch?v=IZxyjW7MPJQ",
    tips: "Apoyá toda la planta del pie y no despegues la zona lumbar del respaldo al bajar. No bloquees las rodillas al extender.",
    defaultSets: "4",
    defaultReps: "10-12",
    defaultRest: "90s"
  },
  {
    id: "piernas-peso-muerto-rumano",
    name: "Peso Muerto Rumano (Isquios)",
    muscle: "Piernas",
    videoUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
    tips: "Rodillas apenas flexionadas, empujá la cadera hacia atrás manteniendo la barra pegada a los muslos y espalda neutra.",
    defaultSets: "3",
    defaultReps: "10-12",
    defaultRest: "90s"
  },
  {
    id: "piernas-sillon-cuadriceps",
    name: "Extensión de Cuádriceps en Camilla",
    muscle: "Piernas",
    videoUrl: "https://www.youtube.com/watch?v=YyvSfVjQeL0",
    tips: "Alineá la rodilla con el eje de la máquina. Subí extendiendo completo, sostené 1 segundo arriba y bajá lento.",
    defaultSets: "3",
    defaultReps: "12-15",
    defaultRest: "60s"
  },
  {
    id: "hombros-press-militar",
    name: "Press Militar con Mancuernas",
    muscle: "Hombros",
    videoUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
    tips: "Abdomen firme para no arquear la lumbar. Empujá las mancuernas sobre la cabeza sin chocarlas y bajá hasta la altura de las orejas.",
    defaultSets: "4",
    defaultReps: "8-10",
    defaultRest: "75s"
  },
  {
    id: "hombros-vuelos-laterales",
    name: "Vuelos Laterales con Mancuernas",
    muscle: "Hombros",
    videoUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
    tips: "Codos levemente flexionados, elevá los brazos hasta la línea de los hombros liderando con el codo, sin balancear el torso.",
    defaultSets: "4",
    defaultReps: "12-15",
    defaultRest: "60s"
  },
  {
    id: "brazos-curl-biceps",
    name: "Curl de Bíceps con Barra / Mancuernas",
    muscle: "Brazos",
    videoUrl: "https://www.youtube.com/watch?v=ykJmrZ5v0Oo",
    tips: "Codos pegados al costado del cuerpo. Subí contrayendo el bíceps sin impulsar con la espalda y bajá controlado.",
    defaultSets: "3",
    defaultReps: "10-12",
    defaultRest: "60s"
  },
  {
    id: "brazos-triceps-polea",
    name: "Extensión de Tríceps en Polea (Soga)",
    muscle: "Brazos",
    videoUrl: "https://www.youtube.com/watch?v=vB5OHsJ3EME",
    tips: "Codos fijos a los costados. Extendé completamente abriendo la soga abajo y volvé controlando hasta los 90°.",
    defaultSets: "3",
    defaultReps: "12-15",
    defaultRest: "60s"
  },
  {
    id: "core-plancha",
    name: "Plancha Abdominal Isométrica",
    muscle: "Core / Cardio",
    videoUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c",
    tips: "Codos debajo de los hombros, glúteos y abdomen contraídos formando una línea recta de cabeza a talones.",
    defaultSets: "3",
    defaultReps: "40 seg",
    defaultRest: "45s"
  },
  {
    id: "core-cinta-hiit",
    name: "Cardio Final en Cinta / Bici",
    muscle: "Core / Cardio",
    videoUrl: "https://www.youtube.com/watch?v=ml6cT4AZdqI",
    tips: "Mantené un ritmo constante moderado o intervalos de 1 min intenso por 1 min suave según tu objetivo.",
    defaultSets: "1",
    defaultReps: "15-20 min",
    defaultRest: "-"
  }
];
