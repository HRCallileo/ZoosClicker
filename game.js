'use strict';
(() => {
  // ================= Données du jeu =================
  const SAVE_KEY = 'zooClicker.save.v1';
  const MILESTONES = [10, 25, 50, 100];
  const MAX_ANIMALS = 100;             // capacité d'un enclos
  const TROPHY_BONUS = 0.25;           // chaque zoo terminé : +25 % de renommée
  const OFFLINE_RATE = 0.5;            // revenus hors ligne (jeu fermé) : 50 %
  const OFFLINE_MAX = 8 * 3600;        // plafonné à 8 h
  const RENOWN_PER_ZOO = 0.5;          // chaque zoo ouvert en plus : +50 % de revenus partout

  // Chaque zoo a son lieu, ses animaux et sa difficulté.
  // costMult : multiplie tous les prix · ticket : prix de base du billet · growth : hausse du prix par animal
  const ZOOS = [
    {
      id: 'ferme', name: 'La Campagne de Léo', place: 'Campagne normande', icon: '🌾',
      costMult: 1, ticket: 1, growth: 1.15, unlock: 0,
      theme: { ground: '#a7d38a', road: '#f1e6c8', edge: '#ddcb9c', plaza: '#f1e6c8', fence: '#7a8f5c', ink: '#3f5233' },
      deco: ['🌳', '🌻', '🌳'],
      animals: [
        ['lapin', 'Lapins', '🐇', 'grass'], ['poule', 'Poules', '🐓', 'dirt'], ['canard', 'Canards', '🦆', 'water'],
        ['mouton', 'Moutons', '🐑', 'grass'], ['chevre', 'Chèvres', '🐐', 'rock'], ['cochon', 'Cochons', '🐖', 'dirt'],
        ['vache', 'Vaches', '🐄', 'grass'], ['cheval', 'Chevaux', '🐎', 'sand'],
      ],
    },
    {
      id: 'savane', name: 'Safari de la Savane', place: 'Masai Mara, Kenya', icon: '🌍',
      costMult: 12, ticket: 4, growth: 1.16, unlock: 2.5e5,
      theme: { ground: '#e6cb85', road: '#f5e6bf', edge: '#d9bf86', plaza: '#f5e6bf', fence: '#9a7442', ink: '#5a4022' },
      deco: ['🌳', '🪨', '🌾'],
      animals: [
        ['zebre', 'Zèbres', '🦓', 'sand'], ['flamant', 'Flamants', '🦩', 'water'], ['hippo', 'Hippopotames', '🦛', 'water'],
        ['girafe', 'Girafes', '🦒', 'sand'], ['guepard', 'Guépards', '🐆', 'grass'], ['rhino', 'Rhinocéros', '🦏', 'rock'],
        ['lion', 'Lions', '🦁', 'rock'], ['elephant', 'Éléphants', '🐘', 'sand'],
      ],
    },
    {
      id: 'banquise', name: 'Station Banquise', place: 'Cercle polaire', icon: '❄',
      costMult: 144, ticket: 16, growth: 1.17, unlock: 2.5e7,
      theme: { ground: '#e4f0f7', road: '#ffffff', edge: '#c8dce8', plaza: '#f6fafd', fence: '#6f93ad', ink: '#2f5068' },
      deco: ['🌲', '❄', '🌲'],
      animals: [
        ['manchot', 'Manchots', '🐧', 'ice'], ['phoque', 'Phoques', '🦭', 'ice'], ['renard', 'Renards polaires', '🦊', 'snow'],
        ['harfang', 'Harfangs', '🦉', 'snow'], ['renne', 'Rennes', '🦌', 'snow'], ['boeuf', 'Bœufs musqués', '🦬', 'snow'],
        ['loup', 'Loups arctiques', '🐺', 'rock'],
        ['ours', 'Ours polaires', '🐻‍❄️', 'ice'],
      ],
    },
    {
      id: 'jungle', name: 'Temple de la Jungle', place: 'Forêt tropicale de Bornéo', icon: '🌴',
      costMult: 1728, ticket: 64, growth: 1.18, unlock: 2.5e9,
      theme: { ground: '#6aa863', road: '#dcc79c', edge: '#bba77a', plaza: '#dcc79c', fence: '#3f6b3a', ink: '#1f3a1e' },
      deco: ['🌴', '🌿', '🍄'],
      animals: [
        ['perroquet', 'Perroquets', '🦜', 'leaf'], ['grenouille', 'Grenouilles', '🐸', 'water'], ['iguane', 'Iguanes', '🦎', 'rock'],
        ['singe', 'Singes', '🐒', 'leaf'], ['paresseux', 'Paresseux', '🦥', 'leaf'], ['serpent', 'Serpents', '🐍', 'dirt'],
        ['tigre', 'Tigres', '🐅', 'leaf'], ['gorille', 'Gorilles', '🦍', 'leaf'],
      ],
    },
    {
      id: 'ocean', name: 'Grand Aquarium', place: 'Grande Barrière de corail', icon: '🌊',
      // difficulté adoucie (avant : costMult 20736, growth 1.19, unlock 2.5e11)
      costMult: 8192, ticket: 256, growth: 1.175, unlock: 1e11,
      theme: { ground: '#8ec9e8', road: '#efe3c6', edge: '#cdb98f', plaza: '#efe3c6', fence: '#2f6f93', ink: '#163f58' },
      deco: ['🐚', '🪸', '🐚'],
      animals: [
        ['poisson', 'Dory', '🐠', 'sea'], ['crabe', 'Crabes', '🦀', 'sand'], ['tortue', 'Tortues', '🐢', 'sea'],
        ['pieuvre', 'Pieuvres', '🐙', 'sea'], ['calmar', 'Calmars', '🦑', 'sea'], ['dauphin', 'Dauphins', '🐬', 'sea'],
        ['requin', 'Requins', '🦈', 'sea'], ['baleine', 'Baleines', '🐳', 'sea'],
      ],
    },
    // Nouveaux mondes : toujours ajoutés à la fin pour garder les sauvegardes existantes
    {
      id: 'outback', name: 'Ranch de l\'Outback', place: 'Centre rouge, Australie', icon: '🦘',
      costMult: 40960, ticket: 1024, growth: 1.18, unlock: 2e13,
      theme: { ground: '#d9a066', road: '#f3e0bd', edge: '#cfa877', plaza: '#f3e0bd', fence: '#8a4b2a', ink: '#4f2a17' },
      deco: ['🌳', '🪨', '🌵'],
      animals: [
        ['mygale', 'Mygales', '🕷', 'rock'], ['cygne', 'Cygnes noirs', '🦢', 'water'], ['roussette', 'Roussettes', '🦇', 'leaf'],
        ['dingo', 'Dingos', '🐕', 'sand'], ['koala', 'Koalas', '🐨', 'leaf'], ['chameau', 'Chameaux sauvages', '🐫', 'sand'],
        ['kangourou', 'Kangourous', '🦘', 'grass'], ['crocodile', 'Crocodiles', '🐊', 'water'],
      ],
    },
    {
      id: 'prehisto', name: 'Vallée Préhistorique', place: 'Il y a des millions d\'années', icon: '🌋',
      costMult: 204800, ticket: 4096, growth: 1.185, unlock: 4e15,
      theme: { ground: '#9cb36b', road: '#e6d5b2', edge: '#c2aa80', plaza: '#e6d5b2', fence: '#6b5a3a', ink: '#3a2f1c' },
      deco: ['🌋', '🌿', '🪨'],
      animals: [
        ['ammonite', 'Ammonites', '🐚', 'sea'], ['dodo', 'Dodos', '🦤', 'grass'], ['smilodon', 'Tigres à dents de sabre', '🐅', 'rock'],
        ['rhinolaineux', 'Rhinocéros laineux', '🦏', 'snow'], ['mammouth', 'Mammouths', '🦣', 'snow'], ['pterodactyle', 'Ptérodactyles', '🦅', 'rock'],
        ['diplodocus', 'Diplodocus', '🦕', 'leaf'], ['trex', 'T-Rex', '🦖', 'dirt'],
      ],
    },
    // Monde infini : le joueur choisit l'espèce de chaque enclos, sans limite d'enclos.
    // Ses « animals » sont recalculés à partir de la sauvegarde (voir rebuildInfinite).
    {
      id: 'infini', infinite: true, name: 'Le Zoo Infini', place: 'Les animaux du monde entier', icon: '♾',
      costMult: 819200, ticket: 16384, growth: 1.18, unlock: 8e17,
      theme: { ground: '#a9cfc0', road: '#f4ead6', edge: '#d6c6a3', plaza: '#f4ead6', fence: '#5e6f9a', ink: '#2e3657' },
      deco: ['🌈', '🌳', '🌈'],
      animals: [],
    },
  ];

  // Anciennes espèces bonus (retirées du choix) : seulement pour convertir les vieilles sauvegardes
  // en espèces perso, afin que les enclos déjà construits soient conservés.
  const LEGACY_EXTRAS = [
    ['herisson', 'Hérissons', '🦔', 'grass'], ['castor', 'Castors', '🦫', 'water'], ['loutre', 'Loutres', '🦦', 'water'],
    ['ecureuil', 'Écureuils', '🐿', 'leaf'], ['blaireau', 'Blaireaux', '🦡', 'dirt'], ['oursbrun', 'Ours bruns', '🐻', 'rock'],
    ['panda', 'Pandas', '🐼', 'leaf'], ['paon', 'Paons', '🦚', 'grass'], ['lama', 'Lamas', '🦙', 'rock'],
    ['dromadaire', 'Dromadaires', '🐪', 'sand'], ['papillon', 'Papillons', '🦋', 'leaf'], ['homard', 'Homards', '🦞', 'sea'],
    ['licorne', 'Licornes', '🦄', 'grass'], ['dragon', 'Dragons', '🐉', 'rock'],
  ];

  // Prix et attractivité calculés à partir de la position de l'animal et de la difficulté du zoo
  ZOOS.forEach((Z, k) => {
    Z.index = k;
    Z.animals = Z.animals.map(([id, name, emoji, biome], i) => {
      const cost = 10 * Math.pow(6, i) * Z.costMult;
      return { id, name, emoji, biome, cost, appeal: Math.pow(5, i), build: i === 0 ? 0 : cost * 3, size: 26 + Math.min(i, 6) };
    });
    Z.byId = Object.fromEntries(Z.animals.map(a => [a.id, a]));
  });
  const ZOO = Object.fromEntries(ZOOS.map(Z => [Z.id, Z]));
  const FINITE = ZOOS.filter(Zd => !Zd.infinite);   // zoos qui donnent un trophée
  const INF = ZOO.infini;

  // Catalogue du Zoo Infini : toutes les espèces des autres zoos
  const CATALOG = [];
  for (const Zd of FINITE) {
    for (const a of Zd.animals) CATALOG.push({ key: Zd.id + ':' + a.id, name: a.name, emoji: a.emoji, biome: a.biome, size: a.size, group: Zd.name, src: Zd, srcId: a.id });
  }
  const LEGACY = Object.fromEntries(LEGACY_EXTRAS.map(([id, n, e, b]) => ['x:' + id, { n, e, b }]));
  const CAT = Object.fromEntries(CATALOG.map(c => [c.key, c]));
  const INF_STAR = 2;   // une espèce de ta collection (100/100 ailleurs) attire 2x plus
  const inCollection = c => !!(c.src && S.zoos[c.src.id] && S.zoos[c.src.id].enc[c.srcId].count >= MAX_ANIMALS);

  // Espèces créées par le joueur dans le Zoo Infini
  const BIOMES = { grass: 'Prairie', leaf: 'Forêt', dirt: 'Terre', sand: 'Sable', rock: 'Rochers', water: 'Étang', sea: 'Océan', snow: 'Neige', ice: 'Banquise' };
  const EMOJI_PICKS = [...new Set([...CATALOG.map(c => c.emoji),
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐯', '🐮', '🐷', '🐸', '🐵', '🦍', '🦧', '🐔', '🐤', '🐦', '🦉', '🐺', '🐗', '🐴',
    '🐝', '🐛', '🐞', '🐜', '🦗', '🦂', '🐡', '🐟', '🐋', '🐃', '🐂', '🐏', '🐩', '🐈', '🦃', '🕊', '🦝', '🦨', '🐁', '🐀', '🐲',
    ...LEGACY_EXTRAS.map(x => x[2])])];
  const NAME_MAX = 24;
  // Nettoie ce que tape le joueur (ou ce que contient un code importé) : pas de HTML, emoji obligatoire
  const cleanName = s => String(s || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const cleanEmoji = s => {
    const t = String(s || '').replace(/[<>&"'`\\\s]/g, '');
    const m = t.match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*/u);
    return m ? m[0] : '';
  };
  function cleanCustom(d) {
    if (!d || typeof d !== 'object') return null;
    const n = cleanName(d.n), e = cleanEmoji(d.e), b = BIOMES[d.b] ? d.b : 'grass';
    return n && e ? { n, e, b } : null;
  }

  // Prix du n-ième enclos du Zoo Infini (même progression que les autres zoos, sans fin)
  const infCost = n => 10 * Math.pow(6, n) * INF.costMult;
  const infBuild = n => (n === 0 ? 0 : infCost(n) * 3);

  // Zoo Perso : une vitrine réaliste où l'on expose les espèces complètes (100/100) de tous les zoos
  const PERSO_SLOTS = 8;
  const PERSO = { name: 'Mon Zoo Perso', place: 'Ta collection d\'animaux', icon: '⭐' };
  const PEOPLE = ['🚶', '🚶‍♀️', '🚶‍♂️', '🧍', '🧍‍♀️', '🧍‍♂️'];

  const UPGRADES = [
    {
      id: 'click', max: 25, name: 'Guichetier rapide', emoji: '👆', desc: '+1 billet vendu par clic', base: 25, growth: 1.9,
      effect: z => `${clickPower(z)} billet(s) par clic`
    },
    {
      id: 'price', max: 15, name: 'Billet premium', emoji: '🎟', desc: 'Prix du billet +25 %', base: 50, growth: 2.3,
      effect: z => `Billet à ${fmtMoney(ticketPrice(Z, z))} €`
    },
    {
      id: 'auto', max: 20, name: 'Guichet automatique', emoji: '🤖', desc: '+1 visiteur par seconde', base: 150, growth: 1.75,
      effect: z => `${lvl(z, 'auto')} visiteur(s)/s`
    },
    {
      id: 'pub', max: 10, name: 'Publicité', emoji: '📣', desc: '+15 % de visiteurs', base: 400, growth: 2.1,
      effect: z => `+${15 * lvl(z, 'pub')} % visiteurs`
    },
    {
      id: 'snack', max: 10, name: 'Buvette', emoji: '🍦', desc: 'Chaque visiteur dépense +25 %', base: 1e3, growth: 2.2,
      effect: z => `+${25 * lvl(z, 'snack')} % dépenses`
    },
    {
      id: 'shop', max: 10, name: 'Boutique souvenirs', emoji: '🎁', desc: '+10 % sur tous les revenus', base: 5e3, growth: 2.0,
      effect: z => `+${10 * lvl(z, 'shop')} % revenus`
    },
    {
      id: 'train', max: 3, name: 'Petit train', emoji: '🚂', desc: '+50 % de visiteurs', base: 2.5e5, growth: 3.0,
      effect: z => `+${50 * lvl(z, 'train')} % visiteurs`
    },
  ];

  const DOT_COLORS = ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#f4a261', '#8e7dbe', '#d1495b', '#00798c', '#6a994e'];

  // ================= État & sauvegarde =================
  function defaultZoo(Zd) {
    if (Zd.infinite) {
      const up = {};
      UPGRADES.forEach(u => { up[u.id] = 0; });
      return { name: Zd.name, money: infCost(0) * 20, total: 0, visitors: 0, clicks: 0, list: [], enc: {}, up };
    }
    const enc = {};
    Zd.animals.forEach((a, i) => { enc[a.id] = { built: i === 0, count: 0 }; });
    const up = {};
    UPGRADES.forEach(u => { up[u.id] = 0; });
    return { name: Zd.name, money: Zd.index ? Zd.animals[0].cost * 20 : 0, total: 0, visitors: 0, clicks: 0, enc, up };
  }

  function defaultState() {
    const now = Date.now();
    return { v: 2, active: 'ferme', lastReal: 'ferme', zoos: { ferme: defaultZoo(ZOOS[0]) },
      perso: { name: PERSO.name, slots: Array(PERSO_SLOTS).fill(null) }, vips: 0, played: 0, start: now, last: now };
  }

  let S = defaultState();
  let Z = ZOOS[0];          // définition du zoo affiché
  let z = S.zoos.ferme;     // état du zoo affiché (dans le Zoo Perso : le dernier zoo visité)
  let inPerso = false;      // true quand on visite le Zoo Perso

  const num = (x, def = 0) => (Number.isFinite(x) && x >= 0 ? x : def);

  function normalizeZoo(Zd, d) {
    const base = defaultZoo(Zd);
    if (!d || typeof d !== 'object') return base;
    const out = {
      ...base,
      name: typeof d.name === 'string' && d.name.trim() ? d.name.slice(0, 30) : base.name,
      money: num(d.money), total: num(d.total), visitors: num(d.visitors), clicks: num(d.clicks),
    };
    for (const u of UPGRADES) out.up[u.id] = Math.min(u.max, Math.floor(num(d.up && d.up[u.id])));
    if (Zd.infinite) {
      // espèce inconnue (sauvegarde modifiée) : remplacée par des lapins pour ne pas perdre l'enclos
      out.list = (Array.isArray(d.list) ? d.list : []).map(k => (CAT[k] ? k : LEGACY[k] ? { ...LEGACY[k] } : cleanCustom(k) || CATALOG[0].key));
      out.enc = {};
      out.list.forEach((_, i) => {
        const e = d.enc && d.enc['e' + i];
        out.enc['e' + i] = { built: true, count: Math.min(MAX_ANIMALS, Math.floor(num(e && e.count))) };
      });
      return out;
    }
    for (const id in base.enc) {
      const e = d.enc && d.enc[id];
      if (e) out.enc[id] = { built: !!e.built, count: Math.min(MAX_ANIMALS, Math.floor(num(e.count))) };
    }
    out.enc[Zd.animals[0].id].built = true;
    return out;
  }

  // Recalcule les enclos du Zoo Infini à partir de la liste d'espèces choisies
  function rebuildInfinite() {
    const zs = S.zoos.infini;
    const list = zs ? zs.list : [];
    const seen = {};
    INF.animals = list.map((entry, i) => {
      // entrée = clé du catalogue ('savane:lion') ou espèce créée par le joueur ({ n, e, b })
      const custom = typeof entry !== 'string';
      const c = custom ? { name: entry.n, emoji: entry.e, biome: entry.b, size: 30 } : CAT[entry];
      const key = custom ? 'c:' + entry.n + entry.e : entry;
      seen[key] = (seen[key] || 0) + 1;
      const star = !custom && inCollection(c);
      const cost = infCost(i);
      if (!zs.enc['e' + i]) zs.enc['e' + i] = { built: true, count: 0 };
      return {
        id: 'e' + i, key, custom, emoji: c.emoji, biome: c.biome, size: c.size, star,
        name: c.name + (seen[key] > 1 ? ' ' + seen[key] : '') + (star ? ' ★' : ''),
        cost, appeal: Math.pow(5, i) * (star ? INF_STAR : 1), build: infBuild(i),
      };
    });
    INF.byId = Object.fromEntries(INF.animals.map(a => [a.id, a]));
  }

  function applySave(d) {
    if (!d || typeof d !== 'object') throw new Error('sauvegarde invalide');
    const base = defaultState();
    const next = { ...base, vips: num(d.vips), played: num(d.played), start: num(d.start, base.start), last: num(d.last, base.last) };
    if (d.v === 2 && d.zoos && typeof d.zoos === 'object') {
      next.zoos = {};
      // un zoo n'est gardé que si tous les précédents sont ouverts
      for (const Zd of ZOOS) {
        if (!d.zoos[Zd.id]) break;
        next.zoos[Zd.id] = normalizeZoo(Zd, d.zoos[Zd.id]);
      }
      if (!next.zoos.ferme) next.zoos.ferme = defaultZoo(ZOOS[0]);
      next.active = next.zoos[d.active] ? d.active : d.active === 'perso' ? 'perso' : 'ferme';
      next.lastReal = next.zoos[d.lastReal] ? d.lastReal : 'ferme';
    } else {
      // ancienne sauvegarde (un seul zoo) : on garde l'argent, les améliorations et les animaux communs
      next.zoos = { ferme: normalizeZoo(ZOOS[0], d) };
    }
    const ps = d.perso && Array.isArray(d.perso.slots) ? d.perso.slots : [];
    next.perso = {
      name: d.perso && typeof d.perso.name === 'string' && d.perso.name.trim() ? d.perso.name.slice(0, 30) : PERSO.name,
      slots: Array.from({ length: PERSO_SLOTS }, (_, i) => (typeof ps[i] === 'string' ? ps[i] : null)),
    };
    S = next;
    rebuildInfinite();
    setActive(S.active);
  }

  function setActive(id) {
    if (id === 'perso') {
      inPerso = true;
      S.active = 'perso';
      id = S.zoos[S.lastReal] ? S.lastReal : 'ferme';
    } else {
      inPerso = false;
      S.active = id;
      S.lastReal = id;
    }
    Z = ZOO[id];
    z = S.zoos[id];
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      applySave(JSON.parse(raw));
      return true;
    } catch (e) {
      console.warn('Chargement impossible', e);
      return false;
    }
  }

  function save() {
    S.last = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* stockage plein ou désactivé */ }
  }

  const encodeSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  const decodeSave = code => JSON.parse(decodeURIComponent(escape(atob(code.trim()))));

  // ================= Formules =================
  const lvl = (zs, id) => zs.up[id] || 0;
  const ownedZoos = () => ZOOS.filter(Zd => S.zoos[Zd.id]);
  const nextZoo = () => ZOOS.find(Zd => !S.zoos[Zd.id]);
  const isComplete = (Zd, zs) => !Zd.infinite && Zd.animals.every(a => zs.enc[a.id].count >= MAX_ANIMALS);
  const trophies = () => ownedZoos().filter(Zd => isComplete(Zd, S.zoos[Zd.id])).length;
  const renown = () => 1 + RENOWN_PER_ZOO * (ownedZoos().length - 1) + TROPHY_BONUS * trophies();
  const isMaxed = u => lvl(z, u.id) >= u.max;
  const milestoneMult = c => Math.pow(2, MILESTONES.filter(m => c >= m).length);
  const nextMilestone = c => MILESTONES.find(m => c < m);
  const ticketPrice = (Zd, zs) => Zd.ticket * Math.pow(1.25, lvl(zs, 'price'));
  const spend = (Zd, zs) => ticketPrice(Zd, zs) * (1 + 0.25 * lvl(zs, 'snack')) * (1 + 0.1 * lvl(zs, 'shop')) * renown();
  const visitorMult = zs => (1 + 0.15 * lvl(zs, 'pub')) * (1 + 0.5 * lvl(zs, 'train'));
  const animalAppeal = (a, zs) => zs.enc[a.id].count * a.appeal * milestoneMult(zs.enc[a.id].count);
  const encVisitors = (a, zs) => animalAppeal(a, zs) * 0.1 * visitorMult(zs);
  const attractiveness = (Zd, zs) => Zd.animals.reduce((s, a) => s + animalAppeal(a, zs), 0);
  let boostUntil = 0;
  const boostMult = () => (performance.now() < boostUntil ? 3 : 1);
  const visitorsPerSec = (Zd, zs, withBoost) =>
    (attractiveness(Zd, zs) * 0.1 * visitorMult(zs) + lvl(zs, 'auto')) * (withBoost ? boostMult() : 1);
  const incomePerSec = (Zd, zs, withBoost) => visitorsPerSec(Zd, zs, withBoost) * spend(Zd, zs);
  const clickPower = zs => 1 + lvl(zs, 'click');
  const clickValue = () => clickPower(z) * spend(Z, z) + incomePerSec(Z, z, false) * 0.05;
  const upCost = u => u.base * Math.pow(u.growth, lvl(z, u.id)) * Z.costMult;
  const nextToBuild = () => Z.animals.find(a => !z.enc[a.id].built);

  // Espèces complètes (100/100) de tous les zoos
  function collection() {
    const out = [];
    for (const Zd of ownedZoos()) {
      if (Zd.infinite) continue;
      const zs = S.zoos[Zd.id];
      for (const a of Zd.animals) if (zs.enc[a.id].count >= MAX_ANIMALS) out.push({ key: Zd.id + ':' + a.id, Zd, a });
    }
    return out;
  }
  function persoAnimal(i) {
    const key = S.perso.slots[i];
    if (!key) return null;
    const [zid, aid] = key.split(':');
    const Zd = ZOO[zid], zs = S.zoos[zid];
    if (!Zd || !zs || !Zd.byId[aid] || zs.enc[aid].count < MAX_ANIMALS) return null;
    return { Zd, a: Zd.byId[aid] };
  }
  const persoShown = () => S.perso.slots.filter((_, i) => persoAnimal(i)).length;

  let buyMult = 1;
  function bulk(a) {
    const g = Z.growth;
    const unit = a.cost * Math.pow(g, z.enc[a.id].count);
    const room = MAX_ANIMALS - z.enc[a.id].count;
    if (room <= 0) return { k: 0, cost: 0, full: true };
    let k = buyMult;
    if (buyMult === 'max') k = Math.max(1, Math.floor(Math.log(z.money * (g - 1) / unit + 1) / Math.log(g)));
    k = Math.min(k, room);
    return { k, cost: unit * (Math.pow(g, k) - 1) / (g - 1) };
  }

  // ================= Formatage =================
  // jusqu'à 10^63 (le Zoo Infini monte très haut), au-delà : notation scientifique
  const SUF = ['', 'k', 'M', 'Md', 'Bn', 'Bd', 'Tn', 'Td', 'Qn', 'Qd', 'Qi', 'Qid', 'Sx', 'Sxd', 'Sp', 'Spd', 'Oc', 'Ocd', 'No', 'Nod', 'Dc', 'Dcd'];
  function fmt(n) {
    if (!Number.isFinite(n)) return '∞';
    if (n < 1000) return String(n < 10 ? Math.round(n * 10) / 10 : Math.floor(n)).replace('.', ',');
    let i = 0;
    while (n >= 1000 && i < SUF.length - 1) { n /= 1000; i++; }
    if (n >= 1000) return n.toExponential(2).replace('.', ',') + ' ' + SUF[i];
    return String(parseFloat(n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2))).replace('.', ',') + ' ' + SUF[i];
  }
  function fmtMoney(n) {
    if (n >= 1000) return fmt(n);
    if (n >= 100) return String(Math.floor(n));
    const v = Math.floor(n * 100) / 100;
    return (Number.isInteger(v) ? String(v) : v.toFixed(2)).replace('.', ',');
  }
  function fmtTime(sec) {
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h} h ${m} min`;
    if (m) return `${m} min ${s} s`;
    return `${s} s`;
  }
  const stars = Zd => (Zd.infinite ? '♾ Sans fin' : '★'.repeat(Zd.index + 1) + '☆'.repeat(FINITE.length - Zd.index - 1));

  // ================= Utilitaires DOM =================
  const $ = id => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const isMobile = () => matchMedia('(max-width: 820px)').matches;

  const els = {
    money: $('money'), vps: $('vps'), ips: $('ips'), clickValue: $('clickValue'),
    booth: $('booth'), zoo: $('zoo'), mapScroll: $('mapScroll'), map: $('map'),
    encList: $('encList'), upgrades: $('upgrades'), zooList: $('zooList'), renown: $('renown'), fx: $('fx'),
    toasts: $('toasts'), panel: $('panel'), boost: $('boost'), boostTime: $('boostTime'),
    zooNameText: $('zooNameText'), zooPlace: $('zooPlace'), zooIcon: $('zooIcon'),
    modal: $('modal'), modalBody: $('modalBody'),
    stats: document.querySelector('#top .stats'), persoStats: $('persoStats'), pCol: $('pCol'), pShown: $('pShown'),
    persoPanel: $('persoPanel'), realPanel: $('realPanel'), persoList: $('persoList'), persoHint: $('persoHint'),
  };

  function eventPoint(e, el) {
    if (e && (e.clientX || e.clientY)) return { x: e.clientX, y: e.clientY };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 3 };
  }

  function floatText(x, y, text, cls = '') {
    const el = document.createElement('div');
    el.className = 'float ' + cls;
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    els.fx.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    els.toasts.appendChild(el);
    while (els.toasts.children.length > 3) els.toasts.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 3500);
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function showModal(html) {
    els.modalBody.innerHTML = html;
    els.modal.hidden = false;
  }
  $('modalOk').addEventListener('click', () => { els.modal.hidden = true; });

  // ================= Thème du lieu =================
  function applyTheme() {
    document.body.classList.toggle('perso', inPerso);
    els.booth.hidden = inPerso;
    if (inPerso) {
      setText(els.zooNameText, S.perso.name);
      setText(els.zooPlace, '📍 ' + PERSO.place);
      setText(els.zooIcon, PERSO.icon);
      document.title = `${S.perso.name} · Zoo Clicker`;
      return;
    }
    const t = Z.theme, root = document.documentElement.style;
    root.setProperty('--ground', t.ground);
    root.setProperty('--road', t.road);
    root.setProperty('--road-edge', t.edge);
    root.setProperty('--plaza', t.plaza);
    root.setProperty('--fence', t.fence);
    root.setProperty('--zink', t.ink);
    setText(els.zooNameText, z.name);
    setText(els.zooPlace, '📍 ' + Z.place);
    setText(els.zooIcon, Z.icon);
    document.title = `${z.name} · Zoo Clicker`;
  }

  // ================= Carte 2D =================
  // La carte est une grille d'emplacements séparés par des allées.
  // Les visiteurs se déplacent uniquement sur les allées.
  let G = null;            // géométrie courante
  let slots = [];          // contenu de chaque emplacement
  let cells = {};          // emplacement -> { el, rect, shown }

  const roadX = k => k * (G.W + G.RW) + G.RW / 2;
  const roadY = j => G.P + j * (G.H + G.RW) + G.RW / 2;

  function computeGeometry() {
    const w = els.mapScroll.clientWidth;
    const h = els.mapScroll.clientHeight;
    const C = w >= 900 ? 5 : 2;
    const ids = Z.animals.map(a => a.id);
    if (Z.infinite) ids.push('new');   // terrain pour le prochain enclos, toujours à la fin
    const list = [...ids.slice(0, 2), 'snack', ...ids.slice(2, 4), 'shop', ...ids.slice(4)];
    let d = 0;
    while (list.length % C) list.push('deco' + d++);
    const R = list.length / C;
    const RW = w < 520 ? 24 : 30;
    const P = w < 520 ? 92 : 104;
    const W = (w - RW * (C + 1)) / C;
    const H = isMobile()
      ? clamp(W * 0.8, 120, 190)
      : clamp((h - P - RW * (R + 1)) / R, 130, 230);
    return { w, h, C, R, RW, P, W, H, list, mapW: w, mapH: P + RW * (R + 1) + H * R, scale: clamp(Math.min(W, H) / 170, 0.75, 1.15) };
  }

  function cellRect(index) {
    const c = index % G.C, r = Math.floor(index / G.C);
    const M = 6;
    return { c, r, x: G.RW + c * (G.W + G.RW) + M, y: G.P + G.RW + r * (G.H + G.RW) + M, w: G.W - 2 * M, h: G.H - 2 * M };
  }

  function buildMap() {
    clearWalkers();
    if (inPerso) { G = null; cells = {}; buildCarousel(carIndex); return; }
    G = computeGeometry();
    slots = G.list;
    const m = els.map;
    m.className = '';
    m.style.width = G.mapW + 'px';
    m.style.height = G.mapH + 'px';
    let h = `<div class="plaza" style="height:${G.P}px">
      <span class="plaza-deco" style="left:14px">${Z.deco[0]}</span>
      <span class="plaza-deco" style="right:14px">${Z.deco[2]}</span></div>`;
    const top = roadY(0) - G.RW / 2, bottom = roadY(G.R) + G.RW / 2;
    for (let j = 0; j <= G.R; j++) {
      h += `<div class="road h" style="left:0;top:${roadY(j) - G.RW / 2}px;width:${G.mapW}px;height:${G.RW}px"></div>`;
    }
    for (let k = 0; k <= G.C; k++) {
      h += `<div class="road v" style="left:${roadX(k) - G.RW / 2}px;top:${top}px;width:${G.RW}px;height:${bottom - top}px"></div>`;
    }
    for (let j = 0; j <= G.R; j++) for (let k = 0; k <= G.C; k++) {
      h += `<div class="crossing" style="left:${roadX(k) - G.RW / 2 + 2}px;top:${roadY(j) - G.RW / 2 + 2}px;width:${G.RW - 4}px;height:${G.RW - 4}px"></div>`;
    }
    m.innerHTML = h;

    cells = {};
    slots.forEach((slot, i) => {
      const r = cellRect(i);
      const el = document.createElement('div');
      el.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      el.addEventListener('click', () => onCellClick(slot));
      m.appendChild(el);
      cells[slot] = { el, rect: r, index: i, shown: 0 };
      renderCell(slot);
    });

    trainEl = null;
    updateTrain(0);
  }

  function renderCell(slot) {
    const cell = cells[slot];
    if (!cell) return;
    const el = cell.el;
    cell.shown = 0;
    cell.cnt = null;
    const a = Z.byId[slot];
    if (a) {
      if (z.enc[a.id].built) {
        el.className = 'cell enc-cell b-' + a.biome;
        el.innerHTML = `<div class="sign">${a.name}<b class="cnt"></b></div>`;
        cell.cnt = el.querySelector('.cnt');
        renderAnimals(slot, false);
      } else if (nextToBuild() === a) {
        el.className = 'cell lot next';
        el.innerHTML = `<div class="sign">Terrain à bâtir</div><span class="teaser">${a.emoji}</span>
          <span class="price">${fmtMoney(a.build)} €</span>`;
      } else {
        el.className = 'cell lot';
        el.innerHTML = `<div class="sign">Terrain</div><div class="trees">${Z.deco.join(' ')}</div>`;
      }
    } else if (slot === 'new') {
      const b = infBuild(Z.animals.length);
      el.className = 'cell lot next';
      el.innerHTML = `<div class="sign">Nouvel enclos</div><span class="teaser">＋</span>
        <span class="price">${b ? fmtMoney(b) + ' €' : 'Gratuit'}</span>`;
    } else if (slot === 'snack' || slot === 'shop') {
      const open = lvl(z, slot) > 0;
      const label = slot === 'snack' ? 'Buvette' : 'Boutique';
      const icons = slot === 'snack' ? '🍦 ☕ 🥤' : '🎁 🎈 🧸';
      el.className = open ? 'cell facility' : 'cell park';
      el.innerHTML = open
        ? `<div class="sign">${label}</div><div class="big">${icons}</div>`
        : `<div class="big">${Z.deco[0]} ${Z.deco[1]}</div>`;
    } else {
      el.className = 'cell park deco';
      el.innerHTML = `<div class="big">${Z.deco.join(' ')}</div>`;
    }
  }

  // Animal affiché dans un emplacement (et combien il y en a)
  function slotAnimal(slot) {
    const a = Z.byId[slot];
    return a && z.enc[a.id].built ? { a, count: z.enc[a.id].count } : null;
  }

  function renderAnimals(slot, animate) {
    const cell = cells[slot];
    const info = slotAnimal(slot);
    if (!cell || !info) return;
    const a = info.a;
    const maxShown = cell.rect.w * cell.rect.h > 30000 ? 10 : 7;
    const n = Math.min(info.count, maxShown);
    const empty = cell.el.querySelector('.empty');
    if (n === 0) {
      if (!empty) cell.el.insertAdjacentHTML('beforeend', `<span class="empty">Adopte ton premier animal !</span>`);
      return;
    }
    if (empty) empty.remove();
    const size = Math.round(a.size * G.scale);
    const dxMax = cell.rect.w * 0.18;
    while (cell.shown < n) {
      const s = document.createElement('span');
      s.className = 'animal' + (animate ? ' new' : '');
      s.textContent = a.emoji;
      s.style.cssText = `left:${rand(6, 78)}%;top:${rand(26, 68)}%;font-size:${size}px;` +
        `--dx:${rand(-dxMax, dxMax).toFixed(0)}px;--dy:${rand(-10, 10).toFixed(0)}px;` +
        `--d:${rand(2.5, 5.5).toFixed(2)}s;--delay:${(-rand(0, 5)).toFixed(2)}s`;
      cell.el.appendChild(s);
      cell.shown++;
    }
  }

  function onCellClick(slot) {
    if (Z.byId[slot] || slot === 'new') openTab('enclos', 'enc-' + slot);
    else if (slot === 'snack' || slot === 'shop') openTab('upgrades', 'upg-' + slot);
  }

  function focusCell(slot) {
    const cell = cells[slot];
    if (!cell) return;
    els.mapScroll.scrollTo({ top: Math.max(0, cell.rect.y - G.P - 10), behavior: 'smooth' });
    restartAnim(cell.el, 'flash');
  }

  // ================= Zoo Perso : carrousel =================
  let carIndex = 0;

  function buildCarousel(index) {
    carIndex = clamp(index, 0, PERSO_SLOTS - 1);
    const m = els.map;
    m.className = 'carousel';
    m.style.width = '';
    m.style.height = '';
    let slides = '', dots = '';
    for (let i = 0; i < PERSO_SLOTS; i++) {
      const info = persoAnimal(i);
      dots += `<button class="car-dot" data-i="${i}" aria-label="Enclos ${i + 1}">${info ? info.a.emoji : ''}</button>`;
      if (!info) {
        slides += `<div class="slide"><div class="plaque"><b>Enclos ${i + 1}</b><span>Libre</span></div>
          <div class="pen empty-pen" data-i="${i}"><span>Choisis une espèce de ta collection<br><em>(onglet Enclos)</em></span></div>
          <div class="walkway"></div></div>`;
        continue;
      }
      const { a, Zd } = info;
      let animals = '';
      for (let k = 0; k < 12; k++) {
        animals += `<span class="animal" style="left:${rand(4, 84).toFixed(1)}%;top:${rand(12, 74).toFixed(1)}%;` +
          `font-size:calc(${(a.size / 28).toFixed(2)} * clamp(30px, 7vh, 58px));` +
          `--dx:${rand(-70, 70).toFixed(0)}px;--dy:${rand(-14, 14).toFixed(0)}px;` +
          `--d:${rand(3, 6.5).toFixed(2)}s;--delay:${(-rand(0, 6)).toFixed(2)}s">${a.emoji}</span>`;
      }
      let people = '';
      for (let k = 0; k < 6; k++) {
        people += `<span class="person" style="--d:${rand(9, 16).toFixed(1)}s;--delay:${(-rand(0, 16)).toFixed(1)}s;bottom:${rand(6, 22).toFixed(0)}px">${pick(PEOPLE)}</span>`;
      }
      slides += `<div class="slide">
          <div class="plaque"><b>${a.name}</b><span>${Zd.name} · ${Zd.place}</span></div>
          <div class="pen enc-cell b-${a.biome}" data-i="${i}">${animals}<span class="shade"></span></div>
          <div class="walkway">${people}</div>
        </div>`;
    }
    m.innerHTML = `
      <div class="car-bar"><div class="car-dots">${dots}</div><span class="car-count"></span></div>
      <div class="car-view">
        <div class="car-track">${slides}</div>
        <button class="car-nav prev" aria-label="Enclos précédent">‹</button>
        <button class="car-nav next" aria-label="Enclos suivant">›</button>
      </div>`;
    m.querySelector('.prev').addEventListener('click', () => goSlide(carIndex - 1));
    m.querySelector('.next').addEventListener('click', () => goSlide(carIndex + 1));
    m.querySelectorAll('.car-dot').forEach(d => d.addEventListener('click', () => goSlide(+d.dataset.i)));
    m.querySelectorAll('.pen').forEach(p => p.addEventListener('click', () => {
      if (!swiped) openTab('enclos', 'perso-' + p.dataset.i);
    }));
    // balayage au doigt / à la souris
    const view = m.querySelector('.car-view');
    let x0 = null, swiped = false;
    view.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; });
    view.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) { swiped = true; goSlide(carIndex + (dx < 0 ? 1 : -1)); }
    });
    view.addEventListener('pointercancel', () => { x0 = null; });
    goSlide(carIndex, true);
  }

  function goSlide(i, instant) {
    if (!inPerso) return;
    carIndex = (i + PERSO_SLOTS) % PERSO_SLOTS;
    const track = els.map.querySelector('.car-track');
    if (!track) return;
    track.style.transition = instant ? 'none' : '';
    track.style.transform = `translateX(${-carIndex * 100}%)`;
    els.map.querySelectorAll('.car-dot').forEach((d, k) => d.classList.toggle('on', k === carIndex));
    setText(els.map.querySelector('.car-count'), `${carIndex + 1} / ${PERSO_SLOTS}`);
  }

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (!inPerso || (t && t.closest && t.closest('select, textarea, input'))) return;
    if (e.key === 'ArrowLeft') goSlide(carIndex - 1);
    if (e.key === 'ArrowRight') goSlide(carIndex + 1);
  });

  // ================= Visiteurs qui se promènent =================
  let walkers = [], lastSpawn = 0;

  function clearWalkers() {
    walkers.forEach(w => w.el.remove());
    walkers = [];
  }

  const nearestRoad = x => clamp(Math.round((x - G.RW / 2) / (G.W + G.RW)), 0, G.C);

  // Chemin entre deux points situés sur des allées horizontales (j = numéro d'allée)
  function route(a, b, off) {
    const yb = roadY(b.j) + off;
    if (a.j === b.j) return [{ x: b.x, y: yb }];
    const k = Math.random() < 0.5 ? nearestRoad(a.x) : nearestRoad(b.x);
    const vx = roadX(k) + off;
    return [{ x: vx, y: roadY(a.j) + off }, { x: vx, y: yb }, { x: b.x, y: yb }];
  }

  function spawnWalker(force) {
    if (!G || document.hidden) return;
    const now = performance.now();
    const max = isMobile() ? 22 : 40;
    if (walkers.length >= max) return;
    if (!force && now - lastSpawn < 120) return;
    lastSpawn = now;

    const off = rand(-G.RW * 0.3, G.RW * 0.3);
    const gateX = G.mapW / 2 + rand(-40, 40);
    const startY = G.P * 0.6;
    const pts = [{ x: gateX, y: roadY(0) + off }];
    let cur = { j: 0, x: gateX };

    const populated = slots.filter(s => { const i = slotAnimal(s); return i && i.count > 0; });
    const pool = populated.length ? populated : slots;
    const visits = [];
    const nVisits = Math.min(pool.length, 1 + Math.floor(Math.random() * 3));
    while (visits.length < nVisits) {
      const s = pick(pool);
      if (!visits.includes(s)) visits.push(s);
    }
    for (const slot of visits) {
      const r = cells[slot].rect;
      const stop = { j: r.r + 1, x: r.x + r.w / 2 + rand(-r.w * 0.38, r.w * 0.38) };
      pts.push(...route(cur, stop, off));
      pts[pts.length - 1].wait = rand(1, 2.5);
      cur = stop;
    }
    pts.push(...route(cur, { j: 0, x: gateX + rand(-20, 20) }, off));
    pts.push({ x: gateX, y: startY });

    const el = document.createElement('div');
    el.className = 'walker';
    el.style.setProperty('--c', pick(DOT_COLORS));
    els.map.appendChild(el);
    const w = { el, x: gateX, y: startY, pts, i: 0, wait: 0, speed: rand(40, 65), done: false };
    placeWalker(w);
    walkers.push(w);
  }

  function placeWalker(w) {
    w.el.style.transform = `translate(${(w.x - 5).toFixed(1)}px, ${(w.y - 5).toFixed(1)}px)`;
  }

  function updateWalkers(dt) {
    for (const w of walkers) {
      if (w.done) continue;
      if (w.wait > 0) { w.wait -= dt; continue; }
      let step = w.speed * dt;
      while (step > 0 && w.i < w.pts.length) {
        const p = w.pts[w.i];
        const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy);
        if (d <= step) {
          w.x = p.x; w.y = p.y; step -= d; w.i++;
          if (p.wait) { w.wait = p.wait; break; }
        } else {
          w.x += dx / d * step; w.y += dy / d * step; step = 0;
        }
      }
      placeWalker(w);
      if (w.i >= w.pts.length) {
        w.done = true;
        w.el.classList.add('leave');
        setTimeout(() => {
          w.el.remove();
          const idx = walkers.indexOf(w);
          if (idx >= 0) walkers.splice(idx, 1);
        }, 600);
      }
    }
  }

  // ================= Petit train (fait le tour du zoo) =================
  let trainEl = null, trainD = 0;
  function updateTrain(dt) {
    if (!G) return;
    if (inPerso || !lvl(z, 'train')) { if (trainEl) { trainEl.remove(); trainEl = null; } return; }
    if (!trainEl) {
      trainEl = document.createElement('div');
      trainEl.className = 'train';
      trainEl.textContent = '🚂🚃🚃';
      els.map.appendChild(trainEl);
    }
    const x0 = roadX(0), x1 = roadX(G.C), y0 = roadY(0), y1 = roadY(G.R);
    const wSeg = x1 - x0, hSeg = y1 - y0, per = 2 * (wSeg + hSeg);
    trainD = (trainD + 80 * dt) % per;
    let d = trainD, x, y;
    if (d < wSeg) { x = x0 + d; y = y0; }
    else if ((d -= wSeg) < hSeg) { x = x1; y = y0 + d; }
    else if ((d -= hSeg) < wSeg) { x = x1 - d; y = y1; }
    else { d -= wSeg; x = x0; y = y1 - d; }
    trainEl.style.transform = `translate(${(x - 30).toFixed(1)}px, ${(y - 11).toFixed(1)}px)`;
  }

  // ================= Guichet (le clic) =================
  els.booth.addEventListener('click', e => {
    if (inPerso) return;
    const v = clickValue();
    z.money += v;
    z.total += v;
    z.visitors += clickPower(z);
    z.clicks++;
    const p = eventPoint(e, els.booth);
    floatText(p.x + rand(-20, 20), p.y - 10, '+' + fmtMoney(v) + ' €');
    restartAnim(els.booth, 'press');
    spawnWalker(true);
    updateUI();
  });
  els.booth.addEventListener('animationend', () => els.booth.classList.remove('press'));

  // ================= Barre latérale : enclos =================
  let encEls = {};

  function renderEncList() {
    els.encList.innerHTML = '';
    encEls = {};
    for (const a of Z.animals) {
      if (!z.enc[a.id].built) continue;
      const root = document.createElement('div');
      root.className = 'card';
      root.id = 'enc-' + a.id;
      root.innerHTML = `
        <div class="card-row">
          <span class="ue">${a.emoji}</span>
          <div class="ut"><div class="un">${a.name}<span class="lv"></span></div><div class="ud"></div></div>
        </div>
        <div class="ms"><i></i></div>
        <button class="btn buy"></button>`;
      const e = {
        root, a, kind: 'built', lv: root.querySelector('.lv'), ud: root.querySelector('.ud'),
        bar: root.querySelector('.ms i'), buy: root.querySelector('.buy')
      };
      e.buy.addEventListener('click', ev => buyAnimals(a, ev));
      if (Z.infinite) addInfiniteEdit(root, a);
      els.encList.appendChild(root);
      encEls[a.id] = e;
    }
    if (Z.infinite) { renderInfiniteBuilder(); return; }
    const next = nextToBuild();
    if (next) {
      const root = document.createElement('div');
      root.className = 'card build';
      root.id = 'enc-' + next.id;
      root.innerHTML = `
        <div class="card-row">
          <span class="ue">${next.emoji}</span>
          <div class="ut"><div class="un">Enclos des ${next.name}</div>
          <div class="ud">Chacun attire ${fmt(next.appeal * 0.1)} visiteur(s)/s</div></div>
        </div>
        <button class="btn buy">Construire · ${fmtMoney(next.build)} €</button>`;
      const e = { root, a: next, kind: 'build', buy: root.querySelector('.buy') };
      e.buy.addEventListener('click', ev => buildEnclosure(next, ev));
      els.encList.appendChild(root);
      encEls[next.id] = e;
      if (Z.animals.indexOf(next) < Z.animals.length - 1) {
        els.encList.insertAdjacentHTML('beforeend', `
          <div class="card mystery"><div class="card-row"><span class="ue">?</span>
          <div class="ut"><div class="un">Enclos mystère</div>
          <div class="ud">Construis l'enclos précédent pour le découvrir…</div></div></div></div>`);
      }
    }
  }

  // Zoo Infini : carte « Nouvel enclos » avec le choix de l'espèce
  const CUSTOM = '__custom';
  // Brouillon d'un choix d'espèce : pick = clé du catalogue ou CUSTOM (n/e/b = espèce perso)
  const newDraft = () => ({ pick: CUSTOM, n: '', e: '🐾', b: 'grass' });
  const infDraft = newDraft();   // carte « Nouvel enclos » (gardé entre deux affichages)
  let infEdit = null;            // enclos en cours de modification : { id, i, st }

  const draftEmoji = st => (st.pick === CUSTOM ? st.e : CAT[st.pick].emoji);
  const draftStar = st => st.pick !== CUSTOM && inCollection(CAT[st.pick]);

  // Liste d'espèces + champs de l'espèce perso, partagés par la construction et la modification
  function pickerHTML(st, label) {
    const isCustom = st.pick === CUSTOM;
    let opts = `<option value="${CUSTOM}"${isCustom ? ' selected' : ''}>✏️ Créer mon espèce…</option>`, group = null;
    for (const c of CATALOG) {
      if (c.group !== group) {
        if (group !== null) opts += '</optgroup>';
        group = c.group;
        opts += `<optgroup label="${group}">`;
      }
      opts += `<option value="${c.key}"${c.key === st.pick ? ' selected' : ''}>${c.emoji} ${c.name}${inCollection(c) ? ' ★ x' + INF_STAR : ''}</option>`;
    }
    opts += '</optgroup>';
    const biomeOpts = Object.entries(BIOMES).map(([id, l]) =>
      `<option value="${id}"${id === st.b ? ' selected' : ''}>${l}</option>`).join('');
    return `<select class="inf-pick" aria-label="${label}">${opts}</select>
      ${isCustom ? `
      <div class="inf-custom">
        <label>Nom<input class="inf-name" maxlength="${NAME_MAX}" placeholder="Ex : Chats roux"></label>
        <label>Emoji<input class="inf-emoji" maxlength="12" placeholder="🐾"></label>
        <div class="emoji-grid">${EMOJI_PICKS.map(em => `<button type="button" data-e="${em}">${em}</button>`).join('')}</div>
        <label>Terrain<select class="inf-biome">${biomeOpts}</select></label>
      </div>` : ''}`;
  }

  function bindPicker(root, st) {
    root.querySelector('.inf-pick').addEventListener('change', ev => { st.pick = ev.target.value; renderEncList(); updateUI(); });
    if (st.pick !== CUSTOM) return;
    const ue = root.querySelector('.ue');
    const nameIn = root.querySelector('.inf-name'), emojiIn = root.querySelector('.inf-emoji');
    nameIn.value = st.n;
    emojiIn.value = st.e;
    const setEmoji = em => {
      st.e = em;
      ue.textContent = em;
      root.querySelectorAll('.emoji-grid button').forEach(x => x.classList.toggle('on', x.dataset.e === em));
    };
    setEmoji(st.e);
    nameIn.addEventListener('input', () => { st.n = nameIn.value; });
    emojiIn.addEventListener('input', () => { const em = cleanEmoji(emojiIn.value); if (em) setEmoji(em); });
    root.querySelector('.emoji-grid').addEventListener('click', ev => {
      const btn = ev.target.closest('button');
      if (btn) { emojiIn.value = btn.dataset.e; setEmoji(btn.dataset.e); }
    });
    root.querySelector('.inf-biome').addEventListener('change', ev => { st.b = ev.target.value; });
  }

  // Entrée à enregistrer dans la liste, ou null (avec un message) si l'espèce perso est incomplète
  function draftEntry(st, btn) {
    if (st.pick !== CUSTOM) return st.pick;
    const entry = cleanCustom(st);
    if (!entry) {
      restartAnim(btn, 'shake');
      toast(cleanName(st.n) ? 'Choisis un emoji pour ton espèce.' : 'Donne un nom à ton espèce !');
    }
    return entry;
  }

  // Zoo Infini : bouton ✏️ et formulaire de modification sur un enclos déjà construit
  function addInfiniteEdit(root, a) {
    const i = +a.id.slice(1);
    const row = root.querySelector('.card-row');
    row.insertAdjacentHTML('beforeend', `<button class="edit-btn" title="Modifier cet enclos" aria-label="Modifier cet enclos">✏️</button>`);
    row.querySelector('.edit-btn').addEventListener('click', () => {
      if (infEdit && infEdit.id === a.id) infEdit = null;
      else {
        const cur = z.list[i];
        infEdit = { id: a.id, i, st: typeof cur === 'string' ? { ...newDraft(), pick: cur } : { pick: CUSTOM, n: cur.n, e: cur.e, b: cur.b } };
      }
      renderEncList();
      updateUI();
      if (infEdit) $('enc-' + a.id).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    if (!infEdit || infEdit.id !== a.id) return;
    const st = infEdit.st;
    root.classList.add('editing');
    root.querySelector('.ue').textContent = draftEmoji(st);
    row.insertAdjacentHTML('afterend', `
      <div class="inf-edit">
        <div class="ud">Change l'espèce, le nom, l'emoji ou le terrain. Tes ${z.enc[a.id].count} animaux restent dans l'enclos, et c'est gratuit.</div>
        ${pickerHTML(st, 'Nouvelle espèce de cet enclos')}
        <div class="edit-actions"><button class="btn ghost cancel">Annuler</button><button class="btn alt save">Enregistrer</button></div>
      </div>`);
    bindPicker(root, st);
    root.querySelector('.cancel').addEventListener('click', () => { infEdit = null; renderEncList(); updateUI(); });
    root.querySelector('.save').addEventListener('click', ev => {
      const entry = draftEntry(st, ev.currentTarget);
      if (!entry) return;
      z.list[i] = entry;
      infEdit = null;
      rebuildInfinite();
      buildMap();
      renderEncList();
      toast(`Enclos modifié : ${Z.animals[i].name} !`);
      focusCell(a.id);
      save();
      updateUI();
    });
  }

  function renderInfiniteBuilder() {
    const n = Z.animals.length;
    const b = infBuild(n);
    const st = infDraft;
    const root = document.createElement('div');
    root.className = 'card build inf-builder';
    root.id = 'enc-new';
    root.innerHTML = `
      <div class="card-row">
        <span class="ue">${draftEmoji(st)}</span>
        <div class="ut"><div class="un">Enclos n°${n + 1} : à toi de choisir</div>
        ${pickerHTML(st, 'Espèce du nouvel enclos')}
        <div class="ud">Chacun attire ${fmt(Math.pow(5, n) * (draftStar(st) ? INF_STAR : 1) * 0.1)} visiteur(s)/s.
          Les espèces ★ de ta collection attirent ${INF_STAR}x plus.</div></div>
      </div>
      <button class="btn buy">Construire · ${b ? fmtMoney(b) + ' €' : 'gratuit'}</button>`;
    bindPicker(root, st);
    const e = { root, a: { id: 'new', build: b }, kind: 'build', buy: root.querySelector('.buy') };
    e.buy.addEventListener('click', () => buildInfinite(e));
    els.encList.appendChild(root);
    encEls.new = e;
  }

  function buildInfinite(ui) {
    const n = Z.animals.length;
    const b = infBuild(n);
    const entry = draftEntry(infDraft, ui.buy);
    if (!entry) return;
    if (z.money + 1e-9 < b) { restartAnim(ui.buy, 'shake'); return; }
    z.money -= b;
    z.list.push(entry);
    if (infDraft.pick === CUSTOM) infDraft.n = '';
    rebuildInfinite();
    const a = Z.animals[n];
    buildMap();
    renderEncList();
    toast(`Nouvel enclos : les ${a.name} t'attendent !`);
    focusCell(a.id);
    save();
    updateUI();
  }

  function buyAnimals(a, e) {
    const ui = encEls[a.id];
    const { k, cost, full } = bulk(a);
    if (full) return;
    if (z.money + 1e-9 < cost) { restartAnim(ui.buy, 'shake'); return; }
    const wasComplete = isComplete(Z, z);
    z.money -= cost;
    const before = z.enc[a.id].count;
    z.enc[a.id].count += k;
    const p = eventPoint(e, ui.buy);
    floatText(p.x, p.y - 20, `+${k} ${a.emoji}`, 'pink');
    for (const m of MILESTONES) {
      if (before < m && z.enc[a.id].count >= m) toast(`${m} ${a.name} ! Leur attractivité double (x2)`);
    }
    if (before < MAX_ANIMALS && z.enc[a.id].count >= MAX_ANIMALS) {
      if (Z.infinite) toast(`Enclos des ${a.name} complet !`);
      else {
        toast(`Enclos des ${a.name} complet ! Tu peux l'exposer dans ton Zoo Perso ⭐`);
        renderPersoList();
        rebuildInfinite();   // cette espèce devient ★ dans le Zoo Infini
      }
    }
    renderAnimals(a.id, true);
    if (cells[a.id]) restartAnim(cells[a.id].el, 'bump');
    if (!wasComplete && isComplete(Z, z)) {
      renderZooList();
      showModal(`<div class="big">🏆</div><h2>Zoo terminé !</h2>
        <p>Tous les enclos de <b>${z.name}</b> sont complets.</p>
        <p>Tu gagnes un trophée : <b>+${TROPHY_BONUS * 100} %</b> de renommée dans tous tes zoos !</p>`);
      save();
    }
    updateUI();
  }

  function buildEnclosure(a) {
    const ui = encEls[a.id];
    if (z.money + 1e-9 < a.build) { restartAnim(ui.buy, 'shake'); return; }
    z.money -= a.build;
    z.enc[a.id].built = true;
    renderEncList();
    Z.animals.forEach(x => renderCell(x.id));
    toast(`Nouvel enclos : les ${a.name} t'attendent !`);
    focusCell(a.id);
    save();
    updateUI();
  }

  // ================= Barre latérale : améliorations =================
  let upEls = {};
  function renderUpgrades() {
    els.upgrades.innerHTML = '';
    upEls = {};
    for (const u of UPGRADES) {
      const b = document.createElement('button');
      b.className = 'upg';
      b.id = 'upg-' + u.id;
      b.innerHTML = `
        <span class="ue">${u.emoji}</span>
        <span class="ut">
          <div class="un">${u.name}<span class="lv"></span></div>
          <div class="ud">${u.desc}</div>
          <div class="uf"></div>
        </span>
        <span class="uc"></span>`;
      b.addEventListener('click', () => buyUpgrade(u));
      els.upgrades.appendChild(b);
      upEls[u.id] = { b, lv: b.querySelector('.lv'), uf: b.querySelector('.uf'), uc: b.querySelector('.uc') };
    }
  }

  function buyUpgrade(u) {
    if (isMaxed(u)) return;
    const cost = upCost(u);
    const el = upEls[u.id].b;
    if (z.money + 1e-9 < cost) { restartAnim(el, 'shake'); return; }
    z.money -= cost;
    z.up[u.id]++;
    const r = el.getBoundingClientRect();
    floatText(r.left + r.width / 2, r.top, `Niveau ${z.up[u.id]} !`);
    if (z.up[u.id] === 1 && cells[u.id]) {
      renderCell(u.id);
      focusCell(u.id);
      toast(u.id === 'snack' ? 'La buvette ouvre ses portes !' : 'La boutique de souvenirs est ouverte !');
    }
    if (u.id === 'train' && z.up.train === 1) toast('Tchou tchou ! Le petit train fait le tour du zoo !');
    updateUI();
  }

  // ================= Barre latérale : zoos =================
  let zooEls = {};
  function renderZooList() {
    els.zooList.innerHTML = '';
    zooEls = {};
    const pc = document.createElement('div');
    pc.className = 'card zoo-card perso-card' + (inPerso ? ' current' : '');
    pc.innerHTML = `
      <div class="card-row">
        <span class="ue">⭐</span>
        <div class="ut">
          <div class="un">${S.perso.name}</div>
          <div class="ud">Ta vitrine : expose les espèces complètes (100/100) de tous tes zoos.</div>
          <div class="zoo-money" id="persoCount"></div>
        </div>
      </div>
      <button class="btn"></button>`;
    const pbtn = pc.querySelector('.btn');
    if (inPerso) { pbtn.className = 'btn ghost'; pbtn.textContent = 'Tu es ici'; }
    else { pbtn.className = 'btn gold'; pbtn.textContent = 'Visiter mon Zoo Perso'; pbtn.addEventListener('click', () => switchZoo('perso')); }
    els.zooList.appendChild(pc);
    const next = nextZoo();
    for (const Zd of ZOOS) {
      const owned = !!S.zoos[Zd.id];
      if (!owned && Zd !== next) {
        els.zooList.insertAdjacentHTML('beforeend', `
          <div class="card mystery"><div class="card-row"><span class="ue">?</span>
          <div class="ut"><div class="un">Destination secrète</div>
          <div class="ud">Ouvre le zoo précédent pour la découvrir…</div>
          <div class="stars">${stars(Zd)}</div></div></div></div>`);
        continue;
      }
      const root = document.createElement('div');
      root.className = 'card zoo-card' + (owned ? '' : ' build') + (!inPerso && Zd === Z ? ' current' : '');
      root.style.setProperty('--zc-bg', Zd.theme.ground);
      root.style.setProperty('--zc-ink', Zd.theme.ink);
      const title = owned ? S.zoos[Zd.id].name : Zd.name;
      root.innerHTML = `
        <div class="card-row">
          <span class="ue">${Zd.icon}</span>
          <div class="ut">
            <div class="un">${title}</div>
            <div class="ud">📍 ${Zd.place}</div>
            <div class="stars" title="Difficulté">${stars(Zd)}</div>
            ${owned ? '<div class="zoo-money"></div><div class="zoo-trophy"></div>'
              : Zd.infinite ? `<div class="ud">Choisis toi-même tes animaux parmi ${CATALOG.length} espèces, avec autant d'enclos que tu veux.</div>`
              : `<div class="ud">${Zd.animals.map(a => a.emoji).join(' ')}</div>`}
          </div>
        </div>
        <button class="btn"></button>`;
      const btn = root.querySelector('.btn');
      if (owned) {
        if (!inPerso && Zd === Z) { btn.className = 'btn ghost'; btn.textContent = 'Tu es ici'; }
        else { btn.className = 'btn alt'; btn.textContent = 'Visiter ce zoo'; btn.addEventListener('click', () => switchZoo(Zd.id)); }
      } else {
        btn.textContent = `Ouvrir · ${fmtMoney(Zd.unlock)} €`;
        btn.addEventListener('click', () => openZoo(Zd, btn));
      }
      els.zooList.appendChild(root);
      zooEls[Zd.id] = { root, btn, money: root.querySelector('.zoo-money'), trophy: root.querySelector('.zoo-trophy'), owned };
    }
  }

  function switchZoo(id) {
    setActive(id);
    renderAll();
    els.mapScroll.scrollTo({ top: 0 });
    toast(`Bienvenue à ${inPerso ? S.perso.name : z.name} !`);
    save();
  }

  function openZoo(Zd, btn) {
    if (z.money + 1e-9 < Zd.unlock) { restartAnim(btn, 'shake'); return; }
    z.money -= Zd.unlock;
    S.zoos[Zd.id] = defaultZoo(Zd);
    rebuildInfinite();
    switchZoo(Zd.id);
    showModal(`<div class="big">${Zd.icon}</div><h2>${Zd.name}</h2>
      <p>📍 ${Zd.place}</p>
      ${Zd.infinite
        ? `<p>Ici, c'est toi qui choisis l'espèce de chaque enclos, et il n'y a pas de limite : construis-en autant que tu veux !</p>
           <p>Astuce : les espèces ★ déjà complètes dans tes autres zoos attirent ${INF_STAR}x plus de visiteurs.</p>`
        : `<p>Les animaux coûtent plus cher ici, mais les billets aussi rapportent plus.</p>`}
      <p>Ta renommée grandit : <b>+${Math.round((renown() - 1) * 100)} %</b> de revenus dans tous tes zoos !</p>`);
  }

  // ================= Barre latérale : Zoo Perso =================
  function renderPersoList() {
    const col = collection();
    setText(els.persoHint, col.length
      ? `Ta collection : ${col.length} espèce(s) complète(s). Choisis lesquelles exposer dans tes ${PERSO_SLOTS} enclos.`
      : `Ta collection est vide pour l'instant. Remplis un enclos (${MAX_ANIMALS} animaux) dans n'importe quel zoo pour pouvoir exposer cette espèce ici.`);
    els.persoList.innerHTML = '';
    for (let i = 0; i < PERSO_SLOTS; i++) {
      const info = persoAnimal(i);
      const used = new Set(S.perso.slots.filter((k, j) => j !== i && k));
      let opts = '<option value="">— Enclos vide —</option>';
      for (const Zd of ownedZoos()) {
        const items = col.filter(c => c.Zd === Zd);
        if (!items.length) continue;
        opts += `<optgroup label="${Zd.name}">` + items.map(c =>
          `<option value="${c.key}"${used.has(c.key) ? ' disabled' : ''}${info && c.key === S.perso.slots[i] ? ' selected' : ''}>${c.a.name}</option>`).join('') + '</optgroup>';
      }
      const card = document.createElement('div');
      card.className = 'card perso-slot';
      card.id = 'perso-' + i;
      card.innerHTML = `
        <div class="card-row">
          <span class="ue">${info ? info.a.emoji : '＋'}</span>
          <div class="ut"><div class="un">Enclos ${i + 1}</div><select${col.length ? '' : ' disabled'}>${opts}</select></div>
        </div>`;
      card.querySelector('select').addEventListener('change', e => {
        S.perso.slots[i] = e.target.value || null;
        renderPersoList();
        if (inPerso) buildCarousel(i);
        save();
      });
      els.persoList.appendChild(card);
    }
  }

  // ================= VIP (bonus aléatoire) =================
  let vipNext = rand(40, 90), vipEl = null;
  function spawnVip() {
    vipNext = rand(60, 150);
    const r = els.zoo.getBoundingClientRect();
    vipEl = document.createElement('button');
    vipEl.className = 'vip';
    vipEl.setAttribute('aria-label', 'Visiteur VIP');
    vipEl.innerHTML = `⭐<small>VIP</small>`;
    vipEl.style.left = (r.left + rand(20, Math.max(30, r.width - 90))) + 'px';
    vipEl.style.top = (r.top + rand(120, Math.max(130, r.height - 90))) + 'px';
    const me = vipEl;
    me.addEventListener('click', e => {
      S.vips++;
      const p = eventPoint(e, me);
      if (Math.random() < 0.5) {
        const g = Math.max(30 * Z.ticket, incomePerSec(Z, z, false) * 90);
        z.money += g; z.total += g;
        floatText(p.x, p.y, '+' + fmtMoney(g) + ' €');
        toast(`Un VIP a adoré ton zoo et laisse un pourboire : +${fmtMoney(g)} €`);
      } else {
        boostUntil = performance.now() + 30000;
        floatText(p.x, p.y, 'x3');
        toast('Un influenceur parle de ton zoo : visiteurs x3 pendant 30 s !');
      }
      me.remove(); vipEl = null;
      updateUI();
    });
    document.body.appendChild(me);
    setTimeout(() => { if (vipEl === me) { me.remove(); vipEl = null; } }, 12000);
  }

  // ================= Interface =================
  function updateUI() {
    els.stats.hidden = inPerso;
    els.persoStats.hidden = !inPerso;
    const nCol = collection().length;
    if (inPerso) {
      setText(els.pCol, String(nCol));
      setText(els.pShown, `${persoShown()}/${PERSO_SLOTS}`);
    }
    const pcount = $('persoCount');
    if (pcount) setText(pcount, `${nCol} espèce(s) dans ta collection`);
    setText(els.money, fmtMoney(z.money));
    const vps = visitorsPerSec(Z, z, true);
    setText(els.vps, fmt(vps));
    setText(els.ips, fmtMoney(vps * spend(Z, z)));
    setText(els.clickValue, '+' + fmtMoney(clickValue()) + ' € par billet');

    const boostLeft = (boostUntil - performance.now()) / 1000;
    els.boost.hidden = boostLeft <= 0;
    if (boostLeft > 0) setText(els.boostTime, String(Math.ceil(boostLeft)));

    let canBuild = false;
    for (const id in encEls) {
      const e = encEls[id], a = e.a;
      if (e.kind === 'build') {
        const poor = z.money < a.build;
        canBuild = !poor;
        e.buy.classList.toggle('poor', poor);
        if (cells[a.id]) cells[a.id].el.classList.toggle('poor', poor);
        continue;
      }
      const count = z.enc[a.id].count;
      const nm = nextMilestone(count);
      const prev = [...MILESTONES].reverse().find(m => count >= m) || 0;
      setText(e.ud, `${fmt(encVisitors(a, z))} visiteurs/s · ${nm ? 'bonus x2 à ' + nm : 'bonus max'}`);
      e.bar.style.width = nm ? ((count - prev) / (nm - prev) * 100).toFixed(1) + '%' : '100%';
      const { k, cost, full } = bulk(a);
      setText(e.lv, `×${count}/${MAX_ANIMALS}`);
      if (full) {
        setText(e.buy, 'Complet ✓');
        e.buy.className = 'btn ghost buy';
      } else {
        setText(e.buy, `Adopter ${k > 1 ? k + ' ' : ''}· ${fmtMoney(cost)} €`);
        e.buy.className = 'btn buy' + (z.money < cost ? ' poor' : '');
      }
      if (cells[a.id] && cells[a.id].cnt) setText(cells[a.id].cnt, full ? ' ✓' : ' ' + count);
    }
    document.querySelector('.tab[data-tab="enclos"]').classList.toggle('dot', canBuild);

    let anyAffordable = false;
    for (const u of UPGRADES) {
      const e = upEls[u.id];
      if (!e) continue;
      const maxed = isMaxed(u);
      const cost = upCost(u);
      const poor = !maxed && z.money < cost;
      if (!maxed && !poor) anyAffordable = true;
      e.b.classList.toggle('poor', poor);
      e.b.classList.toggle('maxed', maxed);
      setText(e.lv, lvl(z, u.id) ? `niv. ${lvl(z, u.id)}/${u.max}` : '');
      setText(e.uf, lvl(z, u.id) ? u.effect(z) : '');
      setText(e.uc, maxed ? 'MAX' : fmtMoney(cost) + ' €');
    }
    document.querySelector('.tab[data-tab="upgrades"]').classList.toggle('dot', anyAffordable);

    let canOpen = false;
    for (const id in zooEls) {
      const e = zooEls[id], Zd = ZOO[id];
      if (e.owned) {
        const zs = S.zoos[id];
        setText(e.money, `${fmtMoney(zs.money)} € · ${fmtMoney(incomePerSec(Zd, zs, Zd === Z))} €/s`);
        const full = Zd.animals.filter(a => zs.enc[a.id].count >= MAX_ANIMALS).length;
        const done = isComplete(Zd, zs);
        setText(e.trophy, Zd.infinite ? `${Zd.animals.length} enclos · ${full} complet(s) · sans fin`
          : done ? '🏆 Zoo terminé' : `Enclos complets : ${full}/${Zd.animals.length}`);
        e.trophy.classList.toggle('done', done);
      } else {
        const poor = z.money < Zd.unlock;
        canOpen = !poor;
        e.btn.classList.toggle('poor', poor);
      }
    }
    document.querySelector('.tab[data-tab="zoos"]').classList.toggle('dot', canOpen);
    setText(els.renown, ownedZoos().length > 1
      ? `Renommée : +${Math.round((renown() - 1) * 100)} % de revenus dans tous tes zoos (🏆 ${trophies()}/${FINITE.length}). Chaque zoo continue de gagner de l'argent même quand tu n'y es pas.`
      : `Ouvre de nouveaux zoos aux quatre coins du monde. Chaque nouveau zoo est plus difficile, mais augmente ta renommée : +${RENOWN_PER_ZOO * 100} % de revenus partout. Remplis tous les enclos d'un zoo (${MAX_ANIMALS} animaux chacun) pour gagner un trophée 🏆 : +${TROPHY_BONUS * 100} % de plus.`);
  }

  function renderAll() {
    applyTheme();
    els.persoPanel.hidden = !inPerso;
    els.realPanel.hidden = inPerso;
    buildMap();
    renderPersoList();
    renderEncList();
    renderUpgrades();
    renderZooList();
    updateUI();
    if (inPerso && activeTab === 'upgrades') openTab('enclos');
  }

  // Onglets (sur mobile : panneau repliable)
  let activeTab = 'enclos';
  function openTab(name, focusId) {
    activeTab = name;
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x.dataset.tab === name));
    document.querySelectorAll('.tab-content').forEach(x => x.classList.toggle('on', x.dataset.tab === name));
    els.panel.classList.add('open');
    updateUI();
    if (focusId) {
      const el = $(focusId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        restartAnim(el, 'flash');
      }
    }
  }
  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => {
      if (isMobile() && els.panel.classList.contains('open') && activeTab === t.dataset.tab) {
        els.panel.classList.remove('open');
        return;
      }
      openTab(t.dataset.tab);
    });
  });

  // Achat x1 / x10 / Max
  document.querySelectorAll('.buybar button').forEach(b => {
    b.addEventListener('click', () => {
      buyMult = b.dataset.mult === 'max' ? 'max' : Number(b.dataset.mult);
      document.querySelectorAll('.buybar button').forEach(x => x.classList.toggle('on', x === b));
      updateUI();
    });
  });

  // Options
  function rename() {
    const cur = inPerso ? S.perso : z;
    const n = prompt('Comment s\'appelle ce zoo ?', cur.name);
    if (n && n.trim()) {
      cur.name = n.trim().slice(0, 30);
      applyTheme();
      renderZooList();
      save();
    }
  }
  $('zooName').addEventListener('click', rename);
  $('renameBtn').addEventListener('click', rename);
  $('saveNow').addEventListener('click', () => { save(); toast('Partie sauvegardée !'); });
  $('exportBtn').addEventListener('click', async () => {
    save();
    const ta = $('saveCode');
    ta.value = encodeSave();
    ta.select();
    try { await navigator.clipboard.writeText(ta.value); toast('Code copié dans le presse-papiers !'); }
    catch { toast('Code généré : copie-le depuis la zone de texte.'); }
  });
  $('importBtn').addEventListener('click', () => {
    const code = $('saveCode').value;
    if (!code.trim()) { toast('Colle d\'abord un code de sauvegarde'); return; }
    try {
      applySave(decodeSave(code));
      save();
      renderAll();
      toast('Sauvegarde importée !');
    } catch (e) {
      toast('Ce code ne semble pas valide.');
    }
  });
  $('resetBtn').addEventListener('click', () => {
    if (!confirm('Tout recommencer ? Tous tes zoos seront perdus.')) return;
    S = defaultState();
    rebuildInfinite();
    setActive('ferme');
    save();
    renderAll();
    toast('Une nouvelle aventure commence !');
  });

  // Recalcul de la carte quand la fenêtre change de taille
  let resizeTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!G) return;
      const w = els.mapScroll.clientWidth, h = els.mapScroll.clientHeight;
      const heightMatters = !isMobile() && Math.abs(h - G.h) > 40;
      if (Math.abs(w - G.w) > 2 || heightMatters) buildMap();
    }, 150);
  }).observe(els.zoo);

  // ================= Boucle de jeu =================
  // Tous les zoos ouverts gagnent de l'argent en même temps.
  function gainAll(sec, rate) {
    let g = 0, v = 0;
    for (const Zd of ownedZoos()) {
      const zs = S.zoos[Zd.id];
      const vps = visitorsPerSec(Zd, zs, false) * rate;
      const earn = vps * spend(Zd, zs) * sec;
      zs.money += earn; zs.total += earn; zs.visitors += vps * sec;
      g += earn; v += vps * sec;
    }
    return { g, v };
  }

  let lastWall = Date.now(), visAcc = 0, uiAcc = 0;
  function frame() {
    const now = Date.now();
    let dt = (now - lastWall) / 1000;
    lastWall = now;
    if (dt > 5) {
      // onglet en arrière-plan : on rattrape le temps perdu
      const before = z.money;
      gainAll(Math.min(dt, OFFLINE_MAX), 1);
      if (z.money > before) toast(`Pendant ta pause : +${fmtMoney(z.money - before)} €`);
      dt = 0;
    }
    dt = Math.min(dt, 1);
    for (const Zd of ownedZoos()) {
      const zs = S.zoos[Zd.id];
      const vps = visitorsPerSec(Zd, zs, Zd === Z);
      const earn = vps * spend(Zd, zs) * dt;
      zs.money += earn; zs.total += earn; zs.visitors += vps * dt;
      if (Zd === Z && !inPerso) visAcc = Math.min(visAcc + vps * dt, 3);
    }
    S.played += dt;

    if (visAcc >= 1) { visAcc -= 1; spawnWalker(false); }
    updateWalkers(dt);
    updateTrain(dt);

    vipNext -= dt;
    if (vipNext <= 0 && !vipEl && !inPerso) spawnVip();

    uiAcc += dt;
    if (uiAcc >= 0.1) { uiAcc = 0; updateUI(); }
    requestAnimationFrame(frame);
  }

  // ================= Démarrage =================
  const hadSave = load();
  if (hadSave) {
    const away = (Date.now() - S.last) / 1000;
    if (away > 60) {
      const sec = Math.min(away, OFFLINE_MAX);
      const { g, v } = gainAll(sec, OFFLINE_RATE);
      if (g > 0) {
        showModal(`<div class="big">🌙</div><h2>Bon retour !</h2>
          <p>Pendant ton absence (${fmtTime(sec)}), <b>${fmt(v)} visiteurs</b> sont venus voir tes animaux.</p>
          <p>Tes zoos ont gagné <b>${fmtMoney(g)} €</b> !</p>`);
      }
    }
  } else {
    showModal(`<div class="big">🐇 🦒 🐧</div><h2>Bienvenue !</h2>
      <p>Tout commence dans une petite ferme. Clique sur le <b>guichet</b> pour vendre des billets.</p>
      <p>Adopte des animaux et construis des enclos depuis l'onglet <b>Enclos</b>, puis ouvre de nouveaux zoos dans le monde entier !</p>`);
    $('modalOk').textContent = 'C\'est parti !';
    $('modalOk').addEventListener('click', () => { $('modalOk').textContent = 'Super !'; }, { once: true });
  }

  renderAll();
  save();
  setInterval(save, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  addEventListener('pagehide', save);
  addEventListener('beforeunload', save);
  requestAnimationFrame(frame);
})();
