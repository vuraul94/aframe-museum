/**
 * Bilingual (EN default / ES) curatorial catalog & UI labels for Station 8 · Realistic Museum
 * (Museo Real: "real" as in a realistic simulation, not royalty).
 * Powers the 3D gallery sign, 3D wall/lectern plaques, and the interactive detail modal.
 */
export const ROYAL_UI = {
  en: {
    hallTitle: 'REALISTIC MUSEUM',
    hallSubtitle: 'CLASSICAL GALLERY · SCULPTURE · PALEONTOLOGY · PAINTINGS',
    plaqueCta: 'ⓘ  CLICK PLAQUE FOR DETAILS',
    close: 'Close',
    emblemLabel: '3D exhibit on display',
    emblemSub: 'Explore the gallery with WASD and mouse drag to inspect it in 360°',
    metaAuthor: 'Artist / Specimen',
    metaYear: 'Period',
    metaMedium: 'Medium / Material',
    metaDims: 'Dimensions',
    metaLoc: 'Collection',
    curatorNote: "Curator's note",
    prev: '← Previous piece',
    next: 'Next piece →',
    toastLang: 'Language: English'
  },
  es: {
    hallTitle: 'MUSEO REAL',
    hallSubtitle: 'GALERÍA CLÁSICA · ESCULTURA · PALEONTOLOGÍA · PINACOTECA',
    plaqueCta: 'ⓘ  CLIC EN LA PLACA PARA VER DETALLES',
    close: 'Cerrar',
    emblemLabel: 'Pieza 3D exhibida en sala',
    emblemSub: 'Recorre la galería con WASD y ratón para inspeccionarla en 360°',
    metaAuthor: 'Autor / Espécimen',
    metaYear: 'Época',
    metaMedium: 'Técnica / Material',
    metaDims: 'Dimensiones',
    metaLoc: 'Colección',
    curatorNote: 'Dato del curador',
    prev: '← Obra anterior',
    next: 'Obra siguiente →',
    toastLang: 'Idioma: Español'
  }
};

export const ROYAL_CATALOG = {
  /* ───────────────────── 3D Exhibits ───────────────────── */
  'venus-de-milo': {
    id: 'venus-de-milo',
    badgeColor: '#d4af37',
    en: {
      kind: 'Classical Sculpture',
      title: 'Venus de Milo',
      subtitle: 'Aphrodite of Milos · Hellenistic sculpture',
      author: 'Attributed to Alexandros of Antioch',
      year: 'c. 150–125 BC',
      medium: 'Parian marble (3D scan of royal cast)',
      dimensions: '204 cm tall · 24,058 optimized triangles',
      location: 'Original at Musée du Louvre · Cast at SMK (Denmark)',
      plaqueNote: 'Hellenistic masterpiece discovered in 1820 on the Aegean island of Milos.',
      description: [
        'The Venus de Milo is one of the most celebrated sculptures of Ancient Greece. Depicting Aphrodite, goddess of love and beauty, it pairs an S-curved contrapposto stance with deeply carved drapery contrasting against the smooth marble torso.',
        'Its arms were lost after its discovery in 1820 on the island of Milos, sparking centuries of debate over her original pose—possibly holding the golden apple of the Judgment of Paris or resting against a pillar.'
      ],
      fact: 'This 3D model comes from an official scan of the Royal Cast Collection at Statens Museum for Kunst (CC0 public domain), optimized with 1K normal maps to stay crisp at 60 FPS.',
      license: 'Statens Museum for Kunst (SMK) · CC0 Public Domain'
    },
    es: {
      kind: 'Escultura Clásica',
      title: 'Venus de Milo',
      subtitle: 'Afrodita de Milos · Escultura helenística',
      author: 'Atribuida a Alejandro de Antioquía',
      year: 'c. 150–125 a. C.',
      medium: 'Mármol de Paros (escaneo 3D de molde real)',
      dimensions: '204 cm de altura · 24 058 triángulos optimizados',
      location: 'Original en el Museo del Louvre · Molde SMK (Dinamarca)',
      plaqueNote: 'Obra maestra helenística descubierta en 1820 en la isla de Milos.',
      description: [
        'La Venus de Milo es una de las esculturas más célebres de la Antigua Grecia. Representa a Afrodita, diosa del amor y la belleza, con un contrapposto elegante y un paño tallado con pliegues profundos que contrastan con la suavidad del torso.',
        'Sus brazos desaparecieron tras su descubrimiento en 1820 en la isla egea de Milos, lo que alimentó siglos de misterio sobre su pose original —posiblemente sosteniendo la manzana de oro del juicio de Paris o apoyándose en una columna.'
      ],
      fact: 'El modelo 3D procede de un escaneo oficial de la Colección Real de Moldes del Statens Museum for Kunst (dominio público CC0), optimizado con mapas de normales 1K para mantener alta fidelidad a 60 FPS.',
      license: 'Statens Museum for Kunst (SMK) · CC0 Dominio Público'
    }
  },

  'mammoth-skeleton': {
    id: 'mammoth-skeleton',
    badgeColor: '#c8a96e',
    en: {
      kind: 'Paleontology · Skeleton',
      title: 'Woolly Mammoth Skeleton',
      subtitle: 'Mammuthus primigenius · Late Pleistocene',
      author: 'Specimen USNM V23792 (Blumbach)',
      year: 'c. 20,000–12,000 years ago',
      medium: 'Mounted fossil skeleton · 3D laser scan',
      dimensions: '3.10 m tall × 4.58 m long · 34,000 triangles',
      location: 'National Museum of Natural History · Smithsonian',
      plaqueNote: 'Ice Age giant featuring spiraled tusks exceeding two meters in length.',
      description: [
        'The woolly mammoth roamed the Arctic steppe of Eurasia and North America during the last Ice Age. Its skeleton reveals a steep arched spine and pillar-like limbs engineered to carry up to six metric tons.',
        'Its sweeping spiraled tusks—continuously growing upper incisors—were used to sweep snow off tundra grasses, fend off predators, and compete during mating displays.'
      ],
      fact: 'Official Smithsonian 3D Open Access scan (CC0), decimated from 100,000 down to 34,000 triangles with meshoptimizer to preserve every rib, vertebra, and cranial ridge while keeping frame rates smooth.',
      license: 'Smithsonian Institution 3D Open Access · CC0 Public Domain'
    },
    es: {
      kind: 'Paleontología · Esqueleto',
      title: 'Esqueleto de Mamut Lanudo',
      subtitle: 'Mammuthus primigenius · Pleistoceno tardío',
      author: 'Espécimen USNM V23792 (Blumbach)',
      year: 'hace ~20 000–12 000 años',
      medium: 'Esqueleto fósil montado · Escaneo láser 3D',
      dimensions: '3,10 m de altura × 4,58 m de largo · 34 000 triángulos',
      location: 'Museo Nacional de Historia Natural · Smithsonian',
      plaqueNote: 'Gigante de la Edad de Hielo con colmillos curvados de más de 2 metros.',
      description: [
        'El mamut lanudo habitó la estepa ártica de Eurasia y Norteamérica durante la última Edad de Hielo. Su esqueleto revela una columna vertebral arqueada y extremidades columnares capaces de sostener hasta seis toneladas de peso.',
        'Sus enormes colmillos curvados en espiral —incisivos superiores de crecimiento continuo— servían para apartar la nieve en busca de pastos, defenderse de depredadores y competir durante el cortejo.'
      ],
      fact: 'Escaneo oficial del Smithsonian Open Access (CC0), decantado de 100 000 a 34 000 triángulos con meshoptimizer para conservar cada costilla, vértebra y curvatura craneal sin penalizar el rendimiento.',
      license: 'Smithsonian Institution 3D Open Access · CC0 Dominio Público'
    }
  },

  'horse-statue': {
    id: 'horse-statue',
    badgeColor: '#b8864b',
    en: {
      kind: 'Zoology & Bestiary',
      title: 'Rearing Steed',
      subtitle: 'Equus ferus caballus · Chamber equestrian statue',
      author: 'Classical Bestiary Collection',
      year: '19th century (Neoclassical style)',
      medium: 'Glazed porcelain & patinated base · Full PBR',
      dimensions: '1.55 m display height · 22,388 triangles',
      location: 'Natural History & Decorative Arts Wing',
      plaqueNote: 'Anatomical equine study captured in a rearing levade pose.',
      description: [
        'European royal galleries paired natural history specimens with sculptural studies of noble fauna. This rearing horse captures the muscular tension of the arched neck, sculpted mane, and poised balance on its hind legs.',
        'With full 1K PBR textures (albedo, normal, and ambient-roughness-metallic maps), the skylight brings out the porcelain sheen and finely modeled anatomy.'
      ],
      fact: 'The domestic horse (Equus ferus caballus) was the most frequently depicted animal in royal collections from the Renaissance onward as an emblem of nobility, speed, and anatomical mastery.',
      license: 'Poly Haven · Horse Statue 01 · CC0 Public Domain'
    },
    es: {
      kind: 'Zoología y Bestiario',
      title: 'Corcel Rampante',
      subtitle: 'Equus ferus caballus · Escultura ecuestre de cámara',
      author: 'Colección de Bestiario Clásico',
      year: 'Siglo XIX (estilo neoclásico)',
      medium: 'Porcelana esmaltada y base patinada · PBR completo',
      dimensions: '1,55 m de altura en exhibición · 22 388 triángulos',
      location: 'Ala de Historia Natural y Artes Decorativas',
      plaqueNote: 'Estudio anatómico equino en pose rampante con acabado esmaltado.',
      description: [
        'Las galerías reales europeas combinaban especímenes zoológicos con estudios escultóricos de fauna noble. Esta figura de corcel en corveta captura la tensión muscular del cuello, la crin esculpida y el equilibrio dinámico sobre las patas traseras.',
        'Gracias a sus mapas PBR (difuso, normal y rugosidad/oclusión 1K), la luz cálida del lucernario resalta el brillo vítreo del esmalte y el detalle del relieve.'
      ],
      fact: 'El caballo doméstico (Equus ferus caballus) fue el animal más representado en las colecciones reales desde el Renacimiento como símbolo de nobleza, velocidad y estudio anatómico.',
      license: 'Poly Haven · Horse Statue 01 · CC0 Dominio Público'
    }
  },

  'bronze-lion': {
    id: 'bronze-lion',
    badgeColor: '#b58842',
    en: {
      kind: 'Bestiary · Bronze Sculpture',
      title: 'Heraldic Bronze Lion',
      subtitle: 'Panthera leo · Monumental Baroque lion bust',
      author: 'Foundry & Menagerie Collection',
      year: '18th–19th century (Baroque revival)',
      medium: 'Patinated cast bronze on stepped plinth · Full 1K PBR',
      dimensions: '1.38 m tall on plinth · 22,660 sculpted triangles',
      location: 'East Gallery · Bestiary Wing',
      plaqueNote: 'Elaborate patinated bronze lion with deeply carved flowing mane.',
      description: [
        'For centuries, European royal galleries and natural history halls crowned their halls with sculpted lions—emblems of sovereignty, courage, and the majesty of wild fauna.',
        'This monumental bust renders every swirling lock of the Baroque mane, brow ridge, and whiskers in crisp sculpted geometry, finished in dark burnished bronze with warm highlights along the raised contours.'
      ],
      fact: 'Notice how metallic PBR maps (albedo, normal, roughness, and metalness) catch the warm gallery spotlight across the mane curls while keeping the recessed bronze patina deep and velvety.',
      license: 'Poly Haven · Lion Head · CC0 Public Domain'
    },
    es: {
      kind: 'Bestiario · Escultura en Bronce',
      title: 'León Heráldico de Bronce',
      subtitle: 'Panthera leo · Busto monumental barroco',
      author: 'Fundición y Colección de Bestiario',
      year: 'Siglos XVIII–XIX (revival barroco)',
      medium: 'Bronce fundido patinado sobre plinto · PBR 1K completo',
      dimensions: '1,38 m de altura · 22 660 triángulos esculpidos',
      location: 'Galería Este · Ala del Bestiario',
      plaqueNote: 'Elaborado león en bronce patinado con melena barroca profundamente tallada.',
      description: [
        'Durante siglos, las galerías reales europeas y museos de historia natural exhibieron leones esculpidos en bronce como emblema de soberanía, fuerza y estudio escultórico de la fauna salvaje.',
        'Este busto monumental esculpe cada mechón ondulado de la melena barroca, el ceño y el hocico con geometría de gran relieve, rematado en bronce oscuro bruñido con reflejos cálidos en las aristas.'
      ],
      fact: 'Sus mapas metálicos PBR (difuso, normal, rugosidad y metalicidad) permiten que el foco cálido de la galería haga brillar los rizos de la melena mientras mantiene la pátina oscura en los huecos.',
      license: 'Poly Haven · Lion Head · CC0 Dominio Público'
    }
  },

  'lekking-ruffs': {
    id: 'lekking-ruffs',
    badgeColor: '#9c7a4e',
    en: {
      kind: 'Taxidermy · Ornithology',
      title: 'Lekking Ruffs',
      subtitle: 'Calidris pugnax · Two mounted males in courtship display',
      author: 'Taxidermy specimen, inventory MP 045',
      year: 'Natural history collection',
      medium: 'Taxidermy mount · Photogrammetry scan with 1K colour, normal and roughness maps',
      dimensions: 'Shown at real scale, in a glass case',
      location: 'Krystyna and Włodzimierz Tomek Natural Science Museum, Ciężkowice (Poland)',
      plaqueNote: 'Two male ruffs mounted as if displaying at a lek, the birds’ communal courtship ground.',
      description: [
        'In spring, male ruffs gather at a lek and display to females: they raise the large feathered collar ("ruff") and ear tufts that give the species its name, and spar with rivals.',
        'This real mounted pair was photo-scanned, so every feather keeps its true colour and relief: the colour map holds the plumage, the normal map the raised barbs and the roughness map the difference between soft down and glossy collar feathers.'
      ],
      fact: 'Breeding males are unusually varied: their ruffs range from black to chestnut to white, so almost no two displaying males look the same.',
      license: 'Virtual Museums of Małopolska · Małopolska Institute of Culture · CC0 Public Domain'
    },
    es: {
      kind: 'Taxidermia · Ornitología',
      title: 'Combatientes en el lek',
      subtitle: 'Calidris pugnax · Dos machos naturalizados en cortejo',
      author: 'Ejemplar naturalizado, inventario MP 045',
      year: 'Colección de historia natural',
      medium: 'Taxidermia · Escaneo fotogramétrico con mapas 1K de color, normales y rugosidad',
      dimensions: 'A escala real, en vitrina de cristal',
      location: 'Museo de Ciencias Naturales Krystyna y Włodzimierz Tomek, Ciężkowice (Polonia)',
      plaqueNote: 'Dos machos de combatiente montados como si se exhibieran en un lek, su terreno comunal de cortejo.',
      description: [
        'En primavera los machos de combatiente se reúnen en un lek para exhibirse ante las hembras: erizan el gran collar de plumas y los penachos que dan nombre a la especie, y se enfrentan a sus rivales.',
        'Esta pareja naturalizada real fue escaneada con fotogrametría, así que cada pluma conserva su color y relieve: el mapa de color guarda el plumaje, el de normales el relieve de las barbas y el de rugosidad la diferencia entre el plumón suave y las plumas brillantes del collar.'
      ],
      fact: 'Los machos en celo son muy variados: su collar va del negro al castaño o al blanco, de modo que casi no hay dos machos iguales.',
      license: 'Museos Virtuales de Małopolska · Instituto de Cultura de Małopolska · CC0 Dominio Público'
    }
  },

  /* ───────────────────── Famous Paintings ───────────────────── */
  'mona-lisa': {
    id: 'mona-lisa',
    badgeColor: '#d4af37',
    image: 'assets/paintings/mona-lisa.jpg',
    en: {
      kind: 'Masterwork · High Renaissance',
      title: 'Mona Lisa',
      subtitle: 'Portrait of Lisa Gherardini (La Gioconda)',
      author: 'Leonardo da Vinci',
      year: 'c. 1503–1519',
      medium: 'Oil on poplar panel',
      dimensions: '77 cm × 53 cm (original)',
      location: 'Musée du Louvre, Paris',
      plaqueNote: 'Renowned for her enigmatic smile and Leonardo’s smoky sfumato glazing.',
      description: [
        'Painted by Leonardo da Vinci during the Italian High Renaissance, the Mona Lisa transformed Western portraiture through its pyramidal composition, misty aerial-perspective landscape, and intimate three-quarter pose.',
        'Leonardo layered dozens of translucent glazes using his sfumato technique, softly blurring the edges around the eyes and corners of the mouth so her expression seems to shift depending on where you look.'
      ],
      fact: 'Leonardo kept the painting with him until his final years in France; it was never delivered to Florentine merchant Francesco del Giocondo and was acquired by King Francis I.',
      license: 'Public Domain · Wikimedia Commons (C2RMF)'
    },
    es: {
      kind: 'Pintura Maestra · Renacimiento',
      title: 'La Gioconda (Mona Lisa)',
      subtitle: 'Retrato de Lisa Gherardini',
      author: 'Leonardo da Vinci',
      year: 'c. 1503–1519',
      medium: 'Óleo sobre tabla de álamo',
      dimensions: '77 cm × 53 cm (original)',
      location: 'Museo del Louvre, París',
      plaqueNote: 'Célebre por su enigmática sonrisa y la técnica del sfumato.',
      description: [
        'Pintada por Leonardo da Vinci durante el Alto Renacimiento italiano, La Gioconda revolucionó el retrato occidental gracias a su composición piramidal, el paisaje atmosférico del fondo y el sutil giro de tres cuartos.',
        'Leonardo aplicó decenas de veladuras translúcidas con su técnica del sfumato, difuminando los contornos alrededor de los ojos y la comisura de los labios para que la expresión parezca cambiar según dónde mire el espectador.'
      ],
      fact: 'Leonardo llevó el cuadro consigo hasta sus últimos días en Francia; nunca lo entregó a la familia del mercader florentino Francesco del Giocondo y fue adquirido por el rey Francisco I.',
      license: 'Dominio Público · Wikimedia Commons (C2RMF)'
    }
  },

  'las-meninas': {
    id: 'las-meninas',
    badgeColor: '#c9933b',
    image: 'assets/paintings/las-meninas.jpg',
    en: {
      kind: 'Masterwork · Spanish Baroque',
      title: 'Las Meninas',
      subtitle: 'The Family of Philip IV',
      author: 'Diego Velázquez',
      year: '1656',
      medium: 'Oil on canvas',
      dimensions: '318 cm × 276 cm (original)',
      location: 'Museo Nacional del Prado, Madrid',
      plaqueNote: 'Pinnacle of Baroque realism and a dazzling interplay of mirrors and perspective.',
      description: [
        'Widely regarded as one of the most analyzed paintings in Western art, Las Meninas portrays Infanta Margaret Theresa surrounded by her ladies-in-waiting inside the Royal Alcázar of Madrid while Velázquez himself stands beside a towering canvas.',
        'On the far wall, a mirror reflects King Philip IV and Queen Mariana standing in the exact spot occupied by the viewer—drawing you directly into the royal chamber.'
      ],
      fact: 'The red Cross of the Order of Santiago on Velázquez’s doublet was painted years after the canvas was finished, following his knighthood in 1659.',
      license: 'Public Domain · Wikimedia Commons (Museo del Prado)'
    },
    es: {
      kind: 'Pintura Maestra · Barroco Español',
      title: 'Las Meninas',
      subtitle: 'La familia de Felipe IV',
      author: 'Diego Velázquez',
      year: '1656',
      medium: 'Óleo sobre lienzo',
      dimensions: '318 cm × 276 cm (original)',
      location: 'Museo Nacional del Prado, Madrid',
      plaqueNote: 'Obra cumbre del Barroco y juego magistral de perspectiva y espejos.',
      description: [
        'Considerada una de las pinturas más analizadas de la historia del arte, Las Meninas retrata a la infanta Margarita Teresa rodeada de sus damas de honor en el Real Alcázar de Madrid, mientras el propio Velázquez se autorretrata pintando un gran lienzo.',
        'Al fondo, un espejo refleja a los reyes Felipe IV y Mariana de Austria situados exactamente en el lugar que ocupa el espectador, convirtiendo al visitante en protagonista de la escena.'
      ],
      fact: 'La cruz roja de la Orden de Santiago que luce Velázquez en el pecho fue añadida años después de finalizar el cuadro, cuando finalmente recibió el título nobiliario en 1659.',
      license: 'Dominio Público · Wikimedia Commons (Museo del Prado)'
    }
  },

  'pearl-earring': {
    id: 'pearl-earring',
    badgeColor: '#4fa3d1',
    image: 'assets/paintings/pearl-earring.jpg',
    en: {
      kind: 'Masterwork · Dutch Golden Age',
      title: 'Girl with a Pearl Earring',
      subtitle: 'Meisje met de parel (tronie)',
      author: 'Johannes Vermeer',
      year: 'c. 1665',
      medium: 'Oil on canvas',
      dimensions: '44.5 cm × 39 cm (original)',
      location: 'Mauritshuis, The Hague',
      plaqueNote: 'Luminous study of an ultramarine turban and a pearl painted in two strokes.',
      description: [
        'Rather than a commissioned portrait, this work is a tronie—a 17th-century Dutch study of facial expression and exotic dress. The young woman turns over her shoulder with parted lips in a fleeting, intimate glance.',
        'The famous pearl has no drawn outline at all: Vermeer conjured its three-dimensional luster with just two brushstrokes of lead white catching the window light and her white collar.'
      ],
      fact: 'To paint the luminous blue turban, Vermeer used natural ultramarine ground from lapis lazuli—the costliest pigment of the 17th century, pricier by weight than gold.',
      license: 'Public Domain · Wikimedia Commons (Mauritshuis)'
    },
    es: {
      kind: 'Pintura Maestra · Siglo de Oro Neerlandés',
      title: 'La joven de la perla',
      subtitle: 'Meisje met de parel (tronie)',
      author: 'Johannes Vermeer',
      year: 'c. 1665',
      medium: 'Óleo sobre lienzo',
      dimensions: '44,5 cm × 39 cm (original)',
      location: 'Mauritshuis, La Haya',
      plaqueNote: 'Estudio magistral de la luz sobre un turbante azul ultramar y una perla.',
      description: [
        'Más que un retrato formal, esta obra es un tronie: un estudio de expresión facial y vestimenta exótica muy popular en la Holanda del siglo XVII. La joven gira la cabeza hacia nosotros con los labios entreabiertos en un instante íntimo y fugaz.',
        'La famosa perla no tiene contorno dibujado: Vermeer la creó con apenas dos pinceladas de blanco plomo que reflejan la luz de la ventana y el cuello blanco.'
      ],
      fact: 'Para el azul vibrante del turbante, Vermeer utilizó lapislázuli natural triturado —el pigmento más caro del siglo XVII, más valioso por gramo que el oro.',
      license: 'Dominio Público · Wikimedia Commons (Mauritshuis)'
    }
  },

  'starry-night': {
    id: 'starry-night',
    badgeColor: '#5b8def',
    image: 'assets/paintings/starry-night.jpg',
    en: {
      kind: 'Masterwork · Post-Impressionism',
      title: 'The Starry Night',
      subtitle: 'De sterrennacht · Saint-Rémy-de-Provence',
      author: 'Vincent van Gogh',
      year: '1889',
      medium: 'Oil on canvas',
      dimensions: '73.7 cm × 92.1 cm (original)',
      location: 'Museum of Modern Art (MoMA), New York',
      plaqueNote: 'Swirling pre-dawn sky alive with rhythmic impasto brushstrokes.',
      description: [
        'Painted in June 1889 from the east-facing window of his room at Saint-Paul-de-Mausole asylum, The Starry Night transforms the sky before sunrise into a surging current of starlight, wind, and emotion.',
        'The dark cypress tree in the foreground bridges earth and cosmos, while an imagined village with a Dutch church steeple rests beneath the rolling Alpilles hills.'
      ],
      fact: 'Modern physicists analyzed the luminance patterns of Van Gogh’s swirling sky and discovered they closely mirror Kolmogorov’s mathematical scaling law of fluid turbulence.',
      license: 'Public Domain · Wikimedia Commons (Google Art Project)'
    },
    es: {
      kind: 'Pintura Maestra · Posimpresionismo',
      title: 'La noche estrellada',
      subtitle: 'De sterrennacht · Saint-Rémy-de-Provence',
      author: 'Vincent van Gogh',
      year: '1889',
      medium: 'Óleo sobre lienzo',
      dimensions: '73,7 cm × 92,1 cm (original)',
      location: 'Museo de Arte Moderno (MoMA), Nueva York',
      plaqueNote: 'Torbellinos celestes pintados con pinceladas rítmicas de empaste.',
      description: [
        'Pintada en junio de 1889 desde la ventana orientada al este de su habitación en el asilo de Saint-Paul-de-Mausole, La noche estrellada transforma un cielo previo al amanecer en una corriente vibrante de luz, viento y emoción.',
        'El ciprés oscuro en primer plano actúa como puente vertical entre la tierra y el cosmos, mientras un pueblo imaginado con campanario holandés descansa bajo las colinas de los Alpilles.'
      ],
      fact: 'Físicos modernos analizaron los remolinos de luminancia de la pintura y descubrieron que siguen de forma asombrosa la ley matemática de turbulencia de Kolmogórov.',
      license: 'Dominio Público · Wikimedia Commons (Google Art Project)'
    }
  }
};

export const ROYAL_CATALOG_ORDER = [
  'venus-de-milo',
  'mammoth-skeleton',
  'horse-statue',
  'bronze-lion',
  'lekking-ruffs',
  'mona-lisa',
  'las-meninas',
  'pearl-earring',
  'starry-night'
];

/** Returns the localized item fields merged with shared metadata (id, image, badgeColor) */
export function getRoyalItem(id, lang = 'en') {
  const entry = ROYAL_CATALOG[id];
  if (!entry) return null;
  const loc = entry[lang] || entry.en;
  return { id: entry.id, badgeColor: entry.badgeColor, image: entry.image, ...loc };
}
