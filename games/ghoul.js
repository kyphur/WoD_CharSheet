/*
  Ghouls (for Vampire: the Masquerade).

  Where the data comes from: Ghouls: Fatal Addiction (GFA), Chapter Three.
  - Creation: Attributes 6/4/3, Abilities 11/7/4 (max 3), 5 Backgrounds,
    Potence 1 + one other Discipline dot, Virtues 7 (5 on a Path of Enlightenment),
    21 freebies, Flaws up to 7.
  - Freebie costs: Discipline 10, Attribute 5, Ability 2, Virtue 2,
    Willpower 1, Humanity/Path 1, Background 1.
  - Experience chart, the three ghoul types, the four revenant families (their
    Disciplines, usual Paths and weaknesses), the new Abilities (Masquerade,
    Steward, Vampire Lore), the Domitor Background, the sponsor-generation
    Discipline table, and the ghoul Merits and Flaws.
  - Clans and their Disciplines are shared with vampire.js.
  - Weakness summaries are in our own words.
*/
(function () {
  const R = WOD.random;
  const F = WOD.fera;
  const V = window.VAMPIRE_DATA;

  const ABILITIES = {
    Talents: [...V.ABILITIES.Talents, "Masquerade"],
    Skills: [...V.ABILITIES.Skills],
    Knowledges: [...V.ABILITIES.Knowledges, "Steward", "Vampire Lore"],
  };
  // No Generation, Herd or Status for ghouls; Domitor is new (vassals only).
  const BACKGROUNDS = ["Allies", "Contacts", "Domitor", "Fame", "Influence", "Mentor", "Resources", "Retainers"];
  const DISCIPLINES = V.DISCIPLINES;
  const COMMON = ["Animalism", "Auspex", "Celerity", "Dominate", "Fortitude", "Obfuscate", "Presence"];
  const PHYSICAL = ["Celerity", "Fortitude", "Potence"];
  const HUMANE = ["Conscience", "Self-Control", "Courage"];
  const PATH_VIRTUES = ["Callousness", "Instincts", "Morale"];
  const CLAN_NAMES = Object.keys(V.CLANS);

  const PATHS = ["Path of Caine", "Path of Cathari", "Path of Death and the Soul", "Path of Evil Revelations", "Path of the Feral Heart", "Path of Harmony", "Path of Honorable Accord", "Path of Lilith", "Path of Night", "Path of Power and the Inner Voice"];
  const FAMILIES = {
    Bratovitch: {
      disc: ["Animalism", "Potence", "Vicissitude"],
      paths: Object.fromEntries(PATHS.map((p) => [p, 1])), // no one path rules the family
      weakness: "Hot-tempered: they frenzy as easily as Brujah do.",
      hint: "Usually primary Physical Attributes and Talents.",
    },
    Grimaldi: {
      disc: ["Celerity", "Dominate", "Fortitude"],
      paths: { "Path of Honorable Accord": 6, "Path of Harmony": 1, "Path of Caine": 1 },
      weakness: "Every Grimaldi is Blood Bound to a Sabbat bishop or archbishop.",
      hint: "Usually primary Mental Attributes and Skills.",
    },
    Obertus: {
      disc: ["Auspex", "Obfuscate", "Vicissitude"],
      paths: { "Path of Death and the Soul": 3, "Path of Harmony": 2, "Path of Honorable Accord": 2 },
      weakness: "Every Obertus has the Obsession or Perfection derangement, fixed on one goal at a time.",
      hint: "Almost always primary Mental Attributes and Knowledges.",
    },
    Zantosa: {
      disc: ["Auspex", "Presence", "Vicissitude"],
      paths: { "Path of Cathari": 8, "Path of Caine": 1 },
      weakness: "Easily hooked: after an intense pleasure they roll Willpower or become addicted to it.",
      hint: "Usually primary Social Attributes and Talents.",
    },
  };
  const TYPES = ["Vassal", "Independent", ...Object.keys(FAMILIES).map((f) => `Revenant: ${f}`)];
  const familyOf = (type) => (String(type).startsWith("Revenant: ") ? type.slice(10) : null);

  // Domitor Background -> [domitor's generation, highest Discipline level, optional rule's level].
  const DOMITOR = { 0: ["not known", 1, 1], 1: ["11th or higher", 1, 1], 2: ["9th–10th", 1, 2], 3: ["8th", 1, 3], 4: ["7th", 2, 3], 5: ["6th", 3, 4] };

  const BOOKS = { GFA: "Ghouls: Fatal Addiction" };
  const VM = "Vicissitude Modification: ";
  const MF = {
    merits: [
      ["Pale Aura", 1, "GFA"],
      [VM + "Circular Vision", 1, "GFA"],
      [VM + "Fangs", 1, "GFA"],
      [VM + "Digestive Modifications", 2, "GFA"],
      [VM + "Spurs", 2, "GFA"],
      ["Blood Flaw Immunity", 3, "GFA"],
      ["Benevolent Domitor", 3, "GFA", "Vassals"],
      [VM + "Carapace", 3, "GFA"],
      ["Kinfolk", 4, "GFA"],
      ["Supernatural Companion", 4, "GFA"],
      [VM + "Patagia", 4, "GFA"],
      ["True Gypsy", 5, "GFA"],
      ["Unbondable", 6, "GFA"],
      ["Virulent Strike", 7, "GFA"],
    ],
    flaws: [
      ["Artificially Aged", 2, "GFA", "Revenants"],
      ["Domitor Pariah", 2, "GFA", "Vassals"],
      ["Romantic Notions", 2, "GFA"],
      ["Vitae Sink", 3, "GFA"],
      ["Kinfolk", 4, "GFA"],
    ],
  };
  // Which ghouls the book allows (or suggests) for each Merit/Flaw when rolling at random.
  // Vicissitude Modifications and Virulent Strike are left to the player and Storyteller.
  function rollableFor(kind, bg) {
    return (x) => {
      const n = x[0];
      if (n.startsWith(VM) || n === "Virulent Strike") return false;
      if (n === "Benevolent Domitor") return kind === "vassal" && bg.Domitor > 0;
      if (n === "Domitor Pariah") return kind === "vassal";
      if (n === "Artificially Aged") return kind === "revenant";
      if (n === "Kinfolk") return kind !== "revenant";
      if (n === "True Gypsy") return kind !== "revenant";
      if (n === "Romantic Notions") return kind !== "independent";
      return true;
    };
  }

  const NAMES = {
    female: ["Abby", "Carmen", "Dana", "Elena", "Gwen", "Holly", "Irene", "Jolene", "Kara", "Lena", "Maggie", "Nina", "Paula", "Rita", "Sasha", "Tess", "Vera", "Wendy"],
    male: ["Benny", "Carl", "Danny", "Eddie", "Frank", "Gus", "Hank", "Ivan", "Jimmy", "Karl", "Leo", "Mitch", "Nick", "Otto", "Ray", "Sal", "Tony", "Walt"],
    last: ["Alvarez", "Baker", "Brennan", "Castillo", "Doyle", "Fischer", "Garza", "Hughes", "Jensen", "Kowalski", "Lambert", "Moreno", "Novak", "O'Hara", "Pruitt", "Reyes", "Schultz", "Tate", "Walsh", "Yates"],
  };
  const CONCEPTS = {
    vassal: ["Bodyguard", "Chauffeur", "Computer whiz", "Butler", "Day-time guard", "Diplomat", "Kept artist", "Companion", "Personal assistant", "Lawyer", "Accountant", "Mechanic"],
    independent: ["Vampire hunter", "Escaped servant", "Freelance tutor", "Daylight assassin", "Cultist", "Blood dealer", "Private eye", "Drifter"],
    revenant: ["Family heir", "Hunter", "Scholar", "Dilettante", "Fixer", "Hound breeder", "Socialite", "Black sheep"],
  };

  const COSTS = { Attribute: 5, Ability: 2, Discipline: 10, Background: 1, Virtue: 2, "Humanity / Path": 1, Willpower: 1 };
  const COST_TEXT = "Costs: Attribute 5 · Ability 2 · Discipline 10 · Background 1 · Virtue 2 · Humanity/Path 1 · Willpower 1 · Merits cost their points · Flaws give up to 7.";
  const XP_TEXT = "Attribute = current × 5, Ability = current × 2 (new: 3), own Discipline = current × 15, other Discipline = current × 25, new Discipline = 20, Virtue = current × 2, Humanity/Path = current × 2, Willpower = current, Background = current × 3 (new: 3, with the Storyteller's OK). Own Disciplines: a vassal's domitor's clan, a revenant's family, or Potence/Celerity/Fortitude for an independent. Tremere vassals: new Thaumaturgy path 20, path = current × 15.";

  const sum = (a, b) => a + b;

  // Everything that follows from the ghoul type and the domitor's clan.
  function typeInfo(type, clan) {
    const family = familyOf(type);
    const kind = family ? "revenant" : type === "Independent" ? "independent" : "vassal";
    const k = V.CLANS[clan];
    let own, allowed, pick;
    if (kind === "revenant") {
      own = FAMILIES[family].disc;
      allowed = ["Potence", ...own.filter((d) => d !== "Potence")]; // every ghoul has Potence 1
      pick = own.filter((d) => d !== "Potence");
    } else if (kind === "vassal") {
      own = k ? k.disc : [];
      allowed = own.length ? ["Potence", ...own.filter((d) => d !== "Potence")] : null; // Caitiff domitor: any
      pick = own.filter((d) => d !== "Potence");
      if (!pick.length) pick = COMMON;
    } else {
      own = PHYSICAL;
      allowed = null; // any, though the Storyteller may ask for a physical one
      pick = R.chance(0.6) ? ["Celerity", "Fortitude"] : COMMON;
    }
    const discItems = ["Potence", ...(allowed || PHYSICAL).filter((d) => d !== "Potence")];
    return { family, kind, own, allowed, pick, discItems, path: kind === "revenant" };
  }

  function generate(opts) {
    const freebieTotal = Number.isFinite(opts.freebies) ? opts.freebies : 21;
    const type = TYPES.includes(opts.type) ? opts.type : R.weighted({ Vassal: 6, Independent: 2, ...Object.fromEntries(Object.keys(FAMILIES).map((f) => [`Revenant: ${f}`, 1])) });
    const vassal = type === "Vassal";
    const clan = vassal ? (V.CLANS[opts.clan] ? opts.clan : R.weighted(Object.fromEntries(CLAN_NAMES.map((n) => [n, n === "Caitiff" || n.startsWith("Assamite") ? 1 : 3])))) : "—";
    const t = typeInfo(type, clan);
    const gender = F.pickGender(opts);
    const notes = [];

    const { attrs, priority: attrPriority } = F.attributes([6, 4, 3]);
    const avoid = t.kind === "revenant" ? ["Masquerade"] : [];
    const { abil, priority: abilPriority } = F.abilities(avoid, ABILITIES, [11, 7, 4]);

    // Backgrounds 5. Vassals rarely have Mentors or Retainers; only vassals have a Domitor.
    const noRandom = vassal ? ["Mentor", "Retainers"] : ["Domitor"];
    const { bg } = F.backgrounds(BACKGROUNDS, noRandom, vassal && R.chance(0.5) ? { Domitor: R.int(1, 2) } : {});

    // Disciplines: Potence 1 and one more dot.
    const disc = Object.fromEntries(t.discItems.map((d) => [d, 0]));
    disc.Potence = 1;
    const second = R.pick(t.pick);
    disc[second] = 1;
    const limit = vassal ? DOMITOR[Math.min(5, bg.Domitor)][1] : 1;

    // Virtues: each starts at 1, plus 7 dots (Humanity) or 5 (a Path).
    const vNames = t.path ? PATH_VIRTUES : HUMANE;
    const virt = Object.fromEntries(vNames.map((n) => [n, 1]));
    R.distribute(virt, vNames, t.path ? 5 : 7, 5);
    const moralMax = t.path ? 5 : 10;
    const adv = { "Humanity / Path": Math.min(moralMax, virt[vNames[0]] + virt[vNames[1]]), Willpower: virt[vNames[2]] };
    const morality = t.path ? R.weighted(FAMILIES[t.family].paths) : "Humanity";

    const mf = F.meritsFlaws(MF, freebieTotal, rollableFor(t.kind, bg), opts.meritsFlaws !== "No" && freebieTotal > 0);

    // Freebies.
    const spent = [];
    let left = mf.freebies;
    const bgOk = BACKGROUNDS.filter((n) => !noRandom.includes(n));
    const canBuy = {
      Attribute: () => Object.keys(attrs).filter((n) => attrs[n] < 5),
      Ability: () => Object.keys(abil).filter((n) => abil[n] < 5 && !avoid.includes(n)),
      Discipline: () => Object.keys(disc).filter((n) => disc[n] < limit),
      Background: () => bgOk.filter((n) => bg[n] < 5),
      // Only while the rating it feeds (Humanity/Path or Willpower) can still rise.
      Virtue: () => vNames.filter((n, i) => virt[n] < 5 && (i === 2 ? adv.Willpower < 10 : adv["Humanity / Path"] < moralMax)),
      "Humanity / Path": () => (adv["Humanity / Path"] < moralMax ? ["Humanity / Path"] : []),
      Willpower: () => (adv.Willpower < 10 ? ["Willpower"] : []),
    };
    const weights = { Ability: 4, Background: 3, Attribute: 2, Discipline: 1, Willpower: 2, "Humanity / Path": 1, Virtue: 1 };
    while (left > 0) {
      const w = {};
      for (const [kind, x] of Object.entries(weights)) if (COSTS[kind] <= left && canBuy[kind]().length) w[kind] = x;
      if (!Object.keys(w).length) break;
      const kind = R.weighted(w);
      const name = R.pick(canBuy[kind]());
      if (kind === "Attribute") attrs[name]++;
      else if (kind === "Ability") abil[name]++;
      else if (kind === "Discipline") disc[name]++;
      else if (kind === "Background") bg[name]++;
      else if (kind === "Virtue") {
        // As in Vampire: Humanity/Path and Willpower are worked out from the Virtues.
        virt[name]++;
        if (name === vNames[2]) adv.Willpower = Math.min(10, adv.Willpower + 1);
        else adv["Humanity / Path"] = Math.min(moralMax, adv["Humanity / Path"] + 1);
      } else adv[kind]++;
      left -= COSTS[kind];
      const row = spent.find((x) => x.name === name);
      if (row) { row.n++; row.cost += COSTS[kind]; } else spent.push({ name, n: 1, cost: COSTS[kind] });
    }
    if (left > 0) notes.push(`${F.pts(left)} of freebie points left over: everything that could be raised is already at maximum.`);

    // Blood: roll a die; independents halve it (rounding up).
    const roll = R.int(1, 10);
    const blood = t.kind === "independent" ? Math.ceil(roll / 2) : roll;

    const last = t.family || R.pick(NAMES.last);
    const name = `${F.firstName(NAMES, gender)} ${last}`;
    const toItems = (obj, keys, max) => keys.map((n) => [n, obj[n], max]);
    const flawPts = mf.flaws.map((f) => f[1]).reduce(sum, 0);
    const meritPts = mf.merits.map((m) => m[1]).reduce(sum, 0);
    let freebieText = String(freebieTotal);
    if (flawPts) freebieText += ` + ${F.pts(flawPts)} from Flaws`;
    if (meritPts) freebieText += ` − ${F.pts(meritPts)} on Merits`;

    const c = {
      game: "Ghouls (Vampire: the Masquerade)",
      name,
      header: [
        ["Name", name], ["Player", ""], ["Chronicle", ""],
        ["Nature", R.pick(F.ARCHETYPES)], ["Demeanor", R.pick(F.ARCHETYPES)], ["Concept", R.pick(CONCEPTS[t.kind])],
        ["Ghoul type", type], ["Domitor's clan", clan], ["Domitor", ""],
        ["Gender", gender], ["Morality", morality, t.path ? PATHS : ["Humanity"]], ["Haven", ""],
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
            customPrompt: `Name of the new ${cat.replace(/s$/, "").toLowerCase()}:`,
          })),
        },
        {
          title: "Advantages",
          columns: [
            { title: "Disciplines", items: Object.keys(disc).map((n) => [n, disc[n], 5]), removable: true, addOptions: DISCIPLINES, allowCustom: true, addLabel: "Add Discipline", customPrompt: "Name of the Discipline:" },
            { title: "Backgrounds", items: BACKGROUNDS.filter((n) => bg[n] > 0).map((n) => [n, bg[n], 5]), removable: true, addOptions: BACKGROUNDS, allowCustom: true, addLabel: "Add background", customPrompt: "Name of the background:" },
            { title: "Virtues", items: toItems(virt, vNames, 5) },
          ],
        },
        {
          title: "Merits & Flaws",
          columns: [
            { title: "Merits", list: mf.merits.map(F.mfLabel), listOptions: F.groupByCost(MF.merits, ""), allowCustom: true, addLabel: "Add Merit", customPrompt: "Merit name and cost, e.g. Eidetic Memory (2 pts):" },
            { title: "Flaws", list: mf.flaws.map(F.mfLabel), listOptions: F.groupByCost(MF.flaws, ""), allowCustom: true, addLabel: "Add Flaw", customPrompt: "Flaw name and value, e.g. Short Fuse (2 pts):" },
          ],
        },
        {
          title: "Humanity / Path, Willpower & Blood Pool",
          columns: [
            { title: "Humanity / Path", items: [["Rating", adv["Humanity / Path"], 10]] },
            { title: "Willpower", items: [["Permanent", adv.Willpower, 10]], boxes: 10 },
            { title: "Blood Pool", boxes: 10, text: t.kind === "revenant" ? `Starts with ${blood} (rolled); makes 1 a day` : `Starts with ${blood} (rolled${t.kind === "independent" ? ", halved" : ""})` },
          ],
        },
      ],
      table: null,
      panel: { title: "Ghoul & Blood", lines: [] },
      health: F.HEALTH,
      extras: [],
      freebies: { total: freebieText, spent: spent.map((x) => `${x.name} +${x.n} (${F.pts(x.cost)})`) },
      notes,
      sources: [...new Set([...mf.merits, ...mf.flaws].map((x) => x[2]))].map((b) => `${b} = ${BOOKS[b]}`),
      choices: { type, clan, gender },
      choiceFields: { type: "Ghoul type", clan: "Domitor's clan", gender: "Gender" },
      build: {
        rank: 1, avoid, noBg: vassal ? [] : ["Domitor"], bgStart: {}, bgFree: 5, freeAbil: {}, keepGifts: [], giftHint: "", ownSources: [],
        costs: COSTS,
        attrPools: [6, 4, 3],
        abilPools: [11, 7, 4],
        advKinds: ["Humanity / Path", "Willpower"],
        choiceAdv: [], // these come from the Virtues
        pools: [
          {
            title: "Disciplines", column: "Disciplines", kind: "Discipline", size: 1, start: { Potence: 1 }, startAll: 0, fillCap: 1, max: limit, allowed: t.allowed,
            hint: vassal
              ? `Potence 1 is free; add one dot in a Discipline your domitor knows${t.allowed ? ` (${t.allowed.filter((d) => d !== "Potence").join(", ")})` : ""}.`
              : t.kind === "revenant"
                ? `Potence 1 is free; add one dot in a ${t.family} family Discipline (${t.pick.join(", ")}).`
                : "Potence 1 is free; add one dot in any Discipline (the Storyteller may ask for Celerity or Fortitude).",
          },
          { title: "Virtues", column: "Virtues", kind: "Virtue", size: t.path ? 5 : 7, startAll: 1, fillCap: 5, hint: t.path ? "Each Virtue starts at 1. Path = Callousness + Instincts (5 at most); Willpower = Morale." : "Each Virtue starts at 1. Humanity = Conscience + Self-Control; Willpower = Courage." },
        ],
        attrStart: {},
        attrMax: {},
        clanDisciplines: t.own,
        caitiff: false,
        xpAttr: 5,
        xpDisc: { new: 20, own: 15, other: 25 },
        costText: COST_TEXT,
        xpText: XP_TEXT,
      },
    };
    recompute(c);
    return c;
  }

  // Keep the Virtues, Path, Discipline limit and the notes in step with the sheet.
  function recompute(c) {
    const cols = c.sections.flatMap((s) => s.columns);
    const col = (title) => cols.find((x) => x.title === title);
    const type = (c.choices && c.choices.type) || c.header.find((h) => h[0] === "Ghoul type")[1];
    const clan = (c.choices && c.choices.clan) || "—";
    const t = typeInfo(type, clan);
    const hdr = (label) => c.header.find((h) => h[0] === label);

    // Virtues: Conscience/Self-Control/Courage, or Callousness/Instincts/Morale on a Path.
    const want = t.path ? PATH_VIRTUES : HUMANE;
    const other = t.path ? HUMANE : PATH_VIRTUES;
    const vc = col("Virtues");
    const get = (n) => (vc.items.find((x) => x[0] === n) || [0, 0])[1];
    if (!(vc.items.length === 3 && want.every((n, i) => vc.items[i][0] === n))) vc.items = want.map((n, i) => [n, Math.max(1, get(n), get(other[i])), 5]);

    const moral = hdr("Morality");
    if (t.path) {
      moral[2] = PATHS;
      if (!moral[1] || moral[1] === "Humanity") moral[1] = Object.keys(FAMILIES[t.family].paths)[0];
    } else {
      moral[2] = ["Humanity"];
      if (PATHS.includes(moral[1]) || !moral[1]) moral[1] = "Humanity";
    }

    if (c.stage === "build") {
      const v = Object.fromEntries(vc.items.map((x) => [x[0], x[1]]));
      const base = { "Humanity / Path": Math.min(t.path ? 5 : 10, (v[want[0]] || 0) + (v[want[1]] || 0)), Willpower: v[want[2]] || 0 };
      for (const kind of ["Humanity / Path", "Willpower"]) {
        const it = col(kind).items[0];
        const old = c.build.adv[kind] ?? base[kind];
        it[1] = Math.max(0, Math.min(10, it[1] - old + base[kind]));
        c.build.adv[kind] = base[kind];
      }
    }

    // Discipline limit from the domitor's generation (Domitor Background).
    const domDots = Math.min(5, (col("Backgrounds").items.find((x) => x[0] === "Domitor") || [0, 0])[1]);
    const [domGen, limit, optLimit] = DOMITOR[t.kind === "vassal" ? domDots : 0];
    if (c.build && c.build.pools) c.build.pools[0].max = limit;

    const lines = [];
    if (t.kind === "vassal") {
      const k = V.CLANS[clan];
      lines.push(["Vassal", "Blood Bound to a domitor the Storyteller creates. The Domitor Background makes the master kinder and tells you their generation."]);
      lines.push(["Domitor's clan Disciplines", k && k.disc.length ? `${k.disc.join(", ")} (cheaper with experience)` : "none (Caitiff): no cost break"]);
      lines.push(["Domitor's generation", domDots ? `${domGen} (Domitor ${domDots})` : "not set: buy the Domitor Background to fix it"]);
      if (clan === "Tremere") lines.push(["Thaumaturgy", "only Tremere vassals can learn it; a new path costs 20 XP"]);
    } else if (t.kind === "independent") {
      lines.push(["Independent", "No master and no Blood Bond, but no steady supply either: the starting blood roll is halved, and vitae has to be won, bought or stolen."]);
      lines.push(["Cheaper with experience", "Potence, Celerity, Fortitude"]);
    } else {
      const f = FAMILIES[t.family];
      lines.push(["Revenant", "Born a ghoul into a Sabbat family. Makes its own weak vitae (1 point a day), which can't Bond or Embrace. The blood pool grows by 1 per century of age."]);
      lines.push(["Family Disciplines", `${f.disc.join(", ")} (cheaper with experience)`]);
      lines.push(["Family weakness (summary)", f.weakness]);
      lines.push(["Family style", f.hint]);
      lines.push(["Path", "a Path of Enlightenment can't start above 5"]);
    }
    lines.push(["Discipline levels", `ghouls usually can't go past Level ${limit}${t.kind === "vassal" && optLimit > limit ? ` (Level ${optLimit} if the Storyteller uses the optional rule)` : ""}; stronger blood from an older vampire raises the limit`]);
    if (t.kind !== "revenant") lines.push(["Blood", "10 at most; must drink vampire blood at least once a month or lose its powers"]);
    c.panel.lines = lines;
  }

  WOD.registerGame({
    id: "ghoul",
    label: "Ghouls (Vampire)",
    options: [
      { id: "type", label: "Ghoul type", choices: TYPES },
      { id: "clan", label: "Domitor's clan", choices: CLAN_NAMES, choicesFor: (ch) => (ch.type === "Vassal" ? CLAN_NAMES : ["—"]) },
      { id: "gender", label: "Gender", choices: ["Female", "Male"] },
      { id: "freebies", label: "Freebie points", type: "number", min: 0, max: 500, default: 21 },
      { id: "meritsFlaws", label: "Merits & Flaws", choices: ["Random", "No"], default: "Random", random: false },
    ],
    generate,
    recompute,
  });
})();
