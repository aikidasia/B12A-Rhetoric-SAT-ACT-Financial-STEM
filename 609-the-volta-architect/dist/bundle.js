(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // src/levels.ts
  var POEM_BLUEPRINTS = [
    {
      id: "petrarchan",
      shortName: "I. Petrarchan",
      formName: "Petrarchan Sonnet",
      title: "The Cartographer's Lantern",
      schemeSummary: "ABBAABBA \xB7 CDECDE",
      meterNote: "10 syllables / line (Iambic Pentameter)",
      voltaLine: 9,
      voltaPrompt: "All structural tiles locked! Arm the Golden Volta Hinge and pin the exact line where doubt turns to resolve.",
      voltaSuccessNote: 'Volta pinned at Line 9! At the Sestet threshold, "Yet when I lift my lantern" pivots from fear of fog to steady inner resolve.',
      beforeVoltaHint: "Too early \u2014 this line still sits inside the Octave, accumulating the speaker's anxiety and confusion. Look where the Sestet begins.",
      afterVoltaHint: "The turn has already begun! Look slightly earlier to the exact opening line of the Sestet where the speaker's stance first pivots.",
      tensionStartLabel: "Octave: Doubt & Fog",
      tensionEndLabel: "Sestet: Inner Resolve",
      stanzas: [
        { name: "Octave (Problem)", schemeLabel: "A B B A \xB7 A B B A", startLine: 1, endLine: 8 },
        { name: "Sestet (Resolution)", schemeLabel: "C D E \xB7 C D E", startLine: 9, endLine: 14, isPostVolta: true }
      ],
      availableTiles: ["A", "B", "C", "D", "E"],
      lines: [
        { lineNumber: 1, rhyme: "A", targetSyllables: 10, text: "I mapped the harbor through a blinding haze,", endWord: "haze,", isSlot: false, tension: 0.42 },
        {
          lineNumber: 2,
          rhyme: "B",
          targetSyllables: 10,
          text: "Where shifting shoals erased each inked frontier;",
          endWord: "frontier;",
          isSlot: true,
          variants: [
            { text: "Where shoals erased each inked frontier;", syllables: 8 },
            { text: "Where shifting shoals erased each inked frontier;", syllables: 10 },
            { text: "Where shifting hidden shoals erased each inked frontier;", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.52
        },
        { lineNumber: 3, rhyme: "B", targetSyllables: 10, text: "My compass trembled in the salt-stained year,", endWord: "year,", isSlot: false, tension: 0.6 },
        {
          lineNumber: 4,
          rhyme: "A",
          targetSyllables: 10,
          text: "And lost its needle in the lantern's blaze.",
          endWord: "blaze.",
          isSlot: true,
          variants: [
            { text: "And lost its mark in lantern blaze.", syllables: 8 },
            { text: "And lost its needle in the lantern's blaze.", syllables: 10 },
            { text: "And lost its slender needle in the lantern's blaze.", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.68
        },
        { lineNumber: 5, rhyme: "A", targetSyllables: 10, text: "No parchment chart could calm the restless maze,", endWord: "maze,", isSlot: false, tension: 0.74 },
        {
          lineNumber: 6,
          rhyme: "B",
          targetSyllables: 10,
          text: "Or hold the winter tide from creeping near;",
          endWord: "near;",
          isSlot: true,
          variants: [
            { text: "Or hold the tide from creeping near;", syllables: 8 },
            { text: "Or hold the winter tide from creeping near;", syllables: 10 },
            { text: "Or hold the rising winter tide from creeping near;", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.82
        },
        { lineNumber: 7, rhyme: "B", targetSyllables: 10, text: "I traced each hollow shadow born of fear,", endWord: "fear,", isSlot: false, tension: 0.9 },
        { lineNumber: 8, rhyme: "A", targetSyllables: 10, text: "And cursed the fog that swallowed all my days.", endWord: "days.", isSlot: false, tension: 0.96 },
        {
          lineNumber: 9,
          rhyme: "C",
          targetSyllables: 10,
          text: "Yet when I lift my lantern to the glass,",
          endWord: "glass,",
          isSlot: true,
          variants: [
            { text: "Yet when I lift my lamp to glass,", syllables: 8 },
            { text: "Yet when I lift my lantern to the glass,", syllables: 10 },
            { text: "Yet when I lift my burning lantern to the glass,", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.76
        },
        { lineNumber: 10, rhyme: "D", targetSyllables: 10, text: "The steady flame reveals no coastal wall,", endWord: "wall,", isSlot: false, tension: 0.6 },
        {
          lineNumber: 11,
          rhyme: "E",
          targetSyllables: 10,
          text: "But open water waiting to be crossed.",
          endWord: "crossed.",
          isSlot: true,
          variants: [
            { text: "But open waves wait to be crossed.", syllables: 8 },
            { text: "But open water waiting to be crossed.", syllables: 10 },
            { text: "But open silver water waiting to be crossed.", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.46
        },
        { lineNumber: 12, rhyme: "C", targetSyllables: 10, text: "The clouds that weighed upon my shoulders pass;", endWord: "pass;", isSlot: false, tension: 0.34 },
        { lineNumber: 13, rhyme: "D", targetSyllables: 10, text: "I need no map to answer morning's call,", endWord: "call,", isSlot: false, tension: 0.24 },
        {
          lineNumber: 14,
          rhyme: "E",
          targetSyllables: 10,
          text: "For courage steers the vessel once thought lost.",
          endWord: "lost.",
          isSlot: true,
          variants: [
            { text: "For courage steers the ship once lost.", syllables: 8 },
            { text: "For courage steers the vessel once thought lost.", syllables: 10 },
            { text: "For steady courage steers the vessel once thought lost.", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.16
        }
      ],
      reflection: {
        question: "How does the Petrarchan form reinforce the speaker's emotional pivot?",
        choices: [
          {
            text: "The clean break from the tight enclosed Octave (ABBAABBA) into the fresh, open Sestet rhymes (CDECDE) mirrors the shift from claustrophobic doubt to liberated resolve.",
            isCorrect: true,
            feedback: "Precisely! The architectural break at Line 9 physically separates the problem from its emotional release."
          },
          {
            text: "Repeating the exact same A and B rhymes throughout all fourteen lines proves the speaker never escapes the fog.",
            isCorrect: false,
            feedback: "Look at the Sestet rhymes \u2014 it introduces brand-new C, D, and E sounds right at the volta."
          },
          {
            text: "Dropping the syllable count in half during the Sestet speeds up the ship into a storm.",
            isCorrect: false,
            feedback: "Every line holds a steady 10-syllable measure; the pivot comes from the stanza and rhyme-scheme shift."
          }
        ]
      }
    },
    {
      id: "shakespearean",
      shortName: "II. Shakespearean",
      formName: "Shakespearean Sonnet",
      title: "The Clockmaker's Doubt",
      schemeSummary: "ABAB \xB7 CDCD \xB7 EFEF \xB7 GG",
      meterNote: "10 syllables / line (Iambic Pentameter)",
      voltaLine: 13,
      voltaPrompt: "All three quatrains and the couplet are drafted! Pin the Golden Volta Hinge on the exact turning line.",
      voltaSuccessNote: 'Volta pinned at Line 13! After twelve lines of mounting decay, the rhyming couplet ("So let time run...") delivers a swift, resonant epigrammatic turn.',
      beforeVoltaHint: "Not quite \u2014 across all three quatrains, the speaker is still lamenting rust, autumn, and mortal gears. Look for the sharp concluding turn.",
      afterVoltaHint: "Line 14 completes the turn, but the volta itself begins one line earlier at the opening of the closing couplet.",
      tensionStartLabel: "3 Quatrains: Decay",
      tensionEndLabel: "Couplet: Craft Endures",
      stanzas: [
        { name: "Quatrain I", schemeLabel: "A B A B", startLine: 1, endLine: 4 },
        { name: "Quatrain II", schemeLabel: "C D C D", startLine: 5, endLine: 8 },
        { name: "Quatrain III", schemeLabel: "E F E F", startLine: 9, endLine: 12 },
        { name: "Closing Couplet", schemeLabel: "G G", startLine: 13, endLine: 14, isPostVolta: true }
      ],
      availableTiles: ["A", "B", "C", "D", "E", "F", "G"],
      lines: [
        { lineNumber: 1, rhyme: "A", targetSyllables: 10, text: "I wound the brass to tame the fleeting hour,", endWord: "hour,", isSlot: false, tension: 0.36 },
        {
          lineNumber: 2,
          rhyme: "B",
          targetSyllables: 10,
          text: "And set twelve silver hands to guard the day;",
          endWord: "day;",
          isSlot: true,
          variants: [
            { text: "And set twelve hands to guard the day;", syllables: 8 },
            { text: "And set twelve silver hands to guard the day;", syllables: 10 },
            { text: "And set twelve gleaming silver hands to guard the day;", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.42
        },
        { lineNumber: 3, rhyme: "A", targetSyllables: 10, text: "Yet rust crept softly through the iron tower,", endWord: "tower,", isSlot: false, tension: 0.54 },
        {
          lineNumber: 4,
          rhyme: "B",
          targetSyllables: 10,
          text: "And stole the gilded minutes all away.",
          endWord: "away.",
          isSlot: true,
          variants: [
            { text: "And stole the minutes all away.", syllables: 8 },
            { text: "And stole the gilded minutes all away.", syllables: 10 },
            { text: "And stole the shining gilded minutes all away.", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.62
        },
        { lineNumber: 5, rhyme: "C", targetSyllables: 10, text: "I forged new springs to hold the summer light,", endWord: "light,", isSlot: false, tension: 0.66 },
        { lineNumber: 6, rhyme: "D", targetSyllables: 10, text: "And locked the chimes behind a crystal door;", endWord: "door;", isSlot: false, tension: 0.7 },
        {
          lineNumber: 7,
          rhyme: "C",
          targetSyllables: 10,
          text: "Still autumn shadows lengthened into night,",
          endWord: "night,",
          isSlot: true,
          variants: [
            { text: "Still shadows lengthened into night,", syllables: 8 },
            { text: "Still autumn shadows lengthened into night,", syllables: 10 },
            { text: "Still quiet autumn shadows lengthened into night,", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.78
        },
        { lineNumber: 8, rhyme: "D", targetSyllables: 10, text: "And hushed the bells I labored to restore.", endWord: "restore.", isSlot: false, tension: 0.84 },
        { lineNumber: 9, rhyme: "E", targetSyllables: 10, text: "If gears must yield and all my chimes grow cold,", endWord: "cold,", isSlot: false, tension: 0.88 },
        {
          lineNumber: 10,
          rhyme: "F",
          targetSyllables: 10,
          text: "Why carve these wheels with patient, aching art?",
          endWord: "art?",
          isSlot: true,
          variants: [
            { text: "Why carve these wheels with aching art?", syllables: 8 },
            { text: "Why carve these wheels with patient, aching art?", syllables: 10 },
            { text: "Why carve these slender wheels with patient, aching art?", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.94
        },
        { lineNumber: 11, rhyme: "E", targetSyllables: 10, text: "No clock can bind the seasons as they fold,", endWord: "fold,", isSlot: false, tension: 0.97 },
        { lineNumber: 12, rhyme: "F", targetSyllables: 10, text: "Or keep one golden moment at its start.", endWord: "start.", isSlot: false, tension: 0.99 },
        {
          lineNumber: 13,
          rhyme: "G",
          targetSyllables: 10,
          text: "So let time run\u2014for what we shape with care",
          endWord: "care",
          isSlot: true,
          variants: [
            { text: "So let time run\u2014our craft with care", syllables: 8 },
            { text: "So let time run\u2014for what we shape with care", syllables: 10 },
            { text: "So let time swiftly run\u2014for what we shape with care", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.48
        },
        {
          lineNumber: 14,
          rhyme: "G",
          targetSyllables: 10,
          text: "Outlives the bell and lingers in the air.",
          endWord: "air.",
          isSlot: true,
          variants: [
            { text: "Outlives the bell high in the air.", syllables: 8 },
            { text: "Outlives the bell and lingers in the air.", syllables: 10 },
            { text: "Outlives the ringing bell and lingers in the air.", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.18
        }
      ],
      reflection: {
        question: "Why is delaying the volta until the final GG couplet so effective in this Shakespearean sonnet?",
        choices: [
          {
            text: "Three alternating quatrains let doubt compound relentlessly, making the sudden adjacent GG rhyme feel like a decisive, ringing counterweight.",
            isCorrect: true,
            feedback: "Masterful reading! The immediate GG chime snaps the tension of twelve alternating lines into a single memorable resolution."
          },
          {
            text: "The couplet abandons rhyme altogether to mimic the sound of a broken clock.",
            isCorrect: false,
            feedback: "Care/air is actually the tightest rhyme in the entire poem \u2014 an adjacent couplet!"
          },
          {
            text: "Each quatrain resolves a separate problem, so the couplet merely repeats Line 1.",
            isCorrect: false,
            feedback: "Notice how Quatrains I\u2013III escalate the problem from rust to winter to existential doubt before Line 13 flips the premise."
          }
        ]
      }
    },
    {
      id: "villanelle",
      shortName: "III. Villanelle",
      formName: "Villanelle",
      title: "The Weaver's Refrain",
      schemeSummary: "5\xD7ABA \xB7 ABAA (Refrains A1 & A2)",
      meterNote: "10 syllables / line \xB7 Alternating Refrains",
      voltaLine: 16,
      voltaPrompt: "The five tercets and final quatrain are aligned! Pin the Golden Volta Hinge where the speaker breaks out of fear and reframes the refrains.",
      voltaSuccessNote: 'Volta pinned at Line 16! Entering the final quatrain, "Now step back, eyes unclouded" transforms the trembling loom from anxiety into finished art.',
      beforeVoltaHint: "Still inside the circling tercets \u2014 the speaker is caught in repetition and doubt. Look to the final quatrain where both refrains prepare to unite.",
      afterVoltaHint: "You are inside the resolution \u2014 check the exact opening line of the Final Quatrain where the speaker steps back to see the whole pattern.",
      tensionStartLabel: "Tercets: Circling Doubt",
      tensionEndLabel: "Quatrain: Unified Pattern",
      stanzas: [
        { name: "Tercet I", schemeLabel: "A1 \xB7 B \xB7 A2", startLine: 1, endLine: 3 },
        { name: "Tercet II", schemeLabel: "A \xB7 B \xB7 A1", startLine: 4, endLine: 6 },
        { name: "Tercet III", schemeLabel: "A \xB7 B \xB7 A2", startLine: 7, endLine: 9 },
        { name: "Tercet IV", schemeLabel: "A \xB7 B \xB7 A1", startLine: 10, endLine: 12 },
        { name: "Tercet V", schemeLabel: "A \xB7 B \xB7 A2", startLine: 13, endLine: 15 },
        { name: "Final Quatrain", schemeLabel: "A \xB7 B \xB7 A1 \xB7 A2", startLine: 16, endLine: 19, isPostVolta: true }
      ],
      availableTiles: ["A", "B", "A1", "A2"],
      lines: [
        { lineNumber: 1, rhyme: "A1", targetSyllables: 10, text: "The silver thread still trembles on the loom,", endWord: "loom,", isSlot: false, tension: 0.45 },
        { lineNumber: 2, rhyme: "B", targetSyllables: 10, text: "A knot of twilight tangled in my hands;", endWord: "hands;", isSlot: false, tension: 0.55 },
        {
          lineNumber: 3,
          rhyme: "A2",
          targetSyllables: 10,
          text: "We learn to weave the light inside the gloom.",
          endWord: "gloom.",
          isSlot: true,
          variants: [
            { text: "We weave the light inside the gloom.", syllables: 8 },
            { text: "We learn to weave the light inside the gloom.", syllables: 10 },
            { text: "We slowly learn to weave the light inside the gloom.", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.5
        },
        { lineNumber: 4, rhyme: "A", targetSyllables: 10, text: "Cold rafters lean above the quiet room,", endWord: "room,", isSlot: false, tension: 0.62 },
        {
          lineNumber: 5,
          rhyme: "B",
          targetSyllables: 10,
          text: "While winter wind unravels all my strands;",
          endWord: "strands;",
          isSlot: true,
          variants: [
            { text: "While wind unravels all my strands;", syllables: 8 },
            { text: "While winter wind unravels all my strands;", syllables: 10 },
            { text: "While bitter winter wind unravels all my strands;", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.74
        },
        {
          lineNumber: 6,
          rhyme: "A1",
          targetSyllables: 10,
          text: "The silver thread still trembles on the loom.",
          endWord: "loom.",
          isSlot: true,
          variants: [
            { text: "The thread still trembles on the loom.", syllables: 8 },
            { text: "The silver thread still trembles on the loom.", syllables: 10 },
            { text: "The slender silver thread still trembles on the loom.", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.72
        },
        { lineNumber: 7, rhyme: "A", targetSyllables: 10, text: "I feared each broken stitch foretold my doom,", endWord: "doom,", isSlot: false, tension: 0.84 },
        { lineNumber: 8, rhyme: "B", targetSyllables: 10, text: "And dropped the spindle on the timbered stands;", endWord: "stands;", isSlot: false, tension: 0.88 },
        { lineNumber: 9, rhyme: "A2", targetSyllables: 10, text: "We learn to weave the light inside the gloom.", endWord: "gloom.", isSlot: false, tension: 0.8 },
        { lineNumber: 10, rhyme: "A", targetSyllables: 10, text: "What patient craft can make a desert bloom,", endWord: "bloom,", isSlot: false, tension: 0.9 },
        {
          lineNumber: 11,
          rhyme: "B",
          targetSyllables: 10,
          text: "When doubt returns to bind my weary hands?",
          endWord: "hands?",
          isSlot: true,
          variants: [
            { text: "When doubt returns to bind my hands?", syllables: 8 },
            { text: "When doubt returns to bind my weary hands?", syllables: 10 },
            { text: "When heavy doubt returns to bind my weary hands?", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.96
        },
        { lineNumber: 12, rhyme: "A1", targetSyllables: 10, text: "The silver thread still trembles on the loom.", endWord: "loom.", isSlot: false, tension: 0.92 },
        { lineNumber: 13, rhyme: "A", targetSyllables: 10, text: "Yet warp and weft survive the shifting plume,", endWord: "plume,", isSlot: false, tension: 0.85 },
        { lineNumber: 14, rhyme: "B", targetSyllables: 10, text: "Of ash that drifts across the darkened lands;", endWord: "lands;", isSlot: false, tension: 0.82 },
        { lineNumber: 15, rhyme: "A2", targetSyllables: 10, text: "We learn to weave the light inside the gloom.", endWord: "gloom.", isSlot: false, tension: 0.76 },
        {
          lineNumber: 16,
          rhyme: "A",
          targetSyllables: 10,
          text: "Now step back, eyes unclouded\u2014see it bloom:",
          endWord: "bloom:",
          isSlot: true,
          variants: [
            { text: "Now step back\u2014see the pattern bloom:", syllables: 8 },
            { text: "Now step back, eyes unclouded\u2014see it bloom:", syllables: 10 },
            { text: "Now step back wide, with eyes unclouded\u2014see it bloom:", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.46
        },
        { lineNumber: 17, rhyme: "B", targetSyllables: 10, text: "Each tremor forged the tapestry that stands.", endWord: "stands.", isSlot: false, tension: 0.3 },
        { lineNumber: 18, rhyme: "A1", targetSyllables: 10, text: "The silver thread still trembles on the loom,", endWord: "loom,", isSlot: false, tension: 0.22 },
        {
          lineNumber: 19,
          rhyme: "A2",
          targetSyllables: 10,
          text: "We learn to weave the light inside the gloom.",
          endWord: "gloom.",
          isSlot: true,
          variants: [
            { text: "We weave the light inside the gloom.", syllables: 8 },
            { text: "We learn to weave the light inside the gloom.", syllables: 10 },
            { text: "We proudly learn to weave the light inside the gloom.", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.14
        }
      ],
      reflection: {
        question: "How does the Villanelle's refrain architecture deepen the emotional shift in the Final Quatrain?",
        choices: [
          {
            text: "Bringing the two separated refrains (A1 and A2) together side-by-side in Lines 18\u201319 transforms earlier obsessive doubt into a unified, triumphant motto.",
            isCorrect: true,
            feedback: "Exactly! The same words carry a completely new emotional resonance once the final quatrain unites A1 and A2."
          },
          {
            text: "The Final Quatrain introduces four brand-new rhyme sounds to erase the memory of the loom.",
            isCorrect: false,
            feedback: "A villanelle uses only two rhyme sounds (A and B) from start to finish \u2014 the shift comes from uniting the refrains!"
          },
          {
            text: "Shortening the last stanza to two lines cuts off the weaver mid-thought.",
            isCorrect: false,
            feedback: "The final stanza expands from a tercet (3 lines) into a quatrain (4 lines) so both refrains can meet."
          }
        ]
      }
    },
    {
      id: "ode",
      shortName: "IV. Classical Ode",
      formName: "Classical Pindaric Ode",
      title: "Ode to the Stone Arch",
      schemeSummary: "ABAB \xB7 ABAB \xB7 CCDD (Shifting Meter)",
      meterNote: "Strophe/Antistrophe: 10-8-10-8 \xB7 Epode: 12-12-10-10",
      voltaLine: 9,
      voltaPrompt: "Strophe, Antistrophe, and Epode are calibrated! Pin the Golden Volta Hinge where opposing forces lock into synthesis.",
      voltaSuccessNote: "Volta pinned at Line 9! At the Epode, both the rhyme (CCDD) and the expansive 12-syllable meter broaden to embody the golden keystone uniting both walls.",
      beforeVoltaHint: "Still in the Strophe or Antistrophe \u2014 notice the alternating 10/8 meter pitting weight against storm. Look for the Epode where the meter and rhyme transform.",
      afterVoltaHint: "You are already inside the Epode's synthesis \u2014 pin the exact opening line where the golden keystone enters and the meter expands to 12 syllables.",
      tensionStartLabel: "Strophe & Antistrophe",
      tensionEndLabel: "Epode: Keystone Synthesis",
      stanzas: [
        { name: "Strophe (Thesis)", schemeLabel: "A B A B \xB7 10-8-10-8", startLine: 1, endLine: 4 },
        { name: "Antistrophe (Antithesis)", schemeLabel: "A B A B \xB7 10-8-10-8", startLine: 5, endLine: 8 },
        { name: "Epode (Synthesis)", schemeLabel: "C C D D \xB7 12-12-10-10", startLine: 9, endLine: 12, isPostVolta: true }
      ],
      availableTiles: ["A", "B", "C", "D"],
      lines: [
        { lineNumber: 1, rhyme: "A", targetSyllables: 10, text: "From quarry walls we hewed the granite stone,", endWord: "stone,", isSlot: false, tension: 0.44 },
        {
          lineNumber: 2,
          rhyme: "B",
          targetSyllables: 8,
          text: "And bore its weight against the sky;",
          endWord: "sky;",
          isSlot: true,
          variants: [
            { text: "And bore weight to the sky;", syllables: 6 },
            { text: "And bore its weight against the sky;", syllables: 8 },
            { text: "And bore its heavy weight against the sky;", syllables: 10 }
          ],
          initialVariantIndex: 2,
          tension: 0.54
        },
        { lineNumber: 3, rhyme: "A", targetSyllables: 10, text: "Each pillar stood in silence, cold, alone,", endWord: "alone,", isSlot: false, tension: 0.62 },
        {
          lineNumber: 4,
          rhyme: "B",
          targetSyllables: 8,
          text: "Too steep to climb, too stern to fly.",
          endWord: "fly.",
          isSlot: true,
          variants: [
            { text: "Too steep, too stern to fly.", syllables: 6 },
            { text: "Too steep to climb, too stern to fly.", syllables: 8 },
            { text: "Too steep to ever climb, too stern to fly.", syllables: 10 }
          ],
          initialVariantIndex: 0,
          tension: 0.7
        },
        { lineNumber: 5, rhyme: "A", targetSyllables: 10, text: "Then northern gales assailed the marble throne,", endWord: "throne,", isSlot: false, tension: 0.8 },
        { lineNumber: 6, rhyme: "B", targetSyllables: 8, text: "With iron rain and thunder's cry;", endWord: "cry;", isSlot: false, tension: 0.88 },
        {
          lineNumber: 7,
          rhyme: "A",
          targetSyllables: 10,
          text: "Two rival walls leaned inward with a groan,",
          endWord: "groan,",
          isSlot: true,
          variants: [
            { text: "Two walls leaned inward with a groan,", syllables: 8 },
            { text: "Two rival walls leaned inward with a groan,", syllables: 10 },
            { text: "Two rival granite walls leaned inward with a groan,", syllables: 12 }
          ],
          initialVariantIndex: 2,
          tension: 0.94
        },
        { lineNumber: 8, rhyme: "B", targetSyllables: 8, text: "As though the bridge itself would die.", endWord: "die.", isSlot: false, tension: 0.98 },
        {
          lineNumber: 9,
          rhyme: "C",
          targetSyllables: 12,
          text: "Then rose the golden keystone, turning weight to grace,",
          endWord: "grace,",
          isSlot: true,
          variants: [
            { text: "Then rose the keystone, turning weight to grace,", syllables: 10 },
            { text: "Then rose the golden keystone, turning weight to grace,", syllables: 12 },
            { text: "Then rose the shining golden keystone, turning weight to grace,", syllables: 14 }
          ],
          initialVariantIndex: 0,
          tension: 0.56
        },
        {
          lineNumber: 10,
          rhyme: "C",
          targetSyllables: 12,
          text: "And locked opposing pressures in a single space;",
          endWord: "space;",
          isSlot: true,
          variants: [
            { text: "And locked two pressures in a single space;", syllables: 10 },
            { text: "And locked opposing pressures in a single space;", syllables: 12 },
            { text: "And locked the wild opposing pressures in a single space;", syllables: 14 }
          ],
          initialVariantIndex: 2,
          tension: 0.36
        },
        { lineNumber: 11, rhyme: "D", targetSyllables: 10, text: "What once divided now sustains the span,", endWord: "span,", isSlot: false, tension: 0.24 },
        {
          lineNumber: 12,
          rhyme: "D",
          targetSyllables: 10,
          text: "A living arch uniting stone and man.",
          endWord: "man.",
          isSlot: true,
          variants: [
            { text: "An arch uniting stone and man.", syllables: 8 },
            { text: "A living arch uniting stone and man.", syllables: 10 },
            { text: "A timeless living arch uniting stone and man.", syllables: 12 }
          ],
          initialVariantIndex: 0,
          tension: 0.14
        }
      ],
      reflection: {
        question: "How does the Classical Ode's triadic structure (Strophe, Antistrophe, Epode) embody the stone arch?",
        choices: [
          {
            text: "The Strophe and Antistrophe mirror each other in 10-8-10-8 opposition like two leaning walls, until the Epode shifts to broader 12-syllable couplets like the unifying keystone.",
            isCorrect: true,
            feedback: "Sublime architectural insight! The form itself acts as a structural arch, resolving counter-pressures in the Epode."
          },
          {
            text: "The Epode repeats the Antistrophe word-for-word to show the bridge collapsing in the storm.",
            isCorrect: false,
            feedback: "Look closely at Lines 9\u201312: the Epode introduces new rhymes (CCDD) and a grander 12-syllable span."
          },
          {
            text: "Keeping every stanza at identical 8-syllable lines prevents any structural shift from occurring.",
            isCorrect: false,
            feedback: "The Ode deliberately alters its syllable counts from 10-8-10-8 to 12-12-10-10 right at the Epode volta."
          }
        ]
      }
    }
  ];

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var CHIME_SCALE = [587.33, 659.25, 739.99, 880, 987.77, 1174.66];
  var ScriptoriumAudio = class {
    manager;
    bgmStarted = false;
    bgmLoaded = false;
    lastBorderChimeAt = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "volta_architect_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_scriptorium.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted && this.bgmLoaded && !this.manager.isMuted()) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      } else if (!this.bgmStarted && !this.bgmLoaded) {
        this.preload().then(() => {
          if (!this.bgmStarted && this.bgmLoaded && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
          }
        });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 500 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    playTone(freq, duration, type, peakGain, delay = 0, slideToFreq) {
      if (this.manager.isMuted()) return;
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playBorderChime(index = 0) {
      const now = performance.now();
      if (now - this.lastBorderChimeAt < 180) return;
      this.lastBorderChimeAt = now;
      const freq = CHIME_SCALE[Math.abs(index) % CHIME_SCALE.length];
      this.playTone(freq, 0.75, "sine", 0.14, 0);
      this.playTone(freq * 2, 0.45, "triangle", 0.05, 0.015);
    }
    playTileClick() {
      this.playTone(420, 0.08, "triangle", 0.2, 0, 310);
      this.playTone(840, 0.05, "sine", 0.08, 0.01);
    }
    playSyllableTick(matched) {
      if (matched) {
        this.playTone(587.33, 0.22, "sine", 0.18, 0);
        this.playTone(880, 0.28, "triangle", 0.12, 0.04);
      } else {
        this.playTone(340, 0.07, "triangle", 0.15, 0, 290);
      }
    }
    playSlotLock() {
      this.playTone(587.33, 0.35, "triangle", 0.22, 0);
      this.playTone(880, 0.45, "sine", 0.2, 0.06);
      this.playTone(1174.66, 0.65, "sine", 0.14, 0.12);
    }
    playErrorThud() {
      this.playTone(185, 0.18, "triangle", 0.22, 0, 130);
      this.playTone(145, 0.16, "sine", 0.14, 0.06, 115);
    }
    playVoltaSnap() {
      this.playTone(260, 0.09, "triangle", 0.26, 0, 180);
      const notes = [293.66, 369.99, 440, 587.33, 739.99, 880];
      notes.forEach((f, i) => {
        this.playTone(f, 0.85, "sine", 0.16, 0.04 + i * 0.055);
        this.playTone(f * 2, 0.45, "triangle", 0.04, 0.05 + i * 0.055);
      });
    }
    playSealComplete() {
      this.playTone(130, 0.16, "sine", 0.3, 0, 82);
      const chord = [293.66, 440, 587.33, 739.99, 1174.66];
      chord.forEach((f, i) => {
        this.playTone(f, 1.35, "sine", 0.15, 0.08 + i * 0.035);
      });
    }
  };

  // src/canvasRenderer.ts
  var BlueprintCanvasRenderer = class {
    canvas;
    ctx;
    vellumImg = null;
    cornerImg = null;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    waves = [];
    motes = [];
    onBorderInteract;
    pointerX = 640;
    pointerY = 360;
    lastMarginTrigger = 0;
    constructor(canvas, onBorderInteract) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for background canvas");
      }
      this.ctx = ctx;
      this.onBorderInteract = onBorderInteract;
      this.loadImages();
      this.resize();
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", this.handlePointerDown, { passive: true });
    }
    loadImages() {
      const vellum = new Image();
      vellum.onload = () => {
        this.vellumImg = vellum;
      };
      vellum.src = "assets/backgrounds/vellum_blueprint.png";
      const corner = new Image();
      corner.onload = () => {
        this.cornerImg = corner;
      };
      corner.src = "assets/sprites/corner_flourish.png";
    }
    handleResize = () => {
      this.resize();
    };
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    isNearGoldMargin(x, y) {
      const band = 26;
      return x <= band || x >= this.width - band || y <= band || y >= this.height - band;
    }
    handlePointerMove = (e) => {
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      if (this.isNearGoldMargin(e.clientX, e.clientY)) {
        const now = performance.now();
        if (now - this.lastMarginTrigger > 320) {
          this.lastMarginTrigger = now;
          this.triggerBorderShimmer(e.clientX, e.clientY, 0.75, true);
        }
      }
    };
    handlePointerDown = (e) => {
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      if (this.isNearGoldMargin(e.clientX, e.clientY)) {
        this.triggerBorderShimmer(e.clientX, e.clientY, 1, true);
      }
    };
    getPointer() {
      return { x: this.pointerX, y: this.pointerY };
    }
    triggerBorderShimmer(clientX, clientY, intensity = 1, playChime = false) {
      const x = clientX ?? this.width * 0.5;
      const y = clientY ?? 12;
      const origin = this.projectToPerimeter(x, y);
      this.waves.push({
        origin,
        progress: 0,
        speed: 0.42,
        intensity
      });
      if (this.waves.length > 6) {
        this.waves.shift();
      }
      const moteCount = Math.round(6 + intensity * 8);
      for (let i = 0; i < moteCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 16 + Math.random() * 44;
        this.motes.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 10,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.55,
          size: 1.6 + Math.random() * 2.4
        });
      }
      if (this.motes.length > 90) {
        this.motes.splice(0, this.motes.length - 90);
      }
      if (playChime) {
        const pitchIdx = Math.floor(origin * 12);
        this.onBorderInteract(pitchIdx);
      }
    }
    projectToPerimeter(x, y) {
      const pad = 10;
      const w = Math.max(1, this.width - pad * 2);
      const h = Math.max(1, this.height - pad * 2);
      const perim = 2 * (w + h);
      const dTop = Math.abs(y - pad);
      const dRight = Math.abs(x - (this.width - pad));
      const dBottom = Math.abs(y - (this.height - pad));
      const dLeft = Math.abs(x - pad);
      const minD = Math.min(dTop, dRight, dBottom, dLeft);
      if (minD === dTop) return Math.max(0, Math.min(w, x - pad)) / perim;
      if (minD === dRight) return (w + Math.max(0, Math.min(h, y - pad))) / perim;
      if (minD === dBottom) return (w + h + Math.max(0, Math.min(w, this.width - pad - x))) / perim;
      return (2 * w + h + Math.max(0, Math.min(h, this.height - pad - y))) / perim;
    }
    samplePerimeter(t, pad) {
      const norm = (t % 1 + 1) % 1;
      const w = Math.max(1, this.width - pad * 2);
      const h = Math.max(1, this.height - pad * 2);
      const perim = 2 * (w + h);
      let dist = norm * perim;
      if (dist <= w) return { x: pad + dist, y: pad };
      dist -= w;
      if (dist <= h) return { x: pad + w, y: pad + dist };
      dist -= h;
      if (dist <= w) return { x: pad + w - dist, y: pad + h };
      dist -= w;
      return { x: pad, y: pad + h - dist };
    }
    update(dt) {
      this.time += dt;
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.progress += dt * w.speed;
        if (w.progress >= 1) {
          this.waves.splice(i, 1);
        }
      }
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.vx *= 0.96;
        m.vy *= 0.96;
        if (m.life >= m.maxLife) {
          this.motes.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#f2e6ce";
      ctx.fillRect(0, 0, w, h);
      if (this.vellumImg && this.vellumImg.complete && this.vellumImg.naturalWidth > 0) {
        const sx = 148;
        const sy = 148;
        const sw = this.vellumImg.naturalWidth - sx * 2;
        const sh = this.vellumImg.naturalHeight - sy * 2;
        const tileSize = 420;
        ctx.save();
        ctx.globalAlpha = 0.72;
        for (let ty = 0; ty < h; ty += tileSize) {
          for (let tx = 0; tx < w; tx += tileSize) {
            ctx.drawImage(this.vellumImg, sx, sy, sw, sh, tx, ty, tileSize, tileSize);
          }
        }
        ctx.restore();
      }
      const gridMinor = 32;
      const gridMajor = 128;
      ctx.save();
      ctx.strokeStyle = "rgba(118, 92, 60, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridMinor; x < w; x += gridMinor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = gridMinor; y < h; y += gridMinor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(118, 92, 60, 0.14)";
      ctx.beginPath();
      for (let x = gridMajor; x < w; x += gridMajor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = gridMajor; y < h; y += gridMajor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      const cx = w * 0.5;
      const cy = h * 0.52;
      const radius = Math.min(w, h) * 0.42;
      ctx.strokeStyle = "rgba(184, 136, 46, 0.11)";
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const outerPad = 10;
      const innerPad = 16;
      const pulse = 0.55 + 0.15 * Math.sin(this.time * 1.4);
      ctx.save();
      ctx.strokeStyle = `rgba(184, 136, 46, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(outerPad, outerPad, w - outerPad * 2, h - outerPad * 2);
      ctx.strokeStyle = "rgba(128, 92, 34, 0.42)";
      ctx.lineWidth = 1;
      ctx.strokeRect(innerPad, innerPad, w - innerPad * 2, h - innerPad * 2);
      for (const wave of this.waves) {
        const alpha = (1 - wave.progress) * wave.intensity;
        const spread = 0.09 + wave.progress * 0.18;
        const p1 = this.samplePerimeter(wave.origin + wave.progress * 0.35, outerPad);
        const p2 = this.samplePerimeter(wave.origin - wave.progress * 0.35, outerPad);
        for (const pt of [p1, p2]) {
          const grad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, 46 * spread * 4);
          grad.addColorStop(0, `rgba(255, 240, 178, ${0.85 * alpha})`);
          grad.addColorStop(0.45, `rgba(227, 188, 99, ${0.42 * alpha})`);
          grad.addColorStop(1, "rgba(227, 188, 99, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 46 * spread * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (this.cornerImg && this.cornerImg.complete && this.cornerImg.naturalWidth > 0) {
        const size = Math.max(46, Math.min(82, Math.min(w, h) * 0.11));
        const cPad = 4;
        ctx.drawImage(this.cornerImg, cPad, cPad, size, size);
        ctx.save();
        ctx.translate(w - cPad, cPad);
        ctx.scale(-1, 1);
        ctx.drawImage(this.cornerImg, 0, 0, size, size);
        ctx.restore();
        ctx.save();
        ctx.translate(cPad, h - cPad);
        ctx.scale(1, -1);
        ctx.drawImage(this.cornerImg, 0, 0, size, size);
        ctx.restore();
        ctx.save();
        ctx.translate(w - cPad, h - cPad);
        ctx.scale(-1, -1);
        ctx.drawImage(this.cornerImg, 0, 0, size, size);
        ctx.restore();
      }
      for (const m of this.motes) {
        const t = m.life / m.maxLife;
        const a = Math.sin(t * Math.PI) * 0.85;
        ctx.fillStyle = `rgba(232, 194, 96, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    dispose() {
      window.removeEventListener("resize", this.handleResize);
      window.removeEventListener("pointermove", this.handlePointerMove);
      window.removeEventListener("pointerdown", this.handlePointerDown);
    }
  };

  // src/tensionGraph.ts
  var TensionGraphRenderer = class {
    canvas;
    ctx;
    revealProgress = 0;
    activeBlueprint = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for tension graph");
      }
      this.ctx = ctx;
    }
    reveal(blueprint) {
      this.activeBlueprint = blueprint;
      this.revealProgress = 0;
      this.draw();
    }
    reset() {
      this.activeBlueprint = null;
      this.revealProgress = 0;
    }
    update(dt) {
      if (!this.activeBlueprint) return;
      if (this.revealProgress < 1) {
        this.revealProgress = Math.min(1, this.revealProgress + dt * 1.55);
        this.draw();
      }
    }
    draw() {
      const bp = this.activeBlueprint;
      if (!bp) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(220, Math.round(rect.width || 360));
      const cssH = Math.max(110, Math.round(rect.height || 156));
      if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
        this.canvas.width = Math.round(cssW * dpr);
        this.canvas.height = Math.round(cssH * dpr);
      }
      const ctx = this.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      const padL = 28;
      const padR = 14;
      const padT = 22;
      const padB = 26;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      const lines = bp.lines;
      const n = lines.length;
      const voltaIdx = Math.max(0, bp.voltaLine - 1);
      const xFor = (i) => padL + i / Math.max(1, n - 1) * plotW;
      const yFor = (val) => padT + (1 - val) * plotH;
      const voltaX = xFor(voltaIdx);
      ctx.fillStyle = "rgba(143, 45, 36, 0.06)";
      ctx.fillRect(padL, padT, Math.max(0, voltaX - padL), plotH);
      ctx.fillStyle = "rgba(35, 71, 117, 0.08)";
      ctx.fillRect(voltaX, padT, Math.max(0, padL + plotW - voltaX), plotH);
      ctx.strokeStyle = "rgba(74, 52, 34, 0.14)";
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const gy = padT + g / 4 * plotH;
        ctx.beginPath();
        ctx.moveTo(padL, gy + 0.5);
        ctx.lineTo(padL + plotW, gy + 0.5);
        ctx.stroke();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(184, 136, 46, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(voltaX, padT - 4);
      ctx.lineTo(voltaX, padT + plotH);
      ctx.stroke();
      ctx.restore();
      const revealX = padL + plotW * this.revealProgress;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, revealX + 4, cssH);
      ctx.clip();
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      areaGrad.addColorStop(0, "rgba(184, 136, 46, 0.34)");
      areaGrad.addColorStop(1, "rgba(184, 136, 46, 0.02)");
      ctx.beginPath();
      ctx.moveTo(xFor(0), padT + plotH);
      for (let i = 0; i < n; i++) {
        const px = xFor(i);
        const py = yFor(lines[i].tension);
        if (i === 0) {
          ctx.lineTo(px, py);
        } else {
          const prevX = xFor(i - 1);
          const prevY = yFor(lines[i - 1].tension);
          const midX = (prevX + px) * 0.5;
          ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + py) * 0.5);
          if (i === n - 1) ctx.lineTo(px, py);
        }
      }
      ctx.lineTo(xFor(n - 1), padT + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const px = xFor(i);
        const py = yFor(lines[i].tension);
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          const prevX = xFor(i - 1);
          const prevY = yFor(lines[i - 1].tension);
          const midX = (prevX + px) * 0.5;
          ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + py) * 0.5);
          if (i === n - 1) ctx.lineTo(px, py);
        }
      }
      ctx.strokeStyle = "#9c6e1b";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      for (let i = 0; i < n; i++) {
        const px = xFor(i);
        const py = yFor(lines[i].tension);
        ctx.fillStyle = i < voltaIdx ? "#8f2d24" : "#234775";
        ctx.beginPath();
        ctx.arc(px, py, i === voltaIdx ? 4.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (revealX >= voltaX - 2) {
        const vy = yFor(lines[voltaIdx].tension);
        ctx.save();
        ctx.translate(voltaX, vy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#e3bc63";
        ctx.strokeStyle = "#234775";
        ctx.lineWidth = 2;
        ctx.fillRect(-6, -6, 12, 12);
        ctx.strokeRect(-6, -6, 12, 12);
        ctx.restore();
        ctx.font = "700 11px Spectral, Georgia, serif";
        ctx.fillStyle = "#234775";
        const label = `VOLTA \xB7 L${bp.voltaLine}`;
        const lw = ctx.measureText(label).width;
        const lx = Math.max(padL, Math.min(cssW - padR - lw, voltaX - lw * 0.5));
        ctx.fillText(label, lx, padT - 7);
      }
      ctx.font = "700 10.5px Spectral, Georgia, serif";
      ctx.fillStyle = "#614b38";
      ctx.fillText("High", 2, padT + 6);
      ctx.fillText("Calm", 2, padT + plotH);
      ctx.fillStyle = "#8f2d24";
      ctx.fillText(bp.tensionStartLabel, padL, cssH - 8);
      ctx.fillStyle = "#234775";
      const endW = ctx.measureText(bp.tensionEndLabel).width;
      ctx.fillText(bp.tensionEndLabel, Math.max(padL + 115, cssW - padR - endW), cssH - 8);
    }
  };

  // src/main.ts
  var SAVE_KEY = "volta_architect_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedIds: [],
    score: 0,
    lastLevelIndex: 0
  };
  var VoltaArchitectGame = class {
    audio;
    bgRenderer;
    tensionGraph;
    phase = "title";
    paused = false;
    levelIndex = 0;
    score = 0;
    completedIds = /* @__PURE__ */ new Set();
    slotStates = /* @__PURE__ */ new Map();
    selectedTile = null;
    voltaArmed = false;
    voltaPinned = false;
    reflectionAnswered = false;
    rafId = 0;
    lastFrameTs = 0;
    unsubscribeAutoSave = null;
    // DOM Elements
    titleOverlay;
    uiRoot;
    startBtn;
    levelTabsEl;
    scoreDisplayEl;
    muteBtn;
    poemTitleEl;
    poemFormBadgeEl;
    phaseBannerEl;
    progressBadgeEl;
    blueprintScrollEl;
    feedbackBoxEl;
    tilingCardEl;
    schemeSummaryEl;
    tileTrayEl;
    voltaCardEl;
    voltaStatusTagEl;
    voltaToolBtn;
    voltaToolSubEl;
    graphCardEl;
    voltaLineBadgeEl;
    reflectionCardEl;
    reflectionQuestionEl;
    reflectionChoicesEl;
    sealCardEl;
    sealSummaryEl;
    nextLevelBtn;
    constructor() {
      this.titleOverlay = document.getElementById("title-overlay");
      this.uiRoot = document.getElementById("ui-root");
      this.startBtn = document.getElementById("start-btn");
      this.levelTabsEl = document.getElementById("level-tabs");
      this.scoreDisplayEl = document.getElementById("score-display");
      this.muteBtn = document.getElementById("mute-btn");
      this.poemTitleEl = document.getElementById("poem-title");
      this.poemFormBadgeEl = document.getElementById("poem-form-badge");
      this.phaseBannerEl = document.getElementById("phase-banner");
      this.progressBadgeEl = document.getElementById("progress-badge");
      this.blueprintScrollEl = document.getElementById("blueprint-scroll");
      this.feedbackBoxEl = document.getElementById("feedback-box");
      this.tilingCardEl = document.getElementById("tiling-card");
      this.schemeSummaryEl = document.getElementById("scheme-summary");
      this.tileTrayEl = document.getElementById("tile-tray");
      this.voltaCardEl = document.getElementById("volta-card");
      this.voltaStatusTagEl = document.getElementById("volta-status-tag");
      this.voltaToolBtn = document.getElementById("volta-tool-btn");
      this.voltaToolSubEl = document.getElementById("volta-tool-sub");
      this.graphCardEl = document.getElementById("graph-card");
      this.voltaLineBadgeEl = document.getElementById("volta-line-badge");
      this.reflectionCardEl = document.getElementById("reflection-card");
      this.reflectionQuestionEl = document.getElementById("reflection-question");
      this.reflectionChoicesEl = document.getElementById("reflection-choices");
      this.sealCardEl = document.getElementById("seal-card");
      this.sealSummaryEl = document.getElementById("seal-summary");
      this.nextLevelBtn = document.getElementById("next-level-btn");
      this.audio = new ScriptoriumAudio();
      this.audio.preload();
      const bgCanvas = document.getElementById("bg-canvas");
      this.bgRenderer = new BlueprintCanvasRenderer(bgCanvas, (pitchIdx) => {
        this.audio.playBorderChime(pitchIdx);
      });
      const tensionCanvas = document.getElementById("tension-canvas");
      this.tensionGraph = new TensionGraphRenderer(tensionCanvas);
      this.bindEvents();
      this.exposeWindowHandle();
      this.hydrateSave();
      this.loadLevel(0, true);
      this.startLoop();
    }
    dismissTitleOverlay() {
      this.titleOverlay.classList.add("hidden", "hidden-el");
      this.uiRoot.classList.remove("hidden-el");
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          if (Number.isFinite(raw.score) && raw.score > 0) {
            this.score = raw.score;
          }
          if (Array.isArray(raw.completedIds)) {
            raw.completedIds.forEach((id) => {
              if (POEM_BLUEPRINTS.some((b) => b.id === id)) {
                this.completedIds.add(id);
              }
            });
          }
          if (Number.isFinite(raw.lastLevelIndex) && raw.lastLevelIndex >= 0 && raw.lastLevelIndex < POEM_BLUEPRINTS.length) {
            this.levelIndex = raw.lastLevelIndex;
          }
          this.updateHud();
          this.renderLevelTabs();
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        completedIds: Array.from(this.completedIds),
        score: this.score,
        lastLevelIndex: this.levelIndex
      };
    }
    persistProgress() {
      saveState(SAVE_KEY, this.buildSaveSnapshot()).catch(() => {
      });
    }
    get blueprint() {
      return POEM_BLUEPRINTS[this.levelIndex];
    }
    bindEvents() {
      const startGame = () => {
        if (this.phase !== "title") return;
        this.audio.unlockAndStartBgm();
        this.audio.playBorderChime(2);
        this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.5, 16, 1, false);
        this.dismissTitleOverlay();
        this.phase = "tiling";
        this.updatePhaseUi();
        this.syncHandleState();
      };
      this.startBtn.addEventListener("click", startGame);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          startGame();
        }
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "Audio: Off" : "Audio: On";
      });
      this.voltaToolBtn.addEventListener("click", () => {
        if (this.phase !== "volta") return;
        this.audio.unlockAndStartBgm();
        this.voltaArmed = !this.voltaArmed;
        this.audio.playTileClick();
        this.updatePhaseUi();
        this.renderBlueprint();
      });
      this.nextLevelBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playBorderChime(4);
        const nextIdx = (this.levelIndex + 1) % POEM_BLUEPRINTS.length;
        this.loadLevel(nextIdx, false);
      });
      window.addEventListener("keydown", (e) => {
        if (this.phase === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startGame();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.muteBtn.textContent = muted ? "Audio: Off" : "Audio: On";
        }
      });
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
        this.bgRenderer.dispose();
      });
    }
    loadLevel(index, keepTitle) {
      this.levelIndex = Math.max(0, Math.min(POEM_BLUEPRINTS.length - 1, index));
      const bp = this.blueprint;
      this.slotStates.clear();
      for (const line of bp.lines) {
        if (line.isSlot) {
          this.slotStates.set(line.lineNumber, {
            placedRhyme: null,
            variantIndex: line.initialVariantIndex ?? 0,
            locked: false
          });
        }
      }
      this.selectedTile = bp.availableTiles[0] ?? null;
      this.voltaArmed = false;
      this.voltaPinned = false;
      this.reflectionAnswered = false;
      this.phase = keepTitle ? "title" : "tiling";
      this.tensionGraph.reset();
      this.poemTitleEl.textContent = bp.title;
      this.poemFormBadgeEl.textContent = bp.formName;
      this.schemeSummaryEl.textContent = bp.schemeSummary;
      this.voltaLineBadgeEl.textContent = `Volta: Line ${bp.voltaLine}`;
      this.setFeedback(
        `Drafting "${bp.title}" (${bp.meterNote}). Select a rhyme tile, tap an open socket, and calibrate syllables to lock each slot.`,
        "neutral"
      );
      this.renderLevelTabs();
      this.renderTileTray();
      this.renderBlueprint();
      this.updatePhaseUi();
      this.updateHud();
      this.syncHandleState();
    }
    renderLevelTabs() {
      this.levelTabsEl.innerHTML = "";
      POEM_BLUEPRINTS.forEach((bp, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "level-tab";
        if (idx === this.levelIndex) btn.classList.add("active");
        const isDone = this.completedIds.has(bp.id);
        if (isDone) btn.classList.add("done");
        btn.innerHTML = `${bp.shortName}${isDone ? ' <span class="tab-check">\u2713</span>' : ""}`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playTileClick();
          if (this.phase === "title") {
            this.titleOverlay.classList.add("hidden");
          }
          this.loadLevel(idx, false);
          this.persistProgress();
        });
        this.levelTabsEl.appendChild(btn);
      });
    }
    renderTileTray() {
      const bp = this.blueprint;
      this.tileTrayEl.innerHTML = "";
      for (const tile of bp.availableTiles) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rhyme-tile";
        if (this.selectedTile === tile) btn.classList.add("selected");
        btn.textContent = tile;
        btn.draggable = true;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.selectedTile = tile;
          this.audio.playTileClick();
          this.renderTileTray();
        });
        btn.addEventListener("dragstart", (e) => {
          this.selectedTile = tile;
          e.dataTransfer?.setData("text/plain", tile);
          this.renderTileTray();
        });
        this.tileTrayEl.appendChild(btn);
      }
    }
    highlightEndWord(text, endWord) {
      const idx = text.lastIndexOf(endWord);
      if (idx === -1) return this.escapeHtml(text);
      const before = this.escapeHtml(text.slice(0, idx));
      const word = this.escapeHtml(text.slice(idx));
      return `${before}<span class="end-rhyme">${word}</span>`;
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    renderBlueprint() {
      const bp = this.blueprint;
      this.blueprintScrollEl.innerHTML = "";
      for (const stanza of bp.stanzas) {
        const frame = document.createElement("div");
        frame.className = "stanza-frame";
        if (stanza.isPostVolta && this.voltaPinned) {
          frame.classList.add("volta-stanza");
        }
        const label = document.createElement("div");
        label.className = "stanza-label";
        label.innerHTML = `<span>${stanza.name}</span><span>${stanza.schemeLabel}</span>`;
        frame.appendChild(label);
        const stanzaLines = bp.lines.filter(
          (l) => l.lineNumber >= stanza.startLine && l.lineNumber <= stanza.endLine
        );
        for (const line of stanzaLines) {
          const row = this.createLineRow(line);
          frame.appendChild(row);
        }
        this.blueprintScrollEl.appendChild(frame);
      }
    }
    createLineRow(line) {
      const row = document.createElement("div");
      row.className = "line-row";
      row.dataset.line = String(line.lineNumber);
      const slotState = this.slotStates.get(line.lineNumber);
      const isInteractive = line.isSlot && slotState && !slotState.locked;
      const isLockedSlot = line.isSlot && slotState && slotState.locked;
      if (isInteractive) row.classList.add("interactive-slot");
      if (isLockedSlot) row.classList.add("locked-slot");
      if (this.phase === "volta" && this.voltaArmed) {
        row.classList.add("volta-selectable");
      }
      if (this.voltaPinned && line.lineNumber === this.blueprint.voltaLine) {
        row.classList.add("volta-pinned");
      }
      const numEl = document.createElement("div");
      numEl.className = "line-num";
      if (this.voltaPinned && line.lineNumber === this.blueprint.voltaLine) {
        numEl.innerHTML = `<img class="volta-marker-inline" src="assets/sprites/volta_hinge.png" alt="Volta">`;
      } else {
        numEl.textContent = String(line.lineNumber);
      }
      const socketEl = document.createElement("div");
      socketEl.className = "rhyme-socket";
      if (!line.isSlot) {
        socketEl.classList.add("fixed");
        socketEl.textContent = line.rhyme;
      } else if (slotState?.placedRhyme) {
        socketEl.classList.add("placed");
        socketEl.textContent = slotState.placedRhyme;
      } else {
        socketEl.classList.add("open");
        socketEl.textContent = "?";
      }
      if (line.isSlot && slotState && !slotState.locked) {
        socketEl.addEventListener("click", (e) => {
          e.stopPropagation();
          this.handlePlaceRhyme(line, row);
        });
        socketEl.addEventListener("dragover", (e) => {
          e.preventDefault();
          socketEl.classList.add("drop-target");
        });
        socketEl.addEventListener("dragleave", () => {
          socketEl.classList.remove("drop-target");
        });
        socketEl.addEventListener("drop", (e) => {
          e.preventDefault();
          socketEl.classList.remove("drop-target");
          const dragged = e.dataTransfer?.getData("text/plain");
          if (dragged) this.selectedTile = dragged;
          this.handlePlaceRhyme(line, row);
        });
      }
      const textEl = document.createElement("div");
      textEl.className = "line-text";
      const activeVariant = line.isSlot && line.variants && slotState ? line.variants[slotState.variantIndex] : { text: line.text, syllables: line.targetSyllables };
      textEl.innerHTML = this.highlightEndWord(activeVariant.text, line.endWord);
      const sylWrap = document.createElement("div");
      sylWrap.className = "syllable-control";
      const sylMatches = activeVariant.syllables === line.targetSyllables;
      if (line.isSlot && slotState && !slotState.locked && line.variants) {
        const tunePill = document.createElement("span");
        tunePill.className = `syl-btn ${sylMatches ? "matched" : "needs-tune"}`;
        tunePill.setAttribute("tabindex", "0");
        tunePill.title = "Click or tap to tune syllable measure";
        tunePill.textContent = `${activeVariant.syllables}/${line.targetSyllables} \u21BB`;
        tunePill.addEventListener("click", (e) => {
          e.stopPropagation();
          this.handleTuneSyllables(line, row);
        });
        tunePill.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            this.handleTuneSyllables(line, row);
          }
        });
        sylWrap.appendChild(tunePill);
      } else {
        const badge = document.createElement("span");
        badge.className = "syl-badge";
        if (!line.isSlot) {
          badge.classList.add("fixed");
          badge.textContent = `${line.targetSyllables} syl`;
        } else {
          badge.classList.add("matched");
          badge.textContent = `${activeVariant.syllables}/${line.targetSyllables}`;
        }
        sylWrap.appendChild(badge);
      }
      row.addEventListener("click", () => {
        if (this.phase === "volta" && this.voltaArmed) {
          this.handlePinVolta(line.lineNumber, row);
        }
      });
      row.appendChild(numEl);
      row.appendChild(socketEl);
      row.appendChild(textEl);
      row.appendChild(sylWrap);
      return row;
    }
    handlePlaceRhyme(line, rowEl) {
      this.audio.unlockAndStartBgm();
      if (!this.selectedTile) {
        this.setFeedback("Select a rhyme tile from the Curator's Desk tray first.", "neutral");
        return;
      }
      const slot = this.slotStates.get(line.lineNumber);
      if (!slot || slot.locked) return;
      if (this.selectedTile !== line.rhyme) {
        this.audio.playErrorThud();
        rowEl.classList.remove("shake");
        void rowEl.offsetWidth;
        rowEl.classList.add("shake");
        this.setFeedback(
          `Tile "${this.selectedTile}" does not match Line ${line.lineNumber}'s end-word ("${line.endWord.replace(/[.,;?:]$/, "")}"). Check the ${this.blueprint.formName} rhyme scheme (${this.blueprint.schemeSummary}).`,
          "error"
        );
        return;
      }
      slot.placedRhyme = this.selectedTile;
      this.audio.playTileClick();
      this.checkSlotLock(line, rowEl);
    }
    handleTuneSyllables(line, rowEl) {
      this.audio.unlockAndStartBgm();
      const slot = this.slotStates.get(line.lineNumber);
      if (!slot || slot.locked || !line.variants) return;
      slot.variantIndex = (slot.variantIndex + 1) % line.variants.length;
      const chosen = line.variants[slot.variantIndex];
      const matched = chosen.syllables === line.targetSyllables;
      this.audio.playSyllableTick(matched);
      if (matched && !slot.placedRhyme) {
        this.setFeedback(
          `Line ${line.lineNumber} calibrated to ${line.targetSyllables} syllables! Now place its matching rhyme tile to lock it in gold.`,
          "neutral"
        );
      } else if (!matched) {
        this.setFeedback(
          `Line ${line.lineNumber} measures ${chosen.syllables} syllables \u2014 tune it to exact ${line.targetSyllables}-syllable meter.`,
          "neutral"
        );
      }
      this.checkSlotLock(line, rowEl);
    }
    checkSlotLock(line, rowEl) {
      const slot = this.slotStates.get(line.lineNumber);
      if (!slot || !line.variants) return;
      const chosen = line.variants[slot.variantIndex];
      const rhymeOk = slot.placedRhyme === line.rhyme;
      const meterOk = chosen.syllables === line.targetSyllables;
      if (rhymeOk && meterOk) {
        slot.locked = true;
        this.score += 50;
        this.audio.playSlotLock();
        const rect = rowEl.getBoundingClientRect();
        this.bgRenderer.triggerBorderShimmer(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 0.9, false);
        const { locked, total } = this.getSlotCounts();
        if (locked === total) {
          this.phase = "volta";
          this.voltaArmed = true;
          this.setFeedback(this.blueprint.voltaPrompt, "success");
        } else {
          this.setFeedback(
            `Line ${line.lineNumber} locked in gold! (${line.rhyme} \xB7 ${line.targetSyllables} syllables). ${total - locked} structural slot${total - locked === 1 ? "" : "s"} remaining.`,
            "success"
          );
        }
      }
      this.renderBlueprint();
      this.updatePhaseUi();
      this.updateHud();
      this.syncHandleState();
    }
    handlePinVolta(lineNumber, rowEl) {
      this.audio.unlockAndStartBgm();
      if (this.phase !== "volta") return;
      const bp = this.blueprint;
      if (lineNumber !== bp.voltaLine) {
        this.audio.playErrorThud();
        if (rowEl) {
          rowEl.classList.remove("shake");
          void rowEl.offsetWidth;
          rowEl.classList.add("shake");
        }
        const hint = lineNumber < bp.voltaLine ? bp.beforeVoltaHint : bp.afterVoltaHint;
        this.setFeedback(`Line ${lineNumber}: ${hint}`, "error");
        return;
      }
      this.voltaPinned = true;
      this.voltaArmed = false;
      this.phase = "reflection";
      this.score += 150;
      this.audio.playVoltaSnap();
      this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.5, window.innerHeight * 0.45, 1.25, false);
      this.setFeedback(bp.voltaSuccessNote, "success");
      this.renderBlueprint();
      this.updatePhaseUi();
      this.tensionGraph.reveal(bp);
      this.renderReflection();
      this.updateHud();
      this.syncHandleState();
    }
    renderReflection() {
      const bp = this.blueprint;
      this.reflectionQuestionEl.textContent = bp.reflection.question;
      this.reflectionChoicesEl.innerHTML = "";
      bp.reflection.choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = choice.text;
        btn.addEventListener("click", () => {
          if (this.reflectionAnswered) return;
          this.audio.unlockAndStartBgm();
          if (!choice.isCorrect) {
            btn.classList.add("wrong");
            this.audio.playErrorThud();
            this.setFeedback(choice.feedback, "error");
            return;
          }
          btn.classList.add("correct");
          this.reflectionAnswered = true;
          this.phase = "complete";
          this.score += 200;
          this.completedIds.add(bp.id);
          this.audio.playSealComplete();
          this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.72, window.innerHeight * 0.72, 1.35, false);
          this.setFeedback(choice.feedback, "success");
          this.persistProgress();
          this.renderLevelTabs();
          this.updatePhaseUi();
          this.updateHud();
          this.syncHandleState();
        });
        this.reflectionChoicesEl.appendChild(btn);
      });
    }
    getSlotCounts() {
      let locked = 0;
      let total = 0;
      this.slotStates.forEach((s) => {
        total++;
        if (s.locked) locked++;
      });
      return { locked, total };
    }
    updateHud() {
      this.scoreDisplayEl.textContent = `Curator Score: ${this.score}`;
      const { locked, total } = this.getSlotCounts();
      this.progressBadgeEl.textContent = `${locked} / ${total} Locked`;
    }
    updatePhaseUi() {
      const bp = this.blueprint;
      if (this.phase === "tiling" || this.phase === "title") {
        this.phaseBannerEl.textContent = "Step 1: Lock Rhyme & Syllables";
        this.tilingCardEl.classList.remove("hidden-el");
        this.voltaCardEl.classList.remove("hidden-el");
        this.voltaToolBtn.disabled = true;
        this.voltaToolBtn.classList.remove("armed");
        this.voltaStatusTagEl.textContent = "Locked";
        this.voltaToolSubEl.textContent = "Complete all structural tiles first.";
        this.graphCardEl.classList.add("hidden-el");
        this.reflectionCardEl.classList.add("hidden-el");
        this.sealCardEl.classList.add("hidden-el");
      } else if (this.phase === "volta") {
        this.phaseBannerEl.textContent = "Step 2: Pin the Golden Volta Hinge";
        this.tilingCardEl.classList.add("hidden-el");
        this.voltaCardEl.classList.remove("hidden-el");
        this.voltaToolBtn.disabled = false;
        this.voltaToolBtn.classList.toggle("armed", this.voltaArmed);
        this.voltaStatusTagEl.textContent = this.voltaArmed ? "Armed \u2014 Tap Line" : "Ready";
        this.voltaToolSubEl.textContent = this.voltaArmed ? "Click or tap the exact turning line on the blueprint." : "Tap to arm the Volta Hinge.";
        this.graphCardEl.classList.add("hidden-el");
        this.reflectionCardEl.classList.add("hidden-el");
        this.sealCardEl.classList.add("hidden-el");
      } else if (this.phase === "reflection") {
        this.phaseBannerEl.textContent = "Step 3: Thematic Tension & Reflection";
        this.tilingCardEl.classList.add("hidden-el");
        this.voltaCardEl.classList.add("hidden-el");
        this.graphCardEl.classList.remove("hidden-el");
        this.reflectionCardEl.classList.remove("hidden-el");
        this.sealCardEl.classList.add("hidden-el");
      } else if (this.phase === "complete") {
        this.phaseBannerEl.textContent = "Blueprint Archived \u2713";
        this.tilingCardEl.classList.add("hidden-el");
        this.voltaCardEl.classList.add("hidden-el");
        this.graphCardEl.classList.remove("hidden-el");
        this.reflectionCardEl.classList.remove("hidden-el");
        this.sealCardEl.classList.remove("hidden-el");
        const allDone = this.completedIds.size === POEM_BLUEPRINTS.length;
        this.sealSummaryEl.textContent = allDone ? `All ${POEM_BLUEPRINTS.length} poetic forms archived! Final Curator Score: ${this.score}.` : `${bp.formName} sealed (${this.completedIds.size}/${POEM_BLUEPRINTS.length} archived).`;
        this.nextLevelBtn.textContent = allDone ? "Revisit Level I \u2192" : "Next Blueprint \u2192";
      }
    }
    setFeedback(msg, tone) {
      this.feedbackBoxEl.textContent = msg;
      this.feedbackBoxEl.className = "feedback-box";
      if (tone === "error") this.feedbackBoxEl.classList.add("error");
      if (tone === "success") this.feedbackBoxEl.classList.add("success");
    }
    startLoop() {
      this.lastFrameTs = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastFrameTs) / 1e3));
        this.lastFrameTs = ts;
        if (!this.paused) {
          this.step(dt);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    step(dt) {
      this.bgRenderer.update(dt);
      this.bgRenderer.render();
      this.tensionGraph.update(dt);
      this.syncHandleState();
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: "title",
          phase: this.phase,
          levelIndex: this.levelIndex,
          levelId: this.blueprint.id,
          score: this.score,
          lives: 3,
          lockedSlots: 0,
          totalSlots: 0,
          voltaPinned: false,
          completedCount: 0,
          player: { x: 640, y: 360 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startLevel: (index) => {
          this.dismissTitleOverlay();
          this.loadLevel(index, false);
        },
        solveCurrentTiling: () => {
          if (this.phase === "title") {
            this.dismissTitleOverlay();
            this.phase = "tiling";
          }
          for (const line of this.blueprint.lines) {
            if (line.isSlot && line.variants) {
              const slot = this.slotStates.get(line.lineNumber);
              if (slot && !slot.locked) {
                slot.placedRhyme = line.rhyme;
                const matchIdx = line.variants.findIndex((v) => v.syllables === line.targetSyllables);
                slot.variantIndex = matchIdx >= 0 ? matchIdx : 1;
                slot.locked = true;
                this.score += 50;
              }
            }
          }
          this.phase = "volta";
          this.voltaArmed = true;
          this.setFeedback(this.blueprint.voltaPrompt, "success");
          this.renderBlueprint();
          this.updatePhaseUi();
          this.updateHud();
          this.syncHandleState();
        },
        pinVolta: (lineNumber) => {
          this.handlePinVolta(lineNumber);
        }
      };
    }
    syncHandleState() {
      if (!window.game) return;
      const { locked, total } = this.getSlotCounts();
      const ptr = this.bgRenderer.getPointer();
      window.game.state = {
        screen: this.phase === "title" ? "title" : "playing",
        phase: this.phase,
        levelIndex: this.levelIndex,
        levelId: this.blueprint.id,
        score: this.score,
        lives: 3,
        lockedSlots: locked,
        totalSlots: total,
        voltaPinned: this.voltaPinned,
        completedCount: this.completedIds.size,
        player: { x: Math.round(ptr.x), y: Math.round(ptr.y) }
      };
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new VoltaArchitectGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jYW52YXNSZW5kZXJlci50cyIsICIuLi9zcmMvdGVuc2lvbkdyYXBoLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFBvZW1CbHVlcHJpbnQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBPRU1fQkxVRVBSSU5UUzogUG9lbUJsdWVwcmludFtdID0gW1xuICB7XG4gICAgaWQ6ICdwZXRyYXJjaGFuJyxcbiAgICBzaG9ydE5hbWU6ICdJLiBQZXRyYXJjaGFuJyxcbiAgICBmb3JtTmFtZTogJ1BldHJhcmNoYW4gU29ubmV0JyxcbiAgICB0aXRsZTogXCJUaGUgQ2FydG9ncmFwaGVyJ3MgTGFudGVyblwiLFxuICAgIHNjaGVtZVN1bW1hcnk6ICdBQkJBQUJCQSBcdTAwQjcgQ0RFQ0RFJyxcbiAgICBtZXRlck5vdGU6ICcxMCBzeWxsYWJsZXMgLyBsaW5lIChJYW1iaWMgUGVudGFtZXRlciknLFxuICAgIHZvbHRhTGluZTogOSxcbiAgICB2b2x0YVByb21wdDogJ0FsbCBzdHJ1Y3R1cmFsIHRpbGVzIGxvY2tlZCEgQXJtIHRoZSBHb2xkZW4gVm9sdGEgSGluZ2UgYW5kIHBpbiB0aGUgZXhhY3QgbGluZSB3aGVyZSBkb3VidCB0dXJucyB0byByZXNvbHZlLicsXG4gICAgdm9sdGFTdWNjZXNzTm90ZTogJ1ZvbHRhIHBpbm5lZCBhdCBMaW5lIDkhIEF0IHRoZSBTZXN0ZXQgdGhyZXNob2xkLCBcIllldCB3aGVuIEkgbGlmdCBteSBsYW50ZXJuXCIgcGl2b3RzIGZyb20gZmVhciBvZiBmb2cgdG8gc3RlYWR5IGlubmVyIHJlc29sdmUuJyxcbiAgICBiZWZvcmVWb2x0YUhpbnQ6ICdUb28gZWFybHkgXHUyMDE0IHRoaXMgbGluZSBzdGlsbCBzaXRzIGluc2lkZSB0aGUgT2N0YXZlLCBhY2N1bXVsYXRpbmcgdGhlIHNwZWFrZXJcXCdzIGFueGlldHkgYW5kIGNvbmZ1c2lvbi4gTG9vayB3aGVyZSB0aGUgU2VzdGV0IGJlZ2lucy4nLFxuICAgIGFmdGVyVm9sdGFIaW50OiAnVGhlIHR1cm4gaGFzIGFscmVhZHkgYmVndW4hIExvb2sgc2xpZ2h0bHkgZWFybGllciB0byB0aGUgZXhhY3Qgb3BlbmluZyBsaW5lIG9mIHRoZSBTZXN0ZXQgd2hlcmUgdGhlIHNwZWFrZXJcXCdzIHN0YW5jZSBmaXJzdCBwaXZvdHMuJyxcbiAgICB0ZW5zaW9uU3RhcnRMYWJlbDogJ09jdGF2ZTogRG91YnQgJiBGb2cnLFxuICAgIHRlbnNpb25FbmRMYWJlbDogJ1Nlc3RldDogSW5uZXIgUmVzb2x2ZScsXG4gICAgc3RhbnphczogW1xuICAgICAgeyBuYW1lOiAnT2N0YXZlIChQcm9ibGVtKScsIHNjaGVtZUxhYmVsOiAnQSBCIEIgQSBcdTAwQjcgQSBCIEIgQScsIHN0YXJ0TGluZTogMSwgZW5kTGluZTogOCB9LFxuICAgICAgeyBuYW1lOiAnU2VzdGV0IChSZXNvbHV0aW9uKScsIHNjaGVtZUxhYmVsOiAnQyBEIEUgXHUwMEI3IEMgRCBFJywgc3RhcnRMaW5lOiA5LCBlbmRMaW5lOiAxNCwgaXNQb3N0Vm9sdGE6IHRydWUgfSxcbiAgICBdLFxuICAgIGF2YWlsYWJsZVRpbGVzOiBbJ0EnLCAnQicsICdDJywgJ0QnLCAnRSddLFxuICAgIGxpbmVzOiBbXG4gICAgICB7IGxpbmVOdW1iZXI6IDEsIHJoeW1lOiAnQScsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdJIG1hcHBlZCB0aGUgaGFyYm9yIHRocm91Z2ggYSBibGluZGluZyBoYXplLCcsIGVuZFdvcmQ6ICdoYXplLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuNDIgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogMixcbiAgICAgICAgcmh5bWU6ICdCJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1doZXJlIHNoaWZ0aW5nIHNob2FscyBlcmFzZWQgZWFjaCBpbmtlZCBmcm9udGllcjsnLFxuICAgICAgICBlbmRXb3JkOiAnZnJvbnRpZXI7JyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1doZXJlIHNob2FscyBlcmFzZWQgZWFjaCBpbmtlZCBmcm9udGllcjsnLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdXaGVyZSBzaGlmdGluZyBzaG9hbHMgZXJhc2VkIGVhY2ggaW5rZWQgZnJvbnRpZXI7Jywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1doZXJlIHNoaWZ0aW5nIGhpZGRlbiBzaG9hbHMgZXJhc2VkIGVhY2ggaW5rZWQgZnJvbnRpZXI7Jywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAwLFxuICAgICAgICB0ZW5zaW9uOiAwLjUyLFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMywgcmh5bWU6ICdCJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ015IGNvbXBhc3MgdHJlbWJsZWQgaW4gdGhlIHNhbHQtc3RhaW5lZCB5ZWFyLCcsIGVuZFdvcmQ6ICd5ZWFyLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuNjAgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogNCxcbiAgICAgICAgcmh5bWU6ICdBJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogXCJBbmQgbG9zdCBpdHMgbmVlZGxlIGluIHRoZSBsYW50ZXJuJ3MgYmxhemUuXCIsXG4gICAgICAgIGVuZFdvcmQ6ICdibGF6ZS4nLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnQW5kIGxvc3QgaXRzIG1hcmsgaW4gbGFudGVybiBibGF6ZS4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6IFwiQW5kIGxvc3QgaXRzIG5lZWRsZSBpbiB0aGUgbGFudGVybidzIGJsYXplLlwiLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiBcIkFuZCBsb3N0IGl0cyBzbGVuZGVyIG5lZWRsZSBpbiB0aGUgbGFudGVybidzIGJsYXplLlwiLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDIsXG4gICAgICAgIHRlbnNpb246IDAuNjgsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA1LCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnTm8gcGFyY2htZW50IGNoYXJ0IGNvdWxkIGNhbG0gdGhlIHJlc3RsZXNzIG1hemUsJywgZW5kV29yZDogJ21hemUsJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC43NCB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiA2LFxuICAgICAgICByaHltZTogJ0InLFxuICAgICAgICB0YXJnZXRTeWxsYWJsZXM6IDEwLFxuICAgICAgICB0ZXh0OiAnT3IgaG9sZCB0aGUgd2ludGVyIHRpZGUgZnJvbSBjcmVlcGluZyBuZWFyOycsXG4gICAgICAgIGVuZFdvcmQ6ICduZWFyOycsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdPciBob2xkIHRoZSB0aWRlIGZyb20gY3JlZXBpbmcgbmVhcjsnLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdPciBob2xkIHRoZSB3aW50ZXIgdGlkZSBmcm9tIGNyZWVwaW5nIG5lYXI7Jywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ09yIGhvbGQgdGhlIHJpc2luZyB3aW50ZXIgdGlkZSBmcm9tIGNyZWVwaW5nIG5lYXI7Jywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAwLFxuICAgICAgICB0ZW5zaW9uOiAwLjgyLFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogNywgcmh5bWU6ICdCJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ0kgdHJhY2VkIGVhY2ggaG9sbG93IHNoYWRvdyBib3JuIG9mIGZlYXIsJywgZW5kV29yZDogJ2ZlYXIsJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC45MCB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA4LCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnQW5kIGN1cnNlZCB0aGUgZm9nIHRoYXQgc3dhbGxvd2VkIGFsbCBteSBkYXlzLicsIGVuZFdvcmQ6ICdkYXlzLicsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuOTYgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogOSxcbiAgICAgICAgcmh5bWU6ICdDJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1lldCB3aGVuIEkgbGlmdCBteSBsYW50ZXJuIHRvIHRoZSBnbGFzcywnLFxuICAgICAgICBlbmRXb3JkOiAnZ2xhc3MsJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1lldCB3aGVuIEkgbGlmdCBteSBsYW1wIHRvIGdsYXNzLCcsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1lldCB3aGVuIEkgbGlmdCBteSBsYW50ZXJuIHRvIHRoZSBnbGFzcywnLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnWWV0IHdoZW4gSSBsaWZ0IG15IGJ1cm5pbmcgbGFudGVybiB0byB0aGUgZ2xhc3MsJywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAyLFxuICAgICAgICB0ZW5zaW9uOiAwLjc2LFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTAsIHJoeW1lOiAnRCcsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdUaGUgc3RlYWR5IGZsYW1lIHJldmVhbHMgbm8gY29hc3RhbCB3YWxsLCcsIGVuZFdvcmQ6ICd3YWxsLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuNjAgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogMTEsXG4gICAgICAgIHJoeW1lOiAnRScsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTAsXG4gICAgICAgIHRleHQ6ICdCdXQgb3BlbiB3YXRlciB3YWl0aW5nIHRvIGJlIGNyb3NzZWQuJyxcbiAgICAgICAgZW5kV29yZDogJ2Nyb3NzZWQuJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ0J1dCBvcGVuIHdhdmVzIHdhaXQgdG8gYmUgY3Jvc3NlZC4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdCdXQgb3BlbiB3YXRlciB3YWl0aW5nIHRvIGJlIGNyb3NzZWQuJywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ0J1dCBvcGVuIHNpbHZlciB3YXRlciB3YWl0aW5nIHRvIGJlIGNyb3NzZWQuJywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAwLFxuICAgICAgICB0ZW5zaW9uOiAwLjQ2LFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTIsIHJoeW1lOiAnQycsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdUaGUgY2xvdWRzIHRoYXQgd2VpZ2hlZCB1cG9uIG15IHNob3VsZGVycyBwYXNzOycsIGVuZFdvcmQ6ICdwYXNzOycsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuMzQgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTMsIHJoeW1lOiAnRCcsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6IFwiSSBuZWVkIG5vIG1hcCB0byBhbnN3ZXIgbW9ybmluZydzIGNhbGwsXCIsIGVuZFdvcmQ6ICdjYWxsLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuMjQgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogMTQsXG4gICAgICAgIHJoeW1lOiAnRScsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTAsXG4gICAgICAgIHRleHQ6ICdGb3IgY291cmFnZSBzdGVlcnMgdGhlIHZlc3NlbCBvbmNlIHRob3VnaHQgbG9zdC4nLFxuICAgICAgICBlbmRXb3JkOiAnbG9zdC4nLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnRm9yIGNvdXJhZ2Ugc3RlZXJzIHRoZSBzaGlwIG9uY2UgbG9zdC4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdGb3IgY291cmFnZSBzdGVlcnMgdGhlIHZlc3NlbCBvbmNlIHRob3VnaHQgbG9zdC4nLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnRm9yIHN0ZWFkeSBjb3VyYWdlIHN0ZWVycyB0aGUgdmVzc2VsIG9uY2UgdGhvdWdodCBsb3N0LicsIHN5bGxhYmxlczogMTIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnRJbmRleDogMixcbiAgICAgICAgdGVuc2lvbjogMC4xNixcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZWZsZWN0aW9uOiB7XG4gICAgICBxdWVzdGlvbjogJ0hvdyBkb2VzIHRoZSBQZXRyYXJjaGFuIGZvcm0gcmVpbmZvcmNlIHRoZSBzcGVha2VyXFwncyBlbW90aW9uYWwgcGl2b3Q/JyxcbiAgICAgIGNob2ljZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdUaGUgY2xlYW4gYnJlYWsgZnJvbSB0aGUgdGlnaHQgZW5jbG9zZWQgT2N0YXZlIChBQkJBQUJCQSkgaW50byB0aGUgZnJlc2gsIG9wZW4gU2VzdGV0IHJoeW1lcyAoQ0RFQ0RFKSBtaXJyb3JzIHRoZSBzaGlmdCBmcm9tIGNsYXVzdHJvcGhvYmljIGRvdWJ0IHRvIGxpYmVyYXRlZCByZXNvbHZlLicsXG4gICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnUHJlY2lzZWx5ISBUaGUgYXJjaGl0ZWN0dXJhbCBicmVhayBhdCBMaW5lIDkgcGh5c2ljYWxseSBzZXBhcmF0ZXMgdGhlIHByb2JsZW0gZnJvbSBpdHMgZW1vdGlvbmFsIHJlbGVhc2UuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdSZXBlYXRpbmcgdGhlIGV4YWN0IHNhbWUgQSBhbmQgQiByaHltZXMgdGhyb3VnaG91dCBhbGwgZm91cnRlZW4gbGluZXMgcHJvdmVzIHRoZSBzcGVha2VyIG5ldmVyIGVzY2FwZXMgdGhlIGZvZy4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdMb29rIGF0IHRoZSBTZXN0ZXQgcmh5bWVzIFx1MjAxNCBpdCBpbnRyb2R1Y2VzIGJyYW5kLW5ldyBDLCBELCBhbmQgRSBzb3VuZHMgcmlnaHQgYXQgdGhlIHZvbHRhLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnRHJvcHBpbmcgdGhlIHN5bGxhYmxlIGNvdW50IGluIGhhbGYgZHVyaW5nIHRoZSBTZXN0ZXQgc3BlZWRzIHVwIHRoZSBzaGlwIGludG8gYSBzdG9ybS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdFdmVyeSBsaW5lIGhvbGRzIGEgc3RlYWR5IDEwLXN5bGxhYmxlIG1lYXN1cmU7IHRoZSBwaXZvdCBjb21lcyBmcm9tIHRoZSBzdGFuemEgYW5kIHJoeW1lLXNjaGVtZSBzaGlmdC4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaGFrZXNwZWFyZWFuJyxcbiAgICBzaG9ydE5hbWU6ICdJSS4gU2hha2VzcGVhcmVhbicsXG4gICAgZm9ybU5hbWU6ICdTaGFrZXNwZWFyZWFuIFNvbm5ldCcsXG4gICAgdGl0bGU6IFwiVGhlIENsb2NrbWFrZXIncyBEb3VidFwiLFxuICAgIHNjaGVtZVN1bW1hcnk6ICdBQkFCIFx1MDBCNyBDRENEIFx1MDBCNyBFRkVGIFx1MDBCNyBHRycsXG4gICAgbWV0ZXJOb3RlOiAnMTAgc3lsbGFibGVzIC8gbGluZSAoSWFtYmljIFBlbnRhbWV0ZXIpJyxcbiAgICB2b2x0YUxpbmU6IDEzLFxuICAgIHZvbHRhUHJvbXB0OiAnQWxsIHRocmVlIHF1YXRyYWlucyBhbmQgdGhlIGNvdXBsZXQgYXJlIGRyYWZ0ZWQhIFBpbiB0aGUgR29sZGVuIFZvbHRhIEhpbmdlIG9uIHRoZSBleGFjdCB0dXJuaW5nIGxpbmUuJyxcbiAgICB2b2x0YVN1Y2Nlc3NOb3RlOiAnVm9sdGEgcGlubmVkIGF0IExpbmUgMTMhIEFmdGVyIHR3ZWx2ZSBsaW5lcyBvZiBtb3VudGluZyBkZWNheSwgdGhlIHJoeW1pbmcgY291cGxldCAoXCJTbyBsZXQgdGltZSBydW4uLi5cIikgZGVsaXZlcnMgYSBzd2lmdCwgcmVzb25hbnQgZXBpZ3JhbW1hdGljIHR1cm4uJyxcbiAgICBiZWZvcmVWb2x0YUhpbnQ6ICdOb3QgcXVpdGUgXHUyMDE0IGFjcm9zcyBhbGwgdGhyZWUgcXVhdHJhaW5zLCB0aGUgc3BlYWtlciBpcyBzdGlsbCBsYW1lbnRpbmcgcnVzdCwgYXV0dW1uLCBhbmQgbW9ydGFsIGdlYXJzLiBMb29rIGZvciB0aGUgc2hhcnAgY29uY2x1ZGluZyB0dXJuLicsXG4gICAgYWZ0ZXJWb2x0YUhpbnQ6ICdMaW5lIDE0IGNvbXBsZXRlcyB0aGUgdHVybiwgYnV0IHRoZSB2b2x0YSBpdHNlbGYgYmVnaW5zIG9uZSBsaW5lIGVhcmxpZXIgYXQgdGhlIG9wZW5pbmcgb2YgdGhlIGNsb3NpbmcgY291cGxldC4nLFxuICAgIHRlbnNpb25TdGFydExhYmVsOiAnMyBRdWF0cmFpbnM6IERlY2F5JyxcbiAgICB0ZW5zaW9uRW5kTGFiZWw6ICdDb3VwbGV0OiBDcmFmdCBFbmR1cmVzJyxcbiAgICBzdGFuemFzOiBbXG4gICAgICB7IG5hbWU6ICdRdWF0cmFpbiBJJywgc2NoZW1lTGFiZWw6ICdBIEIgQSBCJywgc3RhcnRMaW5lOiAxLCBlbmRMaW5lOiA0IH0sXG4gICAgICB7IG5hbWU6ICdRdWF0cmFpbiBJSScsIHNjaGVtZUxhYmVsOiAnQyBEIEMgRCcsIHN0YXJ0TGluZTogNSwgZW5kTGluZTogOCB9LFxuICAgICAgeyBuYW1lOiAnUXVhdHJhaW4gSUlJJywgc2NoZW1lTGFiZWw6ICdFIEYgRSBGJywgc3RhcnRMaW5lOiA5LCBlbmRMaW5lOiAxMiB9LFxuICAgICAgeyBuYW1lOiAnQ2xvc2luZyBDb3VwbGV0Jywgc2NoZW1lTGFiZWw6ICdHIEcnLCBzdGFydExpbmU6IDEzLCBlbmRMaW5lOiAxNCwgaXNQb3N0Vm9sdGE6IHRydWUgfSxcbiAgICBdLFxuICAgIGF2YWlsYWJsZVRpbGVzOiBbJ0EnLCAnQicsICdDJywgJ0QnLCAnRScsICdGJywgJ0cnXSxcbiAgICBsaW5lczogW1xuICAgICAgeyBsaW5lTnVtYmVyOiAxLCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnSSB3b3VuZCB0aGUgYnJhc3MgdG8gdGFtZSB0aGUgZmxlZXRpbmcgaG91ciwnLCBlbmRXb3JkOiAnaG91ciwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjM2IH0sXG4gICAgICB7XG4gICAgICAgIGxpbmVOdW1iZXI6IDIsXG4gICAgICAgIHJoeW1lOiAnQicsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTAsXG4gICAgICAgIHRleHQ6ICdBbmQgc2V0IHR3ZWx2ZSBzaWx2ZXIgaGFuZHMgdG8gZ3VhcmQgdGhlIGRheTsnLFxuICAgICAgICBlbmRXb3JkOiAnZGF5OycsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdBbmQgc2V0IHR3ZWx2ZSBoYW5kcyB0byBndWFyZCB0aGUgZGF5OycsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ0FuZCBzZXQgdHdlbHZlIHNpbHZlciBoYW5kcyB0byBndWFyZCB0aGUgZGF5OycsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbmQgc2V0IHR3ZWx2ZSBnbGVhbWluZyBzaWx2ZXIgaGFuZHMgdG8gZ3VhcmQgdGhlIGRheTsnLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNDIsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiAzLCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnWWV0IHJ1c3QgY3JlcHQgc29mdGx5IHRocm91Z2ggdGhlIGlyb24gdG93ZXIsJywgZW5kV29yZDogJ3Rvd2VyLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuNTQgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogNCxcbiAgICAgICAgcmh5bWU6ICdCJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ0FuZCBzdG9sZSB0aGUgZ2lsZGVkIG1pbnV0ZXMgYWxsIGF3YXkuJyxcbiAgICAgICAgZW5kV29yZDogJ2F3YXkuJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ0FuZCBzdG9sZSB0aGUgbWludXRlcyBhbGwgYXdheS4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbmQgc3RvbGUgdGhlIGdpbGRlZCBtaW51dGVzIGFsbCBhd2F5LicsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbmQgc3RvbGUgdGhlIHNoaW5pbmcgZ2lsZGVkIG1pbnV0ZXMgYWxsIGF3YXkuJywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAyLFxuICAgICAgICB0ZW5zaW9uOiAwLjYyLFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogNSwgcmh5bWU6ICdDJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ0kgZm9yZ2VkIG5ldyBzcHJpbmdzIHRvIGhvbGQgdGhlIHN1bW1lciBsaWdodCwnLCBlbmRXb3JkOiAnbGlnaHQsJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC42NiB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA2LCByaHltZTogJ0QnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnQW5kIGxvY2tlZCB0aGUgY2hpbWVzIGJlaGluZCBhIGNyeXN0YWwgZG9vcjsnLCBlbmRXb3JkOiAnZG9vcjsnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjcwIH0sXG4gICAgICB7XG4gICAgICAgIGxpbmVOdW1iZXI6IDcsXG4gICAgICAgIHJoeW1lOiAnQycsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTAsXG4gICAgICAgIHRleHQ6ICdTdGlsbCBhdXR1bW4gc2hhZG93cyBsZW5ndGhlbmVkIGludG8gbmlnaHQsJyxcbiAgICAgICAgZW5kV29yZDogJ25pZ2h0LCcsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdTdGlsbCBzaGFkb3dzIGxlbmd0aGVuZWQgaW50byBuaWdodCwnLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdTdGlsbCBhdXR1bW4gc2hhZG93cyBsZW5ndGhlbmVkIGludG8gbmlnaHQsJywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1N0aWxsIHF1aWV0IGF1dHVtbiBzaGFkb3dzIGxlbmd0aGVuZWQgaW50byBuaWdodCwnLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNzgsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA4LCByaHltZTogJ0QnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnQW5kIGh1c2hlZCB0aGUgYmVsbHMgSSBsYWJvcmVkIHRvIHJlc3RvcmUuJywgZW5kV29yZDogJ3Jlc3RvcmUuJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC44NCB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA5LCByaHltZTogJ0UnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnSWYgZ2VhcnMgbXVzdCB5aWVsZCBhbmQgYWxsIG15IGNoaW1lcyBncm93IGNvbGQsJywgZW5kV29yZDogJ2NvbGQsJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC44OCB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAxMCxcbiAgICAgICAgcmh5bWU6ICdGJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1doeSBjYXJ2ZSB0aGVzZSB3aGVlbHMgd2l0aCBwYXRpZW50LCBhY2hpbmcgYXJ0PycsXG4gICAgICAgIGVuZFdvcmQ6ICdhcnQ/JyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1doeSBjYXJ2ZSB0aGVzZSB3aGVlbHMgd2l0aCBhY2hpbmcgYXJ0PycsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1doeSBjYXJ2ZSB0aGVzZSB3aGVlbHMgd2l0aCBwYXRpZW50LCBhY2hpbmcgYXJ0PycsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdXaHkgY2FydmUgdGhlc2Ugc2xlbmRlciB3aGVlbHMgd2l0aCBwYXRpZW50LCBhY2hpbmcgYXJ0PycsIHN5bGxhYmxlczogMTIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnRJbmRleDogMixcbiAgICAgICAgdGVuc2lvbjogMC45NCxcbiAgICAgIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDExLCByaHltZTogJ0UnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnTm8gY2xvY2sgY2FuIGJpbmQgdGhlIHNlYXNvbnMgYXMgdGhleSBmb2xkLCcsIGVuZFdvcmQ6ICdmb2xkLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuOTcgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTIsIHJoeW1lOiAnRicsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdPciBrZWVwIG9uZSBnb2xkZW4gbW9tZW50IGF0IGl0cyBzdGFydC4nLCBlbmRXb3JkOiAnc3RhcnQuJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC45OSB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAxMyxcbiAgICAgICAgcmh5bWU6ICdHJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1NvIGxldCB0aW1lIHJ1blx1MjAxNGZvciB3aGF0IHdlIHNoYXBlIHdpdGggY2FyZScsXG4gICAgICAgIGVuZFdvcmQ6ICdjYXJlJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1NvIGxldCB0aW1lIHJ1blx1MjAxNG91ciBjcmFmdCB3aXRoIGNhcmUnLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdTbyBsZXQgdGltZSBydW5cdTIwMTRmb3Igd2hhdCB3ZSBzaGFwZSB3aXRoIGNhcmUnLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU28gbGV0IHRpbWUgc3dpZnRseSBydW5cdTIwMTRmb3Igd2hhdCB3ZSBzaGFwZSB3aXRoIGNhcmUnLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNDgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAxNCxcbiAgICAgICAgcmh5bWU6ICdHJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ091dGxpdmVzIHRoZSBiZWxsIGFuZCBsaW5nZXJzIGluIHRoZSBhaXIuJyxcbiAgICAgICAgZW5kV29yZDogJ2Fpci4nLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnT3V0bGl2ZXMgdGhlIGJlbGwgaGlnaCBpbiB0aGUgYWlyLicsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ091dGxpdmVzIHRoZSBiZWxsIGFuZCBsaW5nZXJzIGluIHRoZSBhaXIuJywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ091dGxpdmVzIHRoZSByaW5naW5nIGJlbGwgYW5kIGxpbmdlcnMgaW4gdGhlIGFpci4nLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDIsXG4gICAgICAgIHRlbnNpb246IDAuMTgsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVmbGVjdGlvbjoge1xuICAgICAgcXVlc3Rpb246ICdXaHkgaXMgZGVsYXlpbmcgdGhlIHZvbHRhIHVudGlsIHRoZSBmaW5hbCBHRyBjb3VwbGV0IHNvIGVmZmVjdGl2ZSBpbiB0aGlzIFNoYWtlc3BlYXJlYW4gc29ubmV0PycsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGhyZWUgYWx0ZXJuYXRpbmcgcXVhdHJhaW5zIGxldCBkb3VidCBjb21wb3VuZCByZWxlbnRsZXNzbHksIG1ha2luZyB0aGUgc3VkZGVuIGFkamFjZW50IEdHIHJoeW1lIGZlZWwgbGlrZSBhIGRlY2lzaXZlLCByaW5naW5nIGNvdW50ZXJ3ZWlnaHQuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNYXN0ZXJmdWwgcmVhZGluZyEgVGhlIGltbWVkaWF0ZSBHRyBjaGltZSBzbmFwcyB0aGUgdGVuc2lvbiBvZiB0d2VsdmUgYWx0ZXJuYXRpbmcgbGluZXMgaW50byBhIHNpbmdsZSBtZW1vcmFibGUgcmVzb2x1dGlvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ1RoZSBjb3VwbGV0IGFiYW5kb25zIHJoeW1lIGFsdG9nZXRoZXIgdG8gbWltaWMgdGhlIHNvdW5kIG9mIGEgYnJva2VuIGNsb2NrLicsXG4gICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0NhcmUvYWlyIGlzIGFjdHVhbGx5IHRoZSB0aWdodGVzdCByaHltZSBpbiB0aGUgZW50aXJlIHBvZW0gXHUyMDE0IGFuIGFkamFjZW50IGNvdXBsZXQhJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdFYWNoIHF1YXRyYWluIHJlc29sdmVzIGEgc2VwYXJhdGUgcHJvYmxlbSwgc28gdGhlIGNvdXBsZXQgbWVyZWx5IHJlcGVhdHMgTGluZSAxLicsXG4gICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ05vdGljZSBob3cgUXVhdHJhaW5zIElcdTIwMTNJSUkgZXNjYWxhdGUgdGhlIHByb2JsZW0gZnJvbSBydXN0IHRvIHdpbnRlciB0byBleGlzdGVudGlhbCBkb3VidCBiZWZvcmUgTGluZSAxMyBmbGlwcyB0aGUgcHJlbWlzZS4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd2aWxsYW5lbGxlJyxcbiAgICBzaG9ydE5hbWU6ICdJSUkuIFZpbGxhbmVsbGUnLFxuICAgIGZvcm1OYW1lOiAnVmlsbGFuZWxsZScsXG4gICAgdGl0bGU6IFwiVGhlIFdlYXZlcidzIFJlZnJhaW5cIixcbiAgICBzY2hlbWVTdW1tYXJ5OiAnNVx1MDBEN0FCQSBcdTAwQjcgQUJBQSAoUmVmcmFpbnMgQTEgJiBBMiknLFxuICAgIG1ldGVyTm90ZTogJzEwIHN5bGxhYmxlcyAvIGxpbmUgXHUwMEI3IEFsdGVybmF0aW5nIFJlZnJhaW5zJyxcbiAgICB2b2x0YUxpbmU6IDE2LFxuICAgIHZvbHRhUHJvbXB0OiAnVGhlIGZpdmUgdGVyY2V0cyBhbmQgZmluYWwgcXVhdHJhaW4gYXJlIGFsaWduZWQhIFBpbiB0aGUgR29sZGVuIFZvbHRhIEhpbmdlIHdoZXJlIHRoZSBzcGVha2VyIGJyZWFrcyBvdXQgb2YgZmVhciBhbmQgcmVmcmFtZXMgdGhlIHJlZnJhaW5zLicsXG4gICAgdm9sdGFTdWNjZXNzTm90ZTogJ1ZvbHRhIHBpbm5lZCBhdCBMaW5lIDE2ISBFbnRlcmluZyB0aGUgZmluYWwgcXVhdHJhaW4sIFwiTm93IHN0ZXAgYmFjaywgZXllcyB1bmNsb3VkZWRcIiB0cmFuc2Zvcm1zIHRoZSB0cmVtYmxpbmcgbG9vbSBmcm9tIGFueGlldHkgaW50byBmaW5pc2hlZCBhcnQuJyxcbiAgICBiZWZvcmVWb2x0YUhpbnQ6ICdTdGlsbCBpbnNpZGUgdGhlIGNpcmNsaW5nIHRlcmNldHMgXHUyMDE0IHRoZSBzcGVha2VyIGlzIGNhdWdodCBpbiByZXBldGl0aW9uIGFuZCBkb3VidC4gTG9vayB0byB0aGUgZmluYWwgcXVhdHJhaW4gd2hlcmUgYm90aCByZWZyYWlucyBwcmVwYXJlIHRvIHVuaXRlLicsXG4gICAgYWZ0ZXJWb2x0YUhpbnQ6ICdZb3UgYXJlIGluc2lkZSB0aGUgcmVzb2x1dGlvbiBcdTIwMTQgY2hlY2sgdGhlIGV4YWN0IG9wZW5pbmcgbGluZSBvZiB0aGUgRmluYWwgUXVhdHJhaW4gd2hlcmUgdGhlIHNwZWFrZXIgc3RlcHMgYmFjayB0byBzZWUgdGhlIHdob2xlIHBhdHRlcm4uJyxcbiAgICB0ZW5zaW9uU3RhcnRMYWJlbDogJ1RlcmNldHM6IENpcmNsaW5nIERvdWJ0JyxcbiAgICB0ZW5zaW9uRW5kTGFiZWw6ICdRdWF0cmFpbjogVW5pZmllZCBQYXR0ZXJuJyxcbiAgICBzdGFuemFzOiBbXG4gICAgICB7IG5hbWU6ICdUZXJjZXQgSScsIHNjaGVtZUxhYmVsOiAnQTEgXHUwMEI3IEIgXHUwMEI3IEEyJywgc3RhcnRMaW5lOiAxLCBlbmRMaW5lOiAzIH0sXG4gICAgICB7IG5hbWU6ICdUZXJjZXQgSUknLCBzY2hlbWVMYWJlbDogJ0EgXHUwMEI3IEIgXHUwMEI3IEExJywgc3RhcnRMaW5lOiA0LCBlbmRMaW5lOiA2IH0sXG4gICAgICB7IG5hbWU6ICdUZXJjZXQgSUlJJywgc2NoZW1lTGFiZWw6ICdBIFx1MDBCNyBCIFx1MDBCNyBBMicsIHN0YXJ0TGluZTogNywgZW5kTGluZTogOSB9LFxuICAgICAgeyBuYW1lOiAnVGVyY2V0IElWJywgc2NoZW1lTGFiZWw6ICdBIFx1MDBCNyBCIFx1MDBCNyBBMScsIHN0YXJ0TGluZTogMTAsIGVuZExpbmU6IDEyIH0sXG4gICAgICB7IG5hbWU6ICdUZXJjZXQgVicsIHNjaGVtZUxhYmVsOiAnQSBcdTAwQjcgQiBcdTAwQjcgQTInLCBzdGFydExpbmU6IDEzLCBlbmRMaW5lOiAxNSB9LFxuICAgICAgeyBuYW1lOiAnRmluYWwgUXVhdHJhaW4nLCBzY2hlbWVMYWJlbDogJ0EgXHUwMEI3IEIgXHUwMEI3IEExIFx1MDBCNyBBMicsIHN0YXJ0TGluZTogMTYsIGVuZExpbmU6IDE5LCBpc1Bvc3RWb2x0YTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYXZhaWxhYmxlVGlsZXM6IFsnQScsICdCJywgJ0ExJywgJ0EyJ10sXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbGluZU51bWJlcjogMSwgcmh5bWU6ICdBMScsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdUaGUgc2lsdmVyIHRocmVhZCBzdGlsbCB0cmVtYmxlcyBvbiB0aGUgbG9vbSwnLCBlbmRXb3JkOiAnbG9vbSwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjQ1IH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDIsIHJoeW1lOiAnQicsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdBIGtub3Qgb2YgdHdpbGlnaHQgdGFuZ2xlZCBpbiBteSBoYW5kczsnLCBlbmRXb3JkOiAnaGFuZHM7JywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC41NSB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAzLFxuICAgICAgICByaHltZTogJ0EyJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1dlIGxlYXJuIHRvIHdlYXZlIHRoZSBsaWdodCBpbnNpZGUgdGhlIGdsb29tLicsXG4gICAgICAgIGVuZFdvcmQ6ICdnbG9vbS4nLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnV2Ugd2VhdmUgdGhlIGxpZ2h0IGluc2lkZSB0aGUgZ2xvb20uJywgc3lsbGFibGVzOiA4IH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2UgbGVhcm4gdG8gd2VhdmUgdGhlIGxpZ2h0IGluc2lkZSB0aGUgZ2xvb20uJywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1dlIHNsb3dseSBsZWFybiB0byB3ZWF2ZSB0aGUgbGlnaHQgaW5zaWRlIHRoZSBnbG9vbS4nLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNTAsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA0LCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnQ29sZCByYWZ0ZXJzIGxlYW4gYWJvdmUgdGhlIHF1aWV0IHJvb20sJywgZW5kV29yZDogJ3Jvb20sJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC42MiB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiA1LFxuICAgICAgICByaHltZTogJ0InLFxuICAgICAgICB0YXJnZXRTeWxsYWJsZXM6IDEwLFxuICAgICAgICB0ZXh0OiAnV2hpbGUgd2ludGVyIHdpbmQgdW5yYXZlbHMgYWxsIG15IHN0cmFuZHM7JyxcbiAgICAgICAgZW5kV29yZDogJ3N0cmFuZHM7JyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1doaWxlIHdpbmQgdW5yYXZlbHMgYWxsIG15IHN0cmFuZHM7Jywgc3lsbGFibGVzOiA4IH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2hpbGUgd2ludGVyIHdpbmQgdW5yYXZlbHMgYWxsIG15IHN0cmFuZHM7Jywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1doaWxlIGJpdHRlciB3aW50ZXIgd2luZCB1bnJhdmVscyBhbGwgbXkgc3RyYW5kczsnLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDIsXG4gICAgICAgIHRlbnNpb246IDAuNzQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiA2LFxuICAgICAgICByaHltZTogJ0ExJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1RoZSBzaWx2ZXIgdGhyZWFkIHN0aWxsIHRyZW1ibGVzIG9uIHRoZSBsb29tLicsXG4gICAgICAgIGVuZFdvcmQ6ICdsb29tLicsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdUaGUgdGhyZWFkIHN0aWxsIHRyZW1ibGVzIG9uIHRoZSBsb29tLicsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1RoZSBzaWx2ZXIgdGhyZWFkIHN0aWxsIHRyZW1ibGVzIG9uIHRoZSBsb29tLicsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdUaGUgc2xlbmRlciBzaWx2ZXIgdGhyZWFkIHN0aWxsIHRyZW1ibGVzIG9uIHRoZSBsb29tLicsIHN5bGxhYmxlczogMTIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnRJbmRleDogMCxcbiAgICAgICAgdGVuc2lvbjogMC43MixcbiAgICAgIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDcsIHJoeW1lOiAnQScsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdJIGZlYXJlZCBlYWNoIGJyb2tlbiBzdGl0Y2ggZm9yZXRvbGQgbXkgZG9vbSwnLCBlbmRXb3JkOiAnZG9vbSwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjg0IH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDgsIHJoeW1lOiAnQicsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdBbmQgZHJvcHBlZCB0aGUgc3BpbmRsZSBvbiB0aGUgdGltYmVyZWQgc3RhbmRzOycsIGVuZFdvcmQ6ICdzdGFuZHM7JywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC44OCB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA5LCByaHltZTogJ0EyJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ1dlIGxlYXJuIHRvIHdlYXZlIHRoZSBsaWdodCBpbnNpZGUgdGhlIGdsb29tLicsIGVuZFdvcmQ6ICdnbG9vbS4nLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjgwIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDEwLCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnV2hhdCBwYXRpZW50IGNyYWZ0IGNhbiBtYWtlIGEgZGVzZXJ0IGJsb29tLCcsIGVuZFdvcmQ6ICdibG9vbSwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjkwIH0sXG4gICAgICB7XG4gICAgICAgIGxpbmVOdW1iZXI6IDExLFxuICAgICAgICByaHltZTogJ0InLFxuICAgICAgICB0YXJnZXRTeWxsYWJsZXM6IDEwLFxuICAgICAgICB0ZXh0OiAnV2hlbiBkb3VidCByZXR1cm5zIHRvIGJpbmQgbXkgd2VhcnkgaGFuZHM/JyxcbiAgICAgICAgZW5kV29yZDogJ2hhbmRzPycsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdXaGVuIGRvdWJ0IHJldHVybnMgdG8gYmluZCBteSBoYW5kcz8nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdXaGVuIGRvdWJ0IHJldHVybnMgdG8gYmluZCBteSB3ZWFyeSBoYW5kcz8nLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2hlbiBoZWF2eSBkb3VidCByZXR1cm5zIHRvIGJpbmQgbXkgd2VhcnkgaGFuZHM/Jywgc3lsbGFibGVzOiAxMiB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAyLFxuICAgICAgICB0ZW5zaW9uOiAwLjk2LFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTIsIHJoeW1lOiAnQTEnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnVGhlIHNpbHZlciB0aHJlYWQgc3RpbGwgdHJlbWJsZXMgb24gdGhlIGxvb20uJywgZW5kV29yZDogJ2xvb20uJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC45MiB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiAxMywgcmh5bWU6ICdBJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ1lldCB3YXJwIGFuZCB3ZWZ0IHN1cnZpdmUgdGhlIHNoaWZ0aW5nIHBsdW1lLCcsIGVuZFdvcmQ6ICdwbHVtZSwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjg1IH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDE0LCByaHltZTogJ0InLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnT2YgYXNoIHRoYXQgZHJpZnRzIGFjcm9zcyB0aGUgZGFya2VuZWQgbGFuZHM7JywgZW5kV29yZDogJ2xhbmRzOycsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuODIgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTUsIHJoeW1lOiAnQTInLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnV2UgbGVhcm4gdG8gd2VhdmUgdGhlIGxpZ2h0IGluc2lkZSB0aGUgZ2xvb20uJywgZW5kV29yZDogJ2dsb29tLicsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuNzYgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogMTYsXG4gICAgICAgIHJoeW1lOiAnQScsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTAsXG4gICAgICAgIHRleHQ6ICdOb3cgc3RlcCBiYWNrLCBleWVzIHVuY2xvdWRlZFx1MjAxNHNlZSBpdCBibG9vbTonLFxuICAgICAgICBlbmRXb3JkOiAnYmxvb206JyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ05vdyBzdGVwIGJhY2tcdTIwMTRzZWUgdGhlIHBhdHRlcm4gYmxvb206Jywgc3lsbGFibGVzOiA4IH0sXG4gICAgICAgICAgeyB0ZXh0OiAnTm93IHN0ZXAgYmFjaywgZXllcyB1bmNsb3VkZWRcdTIwMTRzZWUgaXQgYmxvb206Jywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ05vdyBzdGVwIGJhY2sgd2lkZSwgd2l0aCBleWVzIHVuY2xvdWRlZFx1MjAxNHNlZSBpdCBibG9vbTonLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNDYsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiAxNywgcmh5bWU6ICdCJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ0VhY2ggdHJlbW9yIGZvcmdlZCB0aGUgdGFwZXN0cnkgdGhhdCBzdGFuZHMuJywgZW5kV29yZDogJ3N0YW5kcy4nLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjMwIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDE4LCByaHltZTogJ0ExJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ1RoZSBzaWx2ZXIgdGhyZWFkIHN0aWxsIHRyZW1ibGVzIG9uIHRoZSBsb29tLCcsIGVuZFdvcmQ6ICdsb29tLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuMjIgfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogMTksXG4gICAgICAgIHJoeW1lOiAnQTInLFxuICAgICAgICB0YXJnZXRTeWxsYWJsZXM6IDEwLFxuICAgICAgICB0ZXh0OiAnV2UgbGVhcm4gdG8gd2VhdmUgdGhlIGxpZ2h0IGluc2lkZSB0aGUgZ2xvb20uJyxcbiAgICAgICAgZW5kV29yZDogJ2dsb29tLicsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdXZSB3ZWF2ZSB0aGUgbGlnaHQgaW5zaWRlIHRoZSBnbG9vbS4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdXZSBsZWFybiB0byB3ZWF2ZSB0aGUgbGlnaHQgaW5zaWRlIHRoZSBnbG9vbS4nLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2UgcHJvdWRseSBsZWFybiB0byB3ZWF2ZSB0aGUgbGlnaHQgaW5zaWRlIHRoZSBnbG9vbS4nLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDIsXG4gICAgICAgIHRlbnNpb246IDAuMTQsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVmbGVjdGlvbjoge1xuICAgICAgcXVlc3Rpb246ICdIb3cgZG9lcyB0aGUgVmlsbGFuZWxsZVxcJ3MgcmVmcmFpbiBhcmNoaXRlY3R1cmUgZGVlcGVuIHRoZSBlbW90aW9uYWwgc2hpZnQgaW4gdGhlIEZpbmFsIFF1YXRyYWluPycsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnQnJpbmdpbmcgdGhlIHR3byBzZXBhcmF0ZWQgcmVmcmFpbnMgKEExIGFuZCBBMikgdG9nZXRoZXIgc2lkZS1ieS1zaWRlIGluIExpbmVzIDE4XHUyMDEzMTkgdHJhbnNmb3JtcyBlYXJsaWVyIG9ic2Vzc2l2ZSBkb3VidCBpbnRvIGEgdW5pZmllZCwgdHJpdW1waGFudCBtb3R0by4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0V4YWN0bHkhIFRoZSBzYW1lIHdvcmRzIGNhcnJ5IGEgY29tcGxldGVseSBuZXcgZW1vdGlvbmFsIHJlc29uYW5jZSBvbmNlIHRoZSBmaW5hbCBxdWF0cmFpbiB1bml0ZXMgQTEgYW5kIEEyLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGhlIEZpbmFsIFF1YXRyYWluIGludHJvZHVjZXMgZm91ciBicmFuZC1uZXcgcmh5bWUgc291bmRzIHRvIGVyYXNlIHRoZSBtZW1vcnkgb2YgdGhlIGxvb20uJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQSB2aWxsYW5lbGxlIHVzZXMgb25seSB0d28gcmh5bWUgc291bmRzIChBIGFuZCBCKSBmcm9tIHN0YXJ0IHRvIGZpbmlzaCBcdTIwMTQgdGhlIHNoaWZ0IGNvbWVzIGZyb20gdW5pdGluZyB0aGUgcmVmcmFpbnMhJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdTaG9ydGVuaW5nIHRoZSBsYXN0IHN0YW56YSB0byB0d28gbGluZXMgY3V0cyBvZmYgdGhlIHdlYXZlciBtaWQtdGhvdWdodC4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdUaGUgZmluYWwgc3RhbnphIGV4cGFuZHMgZnJvbSBhIHRlcmNldCAoMyBsaW5lcykgaW50byBhIHF1YXRyYWluICg0IGxpbmVzKSBzbyBib3RoIHJlZnJhaW5zIGNhbiBtZWV0LicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ29kZScsXG4gICAgc2hvcnROYW1lOiAnSVYuIENsYXNzaWNhbCBPZGUnLFxuICAgIGZvcm1OYW1lOiAnQ2xhc3NpY2FsIFBpbmRhcmljIE9kZScsXG4gICAgdGl0bGU6ICdPZGUgdG8gdGhlIFN0b25lIEFyY2gnLFxuICAgIHNjaGVtZVN1bW1hcnk6ICdBQkFCIFx1MDBCNyBBQkFCIFx1MDBCNyBDQ0REIChTaGlmdGluZyBNZXRlciknLFxuICAgIG1ldGVyTm90ZTogJ1N0cm9waGUvQW50aXN0cm9waGU6IDEwLTgtMTAtOCBcdTAwQjcgRXBvZGU6IDEyLTEyLTEwLTEwJyxcbiAgICB2b2x0YUxpbmU6IDksXG4gICAgdm9sdGFQcm9tcHQ6ICdTdHJvcGhlLCBBbnRpc3Ryb3BoZSwgYW5kIEVwb2RlIGFyZSBjYWxpYnJhdGVkISBQaW4gdGhlIEdvbGRlbiBWb2x0YSBIaW5nZSB3aGVyZSBvcHBvc2luZyBmb3JjZXMgbG9jayBpbnRvIHN5bnRoZXNpcy4nLFxuICAgIHZvbHRhU3VjY2Vzc05vdGU6ICdWb2x0YSBwaW5uZWQgYXQgTGluZSA5ISBBdCB0aGUgRXBvZGUsIGJvdGggdGhlIHJoeW1lIChDQ0REKSBhbmQgdGhlIGV4cGFuc2l2ZSAxMi1zeWxsYWJsZSBtZXRlciBicm9hZGVuIHRvIGVtYm9keSB0aGUgZ29sZGVuIGtleXN0b25lIHVuaXRpbmcgYm90aCB3YWxscy4nLFxuICAgIGJlZm9yZVZvbHRhSGludDogJ1N0aWxsIGluIHRoZSBTdHJvcGhlIG9yIEFudGlzdHJvcGhlIFx1MjAxNCBub3RpY2UgdGhlIGFsdGVybmF0aW5nIDEwLzggbWV0ZXIgcGl0dGluZyB3ZWlnaHQgYWdhaW5zdCBzdG9ybS4gTG9vayBmb3IgdGhlIEVwb2RlIHdoZXJlIHRoZSBtZXRlciBhbmQgcmh5bWUgdHJhbnNmb3JtLicsXG4gICAgYWZ0ZXJWb2x0YUhpbnQ6ICdZb3UgYXJlIGFscmVhZHkgaW5zaWRlIHRoZSBFcG9kZVxcJ3Mgc3ludGhlc2lzIFx1MjAxNCBwaW4gdGhlIGV4YWN0IG9wZW5pbmcgbGluZSB3aGVyZSB0aGUgZ29sZGVuIGtleXN0b25lIGVudGVycyBhbmQgdGhlIG1ldGVyIGV4cGFuZHMgdG8gMTIgc3lsbGFibGVzLicsXG4gICAgdGVuc2lvblN0YXJ0TGFiZWw6ICdTdHJvcGhlICYgQW50aXN0cm9waGUnLFxuICAgIHRlbnNpb25FbmRMYWJlbDogJ0Vwb2RlOiBLZXlzdG9uZSBTeW50aGVzaXMnLFxuICAgIHN0YW56YXM6IFtcbiAgICAgIHsgbmFtZTogJ1N0cm9waGUgKFRoZXNpcyknLCBzY2hlbWVMYWJlbDogJ0EgQiBBIEIgXHUwMEI3IDEwLTgtMTAtOCcsIHN0YXJ0TGluZTogMSwgZW5kTGluZTogNCB9LFxuICAgICAgeyBuYW1lOiAnQW50aXN0cm9waGUgKEFudGl0aGVzaXMpJywgc2NoZW1lTGFiZWw6ICdBIEIgQSBCIFx1MDBCNyAxMC04LTEwLTgnLCBzdGFydExpbmU6IDUsIGVuZExpbmU6IDggfSxcbiAgICAgIHsgbmFtZTogJ0Vwb2RlIChTeW50aGVzaXMpJywgc2NoZW1lTGFiZWw6ICdDIEMgRCBEIFx1MDBCNyAxMi0xMi0xMC0xMCcsIHN0YXJ0TGluZTogOSwgZW5kTGluZTogMTIsIGlzUG9zdFZvbHRhOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhdmFpbGFibGVUaWxlczogWydBJywgJ0InLCAnQycsICdEJ10sXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbGluZU51bWJlcjogMSwgcmh5bWU6ICdBJywgdGFyZ2V0U3lsbGFibGVzOiAxMCwgdGV4dDogJ0Zyb20gcXVhcnJ5IHdhbGxzIHdlIGhld2VkIHRoZSBncmFuaXRlIHN0b25lLCcsIGVuZFdvcmQ6ICdzdG9uZSwnLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjQ0IH0sXG4gICAgICB7XG4gICAgICAgIGxpbmVOdW1iZXI6IDIsXG4gICAgICAgIHJoeW1lOiAnQicsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogOCxcbiAgICAgICAgdGV4dDogJ0FuZCBib3JlIGl0cyB3ZWlnaHQgYWdhaW5zdCB0aGUgc2t5OycsXG4gICAgICAgIGVuZFdvcmQ6ICdza3k7JyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ0FuZCBib3JlIHdlaWdodCB0byB0aGUgc2t5OycsIHN5bGxhYmxlczogNiB9LFxuICAgICAgICAgIHsgdGV4dDogJ0FuZCBib3JlIGl0cyB3ZWlnaHQgYWdhaW5zdCB0aGUgc2t5OycsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ0FuZCBib3JlIGl0cyBoZWF2eSB3ZWlnaHQgYWdhaW5zdCB0aGUgc2t5OycsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnRJbmRleDogMixcbiAgICAgICAgdGVuc2lvbjogMC41NCxcbiAgICAgIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDMsIHJoeW1lOiAnQScsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdFYWNoIHBpbGxhciBzdG9vZCBpbiBzaWxlbmNlLCBjb2xkLCBhbG9uZSwnLCBlbmRXb3JkOiAnYWxvbmUsJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC42MiB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiA0LFxuICAgICAgICByaHltZTogJ0InLFxuICAgICAgICB0YXJnZXRTeWxsYWJsZXM6IDgsXG4gICAgICAgIHRleHQ6ICdUb28gc3RlZXAgdG8gY2xpbWIsIHRvbyBzdGVybiB0byBmbHkuJyxcbiAgICAgICAgZW5kV29yZDogJ2ZseS4nLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnVG9vIHN0ZWVwLCB0b28gc3Rlcm4gdG8gZmx5LicsIHN5bGxhYmxlczogNiB9LFxuICAgICAgICAgIHsgdGV4dDogJ1RvbyBzdGVlcCB0byBjbGltYiwgdG9vIHN0ZXJuIHRvIGZseS4nLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdUb28gc3RlZXAgdG8gZXZlciBjbGltYiwgdG9vIHN0ZXJuIHRvIGZseS4nLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNzAsXG4gICAgICB9LFxuICAgICAgeyBsaW5lTnVtYmVyOiA1LCByaHltZTogJ0EnLCB0YXJnZXRTeWxsYWJsZXM6IDEwLCB0ZXh0OiAnVGhlbiBub3J0aGVybiBnYWxlcyBhc3NhaWxlZCB0aGUgbWFyYmxlIHRocm9uZSwnLCBlbmRXb3JkOiAndGhyb25lLCcsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuODAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogNiwgcmh5bWU6ICdCJywgdGFyZ2V0U3lsbGFibGVzOiA4LCB0ZXh0OiBcIldpdGggaXJvbiByYWluIGFuZCB0aHVuZGVyJ3MgY3J5O1wiLCBlbmRXb3JkOiAnY3J5OycsIGlzU2xvdDogZmFsc2UsIHRlbnNpb246IDAuODggfSxcbiAgICAgIHtcbiAgICAgICAgbGluZU51bWJlcjogNyxcbiAgICAgICAgcmh5bWU6ICdBJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ1R3byByaXZhbCB3YWxscyBsZWFuZWQgaW53YXJkIHdpdGggYSBncm9hbiwnLFxuICAgICAgICBlbmRXb3JkOiAnZ3JvYW4sJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1R3byB3YWxscyBsZWFuZWQgaW53YXJkIHdpdGggYSBncm9hbiwnLCBzeWxsYWJsZXM6IDggfSxcbiAgICAgICAgICB7IHRleHQ6ICdUd28gcml2YWwgd2FsbHMgbGVhbmVkIGlud2FyZCB3aXRoIGEgZ3JvYW4sJywgc3lsbGFibGVzOiAxMCB9LFxuICAgICAgICAgIHsgdGV4dDogJ1R3byByaXZhbCBncmFuaXRlIHdhbGxzIGxlYW5lZCBpbndhcmQgd2l0aCBhIGdyb2FuLCcsIHN5bGxhYmxlczogMTIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnRJbmRleDogMixcbiAgICAgICAgdGVuc2lvbjogMC45NCxcbiAgICAgIH0sXG4gICAgICB7IGxpbmVOdW1iZXI6IDgsIHJoeW1lOiAnQicsIHRhcmdldFN5bGxhYmxlczogOCwgdGV4dDogJ0FzIHRob3VnaCB0aGUgYnJpZGdlIGl0c2VsZiB3b3VsZCBkaWUuJywgZW5kV29yZDogJ2RpZS4nLCBpc1Nsb3Q6IGZhbHNlLCB0ZW5zaW9uOiAwLjk4IH0sXG4gICAgICB7XG4gICAgICAgIGxpbmVOdW1iZXI6IDksXG4gICAgICAgIHJoeW1lOiAnQycsXG4gICAgICAgIHRhcmdldFN5bGxhYmxlczogMTIsXG4gICAgICAgIHRleHQ6ICdUaGVuIHJvc2UgdGhlIGdvbGRlbiBrZXlzdG9uZSwgdHVybmluZyB3ZWlnaHQgdG8gZ3JhY2UsJyxcbiAgICAgICAgZW5kV29yZDogJ2dyYWNlLCcsXG4gICAgICAgIGlzU2xvdDogdHJ1ZSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdUaGVuIHJvc2UgdGhlIGtleXN0b25lLCB0dXJuaW5nIHdlaWdodCB0byBncmFjZSwnLCBzeWxsYWJsZXM6IDEwIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnVGhlbiByb3NlIHRoZSBnb2xkZW4ga2V5c3RvbmUsIHR1cm5pbmcgd2VpZ2h0IHRvIGdyYWNlLCcsIHN5bGxhYmxlczogMTIgfSxcbiAgICAgICAgICB7IHRleHQ6ICdUaGVuIHJvc2UgdGhlIHNoaW5pbmcgZ29sZGVuIGtleXN0b25lLCB0dXJuaW5nIHdlaWdodCB0byBncmFjZSwnLCBzeWxsYWJsZXM6IDE0IH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuNTYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAxMCxcbiAgICAgICAgcmh5bWU6ICdDJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMixcbiAgICAgICAgdGV4dDogJ0FuZCBsb2NrZWQgb3Bwb3NpbmcgcHJlc3N1cmVzIGluIGEgc2luZ2xlIHNwYWNlOycsXG4gICAgICAgIGVuZFdvcmQ6ICdzcGFjZTsnLFxuICAgICAgICBpc1Nsb3Q6IHRydWUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnQW5kIGxvY2tlZCB0d28gcHJlc3N1cmVzIGluIGEgc2luZ2xlIHNwYWNlOycsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbmQgbG9ja2VkIG9wcG9zaW5nIHByZXNzdXJlcyBpbiBhIHNpbmdsZSBzcGFjZTsnLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnQW5kIGxvY2tlZCB0aGUgd2lsZCBvcHBvc2luZyBwcmVzc3VyZXMgaW4gYSBzaW5nbGUgc3BhY2U7Jywgc3lsbGFibGVzOiAxNCB9LFxuICAgICAgICBdLFxuICAgICAgICBpbml0aWFsVmFyaWFudEluZGV4OiAyLFxuICAgICAgICB0ZW5zaW9uOiAwLjM2LFxuICAgICAgfSxcbiAgICAgIHsgbGluZU51bWJlcjogMTEsIHJoeW1lOiAnRCcsIHRhcmdldFN5bGxhYmxlczogMTAsIHRleHQ6ICdXaGF0IG9uY2UgZGl2aWRlZCBub3cgc3VzdGFpbnMgdGhlIHNwYW4sJywgZW5kV29yZDogJ3NwYW4sJywgaXNTbG90OiBmYWxzZSwgdGVuc2lvbjogMC4yNCB9LFxuICAgICAge1xuICAgICAgICBsaW5lTnVtYmVyOiAxMixcbiAgICAgICAgcmh5bWU6ICdEJyxcbiAgICAgICAgdGFyZ2V0U3lsbGFibGVzOiAxMCxcbiAgICAgICAgdGV4dDogJ0EgbGl2aW5nIGFyY2ggdW5pdGluZyBzdG9uZSBhbmQgbWFuLicsXG4gICAgICAgIGVuZFdvcmQ6ICdtYW4uJyxcbiAgICAgICAgaXNTbG90OiB0cnVlLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ0FuIGFyY2ggdW5pdGluZyBzdG9uZSBhbmQgbWFuLicsIHN5bGxhYmxlczogOCB9LFxuICAgICAgICAgIHsgdGV4dDogJ0EgbGl2aW5nIGFyY2ggdW5pdGluZyBzdG9uZSBhbmQgbWFuLicsIHN5bGxhYmxlczogMTAgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBIHRpbWVsZXNzIGxpdmluZyBhcmNoIHVuaXRpbmcgc3RvbmUgYW5kIG1hbi4nLCBzeWxsYWJsZXM6IDEyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGluaXRpYWxWYXJpYW50SW5kZXg6IDAsXG4gICAgICAgIHRlbnNpb246IDAuMTQsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVmbGVjdGlvbjoge1xuICAgICAgcXVlc3Rpb246ICdIb3cgZG9lcyB0aGUgQ2xhc3NpY2FsIE9kZVxcJ3MgdHJpYWRpYyBzdHJ1Y3R1cmUgKFN0cm9waGUsIEFudGlzdHJvcGhlLCBFcG9kZSkgZW1ib2R5IHRoZSBzdG9uZSBhcmNoPycsXG4gICAgICBjaG9pY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGhlIFN0cm9waGUgYW5kIEFudGlzdHJvcGhlIG1pcnJvciBlYWNoIG90aGVyIGluIDEwLTgtMTAtOCBvcHBvc2l0aW9uIGxpa2UgdHdvIGxlYW5pbmcgd2FsbHMsIHVudGlsIHRoZSBFcG9kZSBzaGlmdHMgdG8gYnJvYWRlciAxMi1zeWxsYWJsZSBjb3VwbGV0cyBsaWtlIHRoZSB1bmlmeWluZyBrZXlzdG9uZS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ1N1YmxpbWUgYXJjaGl0ZWN0dXJhbCBpbnNpZ2h0ISBUaGUgZm9ybSBpdHNlbGYgYWN0cyBhcyBhIHN0cnVjdHVyYWwgYXJjaCwgcmVzb2x2aW5nIGNvdW50ZXItcHJlc3N1cmVzIGluIHRoZSBFcG9kZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ1RoZSBFcG9kZSByZXBlYXRzIHRoZSBBbnRpc3Ryb3BoZSB3b3JkLWZvci13b3JkIHRvIHNob3cgdGhlIGJyaWRnZSBjb2xsYXBzaW5nIGluIHRoZSBzdG9ybS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdMb29rIGNsb3NlbHkgYXQgTGluZXMgOVx1MjAxMzEyOiB0aGUgRXBvZGUgaW50cm9kdWNlcyBuZXcgcmh5bWVzIChDQ0REKSBhbmQgYSBncmFuZGVyIDEyLXN5bGxhYmxlIHNwYW4uJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdLZWVwaW5nIGV2ZXJ5IHN0YW56YSBhdCBpZGVudGljYWwgOC1zeWxsYWJsZSBsaW5lcyBwcmV2ZW50cyBhbnkgc3RydWN0dXJhbCBzaGlmdCBmcm9tIG9jY3VycmluZy4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdUaGUgT2RlIGRlbGliZXJhdGVseSBhbHRlcnMgaXRzIHN5bGxhYmxlIGNvdW50cyBmcm9tIDEwLTgtMTAtOCB0byAxMi0xMi0xMC0xMCByaWdodCBhdCB0aGUgRXBvZGUgdm9sdGEuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBDSElNRV9TQ0FMRSA9IFs1ODcuMzMsIDY1OS4yNSwgNzM5Ljk5LCA4ODAuMCwgOTg3Ljc3LCAxMTc0LjY2XTsgLy8gRCBtYWpvciBwZW50YXRvbmljXG5cbmV4cG9ydCBjbGFzcyBTY3JpcHRvcml1bUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RCb3JkZXJDaGltZUF0ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3ZvbHRhX2FyY2hpdGVjdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3NjcmlwdG9yaXVtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5iZ21TdGFydGVkICYmICF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgLy8gUmV0cnkgc3RhcnQgb25jZSBsb2FkZWRcbiAgICAgIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDUwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVRvbmUoXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUsXG4gICAgcGVha0dhaW46IG51bWJlcixcbiAgICBkZWxheSA9IDAsXG4gICAgc2xpZGVUb0ZyZXE/OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cykgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGlmIChzbGlkZVRvRnJlcSkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHNsaWRlVG9GcmVxLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIG5vdyArIDAuMDEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwbGF5Qm9yZGVyQ2hpbWUoaW5kZXggPSAwKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdEJvcmRlckNoaW1lQXQgPCAxODApIHJldHVybjtcbiAgICB0aGlzLmxhc3RCb3JkZXJDaGltZUF0ID0gbm93O1xuICAgIGNvbnN0IGZyZXEgPSBDSElNRV9TQ0FMRVtNYXRoLmFicyhpbmRleCkgJSBDSElNRV9TQ0FMRS5sZW5ndGhdO1xuICAgIHRoaXMucGxheVRvbmUoZnJlcSwgMC43NSwgJ3NpbmUnLCAwLjE0LCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKGZyZXEgKiAyLCAwLjQ1LCAndHJpYW5nbGUnLCAwLjA1LCAwLjAxNSk7XG4gIH1cblxuICBwbGF5VGlsZUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNDIwLCAwLjA4LCAndHJpYW5nbGUnLCAwLjIsIDAsIDMxMCk7XG4gICAgdGhpcy5wbGF5VG9uZSg4NDAsIDAuMDUsICdzaW5lJywgMC4wOCwgMC4wMSk7XG4gIH1cblxuICBwbGF5U3lsbGFibGVUaWNrKG1hdGNoZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAobWF0Y2hlZCkge1xuICAgICAgdGhpcy5wbGF5VG9uZSg1ODcuMzMsIDAuMjIsICdzaW5lJywgMC4xOCwgMCk7XG4gICAgICB0aGlzLnBsYXlUb25lKDg4MC4wLCAwLjI4LCAndHJpYW5nbGUnLCAwLjEyLCAwLjA0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF5VG9uZSgzNDAsIDAuMDcsICd0cmlhbmdsZScsIDAuMTUsIDAsIDI5MCk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNsb3RMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTg3LjMzLCAwLjM1LCAndHJpYW5nbGUnLCAwLjIyLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MC4wLCAwLjQ1LCAnc2luZScsIDAuMiwgMC4wNik7XG4gICAgdGhpcy5wbGF5VG9uZSgxMTc0LjY2LCAwLjY1LCAnc2luZScsIDAuMTQsIDAuMTIpO1xuICB9XG5cbiAgcGxheUVycm9yVGh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDE4NSwgMC4xOCwgJ3RyaWFuZ2xlJywgMC4yMiwgMCwgMTMwKTtcbiAgICB0aGlzLnBsYXlUb25lKDE0NSwgMC4xNiwgJ3NpbmUnLCAwLjE0LCAwLjA2LCAxMTUpO1xuICB9XG5cbiAgcGxheVZvbHRhU25hcCgpOiB2b2lkIHtcbiAgICAvLyBDcmlzcCBicmFzcyBjbGljayArIGx1bWlub3VzIEQgbWFqb3IgOSBoYXJwIGFycGVnZ2lvXG4gICAgdGhpcy5wbGF5VG9uZSgyNjAsIDAuMDksICd0cmlhbmdsZScsIDAuMjYsIDAsIDE4MCk7XG4gICAgY29uc3Qgbm90ZXMgPSBbMjkzLjY2LCAzNjkuOTksIDQ0MC4wLCA1ODcuMzMsIDczOS45OSwgODgwLjBdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUoZiwgMC44NSwgJ3NpbmUnLCAwLjE2LCAwLjA0ICsgaSAqIDAuMDU1KTtcbiAgICAgIHRoaXMucGxheVRvbmUoZiAqIDIsIDAuNDUsICd0cmlhbmdsZScsIDAuMDQsIDAuMDUgKyBpICogMC4wNTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVNlYWxDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICAvLyBXYXJtIHdheCBzdGFtcCB0aHVtcCArIHJlc29uYW50IGlsbHVtaW5hdGVkIGNob3JkXG4gICAgdGhpcy5wbGF5VG9uZSgxMzAsIDAuMTYsICdzaW5lJywgMC4zLCAwLCA4Mik7XG4gICAgY29uc3QgY2hvcmQgPSBbMjkzLjY2LCA0NDAuMCwgNTg3LjMzLCA3MzkuOTksIDExNzQuNjZdO1xuICAgIGNob3JkLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUoZiwgMS4zNSwgJ3NpbmUnLCAwLjE1LCAwLjA4ICsgaSAqIDAuMDM1KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBTaGltbWVyV2F2ZSB7XG4gIC8qKiBOb3JtYWxpemVkIHBlcmltZXRlciBwb3NpdGlvbiBbMCwgMSkgKi9cbiAgb3JpZ2luOiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGludGVuc2l0eTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR29sZE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludENhbnZhc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHZlbGx1bUltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvcm5lckltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSB3YXZlczogU2hpbW1lcldhdmVbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBHb2xkTW90ZVtdID0gW107XG4gIHByaXZhdGUgb25Cb3JkZXJJbnRlcmFjdDogKHBpdGNoSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBsYXN0TWFyZ2luVHJpZ2dlciA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgb25Cb3JkZXJJbnRlcmFjdDogKHBpdGNoSW5kZXg6IG51bWJlcikgPT4gdm9pZCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIGJhY2tncm91bmQgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMub25Cb3JkZXJJbnRlcmFjdCA9IG9uQm9yZGVySW50ZXJhY3Q7XG5cbiAgICB0aGlzLmxvYWRJbWFnZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24sIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCB2ZWxsdW0gPSBuZXcgSW1hZ2UoKTtcbiAgICB2ZWxsdW0ub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy52ZWxsdW1JbWcgPSB2ZWxsdW07XG4gICAgfTtcbiAgICB2ZWxsdW0uc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92ZWxsdW1fYmx1ZXByaW50LnBuZyc7XG5cbiAgICBjb25zdCBjb3JuZXIgPSBuZXcgSW1hZ2UoKTtcbiAgICBjb3JuZXIub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5jb3JuZXJJbWcgPSBjb3JuZXI7XG4gICAgfTtcbiAgICBjb3JuZXIuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2Nvcm5lcl9mbG91cmlzaC5wbmcnO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfTtcblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNOZWFyR29sZE1hcmdpbih4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGJhbmQgPSAyNjtcbiAgICByZXR1cm4geCA8PSBiYW5kIHx8IHggPj0gdGhpcy53aWR0aCAtIGJhbmQgfHwgeSA8PSBiYW5kIHx8IHkgPj0gdGhpcy5oZWlnaHQgLSBiYW5kO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICB0aGlzLnBvaW50ZXJYID0gZS5jbGllbnRYO1xuICAgIHRoaXMucG9pbnRlclkgPSBlLmNsaWVudFk7XG4gICAgaWYgKHRoaXMuaXNOZWFyR29sZE1hcmdpbihlLmNsaWVudFgsIGUuY2xpZW50WSkpIHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdE1hcmdpblRyaWdnZXIgPiAzMjApIHtcbiAgICAgICAgdGhpcy5sYXN0TWFyZ2luVHJpZ2dlciA9IG5vdztcbiAgICAgICAgdGhpcy50cmlnZ2VyQm9yZGVyU2hpbW1lcihlLmNsaWVudFgsIGUuY2xpZW50WSwgMC43NSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlckRvd24gPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgdGhpcy5wb2ludGVyWCA9IGUuY2xpZW50WDtcbiAgICB0aGlzLnBvaW50ZXJZID0gZS5jbGllbnRZO1xuICAgIGlmICh0aGlzLmlzTmVhckdvbGRNYXJnaW4oZS5jbGllbnRYLCBlLmNsaWVudFkpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJCb3JkZXJTaGltbWVyKGUuY2xpZW50WCwgZS5jbGllbnRZLCAxLjAsIHRydWUpO1xuICAgIH1cbiAgfTtcblxuICBnZXRQb2ludGVyKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5wb2ludGVyWCwgeTogdGhpcy5wb2ludGVyWSB9O1xuICB9XG5cbiAgdHJpZ2dlckJvcmRlclNoaW1tZXIoY2xpZW50WD86IG51bWJlciwgY2xpZW50WT86IG51bWJlciwgaW50ZW5zaXR5ID0gMS4wLCBwbGF5Q2hpbWUgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHggPSBjbGllbnRYID8/IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgPz8gMTI7XG4gICAgY29uc3Qgb3JpZ2luID0gdGhpcy5wcm9qZWN0VG9QZXJpbWV0ZXIoeCwgeSk7XG4gICAgdGhpcy53YXZlcy5wdXNoKHtcbiAgICAgIG9yaWdpbixcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgc3BlZWQ6IDAuNDIsXG4gICAgICBpbnRlbnNpdHksXG4gICAgfSk7XG4gICAgaWYgKHRoaXMud2F2ZXMubGVuZ3RoID4gNikge1xuICAgICAgdGhpcy53YXZlcy5zaGlmdCgpO1xuICAgIH1cblxuICAgIGNvbnN0IG1vdGVDb3VudCA9IE1hdGgucm91bmQoNiArIGludGVuc2l0eSAqIDgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbW90ZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMTYgKyBNYXRoLnJhbmRvbSgpICogNDQ7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BkIC0gMTAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgc2l6ZTogMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb3Rlcy5sZW5ndGggPiA5MCkge1xuICAgICAgdGhpcy5tb3Rlcy5zcGxpY2UoMCwgdGhpcy5tb3Rlcy5sZW5ndGggLSA5MCk7XG4gICAgfVxuXG4gICAgaWYgKHBsYXlDaGltZSkge1xuICAgICAgY29uc3QgcGl0Y2hJZHggPSBNYXRoLmZsb29yKG9yaWdpbiAqIDEyKTtcbiAgICAgIHRoaXMub25Cb3JkZXJJbnRlcmFjdChwaXRjaElkeCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcm9qZWN0VG9QZXJpbWV0ZXIoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHBhZCA9IDEwO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB0aGlzLndpZHRoIC0gcGFkICogMik7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIHRoaXMuaGVpZ2h0IC0gcGFkICogMik7XG4gICAgY29uc3QgcGVyaW0gPSAyICogKHcgKyBoKTtcbiAgICBjb25zdCBkVG9wID0gTWF0aC5hYnMoeSAtIHBhZCk7XG4gICAgY29uc3QgZFJpZ2h0ID0gTWF0aC5hYnMoeCAtICh0aGlzLndpZHRoIC0gcGFkKSk7XG4gICAgY29uc3QgZEJvdHRvbSA9IE1hdGguYWJzKHkgLSAodGhpcy5oZWlnaHQgLSBwYWQpKTtcbiAgICBjb25zdCBkTGVmdCA9IE1hdGguYWJzKHggLSBwYWQpO1xuICAgIGNvbnN0IG1pbkQgPSBNYXRoLm1pbihkVG9wLCBkUmlnaHQsIGRCb3R0b20sIGRMZWZ0KTtcbiAgICBpZiAobWluRCA9PT0gZFRvcCkgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKHcsIHggLSBwYWQpKSAvIHBlcmltO1xuICAgIGlmIChtaW5EID09PSBkUmlnaHQpIHJldHVybiAodyArIE1hdGgubWF4KDAsIE1hdGgubWluKGgsIHkgLSBwYWQpKSkgLyBwZXJpbTtcbiAgICBpZiAobWluRCA9PT0gZEJvdHRvbSkgcmV0dXJuICh3ICsgaCArIE1hdGgubWF4KDAsIE1hdGgubWluKHcsIHRoaXMud2lkdGggLSBwYWQgLSB4KSkpIC8gcGVyaW07XG4gICAgcmV0dXJuICgyICogdyArIGggKyBNYXRoLm1heCgwLCBNYXRoLm1pbihoLCB0aGlzLmhlaWdodCAtIHBhZCAtIHkpKSkgLyBwZXJpbTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUGVyaW1ldGVyKHQ6IG51bWJlciwgcGFkOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG5vcm0gPSAoKHQgJSAxKSArIDEpICUgMTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgdGhpcy53aWR0aCAtIHBhZCAqIDIpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCB0aGlzLmhlaWdodCAtIHBhZCAqIDIpO1xuICAgIGNvbnN0IHBlcmltID0gMiAqICh3ICsgaCk7XG4gICAgbGV0IGRpc3QgPSBub3JtICogcGVyaW07XG4gICAgaWYgKGRpc3QgPD0gdykgcmV0dXJuIHsgeDogcGFkICsgZGlzdCwgeTogcGFkIH07XG4gICAgZGlzdCAtPSB3O1xuICAgIGlmIChkaXN0IDw9IGgpIHJldHVybiB7IHg6IHBhZCArIHcsIHk6IHBhZCArIGRpc3QgfTtcbiAgICBkaXN0IC09IGg7XG4gICAgaWYgKGRpc3QgPD0gdykgcmV0dXJuIHsgeDogcGFkICsgdyAtIGRpc3QsIHk6IHBhZCArIGggfTtcbiAgICBkaXN0IC09IHc7XG4gICAgcmV0dXJuIHsgeDogcGFkLCB5OiBwYWQgKyBoIC0gZGlzdCB9O1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy53YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2F2ZXNbaV07XG4gICAgICB3LnByb2dyZXNzICs9IGR0ICogdy5zcGVlZDtcbiAgICAgIGlmICh3LnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy53YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubW90ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vdGVzW2ldO1xuICAgICAgbS5saWZlICs9IGR0O1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLnZ4ICo9IDAuOTY7XG4gICAgICBtLnZ5ICo9IDAuOTY7XG4gICAgICBpZiAobS5saWZlID49IG0ubWF4TGlmZSkge1xuICAgICAgICB0aGlzLm1vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gMS4gV2FybSB2ZWxsdW0gYmFzZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YyZTZjZSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKHRoaXMudmVsbHVtSW1nICYmIHRoaXMudmVsbHVtSW1nLmNvbXBsZXRlICYmIHRoaXMudmVsbHVtSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIC8vIFNhbXBsZSB0aGUgY2xlYW4gaW50ZXJpb3IgcGFyY2htZW50IHJlZ2lvbiAoYXZvaWRpbmcgdGhlIGJha2VkIGNvcm5lciBmaWxpZ3JlZSBvZiB0aGUgc3F1YXJlIHNoZWV0KVxuICAgICAgY29uc3Qgc3ggPSAxNDg7XG4gICAgICBjb25zdCBzeSA9IDE0ODtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy52ZWxsdW1JbWcubmF0dXJhbFdpZHRoIC0gc3ggKiAyO1xuICAgICAgY29uc3Qgc2ggPSB0aGlzLnZlbGx1bUltZy5uYXR1cmFsSGVpZ2h0IC0gc3kgKiAyO1xuICAgICAgY29uc3QgdGlsZVNpemUgPSA0MjA7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MjtcbiAgICAgIGZvciAobGV0IHR5ID0gMDsgdHkgPCBoOyB0eSArPSB0aWxlU2l6ZSkge1xuICAgICAgICBmb3IgKGxldCB0eCA9IDA7IHR4IDwgdzsgdHggKz0gdGlsZVNpemUpIHtcbiAgICAgICAgICBjdHguZHJhd0ltYWdlKHRoaXMudmVsbHVtSW1nLCBzeCwgc3ksIHN3LCBzaCwgdHgsIHR5LCB0aWxlU2l6ZSwgdGlsZVNpemUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIFN1YnRsZSBhcmNoaXRlY3R1cmFsIGRyYWZ0aW5nIGdyaWRcbiAgICBjb25zdCBncmlkTWlub3IgPSAzMjtcbiAgICBjb25zdCBncmlkTWFqb3IgPSAxMjg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTgsIDkyLCA2MCwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gZ3JpZE1pbm9yOyB4IDwgdzsgeCArPSBncmlkTWlub3IpIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKHggKyAwLjUsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gZ3JpZE1pbm9yOyB5IDwgaDsgeSArPSBncmlkTWlub3IpIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkgKyAwLjUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTgsIDkyLCA2MCwgMC4xNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gZ3JpZE1ham9yOyB4IDwgdzsgeCArPSBncmlkTWFqb3IpIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKHggKyAwLjUsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gZ3JpZE1ham9yOyB5IDwgaDsgeSArPSBncmlkTWFqb3IpIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkgKyAwLjUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGYWludCBjb21wYXNzIGNvbnN0cnVjdGlvbiBhcmNzIGluIGJhY2tncm91bmRcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41MjtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1pbih3LCBoKSAqIDAuNDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg0LCAxMzYsIDQ2LCAwLjExKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA4XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgKiAwLjY4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIEdvbGQtbGVhZiBkb3VibGUtbGluZSBtYXJnaW4gYm9yZGVyXG4gICAgY29uc3Qgb3V0ZXJQYWQgPSAxMDtcbiAgICBjb25zdCBpbm5lclBhZCA9IDE2O1xuICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMTUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjQpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODQsIDEzNiwgNDYsICR7cHVsc2V9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVJlY3Qob3V0ZXJQYWQsIG91dGVyUGFkLCB3IC0gb3V0ZXJQYWQgKiAyLCBoIC0gb3V0ZXJQYWQgKiAyKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyOCwgOTIsIDM0LCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVJlY3QoaW5uZXJQYWQsIGlubmVyUGFkLCB3IC0gaW5uZXJQYWQgKiAyLCBoIC0gaW5uZXJQYWQgKiAyKTtcblxuICAgIC8vIDQuIFNoaW1tZXJpbmcgZ29sZC1sZWFmIG1hcmdpbiB3YXZlc1xuICAgIGZvciAoY29uc3Qgd2F2ZSBvZiB0aGlzLndhdmVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gd2F2ZS5wcm9ncmVzcykgKiB3YXZlLmludGVuc2l0eTtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IDAuMDkgKyB3YXZlLnByb2dyZXNzICogMC4xODtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5zYW1wbGVQZXJpbWV0ZXIod2F2ZS5vcmlnaW4gKyB3YXZlLnByb2dyZXNzICogMC4zNSwgb3V0ZXJQYWQpO1xuICAgICAgY29uc3QgcDIgPSB0aGlzLnNhbXBsZVBlcmltZXRlcih3YXZlLm9yaWdpbiAtIHdhdmUucHJvZ3Jlc3MgKiAwLjM1LCBvdXRlclBhZCk7XG5cbiAgICAgIGZvciAoY29uc3QgcHQgb2YgW3AxLCBwMl0pIHtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwdC54LCBwdC55LCAyLCBwdC54LCBwdC55LCA0NiAqIHNwcmVhZCAqIDQpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI0MCwgMTc4LCAkezAuODUgKiBhbHBoYX0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsIGByZ2JhKDIyNywgMTg4LCA5OSwgJHswLjQyICogYWxwaGF9KWApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMjcsIDE4OCwgOTksIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgNDYgKiBzcHJlYWQgKiA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gRm91ciBpbGx1bWluYXRlZCBjb3JuZXIgZmxvdXJpc2hlc1xuICAgIGlmICh0aGlzLmNvcm5lckltZyAmJiB0aGlzLmNvcm5lckltZy5jb21wbGV0ZSAmJiB0aGlzLmNvcm5lckltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBzaXplID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKDgyLCBNYXRoLm1pbih3LCBoKSAqIDAuMTEpKTtcbiAgICAgIGNvbnN0IGNQYWQgPSA0O1xuXG4gICAgICAvLyBUb3AtbGVmdFxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmNvcm5lckltZywgY1BhZCwgY1BhZCwgc2l6ZSwgc2l6ZSk7XG5cbiAgICAgIC8vIFRvcC1yaWdodCAobWlycm9yZWQgWClcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHcgLSBjUGFkLCBjUGFkKTtcbiAgICAgIGN0eC5zY2FsZSgtMSwgMSk7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuY29ybmVySW1nLCAwLCAwLCBzaXplLCBzaXplKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIEJvdHRvbS1sZWZ0IChtaXJyb3JlZCBZKVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY1BhZCwgaCAtIGNQYWQpO1xuICAgICAgY3R4LnNjYWxlKDEsIC0xKTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jb3JuZXJJbWcsIDAsIDAsIHNpemUsIHNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gQm90dG9tLXJpZ2h0IChtaXJyb3JlZCBYICYgWSlcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHcgLSBjUGFkLCBoIC0gY1BhZCk7XG4gICAgICBjdHguc2NhbGUoLTEsIC0xKTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jb3JuZXJJbWcsIDAsIDAsIHNpemUsIHNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBHb2xkZW4gaW5rIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBtLmxpZmUgLyBtLm1heExpZmU7XG4gICAgICBjb25zdCBhID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC44NTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzIsIDE5NCwgOTYsICR7YX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobS54LCBtLnksIG0uc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUG9lbUJsdWVwcmludCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVGVuc2lvbkdyYXBoUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcmV2ZWFsUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIGFjdGl2ZUJsdWVwcmludDogUG9lbUJsdWVwcmludCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciB0ZW5zaW9uIGdyYXBoJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcmV2ZWFsKGJsdWVwcmludDogUG9lbUJsdWVwcmludCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQmx1ZXByaW50ID0gYmx1ZXByaW50O1xuICAgIHRoaXMucmV2ZWFsUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZHJhdygpO1xuICB9XG5cbiAgcmVzZXQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVCbHVlcHJpbnQgPSBudWxsO1xuICAgIHRoaXMucmV2ZWFsUHJvZ3Jlc3MgPSAwO1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQmx1ZXByaW50KSByZXR1cm47XG4gICAgaWYgKHRoaXMucmV2ZWFsUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICB0aGlzLnJldmVhbFByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5yZXZlYWxQcm9ncmVzcyArIGR0ICogMS41NSk7XG4gICAgICB0aGlzLmRyYXcoKTtcbiAgICB9XG4gIH1cblxuICBkcmF3KCk6IHZvaWQge1xuICAgIGNvbnN0IGJwID0gdGhpcy5hY3RpdmVCbHVlcHJpbnQ7XG4gICAgaWYgKCFicCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGNzc1cgPSBNYXRoLm1heCgyMjAsIE1hdGgucm91bmQocmVjdC53aWR0aCB8fCAzNjApKTtcbiAgICBjb25zdCBjc3NIID0gTWF0aC5tYXgoMTEwLCBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0IHx8IDE1NikpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZChjc3NXICogZHByKSB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IE1hdGgucm91bmQoY3NzSCAqIGRwcikpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZChjc3NXICogZHByKTtcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoY3NzSCAqIGRwcik7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjc3NXLCBjc3NIKTtcblxuICAgIGNvbnN0IHBhZEwgPSAyODtcbiAgICBjb25zdCBwYWRSID0gMTQ7XG4gICAgY29uc3QgcGFkVCA9IDIyO1xuICAgIGNvbnN0IHBhZEIgPSAyNjtcbiAgICBjb25zdCBwbG90VyA9IGNzc1cgLSBwYWRMIC0gcGFkUjtcbiAgICBjb25zdCBwbG90SCA9IGNzc0ggLSBwYWRUIC0gcGFkQjtcblxuICAgIGNvbnN0IGxpbmVzID0gYnAubGluZXM7XG4gICAgY29uc3QgbiA9IGxpbmVzLmxlbmd0aDtcbiAgICBjb25zdCB2b2x0YUlkeCA9IE1hdGgubWF4KDAsIGJwLnZvbHRhTGluZSAtIDEpO1xuXG4gICAgY29uc3QgeEZvciA9IChpOiBudW1iZXIpID0+IHBhZEwgKyAoaSAvIE1hdGgubWF4KDEsIG4gLSAxKSkgKiBwbG90VztcbiAgICBjb25zdCB5Rm9yID0gKHZhbDogbnVtYmVyKSA9PiBwYWRUICsgKDEgLSB2YWwpICogcGxvdEg7XG5cbiAgICAvLyBQcmUtdm9sdGEgJiBwb3N0LXZvbHRhIGFyY2hpdGVjdHVyYWwgdGludCB6b25lc1xuICAgIGNvbnN0IHZvbHRhWCA9IHhGb3Iodm9sdGFJZHgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDMsIDQ1LCAzNiwgMC4wNiknO1xuICAgIGN0eC5maWxsUmVjdChwYWRMLCBwYWRULCBNYXRoLm1heCgwLCB2b2x0YVggLSBwYWRMKSwgcGxvdEgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzNSwgNzEsIDExNywgMC4wOCknO1xuICAgIGN0eC5maWxsUmVjdCh2b2x0YVgsIHBhZFQsIE1hdGgubWF4KDAsIHBhZEwgKyBwbG90VyAtIHZvbHRhWCksIHBsb3RIKTtcblxuICAgIC8vIFN1YnRsZSBob3Jpem9udGFsIGRyYWZ0aW5nIGdyaWRsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDc0LCA1MiwgMzQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBnID0gMDsgZyA8PSA0OyBnKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gcGFkVCArIChnIC8gNCkgKiBwbG90SDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTCwgZ3kgKyAwLjUpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIGd5ICsgMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBWb2x0YSB2ZXJ0aWNhbCBoaW5nZSBoYWlybGluZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg0LCAxMzYsIDQ2LCAwLjg1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh2b2x0YVgsIHBhZFQgLSA0KTtcbiAgICBjdHgubGluZVRvKHZvbHRhWCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFuaW1hdGVkIGN1cnZlIGNsaXBcbiAgICBjb25zdCByZXZlYWxYID0gcGFkTCArIHBsb3RXICogdGhpcy5yZXZlYWxQcm9ncmVzcztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdCgwLCAwLCByZXZlYWxYICsgNCwgY3NzSCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIEFyZWEgZmlsbCBiZW5lYXRoIGN1cnZlXG4gICAgY29uc3QgYXJlYUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgcGFkVCArIHBsb3RIKTtcbiAgICBhcmVhR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTg0LCAxMzYsIDQ2LCAwLjM0KScpO1xuICAgIGFyZWFHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODQsIDEzNiwgNDYsIDAuMDIpJyk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeEZvcigwKSwgcGFkVCArIHBsb3RIKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgcHggPSB4Rm9yKGkpO1xuICAgICAgY29uc3QgcHkgPSB5Rm9yKGxpbmVzW2ldLnRlbnNpb24pO1xuICAgICAgaWYgKGkgPT09IDApIHtcbiAgICAgICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcHJldlggPSB4Rm9yKGkgLSAxKTtcbiAgICAgICAgY29uc3QgcHJldlkgPSB5Rm9yKGxpbmVzW2kgLSAxXS50ZW5zaW9uKTtcbiAgICAgICAgY29uc3QgbWlkWCA9IChwcmV2WCArIHB4KSAqIDAuNTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocHJldlgsIHByZXZZLCBtaWRYLCAocHJldlkgKyBweSkgKiAwLjUpO1xuICAgICAgICBpZiAoaSA9PT0gbiAtIDEpIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LmxpbmVUbyh4Rm9yKG4gLSAxKSwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFyZWFHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQcmltYXJ5IGluay1hbmQtZ29sZCB0ZW5zaW9uIGN1cnZlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IHhGb3IoaSk7XG4gICAgICBjb25zdCBweSA9IHlGb3IobGluZXNbaV0udGVuc2lvbik7XG4gICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBwcmV2WCA9IHhGb3IoaSAtIDEpO1xuICAgICAgICBjb25zdCBwcmV2WSA9IHlGb3IobGluZXNbaSAtIDFdLnRlbnNpb24pO1xuICAgICAgICBjb25zdCBtaWRYID0gKHByZXZYICsgcHgpICogMC41O1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhwcmV2WCwgcHJldlksIG1pZFgsIChwcmV2WSArIHB5KSAqIDAuNSk7XG4gICAgICAgIGlmIChpID09PSBuIC0gMSkgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzljNmUxYic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEYXRhIHBvaW50c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IHhGb3IoaSk7XG4gICAgICBjb25zdCBweSA9IHlGb3IobGluZXNbaV0udGVuc2lvbik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaSA8IHZvbHRhSWR4ID8gJyM4ZjJkMjQnIDogJyMyMzQ3NzUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGkgPT09IHZvbHRhSWR4ID8gNC41IDogMi4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gR2xvd2luZyBWb2x0YSBEaWFtb25kIFBpblxuICAgIGlmIChyZXZlYWxYID49IHZvbHRhWCAtIDIpIHtcbiAgICAgIGNvbnN0IHZ5ID0geUZvcihsaW5lc1t2b2x0YUlkeF0udGVuc2lvbik7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSh2b2x0YVgsIHZ5KTtcbiAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAvIDQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTNiYzYzJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMjM0Nzc1JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmZpbGxSZWN0KC02LCAtNiwgMTIsIDEyKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC02LCAtNiwgMTIsIDEyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMzQ3NzUnO1xuICAgICAgY29uc3QgbGFiZWwgPSBgVk9MVEEgXHUwMEI3IEwke2JwLnZvbHRhTGluZX1gO1xuICAgICAgY29uc3QgbHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgY29uc3QgbHggPSBNYXRoLm1heChwYWRMLCBNYXRoLm1pbihjc3NXIC0gcGFkUiAtIGx3LCB2b2x0YVggLSBsdyAqIDAuNSkpO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBseCwgcGFkVCAtIDcpO1xuICAgIH1cblxuICAgIC8vIEF4aXMgbGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwLjVweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzYxNGIzOCc7XG4gICAgY3R4LmZpbGxUZXh0KCdIaWdoJywgMiwgcGFkVCArIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnQ2FsbScsIDIsIHBhZFQgKyBwbG90SCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM4ZjJkMjQnO1xuICAgIGN0eC5maWxsVGV4dChicC50ZW5zaW9uU3RhcnRMYWJlbCwgcGFkTCwgY3NzSCAtIDgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMjM0Nzc1JztcbiAgICBjb25zdCBlbmRXID0gY3R4Lm1lYXN1cmVUZXh0KGJwLnRlbnNpb25FbmRMYWJlbCkud2lkdGg7XG4gICAgY3R4LmZpbGxUZXh0KGJwLnRlbnNpb25FbmRMYWJlbCwgTWF0aC5tYXgocGFkTCArIDExNSwgY3NzVyAtIHBhZFIgLSBlbmRXKSwgY3NzSCAtIDgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFBPRU1fQkxVRVBSSU5UUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IFNjcmlwdG9yaXVtQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJsdWVwcmludENhbnZhc1JlbmRlcmVyIH0gZnJvbSAnLi9jYW52YXNSZW5kZXJlcic7XG5pbXBvcnQgeyBUZW5zaW9uR3JhcGhSZW5kZXJlciB9IGZyb20gJy4vdGVuc2lvbkdyYXBoJztcbmltcG9ydCB0eXBlIHsgR2FtZVBoYXNlLCBQb2VtQmx1ZXByaW50LCBQb2VtTGluZSwgU2F2ZURhdGEsIFNsb3RSdW50aW1lU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAndm9sdGFfYXJjaGl0ZWN0X3NhdmVfdjEnO1xuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY29tcGxldGVkSWRzOiBbXSxcbiAgc2NvcmU6IDAsXG4gIGxhc3RMZXZlbEluZGV4OiAwLFxufTtcblxuY2xhc3MgVm9sdGFBcmNoaXRlY3RHYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbzogU2NyaXB0b3JpdW1BdWRpbztcbiAgcHJpdmF0ZSBiZ1JlbmRlcmVyOiBCbHVlcHJpbnRDYW52YXNSZW5kZXJlcjtcbiAgcHJpdmF0ZSB0ZW5zaW9uR3JhcGg6IFRlbnNpb25HcmFwaFJlbmRlcmVyO1xuXG4gIHByaXZhdGUgcGhhc2U6IEdhbWVQaGFzZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNvbXBsZXRlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIHByaXZhdGUgc2xvdFN0YXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBTbG90UnVudGltZVN0YXRlPigpO1xuICBwcml2YXRlIHNlbGVjdGVkVGlsZTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdm9sdGFBcm1lZCA9IGZhbHNlO1xuICBwcml2YXRlIHZvbHRhUGlubmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVmbGVjdGlvbkFuc3dlcmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lVHMgPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBFbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxUYWJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRGlzcGxheUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2VtVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9lbUZvcm1CYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaGFzZUJhbm5lckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc0JhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJsdWVwcmludFNjcm9sbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JveEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWxpbmdDYXJkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjaGVtZVN1bW1hcnlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlsZVRyYXlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdm9sdGFDYXJkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvbHRhU3RhdHVzVGFnRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvbHRhVG9vbEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdm9sdGFUb29sU3ViRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdyYXBoQ2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2b2x0YUxpbmVCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWZsZWN0aW9uQ2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWZsZWN0aW9uUXVlc3Rpb25FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVmbGVjdGlvbkNob2ljZXNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VhbENhcmRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VhbFN1bW1hcnlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbmV4dExldmVsQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG4gICAgdGhpcy5zdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmxldmVsVGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLXRhYnMnKSE7XG4gICAgdGhpcy5zY29yZURpc3BsYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS1kaXNwbGF5JykhO1xuICAgIHRoaXMubXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucG9lbVRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9lbS10aXRsZScpITtcbiAgICB0aGlzLnBvZW1Gb3JtQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb2VtLWZvcm0tYmFkZ2UnKSE7XG4gICAgdGhpcy5waGFzZUJhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLWJhbm5lcicpITtcbiAgICB0aGlzLnByb2dyZXNzQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9ncmVzcy1iYWRnZScpITtcbiAgICB0aGlzLmJsdWVwcmludFNjcm9sbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JsdWVwcmludC1zY3JvbGwnKSE7XG4gICAgdGhpcy5mZWVkYmFja0JveEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJveCcpITtcbiAgICB0aGlzLnRpbGluZ0NhcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxpbmctY2FyZCcpITtcbiAgICB0aGlzLnNjaGVtZVN1bW1hcnlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2hlbWUtc3VtbWFyeScpITtcbiAgICB0aGlzLnRpbGVUcmF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlsZS10cmF5JykhO1xuICAgIHRoaXMudm9sdGFDYXJkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9sdGEtY2FyZCcpITtcbiAgICB0aGlzLnZvbHRhU3RhdHVzVGFnRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9sdGEtc3RhdHVzLXRhZycpITtcbiAgICB0aGlzLnZvbHRhVG9vbEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2x0YS10b29sLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudm9sdGFUb29sU3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9sdGEtdG9vbC1zdWInKSE7XG4gICAgdGhpcy5ncmFwaENhcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFwaC1jYXJkJykhO1xuICAgIHRoaXMudm9sdGFMaW5lQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2x0YS1saW5lLWJhZGdlJykhO1xuICAgIHRoaXMucmVmbGVjdGlvbkNhcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZsZWN0aW9uLWNhcmQnKSE7XG4gICAgdGhpcy5yZWZsZWN0aW9uUXVlc3Rpb25FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZsZWN0aW9uLXF1ZXN0aW9uJykhO1xuICAgIHRoaXMucmVmbGVjdGlvbkNob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWZsZWN0aW9uLWNob2ljZXMnKSE7XG4gICAgdGhpcy5zZWFsQ2FyZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYWwtY2FyZCcpITtcbiAgICB0aGlzLnNlYWxTdW1tYXJ5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VhbC1zdW1tYXJ5JykhO1xuICAgIHRoaXMubmV4dExldmVsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtbGV2ZWwtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IFNjcmlwdG9yaXVtQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIGNvbnN0IGJnQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuYmdSZW5kZXJlciA9IG5ldyBCbHVlcHJpbnRDYW52YXNSZW5kZXJlcihiZ0NhbnZhcywgKHBpdGNoSWR4KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3JkZXJDaGltZShwaXRjaElkeCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0ZW5zaW9uQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbnNpb24tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy50ZW5zaW9uR3JhcGggPSBuZXcgVGVuc2lvbkdyYXBoUmVuZGVyZXIodGVuc2lvbkNhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNtaXNzVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicsICdoaWRkZW4tZWwnKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tZWwnKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSAmJiByYXcuc2NvcmUgPiAwKSB7XG4gICAgICAgICAgdGhpcy5zY29yZSA9IHJhdy5zY29yZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkSWRzKSkge1xuICAgICAgICAgIHJhdy5jb21wbGV0ZWRJZHMuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgICAgICAgIGlmIChQT0VNX0JMVUVQUklOVFMuc29tZSgoYikgPT4gYi5pZCA9PT0gaWQpKSB7XG4gICAgICAgICAgICAgIHRoaXMuY29tcGxldGVkSWRzLmFkZChpZCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKFxuICAgICAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcubGFzdExldmVsSW5kZXgpICYmXG4gICAgICAgICAgcmF3Lmxhc3RMZXZlbEluZGV4ID49IDAgJiZcbiAgICAgICAgICByYXcubGFzdExldmVsSW5kZXggPCBQT0VNX0JMVUVQUklOVFMubGVuZ3RoXG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMubGV2ZWxJbmRleCA9IHJhdy5sYXN0TGV2ZWxJbmRleDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgICB0aGlzLnJlbmRlckxldmVsVGFicygpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCBiYWNrIHRvIGRlZmF1bHRzIGNsZWFubHlcbiAgICB9XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXTogdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgY29tcGxldGVkSWRzOiBBcnJheS5mcm9tKHRoaXMuY29tcGxldGVkSWRzKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGFzdExldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGJsdWVwcmludCgpOiBQb2VtQmx1ZXByaW50IHtcbiAgICByZXR1cm4gUE9FTV9CTFVFUFJJTlRTW3RoaXMubGV2ZWxJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRHYW1lID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJvcmRlckNoaW1lKDIpO1xuICAgICAgdGhpcy5iZ1JlbmRlcmVyLnRyaWdnZXJCb3JkZXJTaGltbWVyKHdpbmRvdy5pbm5lcldpZHRoICogMC41LCAxNiwgMS4wLCBmYWxzZSk7XG4gICAgICB0aGlzLmRpc21pc3NUaXRsZU92ZXJsYXkoKTtcbiAgICAgIHRoaXMucGhhc2UgPSAndGlsaW5nJztcbiAgICAgIHRoaXMudXBkYXRlUGhhc2VVaSgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0R2FtZSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICBzdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy52b2x0YVRvb2xCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3ZvbHRhJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy52b2x0YUFybWVkID0gIXRoaXMudm9sdGFBcm1lZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRpbGVDbGljaygpO1xuICAgICAgdGhpcy51cGRhdGVQaGFzZVVpKCk7XG4gICAgICB0aGlzLnJlbmRlckJsdWVwcmludCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5uZXh0TGV2ZWxCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3JkZXJDaGltZSg0KTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5sZXZlbEluZGV4ICsgMSkgJSBQT0VNX0JMVUVQUklOVFMubGVuZ3RoO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dElkeCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgICAgdGhpcy5iZ1JlbmRlcmVyLmRpc3Bvc2UoKTtcbiAgICB9KTtcbiAgfVxuXG4gIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBrZWVwVGl0bGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihQT0VNX0JMVUVQUklOVFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBicCA9IHRoaXMuYmx1ZXByaW50O1xuXG4gICAgdGhpcy5zbG90U3RhdGVzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBsaW5lIG9mIGJwLmxpbmVzKSB7XG4gICAgICBpZiAobGluZS5pc1Nsb3QpIHtcbiAgICAgICAgdGhpcy5zbG90U3RhdGVzLnNldChsaW5lLmxpbmVOdW1iZXIsIHtcbiAgICAgICAgICBwbGFjZWRSaHltZTogbnVsbCxcbiAgICAgICAgICB2YXJpYW50SW5kZXg6IGxpbmUuaW5pdGlhbFZhcmlhbnRJbmRleCA/PyAwLFxuICAgICAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gYnAuYXZhaWxhYmxlVGlsZXNbMF0gPz8gbnVsbDtcbiAgICB0aGlzLnZvbHRhQXJtZWQgPSBmYWxzZTtcbiAgICB0aGlzLnZvbHRhUGlubmVkID0gZmFsc2U7XG4gICAgdGhpcy5yZWZsZWN0aW9uQW5zd2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBoYXNlID0ga2VlcFRpdGxlID8gJ3RpdGxlJyA6ICd0aWxpbmcnO1xuICAgIHRoaXMudGVuc2lvbkdyYXBoLnJlc2V0KCk7XG5cbiAgICB0aGlzLnBvZW1UaXRsZUVsLnRleHRDb250ZW50ID0gYnAudGl0bGU7XG4gICAgdGhpcy5wb2VtRm9ybUJhZGdlRWwudGV4dENvbnRlbnQgPSBicC5mb3JtTmFtZTtcbiAgICB0aGlzLnNjaGVtZVN1bW1hcnlFbC50ZXh0Q29udGVudCA9IGJwLnNjaGVtZVN1bW1hcnk7XG4gICAgdGhpcy52b2x0YUxpbmVCYWRnZUVsLnRleHRDb250ZW50ID0gYFZvbHRhOiBMaW5lICR7YnAudm9sdGFMaW5lfWA7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgYERyYWZ0aW5nIFwiJHticC50aXRsZX1cIiAoJHticC5tZXRlck5vdGV9KS4gU2VsZWN0IGEgcmh5bWUgdGlsZSwgdGFwIGFuIG9wZW4gc29ja2V0LCBhbmQgY2FsaWJyYXRlIHN5bGxhYmxlcyB0byBsb2NrIGVhY2ggc2xvdC5gLFxuICAgICAgJ25ldXRyYWwnLFxuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlckxldmVsVGFicygpO1xuICAgIHRoaXMucmVuZGVyVGlsZVRyYXkoKTtcbiAgICB0aGlzLnJlbmRlckJsdWVwcmludCgpO1xuICAgIHRoaXMudXBkYXRlUGhhc2VVaSgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGV2ZWxUYWJzKCk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgUE9FTV9CTFVFUFJJTlRTLmZvckVhY2goKGJwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbGV2ZWwtdGFiJztcbiAgICAgIGlmIChpZHggPT09IHRoaXMubGV2ZWxJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgY29uc3QgaXNEb25lID0gdGhpcy5jb21wbGV0ZWRJZHMuaGFzKGJwLmlkKTtcbiAgICAgIGlmIChpc0RvbmUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgJHticC5zaG9ydE5hbWV9JHtpc0RvbmUgPyAnIDxzcGFuIGNsYXNzPVwidGFiLWNoZWNrXCI+XHUyNzEzPC9zcGFuPicgOiAnJ31gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRpbGVDbGljaygpO1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubG9hZExldmVsKGlkeCwgZmFsc2UpO1xuICAgICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpbGVUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGJwID0gdGhpcy5ibHVlcHJpbnQ7XG4gICAgdGhpcy50aWxlVHJheUVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiBicC5hdmFpbGFibGVUaWxlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyaHltZS10aWxlJztcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVGlsZSA9PT0gdGlsZSkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB0aWxlO1xuICAgICAgYnRuLmRyYWdnYWJsZSA9IHRydWU7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHRpbGU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRpbGVDbGljaygpO1xuICAgICAgICB0aGlzLnJlbmRlclRpbGVUcmF5KCk7XG4gICAgICB9KTtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsIChlKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGlsZTtcbiAgICAgICAgZS5kYXRhVHJhbnNmZXI/LnNldERhdGEoJ3RleHQvcGxhaW4nLCB0aWxlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJUaWxlVHJheSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudGlsZVRyYXlFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0RW5kV29yZCh0ZXh0OiBzdHJpbmcsIGVuZFdvcmQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgY29uc3QgaWR4ID0gdGV4dC5sYXN0SW5kZXhPZihlbmRXb3JkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIHRoaXMuZXNjYXBlSHRtbCh0ZXh0KTtcbiAgICBjb25zdCBiZWZvcmUgPSB0aGlzLmVzY2FwZUh0bWwodGV4dC5zbGljZSgwLCBpZHgpKTtcbiAgICBjb25zdCB3b3JkID0gdGhpcy5lc2NhcGVIdG1sKHRleHQuc2xpY2UoaWR4KSk7XG4gICAgcmV0dXJuIGAke2JlZm9yZX08c3BhbiBjbGFzcz1cImVuZC1yaHltZVwiPiR7d29yZH08L3NwYW4+YDtcbiAgfVxuXG4gIHByaXZhdGUgZXNjYXBlSHRtbChzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHN0clxuICAgICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7Jyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJsdWVwcmludCgpOiB2b2lkIHtcbiAgICBjb25zdCBicCA9IHRoaXMuYmx1ZXByaW50O1xuICAgIHRoaXMuYmx1ZXByaW50U2Nyb2xsRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHN0YW56YSBvZiBicC5zdGFuemFzKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZnJhbWUuY2xhc3NOYW1lID0gJ3N0YW56YS1mcmFtZSc7XG4gICAgICBpZiAoc3RhbnphLmlzUG9zdFZvbHRhICYmIHRoaXMudm9sdGFQaW5uZWQpIHtcbiAgICAgICAgZnJhbWUuY2xhc3NMaXN0LmFkZCgndm9sdGEtc3RhbnphJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBsYWJlbC5jbGFzc05hbWUgPSAnc3RhbnphLWxhYmVsJztcbiAgICAgIGxhYmVsLmlubmVySFRNTCA9IGA8c3Bhbj4ke3N0YW56YS5uYW1lfTwvc3Bhbj48c3Bhbj4ke3N0YW56YS5zY2hlbWVMYWJlbH08L3NwYW4+YDtcbiAgICAgIGZyYW1lLmFwcGVuZENoaWxkKGxhYmVsKTtcblxuICAgICAgY29uc3Qgc3RhbnphTGluZXMgPSBicC5saW5lcy5maWx0ZXIoXG4gICAgICAgIChsKSA9PiBsLmxpbmVOdW1iZXIgPj0gc3RhbnphLnN0YXJ0TGluZSAmJiBsLmxpbmVOdW1iZXIgPD0gc3RhbnphLmVuZExpbmUsXG4gICAgICApO1xuXG4gICAgICBmb3IgKGNvbnN0IGxpbmUgb2Ygc3RhbnphTGluZXMpIHtcbiAgICAgICAgY29uc3Qgcm93ID0gdGhpcy5jcmVhdGVMaW5lUm93KGxpbmUpO1xuICAgICAgICBmcmFtZS5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmJsdWVwcmludFNjcm9sbEVsLmFwcGVuZENoaWxkKGZyYW1lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUxpbmVSb3cobGluZTogUG9lbUxpbmUpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcm93LmNsYXNzTmFtZSA9ICdsaW5lLXJvdyc7XG4gICAgcm93LmRhdGFzZXQubGluZSA9IFN0cmluZyhsaW5lLmxpbmVOdW1iZXIpO1xuXG4gICAgY29uc3Qgc2xvdFN0YXRlID0gdGhpcy5zbG90U3RhdGVzLmdldChsaW5lLmxpbmVOdW1iZXIpO1xuICAgIGNvbnN0IGlzSW50ZXJhY3RpdmUgPSBsaW5lLmlzU2xvdCAmJiBzbG90U3RhdGUgJiYgIXNsb3RTdGF0ZS5sb2NrZWQ7XG4gICAgY29uc3QgaXNMb2NrZWRTbG90ID0gbGluZS5pc1Nsb3QgJiYgc2xvdFN0YXRlICYmIHNsb3RTdGF0ZS5sb2NrZWQ7XG5cbiAgICBpZiAoaXNJbnRlcmFjdGl2ZSkgcm93LmNsYXNzTGlzdC5hZGQoJ2ludGVyYWN0aXZlLXNsb3QnKTtcbiAgICBpZiAoaXNMb2NrZWRTbG90KSByb3cuY2xhc3NMaXN0LmFkZCgnbG9ja2VkLXNsb3QnKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3ZvbHRhJyAmJiB0aGlzLnZvbHRhQXJtZWQpIHtcbiAgICAgIHJvdy5jbGFzc0xpc3QuYWRkKCd2b2x0YS1zZWxlY3RhYmxlJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnZvbHRhUGlubmVkICYmIGxpbmUubGluZU51bWJlciA9PT0gdGhpcy5ibHVlcHJpbnQudm9sdGFMaW5lKSB7XG4gICAgICByb3cuY2xhc3NMaXN0LmFkZCgndm9sdGEtcGlubmVkJyk7XG4gICAgfVxuXG4gICAgLy8gQ29sdW1uIDE6IExpbmUgbnVtYmVyICsgaW5saW5lIHZvbHRhIGhpbmdlIGljb24gd2hlbiBwaW5uZWRcbiAgICBjb25zdCBudW1FbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIG51bUVsLmNsYXNzTmFtZSA9ICdsaW5lLW51bSc7XG4gICAgaWYgKHRoaXMudm9sdGFQaW5uZWQgJiYgbGluZS5saW5lTnVtYmVyID09PSB0aGlzLmJsdWVwcmludC52b2x0YUxpbmUpIHtcbiAgICAgIG51bUVsLmlubmVySFRNTCA9IGA8aW1nIGNsYXNzPVwidm9sdGEtbWFya2VyLWlubGluZVwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3ZvbHRhX2hpbmdlLnBuZ1wiIGFsdD1cIlZvbHRhXCI+YDtcbiAgICB9IGVsc2Uge1xuICAgICAgbnVtRWwudGV4dENvbnRlbnQgPSBTdHJpbmcobGluZS5saW5lTnVtYmVyKTtcbiAgICB9XG5cbiAgICAvLyBDb2x1bW4gMjogUmh5bWUgc29ja2V0XG4gICAgY29uc3Qgc29ja2V0RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBzb2NrZXRFbC5jbGFzc05hbWUgPSAncmh5bWUtc29ja2V0JztcbiAgICBpZiAoIWxpbmUuaXNTbG90KSB7XG4gICAgICBzb2NrZXRFbC5jbGFzc0xpc3QuYWRkKCdmaXhlZCcpO1xuICAgICAgc29ja2V0RWwudGV4dENvbnRlbnQgPSBsaW5lLnJoeW1lO1xuICAgIH0gZWxzZSBpZiAoc2xvdFN0YXRlPy5wbGFjZWRSaHltZSkge1xuICAgICAgc29ja2V0RWwuY2xhc3NMaXN0LmFkZCgncGxhY2VkJyk7XG4gICAgICBzb2NrZXRFbC50ZXh0Q29udGVudCA9IHNsb3RTdGF0ZS5wbGFjZWRSaHltZTtcbiAgICB9IGVsc2Uge1xuICAgICAgc29ja2V0RWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICAgICAgc29ja2V0RWwudGV4dENvbnRlbnQgPSAnPyc7XG4gICAgfVxuXG4gICAgaWYgKGxpbmUuaXNTbG90ICYmIHNsb3RTdGF0ZSAmJiAhc2xvdFN0YXRlLmxvY2tlZCkge1xuICAgICAgc29ja2V0RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmhhbmRsZVBsYWNlUmh5bWUobGluZSwgcm93KTtcbiAgICAgIH0pO1xuICAgICAgc29ja2V0RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNvY2tldEVsLmNsYXNzTGlzdC5hZGQoJ2Ryb3AtdGFyZ2V0Jyk7XG4gICAgICB9KTtcbiAgICAgIHNvY2tldEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdsZWF2ZScsICgpID0+IHtcbiAgICAgICAgc29ja2V0RWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJvcC10YXJnZXQnKTtcbiAgICAgIH0pO1xuICAgICAgc29ja2V0RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc29ja2V0RWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJvcC10YXJnZXQnKTtcbiAgICAgICAgY29uc3QgZHJhZ2dlZCA9IGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJyk7XG4gICAgICAgIGlmIChkcmFnZ2VkKSB0aGlzLnNlbGVjdGVkVGlsZSA9IGRyYWdnZWQ7XG4gICAgICAgIHRoaXMuaGFuZGxlUGxhY2VSaHltZShsaW5lLCByb3cpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ29sdW1uIDM6IFBvZXRyeSBsaW5lIHRleHRcbiAgICBjb25zdCB0ZXh0RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0ZXh0RWwuY2xhc3NOYW1lID0gJ2xpbmUtdGV4dCc7XG4gICAgY29uc3QgYWN0aXZlVmFyaWFudCA9XG4gICAgICBsaW5lLmlzU2xvdCAmJiBsaW5lLnZhcmlhbnRzICYmIHNsb3RTdGF0ZVxuICAgICAgICA/IGxpbmUudmFyaWFudHNbc2xvdFN0YXRlLnZhcmlhbnRJbmRleF1cbiAgICAgICAgOiB7IHRleHQ6IGxpbmUudGV4dCwgc3lsbGFibGVzOiBsaW5lLnRhcmdldFN5bGxhYmxlcyB9O1xuICAgIHRleHRFbC5pbm5lckhUTUwgPSB0aGlzLmhpZ2hsaWdodEVuZFdvcmQoYWN0aXZlVmFyaWFudC50ZXh0LCBsaW5lLmVuZFdvcmQpO1xuXG4gICAgLy8gQ29sdW1uIDQ6IFN5bGxhYmxlIGNhbGlwZXIgYmFkZ2UgLyBpbnRlcmFjdGl2ZSB0dW5lciBwaWxsXG4gICAgY29uc3Qgc3lsV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHN5bFdyYXAuY2xhc3NOYW1lID0gJ3N5bGxhYmxlLWNvbnRyb2wnO1xuXG4gICAgY29uc3Qgc3lsTWF0Y2hlcyA9IGFjdGl2ZVZhcmlhbnQuc3lsbGFibGVzID09PSBsaW5lLnRhcmdldFN5bGxhYmxlcztcbiAgICBpZiAobGluZS5pc1Nsb3QgJiYgc2xvdFN0YXRlICYmICFzbG90U3RhdGUubG9ja2VkICYmIGxpbmUudmFyaWFudHMpIHtcbiAgICAgIGNvbnN0IHR1bmVQaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdHVuZVBpbGwuY2xhc3NOYW1lID0gYHN5bC1idG4gJHtzeWxNYXRjaGVzID8gJ21hdGNoZWQnIDogJ25lZWRzLXR1bmUnfWA7XG4gICAgICB0dW5lUGlsbC5zZXRBdHRyaWJ1dGUoJ3RhYmluZGV4JywgJzAnKTtcbiAgICAgIHR1bmVQaWxsLnRpdGxlID0gJ0NsaWNrIG9yIHRhcCB0byB0dW5lIHN5bGxhYmxlIG1lYXN1cmUnO1xuICAgICAgdHVuZVBpbGwudGV4dENvbnRlbnQgPSBgJHthY3RpdmVWYXJpYW50LnN5bGxhYmxlc30vJHtsaW5lLnRhcmdldFN5bGxhYmxlc30gXHUyMUJCYDtcbiAgICAgIHR1bmVQaWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy5oYW5kbGVUdW5lU3lsbGFibGVzKGxpbmUsIHJvdyk7XG4gICAgICB9KTtcbiAgICAgIHR1bmVQaWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlVHVuZVN5bGxhYmxlcyhsaW5lLCByb3cpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHN5bFdyYXAuYXBwZW5kQ2hpbGQodHVuZVBpbGwpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdzeWwtYmFkZ2UnO1xuICAgICAgaWYgKCFsaW5lLmlzU2xvdCkge1xuICAgICAgICBiYWRnZS5jbGFzc0xpc3QuYWRkKCdmaXhlZCcpO1xuICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke2xpbmUudGFyZ2V0U3lsbGFibGVzfSBzeWxgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYmFkZ2UuY2xhc3NMaXN0LmFkZCgnbWF0Y2hlZCcpO1xuICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke2FjdGl2ZVZhcmlhbnQuc3lsbGFibGVzfS8ke2xpbmUudGFyZ2V0U3lsbGFibGVzfWA7XG4gICAgICB9XG4gICAgICBzeWxXcmFwLmFwcGVuZENoaWxkKGJhZGdlKTtcbiAgICB9XG5cbiAgICAvLyBDbGlja2luZyB0aGUgcm93IGR1cmluZyBWb2x0YSBwbGFjZW1lbnQgcGhhc2VcbiAgICByb3cuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3ZvbHRhJyAmJiB0aGlzLnZvbHRhQXJtZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQaW5Wb2x0YShsaW5lLmxpbmVOdW1iZXIsIHJvdyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICByb3cuYXBwZW5kQ2hpbGQobnVtRWwpO1xuICAgIHJvdy5hcHBlbmRDaGlsZChzb2NrZXRFbCk7XG4gICAgcm93LmFwcGVuZENoaWxkKHRleHRFbCk7XG4gICAgcm93LmFwcGVuZENoaWxkKHN5bFdyYXApO1xuICAgIHJldHVybiByb3c7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBsYWNlUmh5bWUobGluZTogUG9lbUxpbmUsIHJvd0VsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRUaWxlKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdTZWxlY3QgYSByaHltZSB0aWxlIGZyb20gdGhlIEN1cmF0b3JcXCdzIERlc2sgdHJheSBmaXJzdC4nLCAnbmV1dHJhbCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RTdGF0ZXMuZ2V0KGxpbmUubGluZU51bWJlcik7XG4gICAgaWYgKCFzbG90IHx8IHNsb3QubG9ja2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRpbGUgIT09IGxpbmUucmh5bWUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yVGh1ZCgpO1xuICAgICAgcm93RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hha2UnKTtcbiAgICAgIHZvaWQgcm93RWwub2Zmc2V0V2lkdGg7XG4gICAgICByb3dFbC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYFRpbGUgXCIke3RoaXMuc2VsZWN0ZWRUaWxlfVwiIGRvZXMgbm90IG1hdGNoIExpbmUgJHtsaW5lLmxpbmVOdW1iZXJ9J3MgZW5kLXdvcmQgKFwiJHtsaW5lLmVuZFdvcmQucmVwbGFjZSgvWy4sOz86XSQvLCAnJyl9XCIpLiBDaGVjayB0aGUgJHt0aGlzLmJsdWVwcmludC5mb3JtTmFtZX0gcmh5bWUgc2NoZW1lICgke3RoaXMuYmx1ZXByaW50LnNjaGVtZVN1bW1hcnl9KS5gLFxuICAgICAgICAnZXJyb3InLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzbG90LnBsYWNlZFJoeW1lID0gdGhpcy5zZWxlY3RlZFRpbGU7XG4gICAgdGhpcy5hdWRpby5wbGF5VGlsZUNsaWNrKCk7XG4gICAgdGhpcy5jaGVja1Nsb3RMb2NrKGxpbmUsIHJvd0VsKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVHVuZVN5bGxhYmxlcyhsaW5lOiBQb2VtTGluZSwgcm93RWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RTdGF0ZXMuZ2V0KGxpbmUubGluZU51bWJlcik7XG4gICAgaWYgKCFzbG90IHx8IHNsb3QubG9ja2VkIHx8ICFsaW5lLnZhcmlhbnRzKSByZXR1cm47XG5cbiAgICBzbG90LnZhcmlhbnRJbmRleCA9IChzbG90LnZhcmlhbnRJbmRleCArIDEpICUgbGluZS52YXJpYW50cy5sZW5ndGg7XG4gICAgY29uc3QgY2hvc2VuID0gbGluZS52YXJpYW50c1tzbG90LnZhcmlhbnRJbmRleF07XG4gICAgY29uc3QgbWF0Y2hlZCA9IGNob3Nlbi5zeWxsYWJsZXMgPT09IGxpbmUudGFyZ2V0U3lsbGFibGVzO1xuICAgIHRoaXMuYXVkaW8ucGxheVN5bGxhYmxlVGljayhtYXRjaGVkKTtcblxuICAgIGlmIChtYXRjaGVkICYmICFzbG90LnBsYWNlZFJoeW1lKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgTGluZSAke2xpbmUubGluZU51bWJlcn0gY2FsaWJyYXRlZCB0byAke2xpbmUudGFyZ2V0U3lsbGFibGVzfSBzeWxsYWJsZXMhIE5vdyBwbGFjZSBpdHMgbWF0Y2hpbmcgcmh5bWUgdGlsZSB0byBsb2NrIGl0IGluIGdvbGQuYCxcbiAgICAgICAgJ25ldXRyYWwnLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKCFtYXRjaGVkKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgTGluZSAke2xpbmUubGluZU51bWJlcn0gbWVhc3VyZXMgJHtjaG9zZW4uc3lsbGFibGVzfSBzeWxsYWJsZXMgXHUyMDE0IHR1bmUgaXQgdG8gZXhhY3QgJHtsaW5lLnRhcmdldFN5bGxhYmxlc30tc3lsbGFibGUgbWV0ZXIuYCxcbiAgICAgICAgJ25ldXRyYWwnLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmNoZWNrU2xvdExvY2sobGluZSwgcm93RWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1Nsb3RMb2NrKGxpbmU6IFBvZW1MaW5lLCByb3dFbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90U3RhdGVzLmdldChsaW5lLmxpbmVOdW1iZXIpO1xuICAgIGlmICghc2xvdCB8fCAhbGluZS52YXJpYW50cykgcmV0dXJuO1xuXG4gICAgY29uc3QgY2hvc2VuID0gbGluZS52YXJpYW50c1tzbG90LnZhcmlhbnRJbmRleF07XG4gICAgY29uc3Qgcmh5bWVPayA9IHNsb3QucGxhY2VkUmh5bWUgPT09IGxpbmUucmh5bWU7XG4gICAgY29uc3QgbWV0ZXJPayA9IGNob3Nlbi5zeWxsYWJsZXMgPT09IGxpbmUudGFyZ2V0U3lsbGFibGVzO1xuXG4gICAgaWYgKHJoeW1lT2sgJiYgbWV0ZXJPaykge1xuICAgICAgc2xvdC5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNsb3RMb2NrKCk7XG4gICAgICBjb25zdCByZWN0ID0gcm93RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLmJnUmVuZGVyZXIudHJpZ2dlckJvcmRlclNoaW1tZXIocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSwgMC45LCBmYWxzZSk7XG5cbiAgICAgIGNvbnN0IHsgbG9ja2VkLCB0b3RhbCB9ID0gdGhpcy5nZXRTbG90Q291bnRzKCk7XG4gICAgICBpZiAobG9ja2VkID09PSB0b3RhbCkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3ZvbHRhJztcbiAgICAgICAgdGhpcy52b2x0YUFybWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayh0aGlzLmJsdWVwcmludC52b2x0YVByb21wdCwgJ3N1Y2Nlc3MnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYExpbmUgJHtsaW5lLmxpbmVOdW1iZXJ9IGxvY2tlZCBpbiBnb2xkISAoJHtsaW5lLnJoeW1lfSBcdTAwQjcgJHtsaW5lLnRhcmdldFN5bGxhYmxlc30gc3lsbGFibGVzKS4gJHt0b3RhbCAtIGxvY2tlZH0gc3RydWN0dXJhbCBzbG90JHt0b3RhbCAtIGxvY2tlZCA9PT0gMSA/ICcnIDogJ3MnfSByZW1haW5pbmcuYCxcbiAgICAgICAgICAnc3VjY2VzcycsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJCbHVlcHJpbnQoKTtcbiAgICB0aGlzLnVwZGF0ZVBoYXNlVWkoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBpblZvbHRhKGxpbmVOdW1iZXI6IG51bWJlciwgcm93RWw/OiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3ZvbHRhJykgcmV0dXJuO1xuXG4gICAgY29uc3QgYnAgPSB0aGlzLmJsdWVwcmludDtcbiAgICBpZiAobGluZU51bWJlciAhPT0gYnAudm9sdGFMaW5lKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvclRodWQoKTtcbiAgICAgIGlmIChyb3dFbCkge1xuICAgICAgICByb3dFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgICB2b2lkIHJvd0VsLm9mZnNldFdpZHRoO1xuICAgICAgICByb3dFbC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgICAgfVxuICAgICAgY29uc3QgaGludCA9IGxpbmVOdW1iZXIgPCBicC52b2x0YUxpbmUgPyBicC5iZWZvcmVWb2x0YUhpbnQgOiBicC5hZnRlclZvbHRhSGludDtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYExpbmUgJHtsaW5lTnVtYmVyfTogJHtoaW50fWAsICdlcnJvcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEV4YWN0IFZvbHRhIHBpbm5lZCFcbiAgICB0aGlzLnZvbHRhUGlubmVkID0gdHJ1ZTtcbiAgICB0aGlzLnZvbHRhQXJtZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBoYXNlID0gJ3JlZmxlY3Rpb24nO1xuICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgIHRoaXMuYXVkaW8ucGxheVZvbHRhU25hcCgpO1xuICAgIHRoaXMuYmdSZW5kZXJlci50cmlnZ2VyQm9yZGVyU2hpbW1lcih3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC40NSwgMS4yNSwgZmFsc2UpO1xuXG4gICAgdGhpcy5zZXRGZWVkYmFjayhicC52b2x0YVN1Y2Nlc3NOb3RlLCAnc3VjY2VzcycpO1xuICAgIHRoaXMucmVuZGVyQmx1ZXByaW50KCk7XG4gICAgdGhpcy51cGRhdGVQaGFzZVVpKCk7XG4gICAgdGhpcy50ZW5zaW9uR3JhcGgucmV2ZWFsKGJwKTtcbiAgICB0aGlzLnJlbmRlclJlZmxlY3Rpb24oKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlZmxlY3Rpb24oKTogdm9pZCB7XG4gICAgY29uc3QgYnAgPSB0aGlzLmJsdWVwcmludDtcbiAgICB0aGlzLnJlZmxlY3Rpb25RdWVzdGlvbkVsLnRleHRDb250ZW50ID0gYnAucmVmbGVjdGlvbi5xdWVzdGlvbjtcbiAgICB0aGlzLnJlZmxlY3Rpb25DaG9pY2VzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBicC5yZWZsZWN0aW9uLmNob2ljZXMuZm9yRWFjaCgoY2hvaWNlKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gY2hvaWNlLnRleHQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnJlZmxlY3Rpb25BbnN3ZXJlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmICghY2hvaWNlLmlzQ29ycmVjdCkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yVGh1ZCgpO1xuICAgICAgICAgIHRoaXMuc2V0RmVlZGJhY2soY2hvaWNlLmZlZWRiYWNrLCAnZXJyb3InKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnY29ycmVjdCcpO1xuICAgICAgICB0aGlzLnJlZmxlY3Rpb25BbnN3ZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnY29tcGxldGUnO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICAgICAgdGhpcy5jb21wbGV0ZWRJZHMuYWRkKGJwLmlkKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2VhbENvbXBsZXRlKCk7XG4gICAgICAgIHRoaXMuYmdSZW5kZXJlci50cmlnZ2VyQm9yZGVyU2hpbW1lcih3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNzIsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNzIsIDEuMzUsIGZhbHNlKTtcblxuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKGNob2ljZS5mZWVkYmFjaywgJ3N1Y2Nlc3MnKTtcbiAgICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJMZXZlbFRhYnMoKTtcbiAgICAgICAgdGhpcy51cGRhdGVQaGFzZVVpKCk7XG4gICAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucmVmbGVjdGlvbkNob2ljZXNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbG90Q291bnRzKCk6IHsgbG9ja2VkOiBudW1iZXI7IHRvdGFsOiBudW1iZXIgfSB7XG4gICAgbGV0IGxvY2tlZCA9IDA7XG4gICAgbGV0IHRvdGFsID0gMDtcbiAgICB0aGlzLnNsb3RTdGF0ZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgdG90YWwrKztcbiAgICAgIGlmIChzLmxvY2tlZCkgbG9ja2VkKys7XG4gICAgfSk7XG4gICAgcmV0dXJuIHsgbG9ja2VkLCB0b3RhbCB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZURpc3BsYXlFbC50ZXh0Q29udGVudCA9IGBDdXJhdG9yIFNjb3JlOiAke3RoaXMuc2NvcmV9YDtcbiAgICBjb25zdCB7IGxvY2tlZCwgdG90YWwgfSA9IHRoaXMuZ2V0U2xvdENvdW50cygpO1xuICAgIHRoaXMucHJvZ3Jlc3NCYWRnZUVsLnRleHRDb250ZW50ID0gYCR7bG9ja2VkfSAvICR7dG90YWx9IExvY2tlZGA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBoYXNlVWkoKTogdm9pZCB7XG4gICAgY29uc3QgYnAgPSB0aGlzLmJsdWVwcmludDtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpbGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5waGFzZUJhbm5lckVsLnRleHRDb250ZW50ID0gJ1N0ZXAgMTogTG9jayBSaHltZSAmIFN5bGxhYmxlcyc7XG4gICAgICB0aGlzLnRpbGluZ0NhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tZWwnKTtcbiAgICAgIHRoaXMudm9sdGFDYXJkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuLWVsJyk7XG4gICAgICB0aGlzLnZvbHRhVG9vbEJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLnZvbHRhVG9vbEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhcm1lZCcpO1xuICAgICAgdGhpcy52b2x0YVN0YXR1c1RhZ0VsLnRleHRDb250ZW50ID0gJ0xvY2tlZCc7XG4gICAgICB0aGlzLnZvbHRhVG9vbFN1YkVsLnRleHRDb250ZW50ID0gJ0NvbXBsZXRlIGFsbCBzdHJ1Y3R1cmFsIHRpbGVzIGZpcnN0Lic7XG4gICAgICB0aGlzLmdyYXBoQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5yZWZsZWN0aW9uQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5zZWFsQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3ZvbHRhJykge1xuICAgICAgdGhpcy5waGFzZUJhbm5lckVsLnRleHRDb250ZW50ID0gJ1N0ZXAgMjogUGluIHRoZSBHb2xkZW4gVm9sdGEgSGluZ2UnO1xuICAgICAgdGhpcy50aWxpbmdDYXJkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuLWVsJyk7XG4gICAgICB0aGlzLnZvbHRhQ2FyZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy52b2x0YVRvb2xCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudm9sdGFUb29sQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FybWVkJywgdGhpcy52b2x0YUFybWVkKTtcbiAgICAgIHRoaXMudm9sdGFTdGF0dXNUYWdFbC50ZXh0Q29udGVudCA9IHRoaXMudm9sdGFBcm1lZCA/ICdBcm1lZCBcdTIwMTQgVGFwIExpbmUnIDogJ1JlYWR5JztcbiAgICAgIHRoaXMudm9sdGFUb29sU3ViRWwudGV4dENvbnRlbnQgPSB0aGlzLnZvbHRhQXJtZWRcbiAgICAgICAgPyAnQ2xpY2sgb3IgdGFwIHRoZSBleGFjdCB0dXJuaW5nIGxpbmUgb24gdGhlIGJsdWVwcmludC4nXG4gICAgICAgIDogJ1RhcCB0byBhcm0gdGhlIFZvbHRhIEhpbmdlLic7XG4gICAgICB0aGlzLmdyYXBoQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5yZWZsZWN0aW9uQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5zZWFsQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3JlZmxlY3Rpb24nKSB7XG4gICAgICB0aGlzLnBoYXNlQmFubmVyRWwudGV4dENvbnRlbnQgPSAnU3RlcCAzOiBUaGVtYXRpYyBUZW5zaW9uICYgUmVmbGVjdGlvbic7XG4gICAgICB0aGlzLnRpbGluZ0NhcmRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4tZWwnKTtcbiAgICAgIHRoaXMudm9sdGFDYXJkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuLWVsJyk7XG4gICAgICB0aGlzLmdyYXBoQ2FyZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5yZWZsZWN0aW9uQ2FyZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5zZWFsQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2NvbXBsZXRlJykge1xuICAgICAgdGhpcy5waGFzZUJhbm5lckVsLnRleHRDb250ZW50ID0gJ0JsdWVwcmludCBBcmNoaXZlZCBcdTI3MTMnO1xuICAgICAgdGhpcy50aWxpbmdDYXJkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuLWVsJyk7XG4gICAgICB0aGlzLnZvbHRhQ2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbi1lbCcpO1xuICAgICAgdGhpcy5ncmFwaENhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tZWwnKTtcbiAgICAgIHRoaXMucmVmbGVjdGlvbkNhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tZWwnKTtcbiAgICAgIHRoaXMuc2VhbENhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tZWwnKTtcblxuICAgICAgY29uc3QgYWxsRG9uZSA9IHRoaXMuY29tcGxldGVkSWRzLnNpemUgPT09IFBPRU1fQkxVRVBSSU5UUy5sZW5ndGg7XG4gICAgICB0aGlzLnNlYWxTdW1tYXJ5RWwudGV4dENvbnRlbnQgPSBhbGxEb25lXG4gICAgICAgID8gYEFsbCAke1BPRU1fQkxVRVBSSU5UUy5sZW5ndGh9IHBvZXRpYyBmb3JtcyBhcmNoaXZlZCEgRmluYWwgQ3VyYXRvciBTY29yZTogJHt0aGlzLnNjb3JlfS5gXG4gICAgICAgIDogYCR7YnAuZm9ybU5hbWV9IHNlYWxlZCAoJHt0aGlzLmNvbXBsZXRlZElkcy5zaXplfS8ke1BPRU1fQkxVRVBSSU5UUy5sZW5ndGh9IGFyY2hpdmVkKS5gO1xuICAgICAgdGhpcy5uZXh0TGV2ZWxCdG4udGV4dENvbnRlbnQgPSBhbGxEb25lID8gJ1JldmlzaXQgTGV2ZWwgSSBcdTIxOTInIDogJ05leHQgQmx1ZXByaW50IFx1MjE5Mic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhtc2c6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCb3hFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmZlZWRiYWNrQm94RWwuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCc7XG4gICAgaWYgKHRvbmUgPT09ICdlcnJvcicpIHRoaXMuZmVlZGJhY2tCb3hFbC5jbGFzc0xpc3QuYWRkKCdlcnJvcicpO1xuICAgIGlmICh0b25lID09PSAnc3VjY2VzcycpIHRoaXMuZmVlZGJhY2tCb3hFbC5jbGFzc0xpc3QuYWRkKCdzdWNjZXNzJyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RGcmFtZVRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSB0aGlzLmxhc3RGcmFtZVRzKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdEZyYW1lVHMgPSB0cztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJnUmVuZGVyZXIudXBkYXRlKGR0KTtcbiAgICB0aGlzLmJnUmVuZGVyZXIucmVuZGVyKCk7XG4gICAgdGhpcy50ZW5zaW9uR3JhcGgudXBkYXRlKGR0KTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICAgIGxldmVsSWQ6IHRoaXMuYmx1ZXByaW50LmlkLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIGxvY2tlZFNsb3RzOiAwLFxuICAgICAgICB0b3RhbFNsb3RzOiAwLFxuICAgICAgICB2b2x0YVBpbm5lZDogZmFsc2UsXG4gICAgICAgIGNvbXBsZXRlZENvdW50OiAwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogNjQwLCB5OiAzNjAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLmRpc21pc3NUaXRsZU92ZXJsYXkoKTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwoaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRUaWxpbmc6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLmRpc21pc3NUaXRsZU92ZXJsYXkoKTtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ3RpbGluZyc7XG4gICAgICAgIH1cbiAgICAgICAgZm9yIChjb25zdCBsaW5lIG9mIHRoaXMuYmx1ZXByaW50LmxpbmVzKSB7XG4gICAgICAgICAgaWYgKGxpbmUuaXNTbG90ICYmIGxpbmUudmFyaWFudHMpIHtcbiAgICAgICAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RTdGF0ZXMuZ2V0KGxpbmUubGluZU51bWJlcik7XG4gICAgICAgICAgICBpZiAoc2xvdCAmJiAhc2xvdC5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgc2xvdC5wbGFjZWRSaHltZSA9IGxpbmUucmh5bWU7XG4gICAgICAgICAgICAgIGNvbnN0IG1hdGNoSWR4ID0gbGluZS52YXJpYW50cy5maW5kSW5kZXgoKHYpID0+IHYuc3lsbGFibGVzID09PSBsaW5lLnRhcmdldFN5bGxhYmxlcyk7XG4gICAgICAgICAgICAgIHNsb3QudmFyaWFudEluZGV4ID0gbWF0Y2hJZHggPj0gMCA/IG1hdGNoSWR4IDogMTtcbiAgICAgICAgICAgICAgc2xvdC5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLnBoYXNlID0gJ3ZvbHRhJztcbiAgICAgICAgdGhpcy52b2x0YUFybWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayh0aGlzLmJsdWVwcmludC52b2x0YVByb21wdCwgJ3N1Y2Nlc3MnKTtcbiAgICAgICAgdGhpcy5yZW5kZXJCbHVlcHJpbnQoKTtcbiAgICAgICAgdGhpcy51cGRhdGVQaGFzZVVpKCk7XG4gICAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGluVm9sdGE6IChsaW5lTnVtYmVyOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVQaW5Wb2x0YShsaW5lTnVtYmVyKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCB7IGxvY2tlZCwgdG90YWwgfSA9IHRoaXMuZ2V0U2xvdENvdW50cygpO1xuICAgIGNvbnN0IHB0ciA9IHRoaXMuYmdSZW5kZXJlci5nZXRQb2ludGVyKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMucGhhc2UgPT09ICd0aXRsZScgPyAndGl0bGUnIDogJ3BsYXlpbmcnLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbElkOiB0aGlzLmJsdWVwcmludC5pZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsb2NrZWRTbG90czogbG9ja2VkLFxuICAgICAgdG90YWxTbG90czogdG90YWwsXG4gICAgICB2b2x0YVBpbm5lZDogdGhpcy52b2x0YVBpbm5lZCxcbiAgICAgIGNvbXBsZXRlZENvdW50OiB0aGlzLmNvbXBsZXRlZElkcy5zaXplLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQocHRyLngpLCB5OiBNYXRoLnJvdW5kKHB0ci55KSB9LFxuICAgIH07XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cbiAgbmV3IFZvbHRhQXJjaGl0ZWN0R2FtZSgpO1xufVxuXG5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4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
