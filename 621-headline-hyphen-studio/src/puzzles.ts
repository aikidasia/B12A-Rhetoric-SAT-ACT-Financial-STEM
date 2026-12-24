import type { HeadlinePuzzle } from './types';

export const EDITION_TITLES: Record<number, string> = {
  1: 'Edition I: Before vs. After',
  2: 'Edition II: The -ly Adverb Trap',
  3: 'Edition III: Ambiguity Masters',
};

export const PUZZLES: HeadlinePuzzle[] = [
  // ─── EDITION I: Compound Modifiers Before vs. After Nouns ───────────────
  {
    id: 'shark',
    edition: 1,
    editionTitle: EDITION_TITLES[1],
    headlineNumber: 1,
    words: ['A', 'man', 'eating', 'shark', 'spotted', 'off', 'pier'],
    slots: [
      {
        afterWordIndex: 1, // man _ eating
        initialHyphen: false,
        targetHyphen: true,
        ruleTag: 'before-noun',
        hintLabel: 'SNAP HYPHEN',
      },
      {
        afterWordIndex: 2, // eating _ shark
        initialHyphen: false,
        targetHyphen: false,
        ruleTag: 'before-noun',
        hintLabel: 'KEEP OPEN',
      },
    ],
    clearComicKey: 'comic_shark_clear',
    absurdComicKey: 'comic_shark_absurd',
    clearCaption: 'Clear: A ferocious shark that eats humans!',
    absurdCaption: 'Literal: A cheerful man dining on shark for lunch!',
    backfireHeadline: 'WAIT—A GUY IS EATING A SHARK?!',
    ruleSummary: 'Hyphenate compound modifiers BEFORE a noun ("man-eating shark"), never attach the hyphen to the noun itself.',
  },
  {
    id: 'author',
    edition: 1,
    editionTitle: EDITION_TITLES[1],
    headlineNumber: 2,
    words: ['The', 'famous', 'author', 'is', 'well', 'known'],
    slots: [
      {
        afterWordIndex: 4, // well _ known
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'after-noun',
        hintLabel: 'DETACH!',
      },
    ],
    clearComicKey: 'comic_author_clear',
    absurdComicKey: 'comic_author_absurd',
    clearCaption: 'Clear: A celebrated author greeting loyal readers!',
    absurdCaption: 'Backfire: Extra hyphen chains tangle the desk after the noun!',
    backfireHeadline: 'SNAGGED! NO HYPHEN AFTER THE NOUN!',
    ruleSummary: 'When a compound modifier comes AFTER the noun ("author is well known"), leave it open—no hyphen!',
  },
  {
    id: 'tower',
    edition: 1,
    editionTitle: EDITION_TITLES[1],
    headlineNumber: 3,
    words: ['City', 'unveils', 'twenty', 'story', 'glass', 'tower'],
    slots: [
      {
        afterWordIndex: 2, // twenty _ story
        initialHyphen: false,
        targetHyphen: true,
        ruleTag: 'before-noun',
        hintLabel: 'SNAP HYPHEN',
      },
    ],
    clearComicKey: 'comic_tower_clear',
    absurdComicKey: 'comic_tower_absurd',
    clearCaption: 'Clear: A gleaming 20-floor glass skyscraper!',
    absurdCaption: 'Literal: A wobbling stack of twenty fairy-tale storybooks!',
    backfireHeadline: 'WHOA—TWENTY STACKED STORYBOOKS?!',
    ruleSummary: 'Number + noun modifiers BEFORE a noun ("twenty-story tower") join with a hyphen to form one unit.',
  },

  // ─── EDITION II: The "-ly" Adverb Trap ──────────────────────────────────
  {
    id: 'chef',
    edition: 2,
    editionTitle: EDITION_TITLES[2],
    headlineNumber: 1,
    words: ['Local', 'diner', 'hires', 'highly', 'trained', 'chef'],
    slots: [
      {
        afterWordIndex: 3, // highly _ trained
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'ly-adverb',
        hintLabel: '-LY: DETACH!',
      },
    ],
    clearComicKey: 'comic_chef_clear',
    absurdComicKey: 'comic_chef_absurd',
    clearCaption: 'Clear: A skilled master chef tossing gourmet cuisine!',
    absurdCaption: 'Alarm: "-ly" hyphen puts a toy train on the chef\'s head!',
    backfireHeadline: '-LY ALARM! NEVER HYPHENATE -LY ADVERBS!',
    ruleSummary: 'Adverbs ending in "-ly" ("highly trained") are already unmistakably adverbs—NEVER hyphenate them!',
  },
  {
    id: 'museum',
    edition: 2,
    editionTitle: EDITION_TITLES[2],
    headlineNumber: 2,
    words: ['Museum', 'opens', 'brightly', 'lit', 'fossil', 'hall'],
    slots: [
      {
        afterWordIndex: 2, // brightly _ lit
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'ly-adverb',
        hintLabel: '-LY: DETACH!',
      },
    ],
    clearComicKey: 'comic_museum_clear',
    absurdComicKey: 'comic_museum_absurd',
    clearCaption: 'Clear: A sunlit museum gallery showcasing fossils!',
    absurdCaption: 'Alarm: Misplaced "-ly" hyphen overloads the spotlight!',
    backfireHeadline: 'FUSE BLOWN! DETACH THE -LY HYPHEN!',
    ruleSummary: '"Brightly" ends in "-ly", so "brightly lit hall" stays open with zero hyphen.',
  },
  {
    id: 'press',
    edition: 2,
    editionTitle: EDITION_TITLES[2],
    headlineNumber: 3,
    words: ['Editors', 'fix', 'poorly', 'written', 'front', 'page', 'draft'],
    slots: [
      {
        afterWordIndex: 2, // poorly _ written
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'ly-adverb',
        hintLabel: '-LY: DETACH!',
      },
      {
        afterWordIndex: 4, // front _ page
        initialHyphen: false,
        targetHyphen: true,
        ruleTag: 'before-noun',
        hintLabel: 'SNAP HYPHEN',
      },
    ],
    clearComicKey: 'comic_press_clear',
    absurdComicKey: 'comic_press_absurd',
    clearCaption: 'Clear: Crisp golden front-page editions rolling off the press!',
    absurdCaption: 'Backfire: Tangled draft ribbons jam the rotary press!',
    backfireHeadline: 'PRESS JAM! CHECK BOTH SLOTS!',
    ruleSummary: 'Drop the hyphen after "-ly" ("poorly written"), and snap one into the pre-noun modifier ("front-page draft").',
  },

  // ─── EDITION III: Ambiguity Masters ─────────────────────────────────────
  {
    id: 'owner',
    edition: 3,
    editionTitle: EDITION_TITLES[3],
    headlineNumber: 1,
    words: ['Mayor', 'honors', 'small', 'business', 'owner', 'today'],
    slots: [
      {
        afterWordIndex: 2, // small _ business
        initialHyphen: false,
        targetHyphen: true,
        ruleTag: 'before-noun',
        hintLabel: 'SNAP HYPHEN',
      },
      {
        afterWordIndex: 3, // business _ owner
        initialHyphen: false,
        targetHyphen: false,
        ruleTag: 'before-noun',
        hintLabel: 'KEEP OPEN',
      },
    ],
    clearComicKey: 'comic_owner_clear',
    absurdComicKey: 'comic_owner_absurd',
    clearCaption: 'Clear: A proud owner of a cozy neighborhood bakery!',
    absurdCaption: 'Literal: A tiny 6-inch businessman standing on a coffee mug!',
    backfireHeadline: 'WAIT—A TINY SIX-INCH BUSINESSMAN?!',
    ruleSummary: 'Hyphenate "small-business owner" so "small" modifies "business", not the height of the owner!',
  },
  {
    id: 'train',
    edition: 3,
    editionTitle: EDITION_TITLES[3],
    headlineNumber: 2,
    words: ['The', 'express', 'train', 'was', 'fast', 'moving', 'at', 'dawn'],
    slots: [
      {
        afterWordIndex: 4, // fast _ moving
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'after-noun',
        hintLabel: 'DETACH!',
      },
    ],
    clearComicKey: 'comic_train_clear',
    absurdComicKey: 'comic_train_absurd',
    clearCaption: 'Clear: A sleek express train gliding across the bridge!',
    absurdCaption: 'Backfire: A stray hyphen bar snags the locomotive tracks!',
    backfireHeadline: 'TRACK SNAG! MODIFIER FOLLOWS THE NOUN!',
    ruleSummary: '"Fast moving" comes AFTER the noun ("train"), so detach the hyphen.',
  },
  {
    id: 'champ',
    edition: 3,
    editionTitle: EDITION_TITLES[3],
    headlineNumber: 3,
    words: ['Fans', 'cheer', 'world', 'famous', 'newly', 'minted', 'champ'],
    slots: [
      {
        afterWordIndex: 2, // world _ famous
        initialHyphen: false,
        targetHyphen: true,
        ruleTag: 'before-noun',
        hintLabel: 'SNAP HYPHEN',
      },
      {
        afterWordIndex: 4, // newly _ minted
        initialHyphen: true,
        targetHyphen: false,
        ruleTag: 'ly-adverb',
        hintLabel: '-LY: DETACH!',
      },
    ],
    clearComicKey: 'comic_champ_clear',
    absurdComicKey: 'comic_champ_absurd',
    clearCaption: 'Clear: A celebrated new champion hoisting the gold trophy!',
    absurdCaption: 'Backfire: A mint-covered champ watches the globe roll away!',
    backfireHeadline: 'MINT CHAOS! CHECK BOTH MODIFIERS!',
    ruleSummary: 'Master combo: Hyphenate "world-famous" before the noun, and leave "-ly" adverb "newly minted" open!',
  },
];
