/*
  World of Darkness: Sorcerer (hedge magicians).

  Where the data comes from: World of Darkness: Sorcerer (WoDS), read with OCR and
  checked against the page images for the creation outline, costs, Merits and Flaws.
  - Creation (p. 74): Attributes 6/4/3, Abilities 11/7/4, Backgrounds 5,
    magical Paths 5, Rituals 3, Willpower 5, 21 freebies, Flaws up to 7 (p. 66).
  - One Path, the primary, must be higher than all the others (p. 84).
  - Ability list: the book's own character sheet (templates, Chapter Five).
  - Societies and their Preferred Paths: Chapter Two.
  - Archetypes, Backgrounds, Merits and Flaws: Chapter Three and the p. 74–75 summary.
  - Rituals: 3 points each, no higher than the Path's level; Ephemera's list (p. 101)
    and the counterspells (p. 86). Other Paths' Rituals are typed in by the player.
  - Freebie costs (p. 74): Attribute 5, Ability 2, Background 1, Willpower 2,
    Path 7, Ritual 3. The printed table lists Backgrounds twice (2 and 1); 1 is used.
  - Experience (p. 74): new Ability 3, Knowledge × 1, Talent/Skill × 2, Attribute × 4,
    Willpower × 1, Path × 7, new Path 7, Ritual 3.
*/
(function () {
  const R = WOD.random;
  const F = WOD.fera;

  const ABILITIES = {
    Talents: ["Alertness", "Athletics", "Awareness", "Brawl", "Dodge", "Expression", "Instruction", "Intuition", "Intimidation", "Streetwise", "Subterfuge"],
    Skills: ["Animal Ken", "Drive", "Etiquette", "Firearms", "Leadership", "Meditation", "Melee", "Research", "Stealth", "Survival", "Technology"],
    Knowledges: ["Computer", "Cosmology", "Culture", "Enigmas", "Investigation", "Law", "Linguistics", "Lore", "Medicine", "Occult", "Science"],
  };
  const BACKGROUNDS = ["Allies", "Arcane", "Contacts", "Familiar", "Influence", "Library", "Mentor", "Relic", "Resources", "Sanctuary", "Status"];
  const ARCHETYPES = [...F.ARCHETYPES, "Crackerjack", "Renunciate", "Sage", "Sensualist", "Supplicant", "Theorist"].sort();

  const SBW_M = "Summoning, Binding and Warding (Material)";
  const SBW_D = "Summoning, Binding and Warding (Daimonic)";
  const PATHS = ["Alchemy", "Conjuration", "Conveyance", "Cursing", "Divination", "Enchantment", "Ephemera", "Fascination", "Healing", "Hellfire", "Herbalism/Brewing", "Shadows", "Shapeshifting", SBW_M, SBW_D, "Weathercraft"];
  const pathMax = (p) => (p.startsWith("Summoning") ? 5 : 6); // Summoning has five levels, the rest six

  // Preferred Paths and typical concepts (Chapter Two). weight = how often random picks it.
  const SOCIETIES = {
    "Ancient Order of the Aeon Rite": { w: 3, paths: ["Enchantment", "Ephemera", SBW_D], concepts: ["Antiquarian", "Linguist", "Occult scholar", "Professor", "Dilettante", "Social worker"], attr: "Mental" },
    Balamob: { w: 3, paths: ["Divination", "Ephemera", "Herbalism/Brewing", "Shapeshifting"], concepts: ["Environmentalist", "Activist", "Smuggler", "Farmer", "Anthropologist", "Village wise woman", "Revolutionary"], attr: "Physical" },
    "Nephite Priesthood": { w: 2, paths: ["Divination", "Enchantment", "Healing", "Hellfire", SBW_D, "Weathercraft"], concepts: ["Evangelist", "Survivalist", "Missionary", "Archeologist", "Separatist", "Drifter"], menOnly: true },
    "Thal'hun": { w: 3, paths: ["Conjuration", "Healing", "Hellfire", SBW_M, SBW_D, "Weathercraft"], concepts: ["Sound engineer", "Linguist", "Physicist", "New Ager", "Astronomer", "Inventor", "Idealist"], attr: "Mental" },
    Uzoma: { w: 3, paths: ["Divination", "Ephemera", "Fascination", "Healing", "Herbalism/Brewing", "Weathercraft"], concepts: ["Tribal healer", "Human rights activist", "Militant", "Farmer", "Anthropologist", "Teacher", "Soldier"], attr: "Social" },
    "Asatru Futhark": { w: 1, paths: ["Divination", "Enchantment", "Hellfire", "Shadows"] },
    "Dozen Priests of the Pythian Order": { w: 1, paths: ["Divination", "Fascination", SBW_D] },
    Fenian: { w: 1, paths: ["Fascination", "Shapeshifting", "Weathercraft"], note: "Fenian must have an affinity for Shapeshifting." },
    "Mogen Ha Chav": { w: 1, paths: ["Divination", "Healing", SBW_M, SBW_D, "Weathercraft"] },
    "Seven Thunders": { w: 1, paths: ["Healing", "Hellfire"], note: "The Seven Thunders also wield True Faith." },
    "Dreamers of the Silver Portal": { w: 1, paths: ["Conveyance", "Ephemera", "Fascination", "Healing"] },
    "None (solitary)": { w: 4, paths: PATHS },
    // The owner's own addition (not in the book): no society, taught one-on-one by a mentor.
    Vagabond: { w: 3, paths: PATHS, mentor: true, note: "Vagabond (house addition, not from the book): never joined a society; learned the Paths from a mentor, so any Paths and Rituals are open. Takes at least 1 dot of the Mentor Background." },
  };
  const SOCIETY_NAMES = Object.keys(SOCIETIES);
  // Concept list from the p. 75 summary, for anyone without a society list.
  const CONCEPTS = ["Cop", "Detective", "Professor", "Dancer", "Painter", "Busker", "Conspiracy theorist", "Fake psychic", "Eccentric millionaire", "Cultist", "Monk", "Priest", "Recluse", "Antiquarian", "Mystery seeker", "Neo-pagan", "Martial artist", "Ancestral witch", "Parapsychologist", "Drifter", "Street poet", "Metaphysician", "Goth", "Hippie", "Teacher", "Lorekeeper", "Spiritualist", "Shaman", "Mad genius"];

  // Rituals: "Name (Path Level)". Counterspells work with any Path.
  const COUNTERS = ["Normal", "Unweaving", "Warding"].flatMap((k) => [`Counterspell vs. magic: ${k}`, `Counterspell vs. spirit powers: ${k}`]);
  const EPHEMERA = { 1: ["Call Ghost", "Ward", "Forbiddence"], 2: ["See Ghost", "Call Naturae", "See Naturae", "Seal", "Banishment"], 3: ["Gossip", "Dolor"], 4: ["Grasp", "Command", "Deny the Veil (Shadowlands)", "Deny the Veil (Penumbra)"], 5: ["Distant Call"] };
  const ritualLabel = (name, path, lvl) => `${name} (${path} ${lvl})`;
  const RITUAL_OPTIONS = [
    { group: "Counterspells (any Path)", options: COUNTERS },
    { group: "Ephemera", options: Object.entries(EPHEMERA).flatMap(([l, ns]) => ns.map((n) => ritualLabel(n, "Ephemera", l))) },
  ];
  const ritualNeed = (label) => {
    const m = String(label).match(/\(([^()]+(?:\([^()]*\))?) (\d)\)$/);
    return m ? { path: m[1], level: Number(m[2]) } : null;
  };

  const BOOKS = { WoDS: "World of Darkness: Sorcerer" };
  const MF = {
    merits: [
      ["Light Sleeper", 1, "WoDS"], ["Loyalty", 1, "WoDS"], ["Soothing Voice", 1, "WoDS"],
      ["Burning Aura", 2, "WoDS"], ["Hideaway", 2, "WoDS"],
      ["Clear Sighted", 3, "WoDS"], ["Faerie Companion", 3, "WoDS"], ["Lucky", 3, "WoDS"], ["Nightsight", 3, "WoDS"], ["“Special Friend”", 3, "WoDS"], ["Unbondable", 3, "WoDS"],
      ["Fae Blood", 4, "WoDS"], ["Iron Will", 4, "WoDS"], ["Precognition", 4, "WoDS"], ["Prophetic Ability", 4, "WoDS"], ["Shapechanger Kin", 4, "WoDS"],
      ["“Immortal”", 5, "WoDS"], ["“Immortal” (can rise from death)", 7, "WoDS"], ["Ghoul", 5, "WoDS"], ["Path Natural", 5, "WoDS"], ["Spirit Guide", 5, "WoDS"], ["Totem", 5, "WoDS"],
    ],
    flaws: [
      ["Compulsive Speech", "1-2", "WoDS"], ["Echoes", "1-5", "WoDS"], ["Rival", "1-5", "WoDS"], ["Supernatural Enemy", "1-5", "WoDS"],
      ["Hero Worship", 1, "WoDS"], ["Isolated Upbringing", 1, "WoDS"], ["Offensive to Animals", 1, "WoDS"],
      ["Otherworldly Taint", 2, "WoDS"], ["Aging", 3, "WoDS"],
      ["Gesa (unlikely to be broken)", 3, "WoDS"], ["Gesa (likely to be broken)", 5, "WoDS"], ["Gesa (easily broken)", 7, "WoDS"],
      ["Bound", 5, "WoDS"], ["Path Inept", 5, "WoDS"],
    ],
  };
  // Left to the player and Storyteller rather than rolled at random.
  const NOT_RANDOM = ["Aging", "Ghoul", "“Immortal”", "“Immortal” (can rise from death)", "Path Natural", "Path Inept", "Unbondable", "Totem"];

  const NAMES = {
    female: ["Ada", "Brigid", "Celia", "Daphne", "Esme", "Freya", "Hazel", "Iris", "Juniper", "Lilith", "Maeve", "Nell", "Ophelia", "Rowan", "Sybil", "Tamsin", "Willa", "Zora"],
    male: ["Ambrose", "Basil", "Cyrus", "Desmond", "Edgar", "Gareth", "Ignatius", "Jasper", "Lucian", "Malachi", "Neville", "Osric", "Percival", "Quentin", "Rupert", "Simon", "Thaddeus", "Wendell"],
    last: ["Ashby", "Blackthorn", "Crowley", "Dee", "Elwood", "Fairweather", "Graves", "Hollis", "Kelley", "Lark", "Moorcock", "Nightingale", "Okafor", "Pennington", "Quill", "Ravenscroft", "Stroud", "Tolliver", "Vane", "Wyndham"],
  };
  const MOTIVATIONS = ["Knowledge for its own sake", "Power over a hostile world", "Faith in a higher calling", "Revenge", "Protecting family", "Curiosity after a strange experience", "A family tradition", "Escaping an ordinary life", "Healing others", "Fear of what's out there"];

  const COSTS = { Attribute: 5, Ability: 2, Background: 1, Willpower: 2, Path: 7 };
  const RITUAL_COST = 3;
  const COST_TEXT = "Costs: Attribute 5 · Ability 2 · Background 1 · Willpower 2 · Path 7 · Ritual 3 · Merits cost their points · Flaws give up to 7.";
  const XP_TEXT = "Attribute = current × 4, Talent or Skill = current × 2, Knowledge = current × 1, new Ability = 3, Willpower = current, Path = current × 7, new Path = 7, new Ritual = 3, Background = current × 3 (new: 3; not on the book's chart). Path Natural: ¾ of the cost (rounded down) for that Path; Path Inept: 1¼ (rounded up) — work these out by hand.";

  // Five Path dots, one Path (the primary) strictly highest.
  const SPLITS = { "5": 1, "4,1": 3, "3,2": 3, "3,1,1": 3, "2,1,1,1": 1 };

  function generate(opts) {
    const freebieTotal = Number.isFinite(opts.freebies) ? opts.freebies : 21;
    const society = SOCIETIES[opts.society] ? opts.society : R.weighted(Object.fromEntries(SOCIETY_NAMES.map((n) => [n, SOCIETIES[n].w])));
    const soc = SOCIETIES[society];
    const gender = soc.menOnly ? "Male" : F.pickGender(opts);
    const notes = [];
    if (soc.menOnly && opts.gender === "Female") notes.push("The Nephite Priesthood admits only men, so this character is male.");

    // Attributes 6/4/3 (societies lean toward one category), Abilities 11/7/4.
    let attrs, attrPriority;
    for (let i = 0; i < 6; i++) {
      ({ attrs, priority: attrPriority } = F.attributes([6, 4, 3]));
      if (!soc.attr || attrPriority[soc.attr] === "Primary" || R.chance(0.3)) break;
    }
    const { abil, priority: abilPriority } = F.abilities([], ABILITIES, [11, 7, 4]);
    // Cosmology can't go above 2 without a mage or Garou teacher: move the extra dot (keeps 11/7/4).
    while (abil.Cosmology > 2) {
      const to = R.pick(ABILITIES.Knowledges.filter((n) => n !== "Cosmology" && abil[n] < 3));
      if (!to) break;
      abil.Cosmology--;
      abil[to]++;
    }
    if (abil.Occult === 0) { const from = R.pick(ABILITIES.Knowledges.filter((n) => abil[n] > 0 && n !== "Occult")); if (from) { abil[from]--; abil.Occult = 1; } }
    const { bg } = F.backgrounds(BACKGROUNDS, [], soc.mentor ? { Mentor: R.int(1, 2) } : {});

    // Paths: 5 dots, the primary strictly highest, mostly from the society's Preferred Paths.
    const split = R.weighted(SPLITS).split(",").map(Number);
    const chosen = [];
    for (const n of split) {
      const pool = (R.chance(0.85) ? soc.paths : PATHS).filter((p) => !chosen.includes(p));
      chosen.push(R.pick(pool.length ? pool : PATHS.filter((p) => !chosen.includes(p))));
    }
    const paths = Object.fromEntries(chosen.map((p, i) => [p, split[i]]));
    for (const p of soc.paths) if (!(p in paths) && Object.keys(paths).length < 4) paths[p] = 0;

    const adv = { Willpower: 5 };
    const mf = F.meritsFlaws(MF, freebieTotal, (x) => !NOT_RANDOM.includes(x[0]), opts.meritsFlaws !== "No" && freebieTotal > 0);

    // Rituals: 3, usually a counterspell or two plus something for the Paths known.
    const rituals = [];
    const ritualOk = () => RITUAL_OPTIONS.flatMap((g) => g.options).filter((o) => {
      if (rituals.includes(o)) return false;
      const need = ritualNeed(o);
      return !need || (paths[need.path] || 0) >= need.level;
    });
    const takeRitual = () => { const o = R.pick(ritualOk()); if (o) rituals.push(o); return !!o; };
    for (let i = 0; i < 3; i++) takeRitual();

    // Freebies.
    const spent = [];
    let left = mf.freebies;
    const top = () => Math.max(...Object.values(paths));
    const primary = () => Object.keys(paths).find((p) => paths[p] === top());
    const canBuy = {
      Attribute: () => Object.keys(attrs).filter((n) => attrs[n] < 5),
      Ability: () => Object.keys(abil).filter((n) => abil[n] < 5 && !(n === "Cosmology" && abil[n] >= 2)),
      Background: () => BACKGROUNDS.filter((n) => bg[n] < 5),
      Willpower: () => (adv.Willpower < 10 ? ["Willpower"] : []),
      // The primary can rise (to 5); any other only while it stays below the primary.
      Path: () => Object.keys(paths).filter((p) => (p === primary() ? paths[p] < Math.min(5, pathMax(p)) : paths[p] + 1 < top())),
      Ritual: () => ritualOk().slice(0, 1),
    };
    const costOf = (kind) => (kind === "Ritual" ? RITUAL_COST : COSTS[kind]);
    const weights = { Ability: 4, Background: 3, Attribute: 2, Willpower: 1, Path: 2, Ritual: 1 };
    while (left > 0) {
      const w = {};
      for (const [kind, x] of Object.entries(weights)) if (costOf(kind) <= left && canBuy[kind]().length) w[kind] = x;
      if (!Object.keys(w).length) break;
      const kind = R.weighted(w);
      let name;
      if (kind === "Ritual") { takeRitual(); name = "Extra Ritual"; }
      else {
        name = R.pick(canBuy[kind]());
        if (kind === "Attribute") attrs[name]++;
        else if (kind === "Ability") abil[name]++;
        else if (kind === "Background") bg[name]++;
        else if (kind === "Path") paths[name]++;
        else adv[kind]++;
      }
      left -= costOf(kind);
      const row = spent.find((x) => x.name === name);
      if (row) { row.n++; row.cost += costOf(kind); } else spent.push({ name, n: 1, cost: costOf(kind) });
    }
    if (left > 0) notes.push(`${F.pts(left)} of freebie points left over: everything that could be raised is already at maximum.`);

    const name = `${F.firstName(NAMES, gender)} ${R.pick(NAMES.last)}`;
    const toItems = (obj, keys, max) => keys.map((n) => [n, obj[n], max]);
    const flawPts = mf.flaws.map((f) => f[1]).reduce((a, b) => a + b, 0);
    const meritPts = mf.merits.map((m) => m[1]).reduce((a, b) => a + b, 0);
    let freebieText = String(freebieTotal);
    if (flawPts) freebieText += ` + ${F.pts(flawPts)} from Flaws`;
    if (meritPts) freebieText += ` − ${F.pts(meritPts)} on Merits`;
    const pathOrder = Object.keys(paths).sort((a, b) => paths[b] - paths[a] || a.localeCompare(b));

    const c = {
      game: "World of Darkness: Sorcerer",
      name,
      header: [
        ["Name", name], ["Player", ""], ["Chronicle", ""],
        ["Nature", R.pick(ARCHETYPES), ARCHETYPES], ["Demeanor", R.pick(ARCHETYPES), ARCHETYPES], ["Concept", R.pick(soc.concepts || CONCEPTS)],
        ["Society", society], ["Gender", gender], ["Motivation", R.pick(MOTIVATIONS)],
        ["Primary Path", ""], ["Magic style", ""], ["Mentor", ""],
      ],
      sections: [
        { title: "Attributes", columns: Object.keys(F.ATTRIBUTES).map((cat) => ({ title: `${cat} (${attrPriority[cat]})`, items: toItems(attrs, F.ATTRIBUTES[cat], 5) })) },
        {
          title: "Abilities",
          columns: Object.keys(ABILITIES).map((cat) => ({
            title: `${cat} (${abilPriority[cat]})`,
            items: toItems(abil, ABILITIES[cat], 5),
            allowCustom: true,
            addLabel: `Add ${cat.replace(/s$/, "").toLowerCase()}`,
            customPrompt: cat === "Knowledges" ? "Name of the new knowledge (e.g. Hearth Wisdom, Mythology, Metaphysics: Alchemy, Lore: Vampires):" : `Name of the new ${cat.replace(/s$/, "").toLowerCase()} (e.g. ${cat === "Talents" ? "Dreamcraft, Fortune-Telling" : "Herbalism"}):`,
          })),
        },
        {
          title: "Advantages",
          columns: [
            { title: "Paths", items: pathOrder.map((p) => [p, paths[p], pathMax(p)]), removable: true, addOptions: PATHS, addMax: 6, addLabel: "Add Path" },
            { title: "Backgrounds", items: BACKGROUNDS.filter((n) => bg[n] > 0).map((n) => [n, bg[n], 5]), removable: true, addOptions: BACKGROUNDS, allowCustom: true, addLabel: "Add background", customPrompt: "Name of the background:" },
            { title: "Rituals", list: rituals, listOptions: RITUAL_OPTIONS, allowCustom: true, addLabel: "Add Ritual", customPrompt: "Ritual name, then its Path and level in brackets, e.g. Summon Raven (Summoning, Binding and Warding (Material) 1):" },
          ],
        },
        {
          title: "Merits & Flaws",
          columns: [
            { title: "Merits", list: mf.merits.map(F.mfLabel), listOptions: F.groupByCost(MF.merits, ""), allowCustom: true, addLabel: "Add Merit", customPrompt: "Merit name and cost, e.g. Eidetic Memory (2 pts):" },
            { title: "Flaws", list: mf.flaws.map(F.mfLabel), listOptions: F.groupByCost(MF.flaws, ""), allowCustom: true, addLabel: "Add Flaw", customPrompt: "Flaw name and value, e.g. Nightmares (1 pt):" },
          ],
        },
        {
          title: "Willpower & Spellcasting",
          columns: [
            { title: "Willpower", items: [["Permanent", adv.Willpower, 10]], boxes: 10 },
            { title: "Casting", text: "Roll usually Intelligence + Occult; difficulty = level + 4. About one turn per level. A failed casting can be retried at +1 difficulty." },
            { title: "Counterspells", text: "Normal: Wits + Occult (diff. 8). Unweaving: Intelligence + Occult (diff. 8, needs 1 dot in the caster's Path). Warding: Wits + Occult (diff. 8)." },
          ],
        },
      ],
      table: null,
      panel: { title: "Sorcery", lines: [] },
      health: F.HEALTH,
      extras: [],
      freebies: { total: freebieText, spent: spent.map((x) => `${x.name} +${x.n} (${F.pts(x.cost)})`) },
      notes,
      sources: [...new Set([...mf.merits, ...mf.flaws].map((x) => x[2]))].map((b) => `${b} = ${BOOKS[b]}`),
      choices: { society, gender },
      choiceFields: { society: "Society", gender: "Gender" },
      build: {
        rank: 1, avoid: [], noBg: [], bgStart: {}, bgFree: 5, freeAbil: {}, keepGifts: [], giftHint: "", ownSources: [],
        costs: COSTS,
        attrPools: [6, 4, 3],
        abilPools: [11, 7, 4],
        advKinds: ["Willpower"],
        choiceAdv: [],
        archetypes: ARCHETYPES,
        pools: [
          { title: "Paths", column: "Paths", kind: "Path", size: 5, startAll: 0, fillCap: 3, max: 5, hint: `Five dots. One Path, the primary, must be higher than every other. ${society === "None (solitary)" || soc.mentor ? "Any Paths." : `${society} prefers: ${soc.paths.join(", ")}.`}` },
        ],
        listPools: [{ column: "Rituals", title: "Rituals", free: 3, cost: RITUAL_COST, xp: 3, hint: "Three free; more cost 3 freebie points each. A Ritual can't be above the level of its Path." }],
        xpAbil: { Knowledges: 1 },
        abilMax: { Cosmology: 2 },
        costText: COST_TEXT,
        xpText: XP_TEXT,
      },
    };
    recompute(c);
    return c;
  }

  // Primary Path, Ritual limits and the society notes follow the sheet.
  function recompute(c) {
    const cols = c.sections.flatMap((s) => s.columns);
    const col = (title) => cols.find((x) => x.title === title);
    const society = (c.choices && c.choices.society) || "None (solitary)";
    const soc = SOCIETIES[society] || SOCIETIES["None (solitary)"];
    const pathItems = col("Paths").items;
    for (const it of pathItems) it[2] = pathMax(it[0]);
    const rating = Object.fromEntries(pathItems.map((x) => [x[0], x[1]]));
    const top = Math.max(0, ...pathItems.map((x) => x[1]));
    const atTop = pathItems.filter((x) => x[1] === top && top > 0).map((x) => x[0]);
    c.header.find((h) => h[0] === "Primary Path")[1] = atTop.length === 1 ? atTop[0] : atTop.length ? "(tie: raise one Path)" : "";

    const warn = [];
    if (atTop.length > 1) warn.push(`Only one Path can be the highest (the primary); ${atTop.join(" and ")} are tied at ${top}.`);
    const rituals = col("Rituals");
    for (const r of rituals.list) {
      const need = ritualNeed(r);
      if (need && (rating[need.path] || 0) < need.level) warn.push(`${r.split(" (")[0]} needs ${need.path} ${need.level}.`);
    }
    const cos = c.sections[1].columns.flatMap((x) => x.items).find((x) => x[0] === "Cosmology");
    if (cos && cos[1] > 2) warn.push("Cosmology above 2 needs a mage or Garou teacher.");
    if (soc.menOnly && (c.header.find((h) => h[0] === "Gender") || [])[1] === "Female") warn.push("The Nephite Priesthood admits only men.");
    if (soc.mentor && !col("Backgrounds").items.some((x) => x[0] === "Mentor" && x[1] > 0)) warn.push("A Vagabond learned from a mentor: take at least 1 dot of Mentor.");
    if (c.build) {
      c.build.warnExtra = warn;
      const lp = (c.build.listPools || [])[0];
      if (lp) lp.fillFrom = RITUAL_OPTIONS.flatMap((g) => g.options).filter((o) => { const n = ritualNeed(o); return !n || (rating[n.path] || 0) >= n.level; });
    }

    const lines = [
      ["Society", society === "None (solitary)" ? "none: a solitary magician can study any Path" : soc.mentor ? "Vagabond: no society; taught by a mentor, so any Path or Ritual" : `${society}. Preferred Paths: ${soc.paths.join(", ")}.`],
    ];
    if (soc.note) lines.push(["Note", soc.note]);
    lines.push(["Paths", "No Path may be higher than the primary. Spells usually take Intelligence + Occult against level + 4."]);
    lines.push(["Rituals", "3 points (or 3 XP) each, only up to the level of their Path. Summoning, Binding and Warding needs a separate Ritual for each kind of creature and each of Ward, Summon, Minor/Major Binding and Dismiss."]);
    lines.push(["Hedge wizards", "can't soak aggravated damage, but are immune to the Delirium and don't count as Sleepers."]);
    c.panel.lines = lines;
  }

  // After "Fill the rest randomly": if Paths tie for highest, move a dot so one is primary.
  function afterFill(c) {
    const cols = c.sections.flatMap((s) => s.columns);
    // A Vagabond needs a Mentor: move one Background dot there if the fill skipped it.
    const soc = SOCIETIES[(c.choices || {}).society] || {};
    const bgs = cols.find((x) => x.title === "Backgrounds").items;
    if (soc.mentor && !bgs.some((x) => x[0] === "Mentor" && x[1] > 0)) {
      const from = R.pick(bgs.filter((x) => x[1] > 0));
      if (from) {
        from[1]--;
        const m = bgs.find((x) => x[0] === "Mentor");
        if (m) m[1] = 1; else bgs.push(["Mentor", 1, 5]);
      }
    }
    const items = cols.find((x) => x.title === "Paths").items;
    for (let guard = 0; guard < 10; guard++) {
      const top = Math.max(0, ...items.map((x) => x[1]));
      const tied = items.filter((x) => x[1] === top && top > 0);
      if (tied.length < 2) return;
      const [up, down] = R.shuffle(tied);
      if (up[1] >= up[2]) return;
      up[1]++;
      down[1]--;
    }
  }

  WOD.registerGame({
    id: "sorcerer",
    label: "Sorcerer (hedge magic)",
    options: [
      { id: "society", label: "Society", choices: SOCIETY_NAMES },
      { id: "gender", label: "Gender", choices: ["Female", "Male"] },
      { id: "freebies", label: "Freebie points", type: "number", min: 0, max: 500, default: 21 },
      { id: "meritsFlaws", label: "Merits & Flaws", choices: ["Random", "No"], default: "Random", random: false },
    ],
    generate,
    recompute,
    afterFill,
  });
})();
