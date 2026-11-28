/* Hover descriptions for Ghouls, summarized in our own words from Ghouls: Fatal Addiction. */
(function () {
  const VM = "Vicissitude Modification: ";
  const merits = {
    "Pale Aura": "Your aura looks like a vampire's; Kindred reading it assume you're one of them.",
    "Blood Flaw Immunity": "You don't pick up the clan weaknesses of the vampires whose blood you drink.",
    "Benevolent Domitor": "Needs the Domitor Background. Your master is genuinely fond of you and doesn't risk your life lightly.",
    Kinfolk: "Werewolf blood in your family and still on good terms with them; they help when they can. Usually for independents.",
    "Supernatural Companion": "A non-vampire supernatural friend (werewolf, ghost, mage...) who helps when they can.",
    "True Gypsy": "True Rom blood: you can learn Gypsy-only powers. Not for revenants.",
    Unbondable: "Vampire blood can never Blood Bond you.",
    "Virulent Strike": "One of your attacks does aggravated damage to supernatural creatures. Storyteller's approval needed.",
    [VM + "Circular Vision"]: "An eye moved to the back of your head: wider view, but poor depth perception. Requires the Monstrous Flaw.",
    [VM + "Fangs"]: "Sharpened teeth: you can bite, but lose 2 dice on Manipulation that isn't about scaring people.",
    [VM + "Digestive Modifications"]: "You can digest anything organic; +2 Stamina against swallowed poisons.",
    [VM + "Spurs"]: "Bone spurs to slash with (Strength + 2), hard to hide: −3 dice on Social rolls except intimidation.",
    [VM + "Carapace"]: "Bony plates: +2 soak dice. Requires the Monstrous Flaw.",
    [VM + "Patagia"]: "Skin flaps to glide on and hollow bones: −1 soak against blunt damage. Requires the Monstrous Flaw.",
  };
  const flaws = {
    "Artificially Aged": "Revenants: fleshcrafted to look adult while still immature. Frenzy comes easily; −1 die on subtle Social rolls.",
    "Domitor Pariah": "Your master is hated by the local Kindred; you'll be given more to do, and you're in danger if found out.",
    "Romantic Notions": "You think ghouldom is pure love. Your Willpower counts as 2 lower against your domitor's (or the Sabbat's) Dominate and Presence.",
    "Vitae Sink": "You burn through vitae: you must drink every two weeks instead of monthly, or lose your powers.",
    Kinfolk: "Werewolf family who see you as a threat and want you cured or dead. Not for revenants.",
  };
  const types = {
    Vassal: "Blood Bound to a vampire master who keeps them supplied with vitae. The usual kind of ghoul.",
    Independent: "No master. Gets vitae by bargaining, stealing or hunting vampires, and starts with less blood.",
    "Revenant: Bratovitch": "Brutal hunters and hound breeders who serve the Tzimisce; they frenzy as easily as Brujah.",
    "Revenant: Grimaldi": "The most human-seeming family; they cover up Sabbat activity in mortal society. Bound to Sabbat bishops.",
    "Revenant: Obertus": "Reclusive scholars chasing forbidden knowledge; each is obsessed with one goal at a time.",
    "Revenant: Zantosa": "Rich, decadent hedonists, easily addicted to the pleasures they chase.",
  };
  const morality = {
    Humanity: "Ordinary human morality; most ghouls keep it.",
    "Path of Caine": "Studying the vampire condition and Caine's legacy to rise above the Beast.",
    "Path of Cathari": "Indulging every desire; pleasure and excess as a way of life.",
    "Path of Death and the Soul": "Cold study of death and what lies beyond it.",
    "Path of Evil Revelations": "Infernalist service to dark powers. Rarely tolerated.",
    "Path of the Feral Heart": "Embracing the predator within, like an animal.",
    "Path of Harmony": "Balance with the natural order, including the need to feed.",
    "Path of Honorable Accord": "A code of honour, loyalty and keeping one's word.",
    "Path of Lilith": "Seeking enlightenment through pain, following Lilith's teachings.",
    "Path of Night": "Seeing oneself as a damned instrument of God's will, spreading fear.",
    "Path of Power and the Inner Voice": "Seizing power and command; the strong should rule.",
  };
  WOD.DESC.games.ghoul = { merit: merits, flaw: flaws, "header:Ghoul type": types, "header:Morality": morality };
})();
