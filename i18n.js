const LANGS = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };

// Add a key to `en` first; other languages fall back to English when a key is missing.
const STRINGS = {
  en: {
    menu: 'Menu', levels: 'Levels', shop: 'Shop', settings: 'Settings', back: 'Back', undo: 'Undo', restart: 'Restart',
    tips: 'Puzzle tips', tipsTitle: 'PUZZLE TIPS', level: 'Level {n}', retry: 'Retry', share: 'Share', play: 'Play', next: 'Next', playAgain: 'Play again',
    sound: 'Sound: {state}', on: 'On', off: 'Off', volume: 'Volume', language: 'Language', totalScore: 'Total score {n}',
    chooseRoute: 'Choose your route', starsOf: '{a} of {b} ★', score: 'score', continueLevel: 'Continue · Level {n}',
    chapter: 'Chapter {n} · {name}', locked: '🔒 Locked · {n} more ★ needed in {name}',
    solved: 'SOLVED', current: 'CURRENT', ready: 'Ready to play',
    balance: '★ {stars} to spend · ◆ {gems} gems', inUse: 'In use', yours: 'Yours', use: 'Use', isOn: '✓ On',
    collect: 'Collect {n} more ◆ to unlock', starsNeeded: '{n} more ★ needed', readyToBuy: 'Ready to buy',
    theme_simple: 'Simple', theme_meadow: 'Meadow', theme_sunset: 'Sunset', theme_night: 'Night', theme_candy: 'Candy', theme_mono: 'Mono', theme_gold: 'Gold',
    theme_hacker: 'Hacker', secretTeaser: 'Signal weak. Something out there still blinks.', secretFound: 'ACCESS GRANTED', secretText: 'You caught the stray bit. It left a key behind, and something in the shop just woke up.',
    even: 'Even!', chapterDone: 'Chapter complete!', gemGot: ' ◆ Gem collected!',
    introText: 'Water splits evenly wherever a pipe forks. Give every house exactly its share.',
    newBest: 'New best!', best: 'Best {n}', max: 'max {n}', ofN: 'of {n}', bestN: 'best {n}', points: '{n} points',
    stat_roads: 'Pipes', stat_forks: 'Forks', stat_triples: 'Triple forks', stat_bridges: 'Bridges', stat_tunnels: 'Tunnels',
    stat_pumps: 'Pumps', stat_mills: 'Mills', stat_filters: 'Filters', stat_painters: 'Painters', stat_separators: 'Separators',
    stat_tilts: 'Tilts', stat_thin: 'Thin pipes', stat_weirs: 'Weirs', stat_rain: 'Rain clouds',
    gem: 'Gem', collected: 'collected', missed: 'missed', wasted: 'Water wasted', none: 'None', perfect: 'perfect', ofSpring: 'of the spring',
  },
  es: {
    menu: 'Menú', levels: 'Niveles', shop: 'Tienda', settings: 'Ajustes', back: 'Atrás', undo: 'Deshacer', restart: 'Reiniciar',
    tips: 'Consejos', tipsTitle: 'CONSEJOS', level: 'Nivel {n}', retry: 'Reintentar', share: 'Compartir', play: 'Jugar', next: 'Siguiente', playAgain: 'Jugar de nuevo',
    sound: 'Sonido: {state}', on: 'Sí', off: 'No', volume: 'Volumen', language: 'Idioma', totalScore: 'Puntuación total {n}',
    chooseRoute: 'Elige tu ruta', starsOf: '{a} de {b} ★', score: 'puntos', continueLevel: 'Continuar · Nivel {n}',
    chapter: 'Capítulo {n} · {name}', locked: '🔒 Bloqueado · faltan {n} ★ en {name}',
    solved: 'RESUELTO', current: 'ACTUAL', ready: 'Listo para jugar',
    balance: '★ {stars} para gastar · ◆ {gems} gemas', inUse: 'En uso', yours: 'Tuyo', use: 'Usar', isOn: '✓ Sí',
    collect: 'Consigue {n} ◆ más para desbloquear', starsNeeded: 'Faltan {n} ★', readyToBuy: 'Listo para comprar',
    theme_simple: 'Simple', theme_meadow: 'Prado', theme_sunset: 'Atardecer', theme_night: 'Noche', theme_candy: 'Caramelo', theme_mono: 'Mono', theme_gold: 'Oro',
    even: '¡Parejo!', chapterDone: '¡Capítulo completado!', gemGot: ' ◆ ¡Gema conseguida!',
    introText: 'El agua se reparte por igual en cada bifurcación. Dale a cada casa justo lo suyo.',
    newBest: '¡Nuevo récord!', best: 'Mejor {n}', max: 'máx. {n}', ofN: 'de {n}', bestN: 'mejor {n}', points: '{n} puntos',
    stat_roads: 'Tubos', stat_forks: 'Bifurcaciones', stat_triples: 'Triples', stat_bridges: 'Puentes', stat_tunnels: 'Túneles',
    stat_pumps: 'Bombas', stat_mills: 'Molinos', stat_filters: 'Filtros', stat_painters: 'Pintores', stat_separators: 'Separadores',
    stat_tilts: 'Inclinaciones', stat_thin: 'Tubos finos', stat_weirs: 'Vertederos', stat_rain: 'Nubes de lluvia',
    gem: 'Gema', collected: 'conseguida', missed: 'perdida', wasted: 'Agua desperdiciada', none: 'Nada', perfect: 'perfecto', ofSpring: 'del manantial',
  },
  fr: {
    menu: 'Menu', levels: 'Niveaux', shop: 'Boutique', settings: 'Réglages', back: 'Retour', undo: 'Annuler', restart: 'Recommencer',
    tips: 'Astuces', tipsTitle: 'ASTUCES', level: 'Niveau {n}', retry: 'Réessayer', share: 'Partager', play: 'Jouer', next: 'Suivant', playAgain: 'Rejouer',
    sound: 'Son : {state}', on: 'Oui', off: 'Non', volume: 'Volume', language: 'Langue', totalScore: 'Score total {n}',
    chooseRoute: 'Choisis ta route', starsOf: '{a} sur {b} ★', score: 'score', continueLevel: 'Continuer · Niveau {n}',
    chapter: 'Chapitre {n} · {name}', locked: '🔒 Verrouillé · encore {n} ★ dans {name}',
    solved: 'RÉSOLU', current: 'EN COURS', ready: 'Prêt à jouer',
    balance: '★ {stars} à dépenser · ◆ {gems} gemmes', inUse: 'Utilisé', yours: 'À toi', use: 'Choisir', isOn: '✓ Oui',
    collect: 'Trouve encore {n} ◆ pour débloquer', starsNeeded: 'Encore {n} ★', readyToBuy: 'Prêt à acheter',
    theme_simple: 'Simple', theme_meadow: 'Prairie', theme_sunset: 'Crépuscule', theme_night: 'Nuit', theme_candy: 'Bonbon', theme_mono: 'Mono', theme_gold: 'Or',
    even: 'Équitable !', chapterDone: 'Chapitre terminé !', gemGot: ' ◆ Gemme trouvée !',
    introText: "L'eau se partage à parts égales à chaque embranchement. Donne à chaque maison exactement sa part.",
    newBest: 'Nouveau record !', best: 'Record {n}', max: 'max {n}', ofN: 'sur {n}', bestN: 'record {n}', points: '{n} points',
    stat_roads: 'Tuyaux', stat_forks: 'Embranch.', stat_triples: 'Triples', stat_bridges: 'Ponts', stat_tunnels: 'Tunnels',
    stat_pumps: 'Pompes', stat_mills: 'Moulins', stat_filters: 'Filtres', stat_painters: 'Peintres', stat_separators: 'Séparateurs',
    stat_tilts: 'Pentes', stat_thin: 'Tuyaux fins', stat_weirs: 'Déversoirs', stat_rain: 'Nuages de pluie',
    gem: 'Gemme', collected: 'trouvée', missed: 'ratée', wasted: 'Eau gaspillée', none: 'Aucune', perfect: 'parfait', ofSpring: 'de la source',
  },
  de: {
    menu: 'Menü', levels: 'Level', shop: 'Shop', settings: 'Einstellungen', back: 'Zurück', undo: 'Rückgängig', restart: 'Neustart',
    tips: 'Rätseltipps', tipsTitle: 'RÄTSELTIPPS', level: 'Level {n}', retry: 'Nochmal', share: 'Teilen', play: 'Spielen', next: 'Weiter', playAgain: 'Nochmal spielen',
    sound: 'Ton: {state}', on: 'An', off: 'Aus', volume: 'Lautstärke', language: 'Sprache', totalScore: 'Gesamtpunkte {n}',
    chooseRoute: 'Wähle deine Route', starsOf: '{a} von {b} ★', score: 'Punkte', continueLevel: 'Weiter · Level {n}',
    chapter: 'Kapitel {n} · {name}', locked: '🔒 Gesperrt · noch {n} ★ in {name}',
    solved: 'GELÖST', current: 'AKTUELL', ready: 'Bereit zum Spielen',
    balance: '★ {stars} übrig · ◆ {gems} Edelsteine', inUse: 'Aktiv', yours: 'Gehört dir', use: 'Nutzen', isOn: '✓ An',
    collect: 'Noch {n} ◆ sammeln zum Freischalten', starsNeeded: 'Noch {n} ★ nötig', readyToBuy: 'Bereit zum Kaufen',
    theme_simple: 'Schlicht', theme_meadow: 'Wiese', theme_sunset: 'Sonnenuntergang', theme_night: 'Nacht', theme_candy: 'Zuckerwatte', theme_mono: 'Mono', theme_gold: 'Gold',
    even: 'Gerecht!', chapterDone: 'Kapitel geschafft!', gemGot: ' ◆ Edelstein gesammelt!',
    introText: 'Wasser teilt sich an jeder Abzweigung gleichmäßig. Gib jedem Haus genau seinen Anteil.',
    newBest: 'Neuer Rekord!', best: 'Bestwert {n}', max: 'max. {n}', ofN: 'von {n}', bestN: 'best {n}', points: '{n} Punkte',
    stat_roads: 'Rohre', stat_forks: 'Abzweige', stat_triples: 'Dreifach', stat_bridges: 'Brücken', stat_tunnels: 'Tunnel',
    stat_pumps: 'Pumpen', stat_mills: 'Mühlen', stat_filters: 'Filter', stat_painters: 'Maler', stat_separators: 'Trenner',
    stat_tilts: 'Gefälle', stat_thin: 'Dünne Rohre', stat_weirs: 'Wehre', stat_rain: 'Regenwolken',
    gem: 'Edelstein', collected: 'gesammelt', missed: 'verpasst', wasted: 'Wasser verschwendet', none: 'Keins', perfect: 'perfekt', ofSpring: 'der Quelle',
  },
};

let lang = 'en';
try { lang = localStorage.getItem('even-split-lang') || 'en'; } catch {}
if (!STRINGS[lang]) lang = 'en';

const t = (key, vars = {}) => (STRINGS[lang][key] ?? STRINGS.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);

// Static markup is tagged: data-t="key" sets the text, data-t-label="key" sets aria-label (and title if present).
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-t-label]').forEach((e) => {
    e.setAttribute('aria-label', t(e.dataset.tLabel));
    if (e.hasAttribute('title')) e.title = t(e.dataset.tLabel);
  });
}

function setLang(code) {
  lang = code;
  try { localStorage.setItem('even-split-lang', code); } catch {}
  applyLang();
}
