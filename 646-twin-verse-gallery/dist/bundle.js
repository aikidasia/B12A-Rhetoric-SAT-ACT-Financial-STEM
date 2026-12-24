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

  // src/data/exhibitions.ts
  var EXHIBITIONS = [
    {
      id: "winter",
      wingNumber: "Wing I",
      subject: "Winter",
      wingTitle: "The Frost Salon",
      subtitle: "Stillness as Sanctuary vs. Stillness as Siege",
      accentHex: "#7eb3d6",
      poemA: {
        id: "A",
        title: "The Glass Orchard",
        poetAlias: "C. Lindholm",
        formLabel: "Rhymed Quatrains (ABAB)",
        toneLabel: "Serene \xB7 Contemplative",
        lines: [
          {
            text: "The silver rime seals every orchard bough,",
            tag: "imagery",
            note: "Crystalline frost imagery turns the orchard into delicate glass."
          },
          {
            text: "A quiet lantern hung on leafless wood;",
            tag: "imagery",
            note: "Warm light suspended in a hushed, snow-locked landscape."
          },
          {
            text: "I ask no thaw to break this crystal vow,",
            tag: "attitude",
            note: "Speaker actively welcomes winter\u2019s pause rather than wishing it away."
          },
          {
            text: "Where frozen stillness keeps the world half-understood.",
            tag: "attitude",
            note: "Reveres the mystery and calm that cold silence preserves."
          },
          {
            text: "No hurried footstep mars the drifted lane,",
            tag: "form",
            note: "Measured iambic cadence mirrors the unhurried winter hush."
          },
          {
            text: "No blossom begs the sun to climb too soon;",
            tag: "attitude",
            note: "Rejects urgency; finds fullness in suspension."
          },
          {
            text: "I fold my hands beneath the frosted pane,",
            tag: "resolution",
            note: "Gesture of peaceful acceptance and inward composure."
          },
          {
            text: "And keep my peace beside the winter moon.",
            tag: "resolution",
            note: "Closes in enduring harmony with the frozen season."
          }
        ]
      },
      poemB: {
        id: "B",
        title: "Iron Thaw",
        poetAlias: "M. Kovacs",
        formLabel: "Unrhymed Free Verse",
        toneLabel: "Defiant \xB7 Urgent",
        lines: [
          {
            text: "Frost locks the iron gate like hammered glass,",
            tag: "imagery",
            note: "Shares the glass-and-frost motif, yet pairs it with an iron lock."
          },
          {
            text: "white knives along the fence rail\u2014",
            tag: "imagery",
            note: "Harsh, edged imagery frames winter as hostile confinement."
          },
          {
            text: "yet under packed drifts, stubborn roots",
            tag: "attitude",
            note: "Turns immediately to concealed resistance beneath the snow."
          },
          {
            text: "crack the stone they cannot move.",
            tag: "attitude",
            note: "Celebrates relentless endurance against frozen stasis."
          },
          {
            text: "Do not call this hush a blessing;",
            tag: "attitude",
            note: "Directly challenges any philosophy that romanticizes stillness."
          },
          {
            text: "the river grinds its teeth beneath the ice,",
            tag: "form",
            note: "Jagged enjambment and sharp consonants mimic pent-up pressure."
          },
          {
            text: "waiting for one warm fracture",
            tag: "resolution",
            note: "Builds toward rupture rather than serene settlement."
          },
          {
            text: "to shatter silence into flood.",
            tag: "resolution",
            note: "Resolves in anticipated upheaval and forceful release."
          }
        ]
      },
      tokens: [
        {
          id: "w_img_glass",
          label: "Crystalline Frost",
          subtext: "Glass-sealed winter surfaces",
          zone: "imagery",
          poemALines: [0, 2],
          poemBLines: [0, 1],
          curatorInsight: 'Both poems cast frost as gleaming glass ("silver rime... crystal vow" vs. "hammered glass"), yet A makes it sacred while B makes it a lock.'
        },
        {
          id: "w_img_hush",
          label: "Hushed Snow-Locked World",
          subtext: "Silent exterior stillness",
          zone: "imagery",
          poemALines: [1, 4],
          poemBLines: [2, 4],
          curatorInsight: "Both speakers survey a quiet, snow-sealed landscape\u2014establishing shared sensory stillness before diverging on what that silence means."
        },
        {
          id: "w_phi_sanctuary",
          label: "Sanctuary vs. Siege",
          subtext: "Sacred pause vs. hostile cage",
          zone: "philosophy",
          poemALines: [2, 3],
          poemBLines: [4, 5],
          curatorInsight: 'Where Poem A asks "no thaw to break this crystal vow," Poem B warns "Do not call this hush a blessing," reframing stillness as entrapment.'
        },
        {
          id: "w_phi_surrender",
          label: "Acceptance vs. Resistance",
          subtext: "Folded hands vs. stubborn roots",
          zone: "philosophy",
          poemALines: [5, 6],
          poemBLines: [2, 3],
          curatorInsight: "Poem A\u2019s speaker folds their hands in calm consent, whereas Poem B champions hidden roots cracking stone beneath the drifts."
        },
        {
          id: "w_frm_meter",
          label: "Balanced Quatrains vs. Free Verse",
          subtext: "Measured rhyme vs. jagged breaks",
          zone: "form",
          poemALines: [4, 5],
          poemBLines: [1, 5],
          curatorInsight: "Poem A\u2019s regular ABAB rhyme reinforces poised calm; Poem B\u2019s unrhymed enjambment and dash create restless forward tension."
        },
        {
          id: "w_frm_ending",
          label: "Abiding Peace vs. Shattering Flood",
          subtext: "Winter moon vs. breaking ice",
          zone: "form",
          poemALines: [6, 7],
          poemBLines: [6, 7],
          curatorInsight: 'Poem A resolves in quiet coexistence beside the winter moon, while Poem B closes on a "warm fracture" poised to shatter silence into flood.'
        }
      ],
      thesisSlots: [
        {
          id: "w_slot_1",
          roleLabel: "1. Shared Subject & Imagery",
          promptHint: "Anchor both poems in their overlapping visual motif.",
          options: [
            {
              id: "w_s1_good",
              text: "Both poems depict winter through gleaming glass-like frost and an enveloping hush,",
              isComparative: true,
              feedback: "Strong comparative anchor\u2014links both poems through shared sensory imagery."
            },
            {
              id: "w_s1_bad1",
              text: "Poem A is a peaceful poem about an orchard in winter with a nice moon,",
              isComparative: false,
              feedback: "This treats Poem A in isolation instead of synthesizing both poems."
            },
            {
              id: "w_s1_bad2",
              text: "Winter is a cold season that many poets like to write about in different ways,",
              isComparative: false,
              feedback: "Too general\u2014anchor your claim in specific shared imagery from both texts."
            }
          ]
        },
        {
          id: "w_slot_2",
          roleLabel: "2. Divergent Speaker Philosophy",
          promptHint: "Contrast how each speaker interprets the winter stillness.",
          options: [
            {
              id: "w_s2_bad1",
              text: "and both speakers agree that snow makes the landscape completely calm,",
              isComparative: false,
              feedback: "Look closer: Poem B explicitly rejects calling the hush a blessing."
            },
            {
              id: "w_s2_good",
              text: "yet while Poem A\u2019s speaker embraces frozen stillness as a restorative sanctuary,",
              isComparative: true,
              feedback: "Sharp analytical pivot\u2014sets up the philosophical divergence clearly."
            },
            {
              id: "w_s2_bad2",
              text: "and then Poem B talks about an iron gate and a river under the ice,",
              isComparative: false,
              feedback: "Summarizing Poem B separately creates two mini-essays rather than contrast."
            }
          ]
        },
        {
          id: "w_slot_3",
          roleLabel: "3. Form & Closing Resolution",
          promptHint: "Link contrasting poetic craft to each poem\u2019s final turn.",
          options: [
            {
              id: "w_s3_bad1",
              text: "whereas Poem A has eight lines that rhyme at the end of every other line.",
              isComparative: false,
              feedback: "Identifying rhyme alone does not connect form to meaning or contrast Poem B."
            },
            {
              id: "w_s3_bad2",
              text: "so readers can decide which winter weather they prefer to experience.",
              isComparative: false,
              feedback: "Avoid shifting to reader preference; synthesize the poems\u2019 resolutions."
            },
            {
              id: "w_s3_good",
              text: "Poem B\u2019s jagged free verse frames the freeze as a siege destined to shatter into flood.",
              isComparative: true,
              feedback: "Masterful synthesis\u2014ties Poem B\u2019s form directly to its defiant resolution!"
            }
          ]
        }
      ],
      curatorPlaqueSummary: "Exhibition Sealed: You bridged the Frost Salon by showing how identical glass-frost imagery can yield either serene sanctuary or defiant upheaval."
    },
    {
      id: "ambition",
      wingNumber: "Wing II",
      subject: "Ambition",
      wingTitle: "The Gilded Rotunda",
      subtitle: "Immortal Bronze vs. The Watchtower\u2019s Shadow",
      accentHex: "#e0a958",
      poemA: {
        id: "A",
        title: "The Bell-Caster\u2019s Kiln",
        poetAlias: "R. Valen",
        formLabel: "Heroic Couplets (AABB)",
        toneLabel: "Driven \xB7 Triumphant",
        lines: [
          {
            text: "Feed higher still the furnace of the mind,",
            tag: "imagery",
            note: "Roaring kiln fire symbolizes relentless intellectual ambition."
          },
          {
            text: "Leave timid ash and lesser bronze behind.",
            tag: "attitude",
            note: "Scorns caution and mediocrity in pursuit of brilliance."
          },
          {
            text: "Each molten pour demands a steadier hand,",
            tag: "form",
            note: "Disciplined couplet rhythm echoes controlled craftsmanship."
          },
          {
            text: "To cast a chime heard far across the land.",
            tag: "imagery",
            note: "Ambition framed as a resonant monument reaching beyond self."
          },
          {
            text: "Let sparks singe sleeves; no lofty bell is wrought",
            tag: "attitude",
            note: "Accepts personal burns as a worthy toll for greatness."
          },
          {
            text: "By cautious hearts that tremble at the cost.",
            tag: "attitude",
            note: "Dismisses fear of sacrifice as weakness."
          },
          {
            text: "Strike once, ring clear\u2014though fire consumes the clay,",
            tag: "resolution",
            note: "Imperative command celebrates the defining moment of creation."
          },
          {
            text: "The bronze endures when builders turn to gray.",
            tag: "resolution",
            note: "Concludes in triumph: immortal legacy outweighs mortal wear."
          }
        ]
      },
      poemB: {
        id: "B",
        title: "The Watchtower\u2019s Shadow",
        poetAlias: "E. Sorel",
        formLabel: "Elegiac Quatrains (ABCB)",
        toneLabel: "Cautionary \xB7 Melancholic",
        lines: [
          {
            text: "We stoked our fires high upon the ridge,",
            tag: "imagery",
            note: "Mirrors Poem A\u2019s high-stoked fire as an emblem of striving."
          },
          {
            text: "To carve our names in smoke across the sky,",
            tag: "imagery",
            note: "Shows the fragility of fame\u2014names carved only in smoke."
          },
          {
            text: "Yet every tower built to claim the dawn",
            tag: "attitude",
            note: 'Pivots with "Yet" to interrogate the ambition to rise above all.'
          },
          {
            text: "Throws longer shadows on the fields below.",
            tag: "attitude",
            note: "Highlights collateral harm cast by towering pride."
          },
          {
            text: "The brass we hammered gleams above the gate,",
            tag: "imagery",
            note: "Worked metal echoes Poem A\u2019s bronze, but shifts its emotional weight."
          },
          {
            text: "Cold to the palm, unanswering and still;",
            tag: "attitude",
            note: "Exposes the emotional hollowness of gleaming monuments."
          },
          {
            text: "Come down before the summit steals your voice\u2014",
            tag: "resolution",
            note: "Direct plea urges humility before ambition erases humanity."
          },
          {
            text: "A warm hearth outlasts crowns upon a hill.",
            tag: "resolution",
            note: "Resolves by elevating intimate warmth over distant glory."
          }
        ]
      },
      tokens: [
        {
          id: "a_img_forge",
          label: "Forge Fire & Worked Metal",
          subtext: "Furnaces, bronze, and hammered brass",
          zone: "imagery",
          poemALines: [0, 1],
          poemBLines: [0, 4],
          curatorInsight: "Both poets visualize ambition through high-stoked fires and forged metal (bronze bell vs. hammered brass), grounding desire in craft."
        },
        {
          id: "a_img_height",
          label: "Elevated Monuments",
          subtext: "Lofty bell & ridge watchtower",
          zone: "imagery",
          poemALines: [3, 4],
          poemBLines: [1, 2],
          curatorInsight: "Both poems measure ambition by elevation\u2014ringing across the land or rising on a ridge\u2014before questioning what height costs."
        },
        {
          id: "a_phi_cost",
          label: "Noble Toll vs. Collateral Shadow",
          subtext: "Singed sleeves vs. darkened fields",
          zone: "philosophy",
          poemALines: [4, 5],
          poemBLines: [2, 3],
          curatorInsight: "Poem A welcomes scorched sleeves as proof of courage, while Poem B warns that high towers cast long, darkening shadows below."
        },
        {
          id: "a_phi_legacy",
          label: "Immortal Bronze vs. Cold Brass",
          subtext: "Enduring triumph vs. hollow gleam",
          zone: "philosophy",
          poemALines: [7],
          poemBLines: [4, 5],
          curatorInsight: 'For Poem A, enduring metal redeems mortal aging; for Poem B, hammered brass is "cold to the palm" and emotionally mute.'
        },
        {
          id: "a_frm_rhythm",
          label: "Hammered Couplets vs. Elegiac Flow",
          subtext: "AABB drive vs. ABCB reflection",
          zone: "form",
          poemALines: [2, 6],
          poemBLines: [2, 5],
          curatorInsight: "Poem A\u2019s crisp AABB heroic couplets strike with decisive certainty, whereas Poem B\u2019s looser ABCB quatrains linger in sober reflection."
        },
        {
          id: "a_frm_turn",
          label: "Strike Clear vs. Come Down",
          subtext: "Triumphant chime vs. humble return",
          zone: "form",
          poemALines: [6, 7],
          poemBLines: [6, 7],
          curatorInsight: "Poem A ends with an imperative to strike and outlast age; Poem B ends with a plea to descend to the living warmth of a hearth."
        }
      ],
      thesisSlots: [
        {
          id: "a_slot_1",
          roleLabel: "1. Shared Metaphor of Ambition",
          promptHint: "Unite both poems through their common imagery of fire and metal.",
          options: [
            {
              id: "a_s1_bad1",
              text: "Poem A is about a bell-maker who works very hard near a hot furnace,",
              isComparative: false,
              feedback: "Focus on both poems together rather than summarizing Poem A alone."
            },
            {
              id: "a_s1_good",
              text: "Both poems figure ambition through blazing fires, forged metal, and towering monuments,",
              isComparative: true,
              feedback: "Excellent synthesis\u2014establishes the exact shared imagery across both works."
            },
            {
              id: "a_s1_bad2",
              text: "Ambition can be either good or bad depending on how a person acts,",
              isComparative: false,
              feedback: "Replace this broad truism with specific shared imagery from the poems."
            }
          ]
        },
        {
          id: "a_slot_2",
          roleLabel: "2. Clashing Speaker Values",
          promptHint: "Highlight the sharp divergence over sacrifice and legacy.",
          options: [
            {
              id: "a_s2_good",
              text: "yet whereas Poem A\u2019s emphatic couplets exalt sacrifice as the price of immortal legacy,",
              isComparative: true,
              feedback: "Crisp analytical contrast that connects Poem A\u2019s form to its triumphant ethos."
            },
            {
              id: "a_s2_bad1",
              text: "and both speakers believe bronze and brass will bring lasting happiness,",
              isComparative: false,
              feedback: 'Poem B describes the hammered brass as "cold to the palm, unanswering."'
            },
            {
              id: "a_s2_bad2",
              text: "while Poem B mentions a ridge, a gate, and some fields down below,",
              isComparative: false,
              feedback: "Listing nouns from Poem B misses the philosophical argument about cost."
            }
          ]
        },
        {
          id: "a_slot_3",
          roleLabel: "3. Contrasting Resolution",
          promptHint: "Complete the thesis with Poem B\u2019s cautionary counterpoint.",
          options: [
            {
              id: "a_s3_bad1",
              text: "which proves that making bells is more useful than building watchtowers.",
              isComparative: false,
              feedback: "Keep the focus on thematic meaning rather than literal utility."
            },
            {
              id: "a_s3_good",
              text: "Poem B\u2019s elegiac warning urges descent from hollow glory toward the enduring warmth of a hearth.",
              isComparative: true,
              feedback: "Brilliant resolution\u2014captures tone, form, and the final thematic contrast!"
            },
            {
              id: "a_s3_bad2",
              text: "and Poem B uses a different rhyme scheme in its second stanza.",
              isComparative: false,
              feedback: "Connect Poem B\u2019s elegiac form directly to its cautionary conclusion."
            }
          ]
        }
      ],
      curatorPlaqueSummary: "Exhibition Sealed: You illuminated the Gilded Rotunda by contrasting triumphant bronze permanence against the human shadow cast by soaring ambition."
    },
    {
      id: "memory",
      wingNumber: "Wing III",
      subject: "Memory",
      wingTitle: "The Amber Archive",
      subtitle: "Faithful Preservation vs. The Tide-Worn Past",
      accentHex: "#6eb89a",
      poemA: {
        id: "A",
        title: "The Pressed Fern",
        poetAlias: "H. Vance",
        formLabel: "Envelope Rhyme (ABBA CDDC)",
        toneLabel: "Tender \xB7 Archival",
        lines: [
          {
            text: "Between the linen leaves I keep the fern,",
            tag: "imagery",
            note: "A delicate botanical relic safely pressed inside a book."
          },
          {
            text: "Its inked green veins still faithful to July,",
            tag: "imagery",
            note: "Green summer light preserved as a faithful imprint."
          },
          {
            text: "Though forty autumns drifted past the sky,",
            tag: "attitude",
            note: "Acknowledges time\u2019s passage only to assert memory\u2019s endurance."
          },
          {
            text: "One opened page makes vanished light return.",
            tag: "attitude",
            note: "Treats remembrance as faithful restoration of the past."
          },
          {
            text: "Time cannot blur what careful hands enclose;",
            tag: "form",
            note: 'Envelope rhyme literally "encloses" the inner couplet like a clasp.'
          },
          {
            text: "Each fragile frond recalls the sunlit glen,",
            tag: "imagery",
            note: "Concrete object unlocks the whole vanished scene intact."
          },
          {
            text: "I close the clasp and hold the past again,",
            tag: "resolution",
            note: "Deliberate closing gesture secures permanence."
          },
          {
            text: "Unchanged and gilded in its quiet prose.",
            tag: "resolution",
            note: "Ends in comforting certainty that memory keeps truth intact."
          }
        ]
      },
      poemB: {
        id: "B",
        title: "Tide-Worn Glass",
        poetAlias: "S. Moreau",
        formLabel: "Fluid Unrhymed Lines",
        toneLabel: "Wistful \xB7 Philosophical",
        lines: [
          {
            text: "I kept a shard of bottle from that shore,",
            tag: "imagery",
            note: "Mirrors Poem A\u2019s small preserved keepsake from the past."
          },
          {
            text: "Still green with light from summers long undone,",
            tag: "imagery",
            note: 'Shares the exact green-summer-light motif, yet notes it is "undone."'
          },
          {
            text: "Yet every turning wave has ground its edge",
            tag: "attitude",
            note: "Introduces erosion: time continuously reshapes what we keep."
          },
          {
            text: "Until the sharp truth softens into pearl.",
            tag: "attitude",
            note: "Memory transforms raw reality into something smoother and altered."
          },
          {
            text: "What we recall is half the sea\u2019s own work,",
            tag: "attitude",
            note: "Questions archival fidelity\u2014time co-authors every recollection."
          },
          {
            text: "Smoothing the cuts we swore we would not lose;",
            tag: "form",
            note: "Open unrhymed lines ebb and flow like the tide itself."
          },
          {
            text: "I pocket the smooth stone and let it change\u2014",
            tag: "resolution",
            note: "Releases the demand for perfection; accepts evolution."
          },
          {
            text: "No tide returns the glass the way it broke.",
            tag: "resolution",
            note: "Concludes in bittersweet wisdom: memory cannot restore the original."
          }
        ]
      },
      tokens: [
        {
          id: "m_img_green",
          label: "Green Keepsakes of Summer",
          subtext: "Pressed fern & green sea-glass",
          zone: "imagery",
          poemALines: [0, 1],
          poemBLines: [0, 1],
          curatorInsight: 'Both poems anchor memory in a small green keepsake glowing with past summer light ("inked green veins" / "green with light").'
        },
        {
          id: "m_img_hand",
          label: "Tactile Relics Kept Close",
          subtext: "Book clasp & pocketed stone",
          zone: "imagery",
          poemALines: [4, 6],
          poemBLines: [0, 6],
          curatorInsight: "Both speakers hold onto a physical token\u2014clasped in linen pages or slipped into a pocket\u2014to test how the past survives."
        },
        {
          id: "m_phi_truth",
          label: "Faithful Archive vs. Reshaping Tide",
          subtext: "Unchanged record vs. softened truth",
          zone: "philosophy",
          poemALines: [3, 4],
          poemBLines: [2, 3],
          curatorInsight: 'Poem A insists "Time cannot blur what careful hands enclose," whereas Poem B observes that waves soften "sharp truth" into pearl.'
        },
        {
          id: "m_phi_agency",
          label: "Curated Control vs. Natural Erosion",
          subtext: "Careful hands vs. the sea\u2019s work",
          zone: "philosophy",
          poemALines: [4, 7],
          poemBLines: [4, 5],
          curatorInsight: 'Poem A credits human care with preserving memory intact; Poem B argues recollection is "half the sea\u2019s own work," editing even our sharpest cuts.'
        },
        {
          id: "m_frm_structure",
          label: "Enclosed Rhyme vs. Flowing Lines",
          subtext: "ABBA clasp vs. unrhymed tide",
          zone: "form",
          poemALines: [4, 6],
          poemBLines: [2, 5],
          curatorInsight: "Poem A\u2019s ABBA envelope rhymes literally seal lines inside a frame like a book clasp; Poem B\u2019s unrhymed lines drift freely like ocean tides."
        },
        {
          id: "m_frm_closing",
          label: "Sealed Permanence vs. Accepted Flux",
          subtext: "Unchanged prose vs. altered glass",
          zone: "form",
          poemALines: [6, 7],
          poemBLines: [6, 7],
          curatorInsight: 'Poem A closes by locking the past "unchanged," while Poem B pockets the smooth stone and accepts that no tide returns glass unbroken.'
        }
      ],
      thesisSlots: [
        {
          id: "m_slot_1",
          roleLabel: "1. Shared Artifact & Motif",
          promptHint: "Link both poems through their green summer keepsakes.",
          options: [
            {
              id: "m_s1_good",
              text: "Both poems embody memory in a green keepsake holding vanished summer light,",
              isComparative: true,
              feedback: "Spot on\u2014unifies both speakers through their shared physical relic."
            },
            {
              id: "m_s1_bad1",
              text: "Poem A keeps a dried plant in a book for forty years without losing it,",
              isComparative: false,
              feedback: "Bring both poems into the opening clause rather than describing Poem A alone."
            },
            {
              id: "m_s1_bad2",
              text: "People often keep souvenirs from vacations to help them remember things,",
              isComparative: false,
              feedback: "Ground the thesis in the specific imagery of the two poems."
            }
          ]
        },
        {
          id: "m_slot_2",
          roleLabel: "2. Contrasting View of Time",
          promptHint: "Contrast archival permanence with oceanic transformation.",
          options: [
            {
              id: "m_s2_bad1",
              text: "and both poets feel sad that they can never remember July clearly,",
              isComparative: false,
              feedback: "Poem A\u2019s speaker is comforted, believing one opened page restores the light unchanged."
            },
            {
              id: "m_s2_bad2",
              text: "while Poem B happens on a beach where waves roll over broken bottles,",
              isComparative: false,
              feedback: "Focus on the philosophical contrast, not just the setting."
            },
            {
              id: "m_s2_good",
              text: "yet while Poem A\u2019s enclosed rhymes trust careful curation to hold the past unchanged,",
              isComparative: true,
              feedback: "Superb comparative hinge\u2014connects Poem A\u2019s envelope form to its archival faith."
            }
          ]
        },
        {
          id: "m_slot_3",
          roleLabel: "3. Divergent Resolution",
          promptHint: "Synthesize Poem B\u2019s fluid acceptance of altered memory.",
          options: [
            {
              id: "m_s3_good",
              text: "Poem B\u2019s unrhymed cadence accepts that time inevitably smooths sharp truths into something new.",
              isComparative: true,
              feedback: "Master Curator thesis\u2014seamlessly weaves imagery, form, philosophy, and resolution!"
            },
            {
              id: "m_s3_bad1",
              text: "Poem B ends with the speaker walking away from the ocean with a stone.",
              isComparative: false,
              feedback: "Go beyond plot summary\u2014articulate the thematic insight of Poem B\u2019s ending."
            },
            {
              id: "m_s3_bad2",
              text: "both poems show that nature is very beautiful in every season.",
              isComparative: false,
              feedback: "This misses the central debate over whether memory preserves or alters the past."
            }
          ]
        }
      ],
      curatorPlaqueSummary: "Grand Anthology Complete! You unlocked the Amber Archive by revealing how a single green relic can symbolize either faithful preservation or bittersweet transformation."
    }
  ];

  // src/canvas/GalleryCanvas.ts
  var GalleryCanvas = class {
    canvas;
    ctx;
    vfxCanvas = null;
    vfxCtx = null;
    bgImage;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    accentHex = "#e0a958";
    motes = [];
    arcs = [];
    sparks = [];
    constructor(canvas, vfxCanvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      if (vfxCanvas) {
        this.vfxCanvas = vfxCanvas;
        this.vfxCtx = vfxCanvas.getContext("2d");
      }
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/backgrounds/gallery_hall.png";
      this.resize();
      this.seedMotes();
    }
    setAccent(hex) {
      this.accentHex = hex;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(window.innerWidth, 320);
      this.height = Math.max(window.innerHeight, 240);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.vfxCanvas && this.vfxCtx) {
        this.vfxCanvas.width = Math.floor(this.width * this.dpr);
        this.vfxCanvas.height = Math.floor(this.height * this.dpr);
        this.vfxCanvas.style.width = `${this.width}px`;
        this.vfxCanvas.style.height = `${this.height}px`;
        this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    seedMotes() {
      this.motes = [];
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    triggerInkShimmer(fromX, fromY, toX, toY, color = "#f4cf7a") {
      const midX = (fromX + toX) * 0.5;
      const lift = Math.min(90, Math.abs(toX - fromX) * 0.25 + 35);
      const midY = Math.min(fromY, toY) - lift;
      this.arcs.push({
        x0: fromX,
        y0: fromY,
        cx: midX,
        cy: midY,
        x1: toX,
        y1: toY,
        progress: 0,
        duration: 0.75,
        color
      });
      this.spawnBurst(toX, toY, 12, color);
    }
    spawnBurst(x, y, count = 24, color = "#f6d57a") {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 35 + Math.random() * 110;
        const maxLife = 0.55 + Math.random() * 0.55;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife,
          size: 1.8 + Math.random() * 3,
          color
        });
      }
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clamped;
      for (const m of this.motes) {
        m.x += m.vx * clamped + Math.sin(this.elapsed * 0.6 + m.phase) * 4 * clamped;
        m.y += m.vy * clamped;
        if (m.y < -10) {
          m.y = this.height + 10;
          m.x = Math.random() * this.width;
        }
        if (m.x < -10) m.x = this.width + 10;
        if (m.x > this.width + 10) m.x = -10;
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const arc = this.arcs[i];
        arc.progress += clamped / arc.duration;
        if (arc.progress <= 1) {
          const t = arc.progress;
          const inv = 1 - t;
          const px = inv * inv * arc.x0 + 2 * inv * t * arc.cx + t * t * arc.x1;
          const py = inv * inv * arc.y0 + 2 * inv * t * arc.cy + t * t * arc.y1;
          if (Math.random() < 0.65) {
            this.sparks.push({
              x: px + (Math.random() - 0.5) * 6,
              y: py + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 20,
              vy: -10 - Math.random() * 18,
              life: 0,
              maxLife: 0.45,
              size: 2,
              color: arc.color
            });
          }
        }
        if (arc.progress >= 1.25) {
          this.arcs.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += clamped;
        s.x += s.vx * clamped;
        s.y += s.vy * clamped;
        s.vx *= 0.96;
        s.vy *= 0.96;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
        const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      } else {
        ctx.fillStyle = "#241811";
        ctx.fillRect(0, 0, w, h);
      }
      const pulse = 0.06 + Math.sin(this.elapsed * 0.9) * 0.02;
      const spotPositions = [
        { x: w * 0.18, y: h * 0.45, r: Math.max(w, h) * 0.35 },
        { x: w * 0.5, y: h * 0.48, r: Math.max(w, h) * 0.38 },
        { x: w * 0.82, y: h * 0.45, r: Math.max(w, h) * 0.35 }
      ];
      for (const sp of spotPositions) {
        const grad = ctx.createRadialGradient(sp.x, sp.y, 10, sp.x, sp.y, sp.r);
        grad.addColorStop(0, `rgba(255, 224, 165, ${pulse})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const wingGrad = ctx.createRadialGradient(w * 0.5, 0, 20, w * 0.5, 0, h * 0.65);
      wingGrad.addColorStop(0, this.hexToRgba(this.accentHex, 0.13));
      wingGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wingGrad;
      ctx.fillRect(0, 0, w, h);
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(10, 6, 4, 0.48)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 226, 168, ${m.alpha * flicker})`;
        ctx.fill();
      }
      const fx = this.vfxCtx ?? ctx;
      if (this.vfxCtx) {
        this.vfxCtx.clearRect(0, 0, w, h);
      }
      for (const arc of this.arcs) {
        const fade = arc.progress <= 1 ? 1 : Math.max(0, 1 - (arc.progress - 1) / 0.25);
        const tEnd = Math.min(1, arc.progress);
        fx.save();
        fx.lineWidth = 2.8;
        fx.lineCap = "round";
        fx.shadowBlur = 16;
        fx.shadowColor = arc.color;
        fx.strokeStyle = this.hexToRgba(arc.color, 0.88 * fade);
        fx.beginPath();
        const steps = 22;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps * tEnd;
          const inv = 1 - t;
          const px = inv * inv * arc.x0 + 2 * inv * t * arc.cx + t * t * arc.x1;
          const py = inv * inv * arc.y0 + 2 * inv * t * arc.cy + t * t * arc.y1;
          if (i === 0) fx.moveTo(px, py);
          else fx.lineTo(px, py);
        }
        fx.stroke();
        fx.restore();
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        fx.save();
        fx.globalAlpha = alpha;
        fx.fillStyle = s.color;
        fx.shadowBlur = 10;
        fx.shadowColor = s.color;
        fx.beginPath();
        fx.arc(s.x, s.y, s.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        fx.fill();
        fx.restore();
      }
    }
    hexToRgba(hex, alpha) {
      const clean = hex.replace("#", "");
      if (clean.length !== 6) return `rgba(244, 207, 122, ${alpha})`;
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  };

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

  // src/audio/GalleryAudio.ts
  var GalleryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "twin_verse_gallery_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/gallery_bgm.mp3",
          hover: "assets/audio/sfx_hover.wav",
          pickup: "assets/audio/sfx_pickup.wav",
          drop: "assets/audio/sfx_drop.wav",
          shimmer: "assets/audio/sfx_shimmer.wav",
          error: "assets/audio/sfx_error.wav",
          complete: "assets/audio/sfx_complete.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playHover() {
      this.audio.playSfx("hover", { volume: 0.32, jitter: 0.06, minGapMs: 90 });
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.55, jitter: 0.05 });
    }
    playDrop() {
      this.audio.playSfx("drop", { volume: 0.5, jitter: 0.04 });
    }
    playShimmer() {
      this.audio.playSfx("shimmer", { volume: 0.72, jitter: 0.03 });
    }
    playError() {
      this.audio.playSfx("error", { volume: 0.5 });
    }
    playComplete() {
      this.audio.playSfx("complete", { volume: 0.78 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedWings: ["winter"],
    completedWings: [],
    bestScore: 0
  };
  var ZONE_META = {
    imagery: {
      name: "Shared Imagery",
      desc: "Where both poems converge visually",
      icon: "assets/sprites/token_imagery.png",
      color: "#f5c969"
    },
    philosophy: {
      name: "Divergent Philosophy",
      desc: "Where the speakers\u2019 attitudes clash",
      icon: "assets/sprites/token_philosophy.png",
      color: "#6da3db"
    },
    form: {
      name: "Form & Resolution",
      desc: "How craft shapes each poem\u2019s ending",
      icon: "assets/sprites/token_form.png",
      color: "#5ec29b"
    }
  };
  var ZONE_ORDER = ["imagery", "philosophy", "form"];
  var TwinVerseGalleryApp = class {
    canvasRenderer;
    audio;
    screen = "title";
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    save = structuredClone(DEFAULT_SAVE);
    currentWingIndex = 0;
    score = 0;
    wingScore = 0;
    mistakesInWing = 0;
    phase = "grid";
    placedByZone = {
      imagery: [],
      philosophy: [],
      form: []
    };
    unplacedTokens = [];
    selectedTokenId = null;
    selectedThesisOptions = [null, null, null];
    // Pointer drag state
    draggingToken = null;
    dragStartX = 0;
    dragStartY = 0;
    isActivelyDragging = false;
    hoveredZone = null;
    // DOM references
    titleOverlay;
    startBtn;
    wingTabsEl;
    hudScoreEl;
    hudProgressEl;
    muteBtn;
    poemATitle;
    poemAPoet;
    poemAForm;
    poemATone;
    poemALinesEl;
    poemANoteEl;
    poemBTitle;
    poemBPoet;
    poemBForm;
    poemBTone;
    poemBLinesEl;
    poemBNoteEl;
    wingHeadingEl;
    wingSubtitleEl;
    tabGridBtn;
    tabThesisBtn;
    curatorPlaqueEl;
    gridStageEl;
    zonesStackEl;
    tokenTrayEl;
    thesisStageEl;
    synthesisMeterEl;
    thesisSentenceEl;
    thesisSlotsListEl;
    sealThesisBtn;
    dragGhostEl;
    ghostTitleEl;
    ghostSubEl;
    completeModalEl;
    completeKickerEl;
    completeTitleEl;
    completeSummaryEl;
    completeQuoteEl;
    completeWingScoreEl;
    completeTotalScoreEl;
    completeStayBtn;
    completeNextBtn;
    constructor() {
      const canvas = document.getElementById("gallery-canvas");
      const vfxCanvas = document.getElementById("vfx-canvas");
      this.canvasRenderer = new GalleryCanvas(canvas, vfxCanvas);
      this.audio = new GalleryAudio();
      this.titleOverlay = this.mustEl("title-overlay");
      this.startBtn = this.mustEl("start-btn");
      this.wingTabsEl = this.mustEl("wing-tabs");
      this.hudScoreEl = this.mustEl("hud-score");
      this.hudProgressEl = this.mustEl("hud-progress");
      this.muteBtn = this.mustEl("mute-btn");
      this.poemATitle = this.mustEl("poem-a-title");
      this.poemAPoet = this.mustEl("poem-a-poet");
      this.poemAForm = this.mustEl("poem-a-form");
      this.poemATone = this.mustEl("poem-a-tone");
      this.poemALinesEl = this.mustEl("poem-a-lines");
      this.poemANoteEl = this.mustEl("poem-a-note");
      this.poemBTitle = this.mustEl("poem-b-title");
      this.poemBPoet = this.mustEl("poem-b-poet");
      this.poemBForm = this.mustEl("poem-b-form");
      this.poemBTone = this.mustEl("poem-b-tone");
      this.poemBLinesEl = this.mustEl("poem-b-lines");
      this.poemBNoteEl = this.mustEl("poem-b-note");
      this.wingHeadingEl = this.mustEl("wing-heading");
      this.wingSubtitleEl = this.mustEl("wing-subtitle");
      this.tabGridBtn = this.mustEl("tab-grid");
      this.tabThesisBtn = this.mustEl("tab-thesis");
      this.curatorPlaqueEl = this.mustEl("curator-plaque");
      this.gridStageEl = this.mustEl("grid-stage");
      this.zonesStackEl = this.mustEl("zones-stack");
      this.tokenTrayEl = this.mustEl("token-tray");
      this.thesisStageEl = this.mustEl("thesis-stage");
      this.synthesisMeterEl = this.mustEl("synthesis-meter");
      this.thesisSentenceEl = this.mustEl("thesis-sentence");
      this.thesisSlotsListEl = this.mustEl("thesis-slots-list");
      this.sealThesisBtn = this.mustEl("seal-thesis-btn");
      this.dragGhostEl = this.mustEl("drag-ghost");
      this.ghostTitleEl = this.mustEl("ghost-title");
      this.ghostSubEl = this.mustEl("ghost-sub");
      this.completeModalEl = this.mustEl("complete-modal");
      this.completeKickerEl = this.mustEl("complete-kicker");
      this.completeTitleEl = this.mustEl("complete-title");
      this.completeSummaryEl = this.mustEl("complete-summary");
      this.completeQuoteEl = this.mustEl("complete-thesis-quote");
      this.completeWingScoreEl = this.mustEl("complete-wing-score");
      this.completeTotalScoreEl = this.mustEl("complete-total-score");
      this.completeStayBtn = this.mustEl("complete-stay-btn");
      this.completeNextBtn = this.mustEl("complete-next-btn");
      this.adaptTouchCopy();
      this.bindEvents();
      this.registerWindowHandle();
      this.loadExhibition(0);
      this.hydrateSave();
      this.startLoop();
    }
    mustEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    adaptTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        const hint = document.getElementById("control-hint");
        if (hint) hint.textContent = "Drag or tap tokens onto the treaty table \xB7 Tap any poem line to inspect";
        const trayHint = document.getElementById("tray-hint");
        if (trayHint) trayHint.textContent = "Drag or tap token \u2192 tap zone";
      }
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("twin_verse_save", DEFAULT_SAVE);
        const validIds = ["winter", "ambition", "memory"];
        const unlocked = Array.isArray(loaded.unlockedWings) ? loaded.unlockedWings.filter((w) => validIds.includes(w)) : ["winter"];
        if (!unlocked.includes("winter")) unlocked.unshift("winter");
        const completed = Array.isArray(loaded.completedWings) ? loaded.completedWings.filter((w) => validIds.includes(w)) : [];
        this.save = {
          schemaVersion: 1,
          unlockedWings: unlocked,
          completedWings: completed,
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0
        };
        this.renderWingTabs();
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      registerAutoSave(
        () => ({
          twin_verse_save: {
            ...this.save,
            bestScore: Math.max(this.save.bestScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    persistSave() {
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      void saveState("twin_verse_save", this.save);
    }
    getCurrentExhibition() {
      return EXHIBITIONS[this.currentWingIndex];
    }
    bindEvents() {
      window.addEventListener("resize", () => this.canvasRenderer.resize());
      this.startBtn.addEventListener("click", () => {
        void this.audio.initAndUnlock();
        this.audio.playShimmer();
        this.enterExhibition();
      });
      let kbLineIdx = 0;
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          void this.audio.initAndUnlock();
          this.audio.playShimmer();
          this.enterExhibition();
          return;
        }
        if (this.screen === "playing" && (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft")) {
          const linesA = this.poemALinesEl.querySelectorAll(".poem-line");
          const linesB = this.poemBLinesEl.querySelectorAll(".poem-line");
          if (linesA.length > 0 && linesB.length > 0) {
            const delta = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1;
            kbLineIdx = (kbLineIdx + delta + linesA.length) % linesA.length;
            linesA[kbLineIdx].click();
            linesB[kbLineIdx].click();
          }
        }
      });
      this.muteBtn.addEventListener("click", () => {
        void this.audio.initAndUnlock();
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.tabGridBtn.addEventListener("click", () => {
        this.audio.playDrop();
        this.switchStageView("grid");
      });
      this.tabThesisBtn.addEventListener("click", () => {
        if (this.tabThesisBtn.disabled) return;
        this.audio.playDrop();
        this.switchStageView("thesis");
      });
      this.sealThesisBtn.addEventListener("click", () => {
        this.submitThesis();
      });
      this.completeStayBtn.addEventListener("click", () => {
        this.audio.playDrop();
        this.completeModalEl.classList.remove("open");
        this.screen = "playing";
        this.syncHandleState();
      });
      this.completeNextBtn.addEventListener("click", () => {
        this.audio.playShimmer();
        this.completeModalEl.classList.remove("open");
        const nextIdx = (this.currentWingIndex + 1) % EXHIBITIONS.length;
        this.screen = "playing";
        this.loadExhibition(nextIdx);
      });
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
    }
    enterExhibition() {
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      document.getElementById("ui-root")?.classList.remove("hidden-on-title");
      this.syncHandleState();
    }
    loadExhibition(index) {
      this.currentWingIndex = Math.max(0, Math.min(index, EXHIBITIONS.length - 1));
      const ex = this.getCurrentExhibition();
      this.canvasRenderer.setAccent(ex.accentHex);
      this.phase = "grid";
      this.wingScore = 0;
      this.mistakesInWing = 0;
      this.placedByZone = { imagery: [], philosophy: [], form: [] };
      this.unplacedTokens = [
        ex.tokens[0],
        ex.tokens[2],
        ex.tokens[4],
        ex.tokens[1],
        ex.tokens[3],
        ex.tokens[5]
      ];
      this.selectedTokenId = null;
      this.selectedThesisOptions = [null, null, null];
      this.wingHeadingEl.textContent = `${ex.wingNumber}: ${ex.wingTitle}`;
      this.wingSubtitleEl.textContent = ex.subtitle;
      this.tabThesisBtn.disabled = true;
      this.switchStageView("grid");
      this.setCuratorPlaque(
        `Exhibition "${ex.subject}": Map all 6 comparison tokens onto the treaty table to unlock the Comparative Thesis plaque.`,
        "neutral"
      );
      this.renderWingTabs();
      this.renderPoems(ex);
      this.renderSynthesisGrid();
      this.renderTokenTray();
      this.renderThesisBuilder();
      this.updateHud();
      this.syncHandleState();
    }
    renderWingTabs() {
      this.wingTabsEl.innerHTML = "";
      EXHIBITIONS.forEach((ex, idx) => {
        const unlocked = this.save.unlockedWings.includes(ex.id);
        const completed = this.save.completedWings.includes(ex.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wing-tab";
        if (idx === this.currentWingIndex) btn.classList.add("active");
        if (completed) btn.classList.add("completed");
        btn.disabled = !unlocked;
        const statusIcon = completed ? "\u2726" : unlocked ? "\u25C6" : "\u{1F512}";
        btn.textContent = `${statusIcon} ${ex.wingNumber}: ${ex.subject}`;
        btn.addEventListener("click", () => {
          if (!unlocked || idx === this.currentWingIndex) return;
          void this.audio.initAndUnlock();
          this.audio.playDrop();
          this.loadExhibition(idx);
        });
        this.wingTabsEl.appendChild(btn);
      });
    }
    renderPoems(ex) {
      this.renderSinglePoem(
        ex.poemA,
        this.poemATitle,
        this.poemAPoet,
        this.poemAForm,
        this.poemATone,
        this.poemALinesEl,
        this.poemANoteEl
      );
      this.renderSinglePoem(
        ex.poemB,
        this.poemBTitle,
        this.poemBPoet,
        this.poemBForm,
        this.poemBTone,
        this.poemBLinesEl,
        this.poemBNoteEl
      );
    }
    renderSinglePoem(poem, titleEl, poetEl, formEl, toneEl, linesEl, noteEl) {
      titleEl.textContent = poem.title;
      poetEl.textContent = `by ${poem.poetAlias}`;
      formEl.textContent = poem.formLabel;
      toneEl.textContent = poem.toneLabel;
      linesEl.innerHTML = "";
      poem.lines.forEach((line, idx) => {
        const row = document.createElement("div");
        row.className = "poem-line";
        row.dataset.poem = poem.id;
        row.dataset.lineIndex = String(idx);
        row.innerHTML = `<span class="line-num">${idx + 1}</span><span>${line.text}</span>`;
        const showNote = (playAudio) => {
          linesEl.querySelectorAll(".poem-line.inspected").forEach((n) => n.classList.remove("inspected"));
          row.classList.add("inspected");
          noteEl.innerHTML = `<span class="lens-tag">${line.tag}</span><span>${line.note}</span>`;
          if (playAudio) this.audio.playHover();
        };
        row.addEventListener("mouseenter", () => showNote(true));
        row.addEventListener("click", () => {
          void this.audio.initAndUnlock();
          showNote(true);
        });
        linesEl.appendChild(row);
      });
      noteEl.innerHTML = `<span class="lens-tag">Inspect</span><span>Hover or click any line to inspect its imagery, form, or speaker attitude.</span>`;
    }
    renderSynthesisGrid() {
      this.zonesStackEl.innerHTML = "";
      for (const zoneId of ZONE_ORDER) {
        const meta = ZONE_META[zoneId];
        const placed = this.placedByZone[zoneId];
        const zoneEl = document.createElement("div");
        zoneEl.className = "synthesis-zone";
        zoneEl.dataset.zone = zoneId;
        if (placed.length >= 2) zoneEl.classList.add("zone-complete");
        if (this.selectedTokenId && placed.length < 2) zoneEl.classList.add("drop-ready");
        const slotsHtml = [0, 1].map((slotIdx) => {
          const tok = placed[slotIdx];
          if (tok) {
            return `
              <div class="placed-slot filled" data-placed-token="${tok.id}">
                <img src="${meta.icon}" alt="">
                <div class="placed-slot-text">
                  <span class="placed-slot-label">${tok.label}</span>
                  <span class="placed-slot-sub">${tok.subtext}</span>
                </div>
              </div>
            `;
          }
          return `<div class="placed-slot">Drop comparison token\u2026</div>`;
        }).join("");
        zoneEl.innerHTML = `
        <div class="zone-head">
          <div class="zone-title-group">
            <img class="zone-icon" src="${meta.icon}" alt="">
            <div>
              <div class="zone-name">${meta.name}</div>
              <div class="zone-desc">${meta.desc}</div>
            </div>
          </div>
          <span class="zone-count">${placed.length}/2</span>
        </div>
        <div class="zone-slots">${slotsHtml}</div>
      `;
        zoneEl.addEventListener("click", (e) => {
          const target = e.target;
          const placedCard = target.closest("[data-placed-token]");
          if (placedCard && !this.selectedTokenId) {
            const tokId = placedCard.dataset.placedToken;
            const tok = placed.find((t) => t.id === tokId);
            if (tok) {
              this.audio.playHover();
              this.highlightTokenLines(tok, zoneEl);
              this.setCuratorPlaque(tok.curatorInsight, "success");
            }
            return;
          }
          if (this.selectedTokenId) {
            this.attemptPlaceToken(this.selectedTokenId, zoneId, zoneEl);
          }
        });
        this.zonesStackEl.appendChild(zoneEl);
      }
    }
    renderTokenTray() {
      this.tokenTrayEl.innerHTML = "";
      if (this.unplacedTokens.length === 0) {
        const doneBanner = document.createElement("div");
        doneBanner.style.gridColumn = "1 / -1";
        doneBanner.style.textAlign = "center";
        doneBanner.style.padding = "8px 4px";
        doneBanner.innerHTML = `
        <button id="proceed-thesis-btn" class="btn-primary" type="button" style="min-height:42px;padding:8px 20px;font-size:15px;">
          Proceed to Comparative Thesis \u2192
        </button>
      `;
        this.tokenTrayEl.appendChild(doneBanner);
        doneBanner.querySelector("#proceed-thesis-btn")?.addEventListener("click", () => {
          this.audio.playShimmer();
          this.switchStageView("thesis");
        });
        return;
      }
      for (const token of this.unplacedTokens) {
        const card = document.createElement("div");
        card.className = "token-card";
        if (this.selectedTokenId === token.id) card.classList.add("selected");
        card.dataset.tokenId = token.id;
        card.innerHTML = `
        <div class="token-card-title">${token.label}</div>
        <div class="token-card-sub">${token.subtext}</div>
      `;
        card.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          void this.audio.initAndUnlock();
          this.draggingToken = token;
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
          this.isActivelyDragging = false;
        });
        this.tokenTrayEl.appendChild(card);
      }
    }
    handlePointerMove(e) {
      if (!this.draggingToken) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.isActivelyDragging && Math.hypot(dx, dy) > 6) {
        this.isActivelyDragging = true;
        this.audio.playPickup();
        this.ghostTitleEl.textContent = this.draggingToken.label;
        this.ghostSubEl.textContent = this.draggingToken.subtext;
        this.dragGhostEl.style.display = "block";
        const orig = this.tokenTrayEl.querySelector(`[data-token-id="${this.draggingToken.id}"]`);
        orig?.classList.add("dragging");
        this.zonesStackEl.querySelectorAll(".synthesis-zone").forEach((z) => {
          const zId = z.dataset.zone;
          if (this.placedByZone[zId].length < 2) z.classList.add("drop-ready");
        });
      }
      if (this.isActivelyDragging) {
        this.dragGhostEl.style.left = `${e.clientX}px`;
        this.dragGhostEl.style.top = `${e.clientY}px`;
        this.updateHoveredZone(e.clientX, e.clientY);
      }
    }
    updateHoveredZone(clientX, clientY) {
      let found = null;
      this.zonesStackEl.querySelectorAll(".synthesis-zone").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const zId = el.dataset.zone;
        const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
        if (inside && this.placedByZone[zId].length < 2) {
          found = zId;
          el.classList.add("drop-hover");
        } else {
          el.classList.remove("drop-hover");
        }
      });
      this.hoveredZone = found;
    }
    handlePointerUp(e) {
      if (!this.draggingToken) return;
      const tok = this.draggingToken;
      const wasDragging = this.isActivelyDragging;
      const dropZone = this.hoveredZone;
      this.cancelDrag();
      if (wasDragging) {
        if (dropZone) {
          const zoneEl = this.zonesStackEl.querySelector(`[data-zone="${dropZone}"]`);
          this.attemptPlaceToken(tok.id, dropZone, zoneEl ?? void 0);
        } else {
          this.audio.playDrop();
        }
      } else {
        this.audio.playPickup();
        this.selectedTokenId = this.selectedTokenId === tok.id ? null : tok.id;
        this.renderTokenTray();
        this.renderSynthesisGrid();
        if (this.selectedTokenId) {
          this.setCuratorPlaque(
            `Selected "${tok.label}" \u2014 tap a synthesis zone above to place it.`,
            "neutral"
          );
        }
      }
      void e;
    }
    cancelDrag() {
      this.draggingToken = null;
      this.isActivelyDragging = false;
      this.hoveredZone = null;
      this.dragGhostEl.style.display = "none";
      this.tokenTrayEl.querySelectorAll(".token-card.dragging").forEach((c) => c.classList.remove("dragging"));
      this.zonesStackEl.querySelectorAll(".synthesis-zone").forEach((z) => {
        z.classList.remove("drop-hover", "drop-ready");
      });
    }
    attemptPlaceToken(tokenId, zoneId, zoneEl) {
      const idx = this.unplacedTokens.findIndex((t) => t.id === tokenId);
      if (idx === -1) return false;
      const token = this.unplacedTokens[idx];
      if (token.zone !== zoneId) {
        this.mistakesInWing += 1;
        this.audio.playError();
        const targetEl = zoneEl ?? this.zonesStackEl.querySelector(`[data-zone="${zoneId}"]`);
        if (targetEl) {
          targetEl.classList.remove("shake");
          void targetEl.offsetWidth;
          targetEl.classList.add("shake");
        }
        const hintMap = {
          imagery: `"${token.label}" is not shared visual imagery\u2014check whether it contrasts speaker philosophy or poetic form/ending.`,
          philosophy: `"${token.label}" isn't a philosophical clash\u2014consider if it maps shared imagery or poetic structure/resolution.`,
          form: `"${token.label}" focuses more on imagery or speaker attitude than poetic structure or closing turn.`
        };
        this.setCuratorPlaque(hintMap[zoneId], "error");
        return false;
      }
      this.unplacedTokens.splice(idx, 1);
      this.placedByZone[zoneId].push(token);
      this.selectedTokenId = null;
      const points = this.mistakesInWing === 0 ? 100 : 80;
      this.score += points;
      this.wingScore += points;
      this.audio.playShimmer();
      this.renderSynthesisGrid();
      this.renderTokenTray();
      this.updateHud();
      const freshZoneEl = this.zonesStackEl.querySelector(`[data-zone="${zoneId}"]`);
      this.highlightTokenLines(token, freshZoneEl ?? void 0);
      this.setCuratorPlaque(token.curatorInsight, "success");
      if (this.unplacedTokens.length === 0) {
        this.phase = "thesis";
        this.tabThesisBtn.disabled = false;
        this.setCuratorPlaque(
          `${token.curatorInsight} \u2014 Synthesis Grid complete! Click "2. Thesis" to craft your comparative thesis.`,
          "success"
        );
      }
      this.syncHandleState();
      return true;
    }
    highlightTokenLines(token, targetZoneEl) {
      document.querySelectorAll(".poem-line.shimmer").forEach((el) => el.classList.remove("shimmer"));
      const zoneRect = targetZoneEl?.getBoundingClientRect();
      const destX = zoneRect ? zoneRect.left + zoneRect.width * 0.5 : window.innerWidth * 0.5;
      const destY = zoneRect ? zoneRect.top + zoneRect.height * 0.5 : window.innerHeight * 0.45;
      const arcColor = ZONE_META[token.zone].color;
      const triggerFromLine = (container, lineIndex, isLeft) => {
        const lineEl = container.querySelector(`[data-line-index="${lineIndex}"]`);
        if (!lineEl) return;
        lineEl.classList.add("shimmer");
        const r = lineEl.getBoundingClientRect();
        const fromX = isLeft ? r.right - 8 : r.left + 8;
        const fromY = r.top + r.height * 0.5;
        this.canvasRenderer.triggerInkShimmer(fromX, fromY, destX, destY, arcColor);
      };
      token.poemALines.forEach((li) => triggerFromLine(this.poemALinesEl, li, true));
      token.poemBLines.forEach((li) => triggerFromLine(this.poemBLinesEl, li, false));
    }
    switchStageView(view) {
      if (view === "grid") {
        this.gridStageEl.classList.remove("hidden");
        this.thesisStageEl.classList.add("hidden");
        this.tabGridBtn.classList.add("active");
        this.tabThesisBtn.classList.remove("active");
      } else {
        this.gridStageEl.classList.add("hidden");
        this.thesisStageEl.classList.remove("hidden");
        this.tabGridBtn.classList.remove("active");
        this.tabThesisBtn.classList.add("active");
        this.renderThesisBuilder();
      }
    }
    renderThesisBuilder() {
      const ex = this.getCurrentExhibition();
      this.thesisSlotsListEl.innerHTML = "";
      let unifiedCount = 0;
      const sentenceParts = [];
      ex.thesisSlots.forEach((slot, slotIdx) => {
        const chosenId = this.selectedThesisOptions[slotIdx];
        const chosenOpt = slot.options.find((o) => o.id === chosenId) ?? null;
        if (chosenOpt) {
          if (chosenOpt.isComparative) unifiedCount += 1;
          sentenceParts.push(
            `<span class="thesis-filled ${chosenOpt.isComparative ? "good" : "weak"}">${chosenOpt.text}</span>`
          );
        } else {
          sentenceParts.push(`<span class="thesis-blank">[${slot.roleLabel}]</span>`);
        }
        const card = document.createElement("div");
        card.className = "thesis-slot-card";
        card.innerHTML = `
        <div class="thesis-slot-header">
          <span class="thesis-slot-role">${slot.roleLabel}</span>
          <span class="thesis-slot-hint">${slot.promptHint}</span>
        </div>
        <div class="thesis-options"></div>
      `;
        const optsWrap = card.querySelector(".thesis-options");
        slot.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "clause-btn";
          btn.textContent = opt.text;
          if (chosenId === opt.id) {
            btn.classList.add(opt.isComparative ? "selected-good" : "selected-weak");
          }
          btn.addEventListener("click", () => {
            void this.audio.initAndUnlock();
            this.selectThesisOption(slotIdx, opt.id);
          });
          optsWrap.appendChild(btn);
        });
        this.thesisSlotsListEl.appendChild(card);
      });
      this.thesisSentenceEl.innerHTML = sentenceParts.join(" ");
      this.synthesisMeterEl.textContent = `${unifiedCount}/3 Unified`;
      this.synthesisMeterEl.classList.toggle("ready", unifiedCount === 3);
      this.sealThesisBtn.disabled = unifiedCount < 3;
    }
    selectThesisOption(slotIndex, optionId) {
      const ex = this.getCurrentExhibition();
      const slot = ex.thesisSlots[slotIndex];
      if (!slot) return;
      const opt = slot.options.find((o) => o.id === optionId);
      if (!opt) return;
      this.selectedThesisOptions[slotIndex] = optionId;
      if (opt.isComparative) {
        this.audio.playShimmer();
        this.setCuratorPlaque(opt.feedback, "success");
      } else {
        this.audio.playError();
        this.setCuratorPlaque(opt.feedback, "error");
      }
      this.renderThesisBuilder();
      this.syncHandleState();
    }
    submitThesis() {
      const ex = this.getCurrentExhibition();
      const allGood = ex.thesisSlots.every((slot, i) => {
        const opt = slot.options.find((o) => o.id === this.selectedThesisOptions[i]);
        return Boolean(opt?.isComparative);
      });
      if (!allGood) return false;
      const thesisBonus = 250;
      this.score += thesisBonus;
      this.wingScore += thesisBonus;
      this.phase = "complete";
      if (!this.save.completedWings.includes(ex.id)) {
        this.save.completedWings.push(ex.id);
      }
      const nextEx = EXHIBITIONS[this.currentWingIndex + 1];
      if (nextEx && !this.save.unlockedWings.includes(nextEx.id)) {
        this.save.unlockedWings.push(nextEx.id);
      }
      this.persistSave();
      this.renderWingTabs();
      this.updateHud();
      this.audio.playComplete();
      this.canvasRenderer.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 42, "#f7d680");
      this.canvasRenderer.spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.5, 22, ex.accentHex);
      this.canvasRenderer.spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.5, 22, ex.accentHex);
      const fullThesis = ex.thesisSlots.map((slot, i) => slot.options.find((o) => o.id === this.selectedThesisOptions[i])?.text ?? "").join(" ");
      const isGrandFinale = this.save.completedWings.length >= EXHIBITIONS.length;
      this.completeKickerEl.textContent = isGrandFinale ? "Grand Anthology Complete" : nextEx ? `Unlocked ${nextEx.wingNumber}: ${nextEx.wingTitle}` : "Exhibition Sealed";
      this.completeTitleEl.textContent = `${ex.wingTitle} Sealed`;
      this.completeSummaryEl.textContent = ex.curatorPlaqueSummary;
      this.completeQuoteEl.textContent = `\u201C${fullThesis}\u201D`;
      this.completeWingScoreEl.textContent = `+${this.wingScore}`;
      this.completeTotalScoreEl.textContent = String(this.score);
      this.completeNextBtn.textContent = nextEx ? `Open ${nextEx.wingNumber}: ${nextEx.subject} \u2192` : "Revisit Wing I: Winter \u2192";
      this.completeModalEl.classList.add("open");
      this.screen = isGrandFinale ? "gameover" : "playing";
      this.syncHandleState();
      return true;
    }
    setCuratorPlaque(text, tone) {
      this.curatorPlaqueEl.textContent = text;
      this.curatorPlaqueEl.classList.remove("success", "error");
      if (tone === "success") this.curatorPlaqueEl.classList.add("success");
      if (tone === "error") this.curatorPlaqueEl.classList.add("error");
    }
    updateHud() {
      const placedCount = this.placedByZone.imagery.length + this.placedByZone.philosophy.length + this.placedByZone.form.length;
      this.hudScoreEl.textContent = String(this.score);
      this.hudProgressEl.textContent = placedCount < 6 ? `${placedCount}/6 Mapped` : this.phase === "complete" ? "Sealed \u2726" : "Thesis Ready";
    }
    buildStateSnapshot() {
      const ex = this.getCurrentExhibition();
      const placedCount = this.placedByZone.imagery.length + this.placedByZone.philosophy.length + this.placedByZone.form.length;
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        player: {
          wingId: ex.id,
          phase: this.phase,
          placedTokens: placedCount,
          totalTokens: ex.tokens.length,
          unlockedCount: this.save.unlockedWings.length,
          completedCount: this.save.completedWings.length
        }
      };
    }
    syncHandleState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.canvasRenderer.step(dt);
          }
          this.canvasRenderer.render();
          this.syncHandleState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startExhibition: (wingId) => {
          this.enterExhibition();
          if (wingId) {
            const idx = EXHIBITIONS.findIndex((e) => e.id === wingId);
            if (idx >= 0) this.loadExhibition(idx);
          }
        },
        placeToken: (tokenId, zoneId) => {
          return this.attemptPlaceToken(tokenId, zoneId);
        },
        selectThesisOption: (slotIndex, optionId) => {
          this.switchStageView("thesis");
          this.selectThesisOption(slotIndex, optionId);
        },
        submitThesis: () => {
          return this.submitThesis();
        }
      };
    }
    startLoop() {
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - this.lastTimestamp) / 1e3, 0.1);
        this.lastTimestamp = now;
        if (!this.paused) {
          this.canvasRenderer.step(dt);
          this.canvasRenderer.render();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.then(() => {
      new TwinVerseGalleryApp();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9leGhpYml0aW9ucy50cyIsICIuLi9zcmMvY2FudmFzL0dhbGxlcnlDYW52YXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vR2FsbGVyeUF1ZGlvLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEV4aGliaXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFWEhJQklUSU9OUzogRXhoaWJpdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICd3aW50ZXInLFxuICAgIHdpbmdOdW1iZXI6ICdXaW5nIEknLFxuICAgIHN1YmplY3Q6ICdXaW50ZXInLFxuICAgIHdpbmdUaXRsZTogJ1RoZSBGcm9zdCBTYWxvbicsXG4gICAgc3VidGl0bGU6ICdTdGlsbG5lc3MgYXMgU2FuY3R1YXJ5IHZzLiBTdGlsbG5lc3MgYXMgU2llZ2UnLFxuICAgIGFjY2VudEhleDogJyM3ZWIzZDYnLFxuICAgIHBvZW1BOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgdGl0bGU6ICdUaGUgR2xhc3MgT3JjaGFyZCcsXG4gICAgICBwb2V0QWxpYXM6ICdDLiBMaW5kaG9sbScsXG4gICAgICBmb3JtTGFiZWw6ICdSaHltZWQgUXVhdHJhaW5zIChBQkFCKScsXG4gICAgICB0b25lTGFiZWw6ICdTZXJlbmUgXHUwMEI3IENvbnRlbXBsYXRpdmUnLFxuICAgICAgbGluZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdUaGUgc2lsdmVyIHJpbWUgc2VhbHMgZXZlcnkgb3JjaGFyZCBib3VnaCwnLFxuICAgICAgICAgIHRhZzogJ2ltYWdlcnknLFxuICAgICAgICAgIG5vdGU6ICdDcnlzdGFsbGluZSBmcm9zdCBpbWFnZXJ5IHR1cm5zIHRoZSBvcmNoYXJkIGludG8gZGVsaWNhdGUgZ2xhc3MuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdBIHF1aWV0IGxhbnRlcm4gaHVuZyBvbiBsZWFmbGVzcyB3b29kOycsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ1dhcm0gbGlnaHQgc3VzcGVuZGVkIGluIGEgaHVzaGVkLCBzbm93LWxvY2tlZCBsYW5kc2NhcGUuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdJIGFzayBubyB0aGF3IHRvIGJyZWFrIHRoaXMgY3J5c3RhbCB2b3csJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ1NwZWFrZXIgYWN0aXZlbHkgd2VsY29tZXMgd2ludGVyXHUyMDE5cyBwYXVzZSByYXRoZXIgdGhhbiB3aXNoaW5nIGl0IGF3YXkuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdXaGVyZSBmcm96ZW4gc3RpbGxuZXNzIGtlZXBzIHRoZSB3b3JsZCBoYWxmLXVuZGVyc3Rvb2QuJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ1JldmVyZXMgdGhlIG15c3RlcnkgYW5kIGNhbG0gdGhhdCBjb2xkIHNpbGVuY2UgcHJlc2VydmVzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnTm8gaHVycmllZCBmb290c3RlcCBtYXJzIHRoZSBkcmlmdGVkIGxhbmUsJyxcbiAgICAgICAgICB0YWc6ICdmb3JtJyxcbiAgICAgICAgICBub3RlOiAnTWVhc3VyZWQgaWFtYmljIGNhZGVuY2UgbWlycm9ycyB0aGUgdW5odXJyaWVkIHdpbnRlciBodXNoLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnTm8gYmxvc3NvbSBiZWdzIHRoZSBzdW4gdG8gY2xpbWIgdG9vIHNvb247JyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ1JlamVjdHMgdXJnZW5jeTsgZmluZHMgZnVsbG5lc3MgaW4gc3VzcGVuc2lvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0kgZm9sZCBteSBoYW5kcyBiZW5lYXRoIHRoZSBmcm9zdGVkIHBhbmUsJyxcbiAgICAgICAgICB0YWc6ICdyZXNvbHV0aW9uJyxcbiAgICAgICAgICBub3RlOiAnR2VzdHVyZSBvZiBwZWFjZWZ1bCBhY2NlcHRhbmNlIGFuZCBpbndhcmQgY29tcG9zdXJlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnQW5kIGtlZXAgbXkgcGVhY2UgYmVzaWRlIHRoZSB3aW50ZXIgbW9vbi4nLFxuICAgICAgICAgIHRhZzogJ3Jlc29sdXRpb24nLFxuICAgICAgICAgIG5vdGU6ICdDbG9zZXMgaW4gZW5kdXJpbmcgaGFybW9ueSB3aXRoIHRoZSBmcm96ZW4gc2Vhc29uLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcG9lbUI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICB0aXRsZTogJ0lyb24gVGhhdycsXG4gICAgICBwb2V0QWxpYXM6ICdNLiBLb3ZhY3MnLFxuICAgICAgZm9ybUxhYmVsOiAnVW5yaHltZWQgRnJlZSBWZXJzZScsXG4gICAgICB0b25lTGFiZWw6ICdEZWZpYW50IFx1MDBCNyBVcmdlbnQnLFxuICAgICAgbGluZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdGcm9zdCBsb2NrcyB0aGUgaXJvbiBnYXRlIGxpa2UgaGFtbWVyZWQgZ2xhc3MsJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnU2hhcmVzIHRoZSBnbGFzcy1hbmQtZnJvc3QgbW90aWYsIHlldCBwYWlycyBpdCB3aXRoIGFuIGlyb24gbG9jay4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ3doaXRlIGtuaXZlcyBhbG9uZyB0aGUgZmVuY2UgcmFpbFx1MjAxNCcsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ0hhcnNoLCBlZGdlZCBpbWFnZXJ5IGZyYW1lcyB3aW50ZXIgYXMgaG9zdGlsZSBjb25maW5lbWVudC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ3lldCB1bmRlciBwYWNrZWQgZHJpZnRzLCBzdHViYm9ybiByb290cycsXG4gICAgICAgICAgdGFnOiAnYXR0aXR1ZGUnLFxuICAgICAgICAgIG5vdGU6ICdUdXJucyBpbW1lZGlhdGVseSB0byBjb25jZWFsZWQgcmVzaXN0YW5jZSBiZW5lYXRoIHRoZSBzbm93LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnY3JhY2sgdGhlIHN0b25lIHRoZXkgY2Fubm90IG1vdmUuJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0NlbGVicmF0ZXMgcmVsZW50bGVzcyBlbmR1cmFuY2UgYWdhaW5zdCBmcm96ZW4gc3Rhc2lzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnRG8gbm90IGNhbGwgdGhpcyBodXNoIGEgYmxlc3Npbmc7JyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0RpcmVjdGx5IGNoYWxsZW5nZXMgYW55IHBoaWxvc29waHkgdGhhdCByb21hbnRpY2l6ZXMgc3RpbGxuZXNzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAndGhlIHJpdmVyIGdyaW5kcyBpdHMgdGVldGggYmVuZWF0aCB0aGUgaWNlLCcsXG4gICAgICAgICAgdGFnOiAnZm9ybScsXG4gICAgICAgICAgbm90ZTogJ0phZ2dlZCBlbmphbWJtZW50IGFuZCBzaGFycCBjb25zb25hbnRzIG1pbWljIHBlbnQtdXAgcHJlc3N1cmUuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICd3YWl0aW5nIGZvciBvbmUgd2FybSBmcmFjdHVyZScsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ0J1aWxkcyB0b3dhcmQgcnVwdHVyZSByYXRoZXIgdGhhbiBzZXJlbmUgc2V0dGxlbWVudC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ3RvIHNoYXR0ZXIgc2lsZW5jZSBpbnRvIGZsb29kLicsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ1Jlc29sdmVzIGluIGFudGljaXBhdGVkIHVwaGVhdmFsIGFuZCBmb3JjZWZ1bCByZWxlYXNlLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnd19pbWdfZ2xhc3MnLFxuICAgICAgICBsYWJlbDogJ0NyeXN0YWxsaW5lIEZyb3N0JyxcbiAgICAgICAgc3VidGV4dDogJ0dsYXNzLXNlYWxlZCB3aW50ZXIgc3VyZmFjZXMnLFxuICAgICAgICB6b25lOiAnaW1hZ2VyeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFswLCAyXSxcbiAgICAgICAgcG9lbUJMaW5lczogWzAsIDFdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnQm90aCBwb2VtcyBjYXN0IGZyb3N0IGFzIGdsZWFtaW5nIGdsYXNzIChcInNpbHZlciByaW1lLi4uIGNyeXN0YWwgdm93XCIgdnMuIFwiaGFtbWVyZWQgZ2xhc3NcIiksIHlldCBBIG1ha2VzIGl0IHNhY3JlZCB3aGlsZSBCIG1ha2VzIGl0IGEgbG9jay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3X2ltZ19odXNoJyxcbiAgICAgICAgbGFiZWw6ICdIdXNoZWQgU25vdy1Mb2NrZWQgV29ybGQnLFxuICAgICAgICBzdWJ0ZXh0OiAnU2lsZW50IGV4dGVyaW9yIHN0aWxsbmVzcycsXG4gICAgICAgIHpvbmU6ICdpbWFnZXJ5JyxcbiAgICAgICAgcG9lbUFMaW5lczogWzEsIDRdLFxuICAgICAgICBwb2VtQkxpbmVzOiBbMiwgNF0sXG4gICAgICAgIGN1cmF0b3JJbnNpZ2h0OlxuICAgICAgICAgICdCb3RoIHNwZWFrZXJzIHN1cnZleSBhIHF1aWV0LCBzbm93LXNlYWxlZCBsYW5kc2NhcGVcdTIwMTRlc3RhYmxpc2hpbmcgc2hhcmVkIHNlbnNvcnkgc3RpbGxuZXNzIGJlZm9yZSBkaXZlcmdpbmcgb24gd2hhdCB0aGF0IHNpbGVuY2UgbWVhbnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnd19waGlfc2FuY3R1YXJ5JyxcbiAgICAgICAgbGFiZWw6ICdTYW5jdHVhcnkgdnMuIFNpZWdlJyxcbiAgICAgICAgc3VidGV4dDogJ1NhY3JlZCBwYXVzZSB2cy4gaG9zdGlsZSBjYWdlJyxcbiAgICAgICAgem9uZTogJ3BoaWxvc29waHknLFxuICAgICAgICBwb2VtQUxpbmVzOiBbMiwgM10sXG4gICAgICAgIHBvZW1CTGluZXM6IFs0LCA1XSxcbiAgICAgICAgY3VyYXRvckluc2lnaHQ6XG4gICAgICAgICAgJ1doZXJlIFBvZW0gQSBhc2tzIFwibm8gdGhhdyB0byBicmVhayB0aGlzIGNyeXN0YWwgdm93LFwiIFBvZW0gQiB3YXJucyBcIkRvIG5vdCBjYWxsIHRoaXMgaHVzaCBhIGJsZXNzaW5nLFwiIHJlZnJhbWluZyBzdGlsbG5lc3MgYXMgZW50cmFwbWVudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3X3BoaV9zdXJyZW5kZXInLFxuICAgICAgICBsYWJlbDogJ0FjY2VwdGFuY2UgdnMuIFJlc2lzdGFuY2UnLFxuICAgICAgICBzdWJ0ZXh0OiAnRm9sZGVkIGhhbmRzIHZzLiBzdHViYm9ybiByb290cycsXG4gICAgICAgIHpvbmU6ICdwaGlsb3NvcGh5JyxcbiAgICAgICAgcG9lbUFMaW5lczogWzUsIDZdLFxuICAgICAgICBwb2VtQkxpbmVzOiBbMiwgM10sXG4gICAgICAgIGN1cmF0b3JJbnNpZ2h0OlxuICAgICAgICAgICdQb2VtIEFcdTIwMTlzIHNwZWFrZXIgZm9sZHMgdGhlaXIgaGFuZHMgaW4gY2FsbSBjb25zZW50LCB3aGVyZWFzIFBvZW0gQiBjaGFtcGlvbnMgaGlkZGVuIHJvb3RzIGNyYWNraW5nIHN0b25lIGJlbmVhdGggdGhlIGRyaWZ0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3X2ZybV9tZXRlcicsXG4gICAgICAgIGxhYmVsOiAnQmFsYW5jZWQgUXVhdHJhaW5zIHZzLiBGcmVlIFZlcnNlJyxcbiAgICAgICAgc3VidGV4dDogJ01lYXN1cmVkIHJoeW1lIHZzLiBqYWdnZWQgYnJlYWtzJyxcbiAgICAgICAgem9uZTogJ2Zvcm0nLFxuICAgICAgICBwb2VtQUxpbmVzOiBbNCwgNV0sXG4gICAgICAgIHBvZW1CTGluZXM6IFsxLCA1XSxcbiAgICAgICAgY3VyYXRvckluc2lnaHQ6XG4gICAgICAgICAgJ1BvZW0gQVx1MjAxOXMgcmVndWxhciBBQkFCIHJoeW1lIHJlaW5mb3JjZXMgcG9pc2VkIGNhbG07IFBvZW0gQlx1MjAxOXMgdW5yaHltZWQgZW5qYW1ibWVudCBhbmQgZGFzaCBjcmVhdGUgcmVzdGxlc3MgZm9yd2FyZCB0ZW5zaW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dfZnJtX2VuZGluZycsXG4gICAgICAgIGxhYmVsOiAnQWJpZGluZyBQZWFjZSB2cy4gU2hhdHRlcmluZyBGbG9vZCcsXG4gICAgICAgIHN1YnRleHQ6ICdXaW50ZXIgbW9vbiB2cy4gYnJlYWtpbmcgaWNlJyxcbiAgICAgICAgem9uZTogJ2Zvcm0nLFxuICAgICAgICBwb2VtQUxpbmVzOiBbNiwgN10sXG4gICAgICAgIHBvZW1CTGluZXM6IFs2LCA3XSxcbiAgICAgICAgY3VyYXRvckluc2lnaHQ6XG4gICAgICAgICAgJ1BvZW0gQSByZXNvbHZlcyBpbiBxdWlldCBjb2V4aXN0ZW5jZSBiZXNpZGUgdGhlIHdpbnRlciBtb29uLCB3aGlsZSBQb2VtIEIgY2xvc2VzIG9uIGEgXCJ3YXJtIGZyYWN0dXJlXCIgcG9pc2VkIHRvIHNoYXR0ZXIgc2lsZW5jZSBpbnRvIGZsb29kLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGhlc2lzU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3X3Nsb3RfMScsXG4gICAgICAgIHJvbGVMYWJlbDogJzEuIFNoYXJlZCBTdWJqZWN0ICYgSW1hZ2VyeScsXG4gICAgICAgIHByb21wdEhpbnQ6ICdBbmNob3IgYm90aCBwb2VtcyBpbiB0aGVpciBvdmVybGFwcGluZyB2aXN1YWwgbW90aWYuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnd19zMV9nb29kJyxcbiAgICAgICAgICAgIHRleHQ6ICdCb3RoIHBvZW1zIGRlcGljdCB3aW50ZXIgdGhyb3VnaCBnbGVhbWluZyBnbGFzcy1saWtlIGZyb3N0IGFuZCBhbiBlbnZlbG9waW5nIGh1c2gsJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBjb21wYXJhdGl2ZSBhbmNob3JcdTIwMTRsaW5rcyBib3RoIHBvZW1zIHRocm91Z2ggc2hhcmVkIHNlbnNvcnkgaW1hZ2VyeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd3X3MxX2JhZDEnLFxuICAgICAgICAgICAgdGV4dDogJ1BvZW0gQSBpcyBhIHBlYWNlZnVsIHBvZW0gYWJvdXQgYW4gb3JjaGFyZCBpbiB3aW50ZXIgd2l0aCBhIG5pY2UgbW9vbiwnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RoaXMgdHJlYXRzIFBvZW0gQSBpbiBpc29sYXRpb24gaW5zdGVhZCBvZiBzeW50aGVzaXppbmcgYm90aCBwb2Vtcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd3X3MxX2JhZDInLFxuICAgICAgICAgICAgdGV4dDogJ1dpbnRlciBpcyBhIGNvbGQgc2Vhc29uIHRoYXQgbWFueSBwb2V0cyBsaWtlIHRvIHdyaXRlIGFib3V0IGluIGRpZmZlcmVudCB3YXlzLCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVG9vIGdlbmVyYWxcdTIwMTRhbmNob3IgeW91ciBjbGFpbSBpbiBzcGVjaWZpYyBzaGFyZWQgaW1hZ2VyeSBmcm9tIGJvdGggdGV4dHMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3X3Nsb3RfMicsXG4gICAgICAgIHJvbGVMYWJlbDogJzIuIERpdmVyZ2VudCBTcGVha2VyIFBoaWxvc29waHknLFxuICAgICAgICBwcm9tcHRIaW50OiAnQ29udHJhc3QgaG93IGVhY2ggc3BlYWtlciBpbnRlcnByZXRzIHRoZSB3aW50ZXIgc3RpbGxuZXNzLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3dfczJfYmFkMScsXG4gICAgICAgICAgICB0ZXh0OiAnYW5kIGJvdGggc3BlYWtlcnMgYWdyZWUgdGhhdCBzbm93IG1ha2VzIHRoZSBsYW5kc2NhcGUgY29tcGxldGVseSBjYWxtLCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9vayBjbG9zZXI6IFBvZW0gQiBleHBsaWNpdGx5IHJlamVjdHMgY2FsbGluZyB0aGUgaHVzaCBhIGJsZXNzaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3dfczJfZ29vZCcsXG4gICAgICAgICAgICB0ZXh0OiAneWV0IHdoaWxlIFBvZW0gQVx1MjAxOXMgc3BlYWtlciBlbWJyYWNlcyBmcm96ZW4gc3RpbGxuZXNzIGFzIGEgcmVzdG9yYXRpdmUgc2FuY3R1YXJ5LCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTaGFycCBhbmFseXRpY2FsIHBpdm90XHUyMDE0c2V0cyB1cCB0aGUgcGhpbG9zb3BoaWNhbCBkaXZlcmdlbmNlIGNsZWFybHkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnd19zMl9iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICdhbmQgdGhlbiBQb2VtIEIgdGFsa3MgYWJvdXQgYW4gaXJvbiBnYXRlIGFuZCBhIHJpdmVyIHVuZGVyIHRoZSBpY2UsJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTdW1tYXJpemluZyBQb2VtIEIgc2VwYXJhdGVseSBjcmVhdGVzIHR3byBtaW5pLWVzc2F5cyByYXRoZXIgdGhhbiBjb250cmFzdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dfc2xvdF8zJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnMy4gRm9ybSAmIENsb3NpbmcgUmVzb2x1dGlvbicsXG4gICAgICAgIHByb21wdEhpbnQ6ICdMaW5rIGNvbnRyYXN0aW5nIHBvZXRpYyBjcmFmdCB0byBlYWNoIHBvZW1cdTIwMTlzIGZpbmFsIHR1cm4uJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnd19zM19iYWQxJyxcbiAgICAgICAgICAgIHRleHQ6ICd3aGVyZWFzIFBvZW0gQSBoYXMgZWlnaHQgbGluZXMgdGhhdCByaHltZSBhdCB0aGUgZW5kIG9mIGV2ZXJ5IG90aGVyIGxpbmUuJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdJZGVudGlmeWluZyByaHltZSBhbG9uZSBkb2VzIG5vdCBjb25uZWN0IGZvcm0gdG8gbWVhbmluZyBvciBjb250cmFzdCBQb2VtIEIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnd19zM19iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICdzbyByZWFkZXJzIGNhbiBkZWNpZGUgd2hpY2ggd2ludGVyIHdlYXRoZXIgdGhleSBwcmVmZXIgdG8gZXhwZXJpZW5jZS4nLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0F2b2lkIHNoaWZ0aW5nIHRvIHJlYWRlciBwcmVmZXJlbmNlOyBzeW50aGVzaXplIHRoZSBwb2Vtc1x1MjAxOSByZXNvbHV0aW9ucy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd3X3MzX2dvb2QnLFxuICAgICAgICAgICAgdGV4dDogJ1BvZW0gQlx1MjAxOXMgamFnZ2VkIGZyZWUgdmVyc2UgZnJhbWVzIHRoZSBmcmVlemUgYXMgYSBzaWVnZSBkZXN0aW5lZCB0byBzaGF0dGVyIGludG8gZmxvb2QuJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ01hc3RlcmZ1bCBzeW50aGVzaXNcdTIwMTR0aWVzIFBvZW0gQlx1MjAxOXMgZm9ybSBkaXJlY3RseSB0byBpdHMgZGVmaWFudCByZXNvbHV0aW9uIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yUGxhcXVlU3VtbWFyeTpcbiAgICAgICdFeGhpYml0aW9uIFNlYWxlZDogWW91IGJyaWRnZWQgdGhlIEZyb3N0IFNhbG9uIGJ5IHNob3dpbmcgaG93IGlkZW50aWNhbCBnbGFzcy1mcm9zdCBpbWFnZXJ5IGNhbiB5aWVsZCBlaXRoZXIgc2VyZW5lIHNhbmN0dWFyeSBvciBkZWZpYW50IHVwaGVhdmFsLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FtYml0aW9uJyxcbiAgICB3aW5nTnVtYmVyOiAnV2luZyBJSScsXG4gICAgc3ViamVjdDogJ0FtYml0aW9uJyxcbiAgICB3aW5nVGl0bGU6ICdUaGUgR2lsZGVkIFJvdHVuZGEnLFxuICAgIHN1YnRpdGxlOiAnSW1tb3J0YWwgQnJvbnplIHZzLiBUaGUgV2F0Y2h0b3dlclx1MjAxOXMgU2hhZG93JyxcbiAgICBhY2NlbnRIZXg6ICcjZTBhOTU4JyxcbiAgICBwb2VtQToge1xuICAgICAgaWQ6ICdBJyxcbiAgICAgIHRpdGxlOiAnVGhlIEJlbGwtQ2FzdGVyXHUyMDE5cyBLaWxuJyxcbiAgICAgIHBvZXRBbGlhczogJ1IuIFZhbGVuJyxcbiAgICAgIGZvcm1MYWJlbDogJ0hlcm9pYyBDb3VwbGV0cyAoQUFCQiknLFxuICAgICAgdG9uZUxhYmVsOiAnRHJpdmVuIFx1MDBCNyBUcml1bXBoYW50JyxcbiAgICAgIGxpbmVzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnRmVlZCBoaWdoZXIgc3RpbGwgdGhlIGZ1cm5hY2Ugb2YgdGhlIG1pbmQsJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnUm9hcmluZyBraWxuIGZpcmUgc3ltYm9saXplcyByZWxlbnRsZXNzIGludGVsbGVjdHVhbCBhbWJpdGlvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0xlYXZlIHRpbWlkIGFzaCBhbmQgbGVzc2VyIGJyb256ZSBiZWhpbmQuJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ1Njb3JucyBjYXV0aW9uIGFuZCBtZWRpb2NyaXR5IGluIHB1cnN1aXQgb2YgYnJpbGxpYW5jZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0VhY2ggbW9sdGVuIHBvdXIgZGVtYW5kcyBhIHN0ZWFkaWVyIGhhbmQsJyxcbiAgICAgICAgICB0YWc6ICdmb3JtJyxcbiAgICAgICAgICBub3RlOiAnRGlzY2lwbGluZWQgY291cGxldCByaHl0aG0gZWNob2VzIGNvbnRyb2xsZWQgY3JhZnRzbWFuc2hpcC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ1RvIGNhc3QgYSBjaGltZSBoZWFyZCBmYXIgYWNyb3NzIHRoZSBsYW5kLicsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ0FtYml0aW9uIGZyYW1lZCBhcyBhIHJlc29uYW50IG1vbnVtZW50IHJlYWNoaW5nIGJleW9uZCBzZWxmLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnTGV0IHNwYXJrcyBzaW5nZSBzbGVldmVzOyBubyBsb2Z0eSBiZWxsIGlzIHdyb3VnaHQnLFxuICAgICAgICAgIHRhZzogJ2F0dGl0dWRlJyxcbiAgICAgICAgICBub3RlOiAnQWNjZXB0cyBwZXJzb25hbCBidXJucyBhcyBhIHdvcnRoeSB0b2xsIGZvciBncmVhdG5lc3MuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdCeSBjYXV0aW91cyBoZWFydHMgdGhhdCB0cmVtYmxlIGF0IHRoZSBjb3N0LicsXG4gICAgICAgICAgdGFnOiAnYXR0aXR1ZGUnLFxuICAgICAgICAgIG5vdGU6ICdEaXNtaXNzZXMgZmVhciBvZiBzYWNyaWZpY2UgYXMgd2Vha25lc3MuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdTdHJpa2Ugb25jZSwgcmluZyBjbGVhclx1MjAxNHRob3VnaCBmaXJlIGNvbnN1bWVzIHRoZSBjbGF5LCcsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ0ltcGVyYXRpdmUgY29tbWFuZCBjZWxlYnJhdGVzIHRoZSBkZWZpbmluZyBtb21lbnQgb2YgY3JlYXRpb24uJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdUaGUgYnJvbnplIGVuZHVyZXMgd2hlbiBidWlsZGVycyB0dXJuIHRvIGdyYXkuJyxcbiAgICAgICAgICB0YWc6ICdyZXNvbHV0aW9uJyxcbiAgICAgICAgICBub3RlOiAnQ29uY2x1ZGVzIGluIHRyaXVtcGg6IGltbW9ydGFsIGxlZ2FjeSBvdXR3ZWlnaHMgbW9ydGFsIHdlYXIuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBwb2VtQjoge1xuICAgICAgaWQ6ICdCJyxcbiAgICAgIHRpdGxlOiAnVGhlIFdhdGNodG93ZXJcdTIwMTlzIFNoYWRvdycsXG4gICAgICBwb2V0QWxpYXM6ICdFLiBTb3JlbCcsXG4gICAgICBmb3JtTGFiZWw6ICdFbGVnaWFjIFF1YXRyYWlucyAoQUJDQiknLFxuICAgICAgdG9uZUxhYmVsOiAnQ2F1dGlvbmFyeSBcdTAwQjcgTWVsYW5jaG9saWMnLFxuICAgICAgbGluZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdXZSBzdG9rZWQgb3VyIGZpcmVzIGhpZ2ggdXBvbiB0aGUgcmlkZ2UsJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnTWlycm9ycyBQb2VtIEFcdTIwMTlzIGhpZ2gtc3Rva2VkIGZpcmUgYXMgYW4gZW1ibGVtIG9mIHN0cml2aW5nLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVG8gY2FydmUgb3VyIG5hbWVzIGluIHNtb2tlIGFjcm9zcyB0aGUgc2t5LCcsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ1Nob3dzIHRoZSBmcmFnaWxpdHkgb2YgZmFtZVx1MjAxNG5hbWVzIGNhcnZlZCBvbmx5IGluIHNtb2tlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnWWV0IGV2ZXJ5IHRvd2VyIGJ1aWx0IHRvIGNsYWltIHRoZSBkYXduJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ1Bpdm90cyB3aXRoIFwiWWV0XCIgdG8gaW50ZXJyb2dhdGUgdGhlIGFtYml0aW9uIHRvIHJpc2UgYWJvdmUgYWxsLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGhyb3dzIGxvbmdlciBzaGFkb3dzIG9uIHRoZSBmaWVsZHMgYmVsb3cuJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0hpZ2hsaWdodHMgY29sbGF0ZXJhbCBoYXJtIGNhc3QgYnkgdG93ZXJpbmcgcHJpZGUuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdUaGUgYnJhc3Mgd2UgaGFtbWVyZWQgZ2xlYW1zIGFib3ZlIHRoZSBnYXRlLCcsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ1dvcmtlZCBtZXRhbCBlY2hvZXMgUG9lbSBBXHUyMDE5cyBicm9uemUsIGJ1dCBzaGlmdHMgaXRzIGVtb3Rpb25hbCB3ZWlnaHQuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdDb2xkIHRvIHRoZSBwYWxtLCB1bmFuc3dlcmluZyBhbmQgc3RpbGw7JyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0V4cG9zZXMgdGhlIGVtb3Rpb25hbCBob2xsb3duZXNzIG9mIGdsZWFtaW5nIG1vbnVtZW50cy4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0NvbWUgZG93biBiZWZvcmUgdGhlIHN1bW1pdCBzdGVhbHMgeW91ciB2b2ljZVx1MjAxNCcsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ0RpcmVjdCBwbGVhIHVyZ2VzIGh1bWlsaXR5IGJlZm9yZSBhbWJpdGlvbiBlcmFzZXMgaHVtYW5pdHkuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdBIHdhcm0gaGVhcnRoIG91dGxhc3RzIGNyb3ducyB1cG9uIGEgaGlsbC4nLFxuICAgICAgICAgIHRhZzogJ3Jlc29sdXRpb24nLFxuICAgICAgICAgIG5vdGU6ICdSZXNvbHZlcyBieSBlbGV2YXRpbmcgaW50aW1hdGUgd2FybXRoIG92ZXIgZGlzdGFudCBnbG9yeS4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHRva2VuczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2FfaW1nX2ZvcmdlJyxcbiAgICAgICAgbGFiZWw6ICdGb3JnZSBGaXJlICYgV29ya2VkIE1ldGFsJyxcbiAgICAgICAgc3VidGV4dDogJ0Z1cm5hY2VzLCBicm9uemUsIGFuZCBoYW1tZXJlZCBicmFzcycsXG4gICAgICAgIHpvbmU6ICdpbWFnZXJ5JyxcbiAgICAgICAgcG9lbUFMaW5lczogWzAsIDFdLFxuICAgICAgICBwb2VtQkxpbmVzOiBbMCwgNF0sXG4gICAgICAgIGN1cmF0b3JJbnNpZ2h0OlxuICAgICAgICAgICdCb3RoIHBvZXRzIHZpc3VhbGl6ZSBhbWJpdGlvbiB0aHJvdWdoIGhpZ2gtc3Rva2VkIGZpcmVzIGFuZCBmb3JnZWQgbWV0YWwgKGJyb256ZSBiZWxsIHZzLiBoYW1tZXJlZCBicmFzcyksIGdyb3VuZGluZyBkZXNpcmUgaW4gY3JhZnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYV9pbWdfaGVpZ2h0JyxcbiAgICAgICAgbGFiZWw6ICdFbGV2YXRlZCBNb251bWVudHMnLFxuICAgICAgICBzdWJ0ZXh0OiAnTG9mdHkgYmVsbCAmIHJpZGdlIHdhdGNodG93ZXInLFxuICAgICAgICB6b25lOiAnaW1hZ2VyeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFszLCA0XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzEsIDJdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnQm90aCBwb2VtcyBtZWFzdXJlIGFtYml0aW9uIGJ5IGVsZXZhdGlvblx1MjAxNHJpbmdpbmcgYWNyb3NzIHRoZSBsYW5kIG9yIHJpc2luZyBvbiBhIHJpZGdlXHUyMDE0YmVmb3JlIHF1ZXN0aW9uaW5nIHdoYXQgaGVpZ2h0IGNvc3RzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FfcGhpX2Nvc3QnLFxuICAgICAgICBsYWJlbDogJ05vYmxlIFRvbGwgdnMuIENvbGxhdGVyYWwgU2hhZG93JyxcbiAgICAgICAgc3VidGV4dDogJ1NpbmdlZCBzbGVldmVzIHZzLiBkYXJrZW5lZCBmaWVsZHMnLFxuICAgICAgICB6b25lOiAncGhpbG9zb3BoeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs0LCA1XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzIsIDNdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnUG9lbSBBIHdlbGNvbWVzIHNjb3JjaGVkIHNsZWV2ZXMgYXMgcHJvb2Ygb2YgY291cmFnZSwgd2hpbGUgUG9lbSBCIHdhcm5zIHRoYXQgaGlnaCB0b3dlcnMgY2FzdCBsb25nLCBkYXJrZW5pbmcgc2hhZG93cyBiZWxvdy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhX3BoaV9sZWdhY3knLFxuICAgICAgICBsYWJlbDogJ0ltbW9ydGFsIEJyb256ZSB2cy4gQ29sZCBCcmFzcycsXG4gICAgICAgIHN1YnRleHQ6ICdFbmR1cmluZyB0cml1bXBoIHZzLiBob2xsb3cgZ2xlYW0nLFxuICAgICAgICB6b25lOiAncGhpbG9zb3BoeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs3XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzQsIDVdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnRm9yIFBvZW0gQSwgZW5kdXJpbmcgbWV0YWwgcmVkZWVtcyBtb3J0YWwgYWdpbmc7IGZvciBQb2VtIEIsIGhhbW1lcmVkIGJyYXNzIGlzIFwiY29sZCB0byB0aGUgcGFsbVwiIGFuZCBlbW90aW9uYWxseSBtdXRlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FfZnJtX3JoeXRobScsXG4gICAgICAgIGxhYmVsOiAnSGFtbWVyZWQgQ291cGxldHMgdnMuIEVsZWdpYWMgRmxvdycsXG4gICAgICAgIHN1YnRleHQ6ICdBQUJCIGRyaXZlIHZzLiBBQkNCIHJlZmxlY3Rpb24nLFxuICAgICAgICB6b25lOiAnZm9ybScsXG4gICAgICAgIHBvZW1BTGluZXM6IFsyLCA2XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzIsIDVdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnUG9lbSBBXHUyMDE5cyBjcmlzcCBBQUJCIGhlcm9pYyBjb3VwbGV0cyBzdHJpa2Ugd2l0aCBkZWNpc2l2ZSBjZXJ0YWludHksIHdoZXJlYXMgUG9lbSBCXHUyMDE5cyBsb29zZXIgQUJDQiBxdWF0cmFpbnMgbGluZ2VyIGluIHNvYmVyIHJlZmxlY3Rpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYV9mcm1fdHVybicsXG4gICAgICAgIGxhYmVsOiAnU3RyaWtlIENsZWFyIHZzLiBDb21lIERvd24nLFxuICAgICAgICBzdWJ0ZXh0OiAnVHJpdW1waGFudCBjaGltZSB2cy4gaHVtYmxlIHJldHVybicsXG4gICAgICAgIHpvbmU6ICdmb3JtJyxcbiAgICAgICAgcG9lbUFMaW5lczogWzYsIDddLFxuICAgICAgICBwb2VtQkxpbmVzOiBbNiwgN10sXG4gICAgICAgIGN1cmF0b3JJbnNpZ2h0OlxuICAgICAgICAgICdQb2VtIEEgZW5kcyB3aXRoIGFuIGltcGVyYXRpdmUgdG8gc3RyaWtlIGFuZCBvdXRsYXN0IGFnZTsgUG9lbSBCIGVuZHMgd2l0aCBhIHBsZWEgdG8gZGVzY2VuZCB0byB0aGUgbGl2aW5nIHdhcm10aCBvZiBhIGhlYXJ0aC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRoZXNpc1Nsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYV9zbG90XzEnLFxuICAgICAgICByb2xlTGFiZWw6ICcxLiBTaGFyZWQgTWV0YXBob3Igb2YgQW1iaXRpb24nLFxuICAgICAgICBwcm9tcHRIaW50OiAnVW5pdGUgYm90aCBwb2VtcyB0aHJvdWdoIHRoZWlyIGNvbW1vbiBpbWFnZXJ5IG9mIGZpcmUgYW5kIG1ldGFsLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FfczFfYmFkMScsXG4gICAgICAgICAgICB0ZXh0OiAnUG9lbSBBIGlzIGFib3V0IGEgYmVsbC1tYWtlciB3aG8gd29ya3MgdmVyeSBoYXJkIG5lYXIgYSBob3QgZnVybmFjZSwnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0ZvY3VzIG9uIGJvdGggcG9lbXMgdG9nZXRoZXIgcmF0aGVyIHRoYW4gc3VtbWFyaXppbmcgUG9lbSBBIGFsb25lLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FfczFfZ29vZCcsXG4gICAgICAgICAgICB0ZXh0OiAnQm90aCBwb2VtcyBmaWd1cmUgYW1iaXRpb24gdGhyb3VnaCBibGF6aW5nIGZpcmVzLCBmb3JnZWQgbWV0YWwsIGFuZCB0b3dlcmluZyBtb251bWVudHMsJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0V4Y2VsbGVudCBzeW50aGVzaXNcdTIwMTRlc3RhYmxpc2hlcyB0aGUgZXhhY3Qgc2hhcmVkIGltYWdlcnkgYWNyb3NzIGJvdGggd29ya3MuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYV9zMV9iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbWJpdGlvbiBjYW4gYmUgZWl0aGVyIGdvb2Qgb3IgYmFkIGRlcGVuZGluZyBvbiBob3cgYSBwZXJzb24gYWN0cywnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1JlcGxhY2UgdGhpcyBicm9hZCB0cnVpc20gd2l0aCBzcGVjaWZpYyBzaGFyZWQgaW1hZ2VyeSBmcm9tIHRoZSBwb2Vtcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Ffc2xvdF8yJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnMi4gQ2xhc2hpbmcgU3BlYWtlciBWYWx1ZXMnLFxuICAgICAgICBwcm9tcHRIaW50OiAnSGlnaGxpZ2h0IHRoZSBzaGFycCBkaXZlcmdlbmNlIG92ZXIgc2FjcmlmaWNlIGFuZCBsZWdhY3kuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYV9zMl9nb29kJyxcbiAgICAgICAgICAgIHRleHQ6ICd5ZXQgd2hlcmVhcyBQb2VtIEFcdTIwMTlzIGVtcGhhdGljIGNvdXBsZXRzIGV4YWx0IHNhY3JpZmljZSBhcyB0aGUgcHJpY2Ugb2YgaW1tb3J0YWwgbGVnYWN5LCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDcmlzcCBhbmFseXRpY2FsIGNvbnRyYXN0IHRoYXQgY29ubmVjdHMgUG9lbSBBXHUyMDE5cyBmb3JtIHRvIGl0cyB0cml1bXBoYW50IGV0aG9zLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FfczJfYmFkMScsXG4gICAgICAgICAgICB0ZXh0OiAnYW5kIGJvdGggc3BlYWtlcnMgYmVsaWV2ZSBicm9uemUgYW5kIGJyYXNzIHdpbGwgYnJpbmcgbGFzdGluZyBoYXBwaW5lc3MsJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdQb2VtIEIgZGVzY3JpYmVzIHRoZSBoYW1tZXJlZCBicmFzcyBhcyBcImNvbGQgdG8gdGhlIHBhbG0sIHVuYW5zd2VyaW5nLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYV9zMl9iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICd3aGlsZSBQb2VtIEIgbWVudGlvbnMgYSByaWRnZSwgYSBnYXRlLCBhbmQgc29tZSBmaWVsZHMgZG93biBiZWxvdywnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0xpc3Rpbmcgbm91bnMgZnJvbSBQb2VtIEIgbWlzc2VzIHRoZSBwaGlsb3NvcGhpY2FsIGFyZ3VtZW50IGFib3V0IGNvc3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhX3Nsb3RfMycsXG4gICAgICAgIHJvbGVMYWJlbDogJzMuIENvbnRyYXN0aW5nIFJlc29sdXRpb24nLFxuICAgICAgICBwcm9tcHRIaW50OiAnQ29tcGxldGUgdGhlIHRoZXNpcyB3aXRoIFBvZW0gQlx1MjAxOXMgY2F1dGlvbmFyeSBjb3VudGVycG9pbnQuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYV9zM19iYWQxJyxcbiAgICAgICAgICAgIHRleHQ6ICd3aGljaCBwcm92ZXMgdGhhdCBtYWtpbmcgYmVsbHMgaXMgbW9yZSB1c2VmdWwgdGhhbiBidWlsZGluZyB3YXRjaHRvd2Vycy4nLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0tlZXAgdGhlIGZvY3VzIG9uIHRoZW1hdGljIG1lYW5pbmcgcmF0aGVyIHRoYW4gbGl0ZXJhbCB1dGlsaXR5LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FfczNfZ29vZCcsXG4gICAgICAgICAgICB0ZXh0OiAnUG9lbSBCXHUyMDE5cyBlbGVnaWFjIHdhcm5pbmcgdXJnZXMgZGVzY2VudCBmcm9tIGhvbGxvdyBnbG9yeSB0b3dhcmQgdGhlIGVuZHVyaW5nIHdhcm10aCBvZiBhIGhlYXJ0aC4nLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnQnJpbGxpYW50IHJlc29sdXRpb25cdTIwMTRjYXB0dXJlcyB0b25lLCBmb3JtLCBhbmQgdGhlIGZpbmFsIHRoZW1hdGljIGNvbnRyYXN0IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2FfczNfYmFkMicsXG4gICAgICAgICAgICB0ZXh0OiAnYW5kIFBvZW0gQiB1c2VzIGEgZGlmZmVyZW50IHJoeW1lIHNjaGVtZSBpbiBpdHMgc2Vjb25kIHN0YW56YS4nLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0Nvbm5lY3QgUG9lbSBCXHUyMDE5cyBlbGVnaWFjIGZvcm0gZGlyZWN0bHkgdG8gaXRzIGNhdXRpb25hcnkgY29uY2x1c2lvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3VyYXRvclBsYXF1ZVN1bW1hcnk6XG4gICAgICAnRXhoaWJpdGlvbiBTZWFsZWQ6IFlvdSBpbGx1bWluYXRlZCB0aGUgR2lsZGVkIFJvdHVuZGEgYnkgY29udHJhc3RpbmcgdHJpdW1waGFudCBicm9uemUgcGVybWFuZW5jZSBhZ2FpbnN0IHRoZSBodW1hbiBzaGFkb3cgY2FzdCBieSBzb2FyaW5nIGFtYml0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21lbW9yeScsXG4gICAgd2luZ051bWJlcjogJ1dpbmcgSUlJJyxcbiAgICBzdWJqZWN0OiAnTWVtb3J5JyxcbiAgICB3aW5nVGl0bGU6ICdUaGUgQW1iZXIgQXJjaGl2ZScsXG4gICAgc3VidGl0bGU6ICdGYWl0aGZ1bCBQcmVzZXJ2YXRpb24gdnMuIFRoZSBUaWRlLVdvcm4gUGFzdCcsXG4gICAgYWNjZW50SGV4OiAnIzZlYjg5YScsXG4gICAgcG9lbUE6IHtcbiAgICAgIGlkOiAnQScsXG4gICAgICB0aXRsZTogJ1RoZSBQcmVzc2VkIEZlcm4nLFxuICAgICAgcG9ldEFsaWFzOiAnSC4gVmFuY2UnLFxuICAgICAgZm9ybUxhYmVsOiAnRW52ZWxvcGUgUmh5bWUgKEFCQkEgQ0REQyknLFxuICAgICAgdG9uZUxhYmVsOiAnVGVuZGVyIFx1MDBCNyBBcmNoaXZhbCcsXG4gICAgICBsaW5lczogW1xuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0JldHdlZW4gdGhlIGxpbmVuIGxlYXZlcyBJIGtlZXAgdGhlIGZlcm4sJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnQSBkZWxpY2F0ZSBib3RhbmljYWwgcmVsaWMgc2FmZWx5IHByZXNzZWQgaW5zaWRlIGEgYm9vay4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0l0cyBpbmtlZCBncmVlbiB2ZWlucyBzdGlsbCBmYWl0aGZ1bCB0byBKdWx5LCcsXG4gICAgICAgICAgdGFnOiAnaW1hZ2VyeScsXG4gICAgICAgICAgbm90ZTogJ0dyZWVuIHN1bW1lciBsaWdodCBwcmVzZXJ2ZWQgYXMgYSBmYWl0aGZ1bCBpbXByaW50LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGhvdWdoIGZvcnR5IGF1dHVtbnMgZHJpZnRlZCBwYXN0IHRoZSBza3ksJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0Fja25vd2xlZGdlcyB0aW1lXHUyMDE5cyBwYXNzYWdlIG9ubHkgdG8gYXNzZXJ0IG1lbW9yeVx1MjAxOXMgZW5kdXJhbmNlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnT25lIG9wZW5lZCBwYWdlIG1ha2VzIHZhbmlzaGVkIGxpZ2h0IHJldHVybi4nLFxuICAgICAgICAgIHRhZzogJ2F0dGl0dWRlJyxcbiAgICAgICAgICBub3RlOiAnVHJlYXRzIHJlbWVtYnJhbmNlIGFzIGZhaXRoZnVsIHJlc3RvcmF0aW9uIG9mIHRoZSBwYXN0LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVGltZSBjYW5ub3QgYmx1ciB3aGF0IGNhcmVmdWwgaGFuZHMgZW5jbG9zZTsnLFxuICAgICAgICAgIHRhZzogJ2Zvcm0nLFxuICAgICAgICAgIG5vdGU6ICdFbnZlbG9wZSByaHltZSBsaXRlcmFsbHkgXCJlbmNsb3Nlc1wiIHRoZSBpbm5lciBjb3VwbGV0IGxpa2UgYSBjbGFzcC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0VhY2ggZnJhZ2lsZSBmcm9uZCByZWNhbGxzIHRoZSBzdW5saXQgZ2xlbiwnLFxuICAgICAgICAgIHRhZzogJ2ltYWdlcnknLFxuICAgICAgICAgIG5vdGU6ICdDb25jcmV0ZSBvYmplY3QgdW5sb2NrcyB0aGUgd2hvbGUgdmFuaXNoZWQgc2NlbmUgaW50YWN0LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnSSBjbG9zZSB0aGUgY2xhc3AgYW5kIGhvbGQgdGhlIHBhc3QgYWdhaW4sJyxcbiAgICAgICAgICB0YWc6ICdyZXNvbHV0aW9uJyxcbiAgICAgICAgICBub3RlOiAnRGVsaWJlcmF0ZSBjbG9zaW5nIGdlc3R1cmUgc2VjdXJlcyBwZXJtYW5lbmNlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVW5jaGFuZ2VkIGFuZCBnaWxkZWQgaW4gaXRzIHF1aWV0IHByb3NlLicsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ0VuZHMgaW4gY29tZm9ydGluZyBjZXJ0YWludHkgdGhhdCBtZW1vcnkga2VlcHMgdHJ1dGggaW50YWN0LicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcG9lbUI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICB0aXRsZTogJ1RpZGUtV29ybiBHbGFzcycsXG4gICAgICBwb2V0QWxpYXM6ICdTLiBNb3JlYXUnLFxuICAgICAgZm9ybUxhYmVsOiAnRmx1aWQgVW5yaHltZWQgTGluZXMnLFxuICAgICAgdG9uZUxhYmVsOiAnV2lzdGZ1bCBcdTAwQjcgUGhpbG9zb3BoaWNhbCcsXG4gICAgICBsaW5lczogW1xuICAgICAgICB7XG4gICAgICAgICAgdGV4dDogJ0kga2VwdCBhIHNoYXJkIG9mIGJvdHRsZSBmcm9tIHRoYXQgc2hvcmUsJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnTWlycm9ycyBQb2VtIEFcdTIwMTlzIHNtYWxsIHByZXNlcnZlZCBrZWVwc2FrZSBmcm9tIHRoZSBwYXN0LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnU3RpbGwgZ3JlZW4gd2l0aCBsaWdodCBmcm9tIHN1bW1lcnMgbG9uZyB1bmRvbmUsJyxcbiAgICAgICAgICB0YWc6ICdpbWFnZXJ5JyxcbiAgICAgICAgICBub3RlOiAnU2hhcmVzIHRoZSBleGFjdCBncmVlbi1zdW1tZXItbGlnaHQgbW90aWYsIHlldCBub3RlcyBpdCBpcyBcInVuZG9uZS5cIicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnWWV0IGV2ZXJ5IHR1cm5pbmcgd2F2ZSBoYXMgZ3JvdW5kIGl0cyBlZGdlJyxcbiAgICAgICAgICB0YWc6ICdhdHRpdHVkZScsXG4gICAgICAgICAgbm90ZTogJ0ludHJvZHVjZXMgZXJvc2lvbjogdGltZSBjb250aW51b3VzbHkgcmVzaGFwZXMgd2hhdCB3ZSBrZWVwLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnVW50aWwgdGhlIHNoYXJwIHRydXRoIHNvZnRlbnMgaW50byBwZWFybC4nLFxuICAgICAgICAgIHRhZzogJ2F0dGl0dWRlJyxcbiAgICAgICAgICBub3RlOiAnTWVtb3J5IHRyYW5zZm9ybXMgcmF3IHJlYWxpdHkgaW50byBzb21ldGhpbmcgc21vb3RoZXIgYW5kIGFsdGVyZWQuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHRleHQ6ICdXaGF0IHdlIHJlY2FsbCBpcyBoYWxmIHRoZSBzZWFcdTIwMTlzIG93biB3b3JrLCcsXG4gICAgICAgICAgdGFnOiAnYXR0aXR1ZGUnLFxuICAgICAgICAgIG5vdGU6ICdRdWVzdGlvbnMgYXJjaGl2YWwgZmlkZWxpdHlcdTIwMTR0aW1lIGNvLWF1dGhvcnMgZXZlcnkgcmVjb2xsZWN0aW9uLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnU21vb3RoaW5nIHRoZSBjdXRzIHdlIHN3b3JlIHdlIHdvdWxkIG5vdCBsb3NlOycsXG4gICAgICAgICAgdGFnOiAnZm9ybScsXG4gICAgICAgICAgbm90ZTogJ09wZW4gdW5yaHltZWQgbGluZXMgZWJiIGFuZCBmbG93IGxpa2UgdGhlIHRpZGUgaXRzZWxmLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnSSBwb2NrZXQgdGhlIHNtb290aCBzdG9uZSBhbmQgbGV0IGl0IGNoYW5nZVx1MjAxNCcsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ1JlbGVhc2VzIHRoZSBkZW1hbmQgZm9yIHBlcmZlY3Rpb247IGFjY2VwdHMgZXZvbHV0aW9uLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXh0OiAnTm8gdGlkZSByZXR1cm5zIHRoZSBnbGFzcyB0aGUgd2F5IGl0IGJyb2tlLicsXG4gICAgICAgICAgdGFnOiAncmVzb2x1dGlvbicsXG4gICAgICAgICAgbm90ZTogJ0NvbmNsdWRlcyBpbiBiaXR0ZXJzd2VldCB3aXNkb206IG1lbW9yeSBjYW5ub3QgcmVzdG9yZSB0aGUgb3JpZ2luYWwuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICB0b2tlbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtX2ltZ19ncmVlbicsXG4gICAgICAgIGxhYmVsOiAnR3JlZW4gS2VlcHNha2VzIG9mIFN1bW1lcicsXG4gICAgICAgIHN1YnRleHQ6ICdQcmVzc2VkIGZlcm4gJiBncmVlbiBzZWEtZ2xhc3MnLFxuICAgICAgICB6b25lOiAnaW1hZ2VyeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFswLCAxXSxcbiAgICAgICAgcG9lbUJMaW5lczogWzAsIDFdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnQm90aCBwb2VtcyBhbmNob3IgbWVtb3J5IGluIGEgc21hbGwgZ3JlZW4ga2VlcHNha2UgZ2xvd2luZyB3aXRoIHBhc3Qgc3VtbWVyIGxpZ2h0IChcImlua2VkIGdyZWVuIHZlaW5zXCIgLyBcImdyZWVuIHdpdGggbGlnaHRcIikuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbV9pbWdfaGFuZCcsXG4gICAgICAgIGxhYmVsOiAnVGFjdGlsZSBSZWxpY3MgS2VwdCBDbG9zZScsXG4gICAgICAgIHN1YnRleHQ6ICdCb29rIGNsYXNwICYgcG9ja2V0ZWQgc3RvbmUnLFxuICAgICAgICB6b25lOiAnaW1hZ2VyeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs0LCA2XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzAsIDZdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnQm90aCBzcGVha2VycyBob2xkIG9udG8gYSBwaHlzaWNhbCB0b2tlblx1MjAxNGNsYXNwZWQgaW4gbGluZW4gcGFnZXMgb3Igc2xpcHBlZCBpbnRvIGEgcG9ja2V0XHUyMDE0dG8gdGVzdCBob3cgdGhlIHBhc3Qgc3Vydml2ZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbV9waGlfdHJ1dGgnLFxuICAgICAgICBsYWJlbDogJ0ZhaXRoZnVsIEFyY2hpdmUgdnMuIFJlc2hhcGluZyBUaWRlJyxcbiAgICAgICAgc3VidGV4dDogJ1VuY2hhbmdlZCByZWNvcmQgdnMuIHNvZnRlbmVkIHRydXRoJyxcbiAgICAgICAgem9uZTogJ3BoaWxvc29waHknLFxuICAgICAgICBwb2VtQUxpbmVzOiBbMywgNF0sXG4gICAgICAgIHBvZW1CTGluZXM6IFsyLCAzXSxcbiAgICAgICAgY3VyYXRvckluc2lnaHQ6XG4gICAgICAgICAgJ1BvZW0gQSBpbnNpc3RzIFwiVGltZSBjYW5ub3QgYmx1ciB3aGF0IGNhcmVmdWwgaGFuZHMgZW5jbG9zZSxcIiB3aGVyZWFzIFBvZW0gQiBvYnNlcnZlcyB0aGF0IHdhdmVzIHNvZnRlbiBcInNoYXJwIHRydXRoXCIgaW50byBwZWFybC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtX3BoaV9hZ2VuY3knLFxuICAgICAgICBsYWJlbDogJ0N1cmF0ZWQgQ29udHJvbCB2cy4gTmF0dXJhbCBFcm9zaW9uJyxcbiAgICAgICAgc3VidGV4dDogJ0NhcmVmdWwgaGFuZHMgdnMuIHRoZSBzZWFcdTIwMTlzIHdvcmsnLFxuICAgICAgICB6b25lOiAncGhpbG9zb3BoeScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs0LCA3XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzQsIDVdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnUG9lbSBBIGNyZWRpdHMgaHVtYW4gY2FyZSB3aXRoIHByZXNlcnZpbmcgbWVtb3J5IGludGFjdDsgUG9lbSBCIGFyZ3VlcyByZWNvbGxlY3Rpb24gaXMgXCJoYWxmIHRoZSBzZWFcdTIwMTlzIG93biB3b3JrLFwiIGVkaXRpbmcgZXZlbiBvdXIgc2hhcnBlc3QgY3V0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtX2ZybV9zdHJ1Y3R1cmUnLFxuICAgICAgICBsYWJlbDogJ0VuY2xvc2VkIFJoeW1lIHZzLiBGbG93aW5nIExpbmVzJyxcbiAgICAgICAgc3VidGV4dDogJ0FCQkEgY2xhc3AgdnMuIHVucmh5bWVkIHRpZGUnLFxuICAgICAgICB6b25lOiAnZm9ybScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs0LCA2XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzIsIDVdLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnUG9lbSBBXHUyMDE5cyBBQkJBIGVudmVsb3BlIHJoeW1lcyBsaXRlcmFsbHkgc2VhbCBsaW5lcyBpbnNpZGUgYSBmcmFtZSBsaWtlIGEgYm9vayBjbGFzcDsgUG9lbSBCXHUyMDE5cyB1bnJoeW1lZCBsaW5lcyBkcmlmdCBmcmVlbHkgbGlrZSBvY2VhbiB0aWRlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtX2ZybV9jbG9zaW5nJyxcbiAgICAgICAgbGFiZWw6ICdTZWFsZWQgUGVybWFuZW5jZSB2cy4gQWNjZXB0ZWQgRmx1eCcsXG4gICAgICAgIHN1YnRleHQ6ICdVbmNoYW5nZWQgcHJvc2UgdnMuIGFsdGVyZWQgZ2xhc3MnLFxuICAgICAgICB6b25lOiAnZm9ybScsXG4gICAgICAgIHBvZW1BTGluZXM6IFs2LCA3XSxcbiAgICAgICAgcG9lbUJMaW5lczogWzYsIDddLFxuICAgICAgICBjdXJhdG9ySW5zaWdodDpcbiAgICAgICAgICAnUG9lbSBBIGNsb3NlcyBieSBsb2NraW5nIHRoZSBwYXN0IFwidW5jaGFuZ2VkLFwiIHdoaWxlIFBvZW0gQiBwb2NrZXRzIHRoZSBzbW9vdGggc3RvbmUgYW5kIGFjY2VwdHMgdGhhdCBubyB0aWRlIHJldHVybnMgZ2xhc3MgdW5icm9rZW4uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0aGVzaXNTbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ21fc2xvdF8xJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnMS4gU2hhcmVkIEFydGlmYWN0ICYgTW90aWYnLFxuICAgICAgICBwcm9tcHRIaW50OiAnTGluayBib3RoIHBvZW1zIHRocm91Z2ggdGhlaXIgZ3JlZW4gc3VtbWVyIGtlZXBzYWtlcy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtX3MxX2dvb2QnLFxuICAgICAgICAgICAgdGV4dDogJ0JvdGggcG9lbXMgZW1ib2R5IG1lbW9yeSBpbiBhIGdyZWVuIGtlZXBzYWtlIGhvbGRpbmcgdmFuaXNoZWQgc3VtbWVyIGxpZ2h0LCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTcG90IG9uXHUyMDE0dW5pZmllcyBib3RoIHNwZWFrZXJzIHRocm91Z2ggdGhlaXIgc2hhcmVkIHBoeXNpY2FsIHJlbGljLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21fczFfYmFkMScsXG4gICAgICAgICAgICB0ZXh0OiAnUG9lbSBBIGtlZXBzIGEgZHJpZWQgcGxhbnQgaW4gYSBib29rIGZvciBmb3J0eSB5ZWFycyB3aXRob3V0IGxvc2luZyBpdCwnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0JyaW5nIGJvdGggcG9lbXMgaW50byB0aGUgb3BlbmluZyBjbGF1c2UgcmF0aGVyIHRoYW4gZGVzY3JpYmluZyBQb2VtIEEgYWxvbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbV9zMV9iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICdQZW9wbGUgb2Z0ZW4ga2VlcCBzb3V2ZW5pcnMgZnJvbSB2YWNhdGlvbnMgdG8gaGVscCB0aGVtIHJlbWVtYmVyIHRoaW5ncywnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0dyb3VuZCB0aGUgdGhlc2lzIGluIHRoZSBzcGVjaWZpYyBpbWFnZXJ5IG9mIHRoZSB0d28gcG9lbXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtX3Nsb3RfMicsXG4gICAgICAgIHJvbGVMYWJlbDogJzIuIENvbnRyYXN0aW5nIFZpZXcgb2YgVGltZScsXG4gICAgICAgIHByb21wdEhpbnQ6ICdDb250cmFzdCBhcmNoaXZhbCBwZXJtYW5lbmNlIHdpdGggb2NlYW5pYyB0cmFuc2Zvcm1hdGlvbi4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdtX3MyX2JhZDEnLFxuICAgICAgICAgICAgdGV4dDogJ2FuZCBib3RoIHBvZXRzIGZlZWwgc2FkIHRoYXQgdGhleSBjYW4gbmV2ZXIgcmVtZW1iZXIgSnVseSBjbGVhcmx5LCcsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnUG9lbSBBXHUyMDE5cyBzcGVha2VyIGlzIGNvbWZvcnRlZCwgYmVsaWV2aW5nIG9uZSBvcGVuZWQgcGFnZSByZXN0b3JlcyB0aGUgbGlnaHQgdW5jaGFuZ2VkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21fczJfYmFkMicsXG4gICAgICAgICAgICB0ZXh0OiAnd2hpbGUgUG9lbSBCIGhhcHBlbnMgb24gYSBiZWFjaCB3aGVyZSB3YXZlcyByb2xsIG92ZXIgYnJva2VuIGJvdHRsZXMsJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdGb2N1cyBvbiB0aGUgcGhpbG9zb3BoaWNhbCBjb250cmFzdCwgbm90IGp1c3QgdGhlIHNldHRpbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbV9zMl9nb29kJyxcbiAgICAgICAgICAgIHRleHQ6ICd5ZXQgd2hpbGUgUG9lbSBBXHUyMDE5cyBlbmNsb3NlZCByaHltZXMgdHJ1c3QgY2FyZWZ1bCBjdXJhdGlvbiB0byBob2xkIHRoZSBwYXN0IHVuY2hhbmdlZCwnLFxuICAgICAgICAgICAgaXNDb21wYXJhdGl2ZTogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnU3VwZXJiIGNvbXBhcmF0aXZlIGhpbmdlXHUyMDE0Y29ubmVjdHMgUG9lbSBBXHUyMDE5cyBlbnZlbG9wZSBmb3JtIHRvIGl0cyBhcmNoaXZhbCBmYWl0aC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21fc2xvdF8zJyxcbiAgICAgICAgcm9sZUxhYmVsOiAnMy4gRGl2ZXJnZW50IFJlc29sdXRpb24nLFxuICAgICAgICBwcm9tcHRIaW50OiAnU3ludGhlc2l6ZSBQb2VtIEJcdTIwMTlzIGZsdWlkIGFjY2VwdGFuY2Ugb2YgYWx0ZXJlZCBtZW1vcnkuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbV9zM19nb29kJyxcbiAgICAgICAgICAgIHRleHQ6ICdQb2VtIEJcdTIwMTlzIHVucmh5bWVkIGNhZGVuY2UgYWNjZXB0cyB0aGF0IHRpbWUgaW5ldml0YWJseSBzbW9vdGhzIHNoYXJwIHRydXRocyBpbnRvIHNvbWV0aGluZyBuZXcuJyxcbiAgICAgICAgICAgIGlzQ29tcGFyYXRpdmU6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ01hc3RlciBDdXJhdG9yIHRoZXNpc1x1MjAxNHNlYW1sZXNzbHkgd2VhdmVzIGltYWdlcnksIGZvcm0sIHBoaWxvc29waHksIGFuZCByZXNvbHV0aW9uIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ21fczNfYmFkMScsXG4gICAgICAgICAgICB0ZXh0OiAnUG9lbSBCIGVuZHMgd2l0aCB0aGUgc3BlYWtlciB3YWxraW5nIGF3YXkgZnJvbSB0aGUgb2NlYW4gd2l0aCBhIHN0b25lLicsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnR28gYmV5b25kIHBsb3Qgc3VtbWFyeVx1MjAxNGFydGljdWxhdGUgdGhlIHRoZW1hdGljIGluc2lnaHQgb2YgUG9lbSBCXHUyMDE5cyBlbmRpbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnbV9zM19iYWQyJyxcbiAgICAgICAgICAgIHRleHQ6ICdib3RoIHBvZW1zIHNob3cgdGhhdCBuYXR1cmUgaXMgdmVyeSBiZWF1dGlmdWwgaW4gZXZlcnkgc2Vhc29uLicsXG4gICAgICAgICAgICBpc0NvbXBhcmF0aXZlOiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGhpcyBtaXNzZXMgdGhlIGNlbnRyYWwgZGViYXRlIG92ZXIgd2hldGhlciBtZW1vcnkgcHJlc2VydmVzIG9yIGFsdGVycyB0aGUgcGFzdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3VyYXRvclBsYXF1ZVN1bW1hcnk6XG4gICAgICAnR3JhbmQgQW50aG9sb2d5IENvbXBsZXRlISBZb3UgdW5sb2NrZWQgdGhlIEFtYmVyIEFyY2hpdmUgYnkgcmV2ZWFsaW5nIGhvdyBhIHNpbmdsZSBncmVlbiByZWxpYyBjYW4gc3ltYm9saXplIGVpdGhlciBmYWl0aGZ1bCBwcmVzZXJ2YXRpb24gb3IgYml0dGVyc3dlZXQgdHJhbnNmb3JtYXRpb24uJyxcbiAgfSxcbl07XG4iLCAiaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNoaW1tZXJBcmMge1xuICB4MDogbnVtYmVyO1xuICB5MDogbnVtYmVyO1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgR2FsbGVyeUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB2ZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmZ4Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGFjY2VudEhleCA9ICcjZTBhOTU4JztcblxuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgYXJjczogU2hpbW1lckFyY1tdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCB2ZnhDYW52YXM/OiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcblxuICAgIGlmICh2ZnhDYW52YXMpIHtcbiAgICAgIHRoaXMudmZ4Q2FudmFzID0gdmZ4Q2FudmFzO1xuICAgICAgdGhpcy52ZnhDdHggPSB2ZnhDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9nYWxsZXJ5X2hhbGwucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5zZWVkTW90ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY2NlbnQoaGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmFjY2VudEhleCA9IGhleDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgod2luZG93LmlubmVyV2lkdGgsIDMyMCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCh3aW5kb3cuaW5uZXJIZWlnaHQsIDI0MCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIGlmICh0aGlzLnZmeENhbnZhcyAmJiB0aGlzLnZmeEN0eCkge1xuICAgICAgdGhpcy52ZnhDYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgICB0aGlzLnZmeENhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgICAgdGhpcy52ZnhDYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICAgIHRoaXMudmZ4Q2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICAgIHRoaXMudmZ4Q3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgdnk6IC00IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBhbHBoYTogMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjMyLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJJbmtTaGltbWVyKFxuICAgIGZyb21YOiBudW1iZXIsXG4gICAgZnJvbVk6IG51bWJlcixcbiAgICB0b1g6IG51bWJlcixcbiAgICB0b1k6IG51bWJlcixcbiAgICBjb2xvciA9ICcjZjRjZjdhJ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBtaWRYID0gKGZyb21YICsgdG9YKSAqIDAuNTtcbiAgICBjb25zdCBsaWZ0ID0gTWF0aC5taW4oOTAsIE1hdGguYWJzKHRvWCAtIGZyb21YKSAqIDAuMjUgKyAzNSk7XG4gICAgY29uc3QgbWlkWSA9IE1hdGgubWluKGZyb21ZLCB0b1kpIC0gbGlmdDtcbiAgICB0aGlzLmFyY3MucHVzaCh7XG4gICAgICB4MDogZnJvbVgsXG4gICAgICB5MDogZnJvbVksXG4gICAgICBjeDogbWlkWCxcbiAgICAgIGN5OiBtaWRZLFxuICAgICAgeDE6IHRvWCxcbiAgICAgIHkxOiB0b1ksXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjc1LFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRvWCwgdG9ZLCAxMiwgY29sb3IpO1xuICB9XG5cbiAgcHVibGljIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50ID0gMjQsIGNvbG9yID0gJyNmNmQ1N2EnKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAxOCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgc2l6ZTogMS44ICsgTWF0aC5yYW5kb20oKSAqIDMuMCxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZDtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGNsYW1wZWQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjYgKyBtLnBoYXNlKSAqIDQgKiBjbGFtcGVkO1xuICAgICAgbS55ICs9IG0udnkgKiBjbGFtcGVkO1xuICAgICAgaWYgKG0ueSA8IC0xMCkge1xuICAgICAgICBtLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aDtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMTApIG0ueCA9IHRoaXMud2lkdGggKyAxMDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTApIG0ueCA9IC0xMDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5hcmNzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBhcmMgPSB0aGlzLmFyY3NbaV07XG4gICAgICBhcmMucHJvZ3Jlc3MgKz0gY2xhbXBlZCAvIGFyYy5kdXJhdGlvbjtcbiAgICAgIGlmIChhcmMucHJvZ3Jlc3MgPD0gMSkge1xuICAgICAgICBjb25zdCB0ID0gYXJjLnByb2dyZXNzO1xuICAgICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiBhcmMueDAgKyAyICogaW52ICogdCAqIGFyYy5jeCArIHQgKiB0ICogYXJjLngxO1xuICAgICAgICBjb25zdCBweSA9IGludiAqIGludiAqIGFyYy55MCArIDIgKiBpbnYgKiB0ICogYXJjLmN5ICsgdCAqIHQgKiBhcmMueTE7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC42NSkge1xuICAgICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgICAgeDogcHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICAgICAgeTogcHkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICAgICAgdnk6IC0xMCAtIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICAgICAgc2l6ZTogMi4wLFxuICAgICAgICAgICAgY29sb3I6IGFyYy5jb2xvcixcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGFyYy5wcm9ncmVzcyA+PSAxLjI1KSB7XG4gICAgICAgIHRoaXMuYXJjcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gY2xhbXBlZDtcbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZDtcbiAgICAgIHMudnggKj0gMC45NjtcbiAgICAgIHMudnkgKj0gMC45NjtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIDEuIFJpY2ggZ2FsbGVyeSB3YWxudXQgJiBicmFzcyBiYWNrZHJvcFxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdSYXRpbyA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IHcgLyBpbWdSYXRpbztcbiAgICAgICAgb3kgPSAoaCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ1JhdGlvO1xuICAgICAgICBveCA9ICh3IC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjQxODExJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTb2Z0IGJyZWF0aGluZyBnYWxsZXJ5IHNwb3RsaWdodCBwb29sc1xuICAgIGNvbnN0IHB1bHNlID0gMC4wNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOSkgKiAwLjAyO1xuICAgIGNvbnN0IHNwb3RQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IHcgKiAwLjE4LCB5OiBoICogMC40NSwgcjogTWF0aC5tYXgodywgaCkgKiAwLjM1IH0sXG4gICAgICB7IHg6IHcgKiAwLjUsIHk6IGggKiAwLjQ4LCByOiBNYXRoLm1heCh3LCBoKSAqIDAuMzggfSxcbiAgICAgIHsgeDogdyAqIDAuODIsIHk6IGggKiAwLjQ1LCByOiBNYXRoLm1heCh3LCBoKSAqIDAuMzUgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3Qgc3Agb2Ygc3BvdFBvc2l0aW9ucykge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzcC54LCBzcC55LCAxMCwgc3AueCwgc3AueSwgc3Aucik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIyNCwgMTY1LCAke3B1bHNlfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgdGhlbWF0aWMgd2luZyB0aW50IGdsb3cgbmVhciB0b3AgY2VudGVyXG4gICAgY29uc3Qgd2luZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgMCwgMjAsIHcgKiAwLjUsIDAsIGggKiAwLjY1KTtcbiAgICB3aW5nR3JhZC5hZGRDb2xvclN0b3AoMCwgdGhpcy5oZXhUb1JnYmEodGhpcy5hY2NlbnRIZXgsIDAuMTMpKTtcbiAgICB3aW5nR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gd2luZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgZ2FsbGVyeSB2aWduZXR0ZVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC41LCBNYXRoLm1pbih3LCBoKSAqIDAuMzIsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43OCk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgwLDAsMCwwKScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTAsIDYsIDQsIDAuNDgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAzLiBEcmlmdGluZyBnb2xkZW4gZ2FsbGVyeSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IGZsaWNrZXIgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIG0ucGhhc2UpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLngsIG0ueSwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjUyLCAyMjYsIDE2OCwgJHttLmFscGhhICogZmxpY2tlcn0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gSW5rIFNoaW1tZXIgQXJjcyAmIFNwYXJrIFBhcnRpY2xlcyAob24gdG9wLWxheWVyIHZmeEN0eCB3aGVuIGF2YWlsYWJsZSlcbiAgICBjb25zdCBmeCA9IHRoaXMudmZ4Q3R4ID8/IGN0eDtcbiAgICBpZiAodGhpcy52ZnhDdHgpIHtcbiAgICAgIHRoaXMudmZ4Q3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGFyYyBvZiB0aGlzLmFyY3MpIHtcbiAgICAgIGNvbnN0IGZhZGUgPSBhcmMucHJvZ3Jlc3MgPD0gMSA/IDEgOiBNYXRoLm1heCgwLCAxIC0gKGFyYy5wcm9ncmVzcyAtIDEpIC8gMC4yNSk7XG4gICAgICBjb25zdCB0RW5kID0gTWF0aC5taW4oMSwgYXJjLnByb2dyZXNzKTtcbiAgICAgIGZ4LnNhdmUoKTtcbiAgICAgIGZ4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGZ4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgZnguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgZnguc2hhZG93Q29sb3IgPSBhcmMuY29sb3I7XG4gICAgICBmeC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKGFyYy5jb2xvciwgMC44OCAqIGZhZGUpO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBzdGVwcyA9IDIyO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gKGkgLyBzdGVwcykgKiB0RW5kO1xuICAgICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiBhcmMueDAgKyAyICogaW52ICogdCAqIGFyYy5jeCArIHQgKiB0ICogYXJjLngxO1xuICAgICAgICBjb25zdCBweSA9IGludiAqIGludiAqIGFyYy55MCArIDIgKiBpbnYgKiB0ICogYXJjLmN5ICsgdCAqIHQgKiBhcmMueTE7XG4gICAgICAgIGlmIChpID09PSAwKSBmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGZ4LnN0cm9rZSgpO1xuICAgICAgZngucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGZ4LnNhdmUoKTtcbiAgICAgIGZ4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBmeC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgZnguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgZnguc2hhZG93Q29sb3IgPSBzLmNvbG9yO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5hcmMocy54LCBzLnksIHMuc2l6ZSAqICgwLjQgKyAwLjYgKiBhbHBoYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGZ4LmZpbGwoKTtcbiAgICAgIGZ4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhleFRvUmdiYShoZXg6IHN0cmluZywgYWxwaGE6IG51bWJlcik6IHN0cmluZyB7XG4gICAgY29uc3QgY2xlYW4gPSBoZXgucmVwbGFjZSgnIycsICcnKTtcbiAgICBpZiAoY2xlYW4ubGVuZ3RoICE9PSA2KSByZXR1cm4gYHJnYmEoMjQ0LCAyMDcsIDEyMiwgJHthbHBoYX0pYDtcbiAgICBjb25zdCByID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoMCwgMiksIDE2KTtcbiAgICBjb25zdCBnID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoMiwgNCksIDE2KTtcbiAgICBjb25zdCBiID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoNCwgNiksIDE2KTtcbiAgICByZXR1cm4gYHJnYmEoJHtyfSwgJHtnfSwgJHtifSwgJHthbHBoYX0pYDtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdhbGxlcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndHdpbl92ZXJzZV9nYWxsZXJ5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9nYWxsZXJ5X2JnbS5tcDMnLFxuICAgICAgICBob3ZlcjogJ2Fzc2V0cy9hdWRpby9zZnhfaG92ZXIud2F2JyxcbiAgICAgICAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgICAgICAgZHJvcDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvcC53YXYnLFxuICAgICAgICBzaGltbWVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGltbWVyLndhdicsXG4gICAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5SG92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdob3ZlcicsIHsgdm9sdW1lOiAwLjMyLCBqaXR0ZXI6IDAuMDYsIG1pbkdhcE1zOiA5MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGlja3VwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGlja3VwJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Ryb3AnLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaW1tZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaGltbWVyJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RXJyb3IoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicsIHsgdm9sdW1lOiAwLjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBFWEhJQklUSU9OUyB9IGZyb20gJy4vZGF0YS9leGhpYml0aW9ucyc7XG5pbXBvcnQgeyBHYWxsZXJ5Q2FudmFzIH0gZnJvbSAnLi9jYW52YXMvR2FsbGVyeUNhbnZhcyc7XG5pbXBvcnQgeyBHYWxsZXJ5QXVkaW8gfSBmcm9tICcuL2F1ZGlvL0dhbGxlcnlBdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbXBhcmlzb25Ub2tlbixcbiAgRXhoaWJpdGlvbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3ludGhlc2lzWm9uZUlkLFxuICBXaW5nSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZFdpbmdzOiBbJ3dpbnRlciddLFxuICBjb21wbGV0ZWRXaW5nczogW10sXG4gIGJlc3RTY29yZTogMCxcbn07XG5cbmNvbnN0IFpPTkVfTUVUQTogUmVjb3JkPFxuICBTeW50aGVzaXNab25lSWQsXG4gIHsgbmFtZTogc3RyaW5nOyBkZXNjOiBzdHJpbmc7IGljb246IHN0cmluZzsgY29sb3I6IHN0cmluZyB9XG4+ID0ge1xuICBpbWFnZXJ5OiB7XG4gICAgbmFtZTogJ1NoYXJlZCBJbWFnZXJ5JyxcbiAgICBkZXNjOiAnV2hlcmUgYm90aCBwb2VtcyBjb252ZXJnZSB2aXN1YWxseScsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3Rva2VuX2ltYWdlcnkucG5nJyxcbiAgICBjb2xvcjogJyNmNWM5NjknLFxuICB9LFxuICBwaGlsb3NvcGh5OiB7XG4gICAgbmFtZTogJ0RpdmVyZ2VudCBQaGlsb3NvcGh5JyxcbiAgICBkZXNjOiAnV2hlcmUgdGhlIHNwZWFrZXJzXHUyMDE5IGF0dGl0dWRlcyBjbGFzaCcsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3Rva2VuX3BoaWxvc29waHkucG5nJyxcbiAgICBjb2xvcjogJyM2ZGEzZGInLFxuICB9LFxuICBmb3JtOiB7XG4gICAgbmFtZTogJ0Zvcm0gJiBSZXNvbHV0aW9uJyxcbiAgICBkZXNjOiAnSG93IGNyYWZ0IHNoYXBlcyBlYWNoIHBvZW1cdTIwMTlzIGVuZGluZycsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3Rva2VuX2Zvcm0ucG5nJyxcbiAgICBjb2xvcjogJyM1ZWMyOWInLFxuICB9LFxufTtcblxuY29uc3QgWk9ORV9PUkRFUjogU3ludGhlc2lzWm9uZUlkW10gPSBbJ2ltYWdlcnknLCAncGhpbG9zb3BoeScsICdmb3JtJ107XG5cbmNsYXNzIFR3aW5WZXJzZUdhbGxlcnlBcHAge1xuICBwcml2YXRlIGNhbnZhc1JlbmRlcmVyOiBHYWxsZXJ5Q2FudmFzO1xuICBwcml2YXRlIGF1ZGlvOiBHYWxsZXJ5QXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGN1cnJlbnRXaW5nSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB3aW5nU2NvcmUgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzSW5XaW5nID0gMDtcblxuICBwcml2YXRlIHBoYXNlOiAnZ3JpZCcgfCAndGhlc2lzJyB8ICdjb21wbGV0ZScgPSAnZ3JpZCc7XG4gIHByaXZhdGUgcGxhY2VkQnlab25lOiBSZWNvcmQ8U3ludGhlc2lzWm9uZUlkLCBDb21wYXJpc29uVG9rZW5bXT4gPSB7XG4gICAgaW1hZ2VyeTogW10sXG4gICAgcGhpbG9zb3BoeTogW10sXG4gICAgZm9ybTogW10sXG4gIH07XG4gIHByaXZhdGUgdW5wbGFjZWRUb2tlbnM6IENvbXBhcmlzb25Ub2tlbltdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRUb2tlbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRoZXNpc09wdGlvbnM6IChzdHJpbmcgfCBudWxsKVtdID0gW251bGwsIG51bGwsIG51bGxdO1xuXG4gIC8vIFBvaW50ZXIgZHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nVG9rZW46IENvbXBhcmlzb25Ub2tlbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGlzQWN0aXZlbHlEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGhvdmVyZWRab25lOiBTeW50aGVzaXNab25lSWQgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHdpbmdUYWJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFByb2dyZXNzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcG9lbUFUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9lbUFQb2V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2VtQUZvcm06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvZW1BVG9uZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9lbUFMaW5lc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2VtQU5vdGVFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwb2VtQlRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2VtQlBvZXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvZW1CRm9ybTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9lbUJUb25lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb2VtQkxpbmVzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvZW1CTm90ZUVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHdpbmdIZWFkaW5nRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpbmdTdWJ0aXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJHcmlkQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJUaGVzaXNCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGN1cmF0b3JQbGFxdWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3JpZFN0YWdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHpvbmVzU3RhY2tFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9rZW5UcmF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZXNpc1N0YWdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN5bnRoZXNpc01ldGVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZXNpc1NlbnRlbmNlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZXNpc1Nsb3RzTGlzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWFsVGhlc2lzQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRyYWdHaG9zdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnaG9zdFRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdob3N0U3ViRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY29tcGxldGVNb2RhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUtpY2tlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlU3VtbWFyeUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVF1b3RlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlV2luZ1Njb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlVG90YWxTY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN0YXlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlTmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgdmZ4Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZmeC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgdGhpcy5jYW52YXNSZW5kZXJlciA9IG5ldyBHYWxsZXJ5Q2FudmFzKGNhbnZhcywgdmZ4Q2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEdhbGxlcnlBdWRpbygpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLm11c3RFbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLm11c3RFbCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy53aW5nVGFic0VsID0gdGhpcy5tdXN0RWwoJ3dpbmctdGFicycpO1xuICAgIHRoaXMuaHVkU2NvcmVFbCA9IHRoaXMubXVzdEVsKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzRWwgPSB0aGlzLm11c3RFbCgnaHVkLXByb2dyZXNzJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5tdXN0RWwoJ211dGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnBvZW1BVGl0bGUgPSB0aGlzLm11c3RFbCgncG9lbS1hLXRpdGxlJyk7XG4gICAgdGhpcy5wb2VtQVBvZXQgPSB0aGlzLm11c3RFbCgncG9lbS1hLXBvZXQnKTtcbiAgICB0aGlzLnBvZW1BRm9ybSA9IHRoaXMubXVzdEVsKCdwb2VtLWEtZm9ybScpO1xuICAgIHRoaXMucG9lbUFUb25lID0gdGhpcy5tdXN0RWwoJ3BvZW0tYS10b25lJyk7XG4gICAgdGhpcy5wb2VtQUxpbmVzRWwgPSB0aGlzLm11c3RFbCgncG9lbS1hLWxpbmVzJyk7XG4gICAgdGhpcy5wb2VtQU5vdGVFbCA9IHRoaXMubXVzdEVsKCdwb2VtLWEtbm90ZScpO1xuXG4gICAgdGhpcy5wb2VtQlRpdGxlID0gdGhpcy5tdXN0RWwoJ3BvZW0tYi10aXRsZScpO1xuICAgIHRoaXMucG9lbUJQb2V0ID0gdGhpcy5tdXN0RWwoJ3BvZW0tYi1wb2V0Jyk7XG4gICAgdGhpcy5wb2VtQkZvcm0gPSB0aGlzLm11c3RFbCgncG9lbS1iLWZvcm0nKTtcbiAgICB0aGlzLnBvZW1CVG9uZSA9IHRoaXMubXVzdEVsKCdwb2VtLWItdG9uZScpO1xuICAgIHRoaXMucG9lbUJMaW5lc0VsID0gdGhpcy5tdXN0RWwoJ3BvZW0tYi1saW5lcycpO1xuICAgIHRoaXMucG9lbUJOb3RlRWwgPSB0aGlzLm11c3RFbCgncG9lbS1iLW5vdGUnKTtcblxuICAgIHRoaXMud2luZ0hlYWRpbmdFbCA9IHRoaXMubXVzdEVsKCd3aW5nLWhlYWRpbmcnKTtcbiAgICB0aGlzLndpbmdTdWJ0aXRsZUVsID0gdGhpcy5tdXN0RWwoJ3dpbmctc3VidGl0bGUnKTtcbiAgICB0aGlzLnRhYkdyaWRCdG4gPSB0aGlzLm11c3RFbCgndGFiLWdyaWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRhYlRoZXNpc0J0biA9IHRoaXMubXVzdEVsKCd0YWItdGhlc2lzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jdXJhdG9yUGxhcXVlRWwgPSB0aGlzLm11c3RFbCgnY3VyYXRvci1wbGFxdWUnKTtcbiAgICB0aGlzLmdyaWRTdGFnZUVsID0gdGhpcy5tdXN0RWwoJ2dyaWQtc3RhZ2UnKTtcbiAgICB0aGlzLnpvbmVzU3RhY2tFbCA9IHRoaXMubXVzdEVsKCd6b25lcy1zdGFjaycpO1xuICAgIHRoaXMudG9rZW5UcmF5RWwgPSB0aGlzLm11c3RFbCgndG9rZW4tdHJheScpO1xuICAgIHRoaXMudGhlc2lzU3RhZ2VFbCA9IHRoaXMubXVzdEVsKCd0aGVzaXMtc3RhZ2UnKTtcbiAgICB0aGlzLnN5bnRoZXNpc01ldGVyRWwgPSB0aGlzLm11c3RFbCgnc3ludGhlc2lzLW1ldGVyJyk7XG4gICAgdGhpcy50aGVzaXNTZW50ZW5jZUVsID0gdGhpcy5tdXN0RWwoJ3RoZXNpcy1zZW50ZW5jZScpO1xuICAgIHRoaXMudGhlc2lzU2xvdHNMaXN0RWwgPSB0aGlzLm11c3RFbCgndGhlc2lzLXNsb3RzLWxpc3QnKTtcbiAgICB0aGlzLnNlYWxUaGVzaXNCdG4gPSB0aGlzLm11c3RFbCgnc2VhbC10aGVzaXMtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmRyYWdHaG9zdEVsID0gdGhpcy5tdXN0RWwoJ2RyYWctZ2hvc3QnKTtcbiAgICB0aGlzLmdob3N0VGl0bGVFbCA9IHRoaXMubXVzdEVsKCdnaG9zdC10aXRsZScpO1xuICAgIHRoaXMuZ2hvc3RTdWJFbCA9IHRoaXMubXVzdEVsKCdnaG9zdC1zdWInKTtcblxuICAgIHRoaXMuY29tcGxldGVNb2RhbEVsID0gdGhpcy5tdXN0RWwoJ2NvbXBsZXRlLW1vZGFsJyk7XG4gICAgdGhpcy5jb21wbGV0ZUtpY2tlckVsID0gdGhpcy5tdXN0RWwoJ2NvbXBsZXRlLWtpY2tlcicpO1xuICAgIHRoaXMuY29tcGxldGVUaXRsZUVsID0gdGhpcy5tdXN0RWwoJ2NvbXBsZXRlLXRpdGxlJyk7XG4gICAgdGhpcy5jb21wbGV0ZVN1bW1hcnlFbCA9IHRoaXMubXVzdEVsKCdjb21wbGV0ZS1zdW1tYXJ5Jyk7XG4gICAgdGhpcy5jb21wbGV0ZVF1b3RlRWwgPSB0aGlzLm11c3RFbCgnY29tcGxldGUtdGhlc2lzLXF1b3RlJyk7XG4gICAgdGhpcy5jb21wbGV0ZVdpbmdTY29yZUVsID0gdGhpcy5tdXN0RWwoJ2NvbXBsZXRlLXdpbmctc2NvcmUnKTtcbiAgICB0aGlzLmNvbXBsZXRlVG90YWxTY29yZUVsID0gdGhpcy5tdXN0RWwoJ2NvbXBsZXRlLXRvdGFsLXNjb3JlJyk7XG4gICAgdGhpcy5jb21wbGV0ZVN0YXlCdG4gPSB0aGlzLm11c3RFbCgnY29tcGxldGUtc3RheS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNvbXBsZXRlTmV4dEJ0biA9IHRoaXMubXVzdEVsKCdjb21wbGV0ZS1uZXh0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5hZGFwdFRvdWNoQ29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmxvYWRFeGhpYml0aW9uKDApO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0RWwoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGFwdFRvdWNoQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1oaW50Jyk7XG4gICAgICBpZiAoaGludCkgaGludC50ZXh0Q29udGVudCA9ICdEcmFnIG9yIHRhcCB0b2tlbnMgb250byB0aGUgdHJlYXR5IHRhYmxlIFx1MDBCNyBUYXAgYW55IHBvZW0gbGluZSB0byBpbnNwZWN0JztcbiAgICAgIGNvbnN0IHRyYXlIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktaGludCcpO1xuICAgICAgaWYgKHRyYXlIaW50KSB0cmF5SGludC50ZXh0Q29udGVudCA9ICdEcmFnIG9yIHRhcCB0b2tlbiBcdTIxOTIgdGFwIHpvbmUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3R3aW5fdmVyc2Vfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBjb25zdCB2YWxpZElkczogV2luZ0lkW10gPSBbJ3dpbnRlcicsICdhbWJpdGlvbicsICdtZW1vcnknXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkOiBXaW5nSWRbXSA9IEFycmF5LmlzQXJyYXkobG9hZGVkLnVubG9ja2VkV2luZ3MpXG4gICAgICAgID8gbG9hZGVkLnVubG9ja2VkV2luZ3MuZmlsdGVyKCh3KTogdyBpcyBXaW5nSWQgPT4gdmFsaWRJZHMuaW5jbHVkZXModykpXG4gICAgICAgIDogWyd3aW50ZXInXTtcbiAgICAgIGlmICghdW5sb2NrZWQuaW5jbHVkZXMoJ3dpbnRlcicpKSB1bmxvY2tlZC51bnNoaWZ0KCd3aW50ZXInKTtcblxuICAgICAgY29uc3QgY29tcGxldGVkOiBXaW5nSWRbXSA9IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZFdpbmdzKVxuICAgICAgICA/IGxvYWRlZC5jb21wbGV0ZWRXaW5ncy5maWx0ZXIoKHcpOiB3IGlzIFdpbmdJZCA9PiB2YWxpZElkcy5pbmNsdWRlcyh3KSlcbiAgICAgICAgOiBbXTtcblxuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICB1bmxvY2tlZFdpbmdzOiB1bmxvY2tlZCxcbiAgICAgICAgY29tcGxldGVkV2luZ3M6IGNvbXBsZXRlZCxcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmJlc3RTY29yZSkgPyBsb2FkZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnJlbmRlcldpbmdUYWJzKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgdHdpbl92ZXJzZV9zYXZlOiB7XG4gICAgICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgndHdpbl92ZXJzZV9zYXZlJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudEV4aGliaXRpb24oKTogRXhoaWJpdGlvbiB7XG4gICAgcmV0dXJuIEVYSElCSVRJT05TW3RoaXMuY3VycmVudFdpbmdJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuY2FudmFzUmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaGltbWVyKCk7XG4gICAgICB0aGlzLmVudGVyRXhoaWJpdGlvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBwbGFxdWUgb3IgcHJlc3NpbmcgRW50ZXIvU3BhY2Ugb24gdGl0bGU7IGFycm93IGtleXMgaW5zcGVjdCBsaW5lcyBkdXJpbmcgcGxheVxuICAgIGxldCBrYkxpbmVJZHggPSAwO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTaGltbWVyKCk7XG4gICAgICAgIHRoaXMuZW50ZXJFeGhpYml0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAnQXJyb3dMZWZ0JykpIHtcbiAgICAgICAgY29uc3QgbGluZXNBID0gdGhpcy5wb2VtQUxpbmVzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5wb2VtLWxpbmUnKTtcbiAgICAgICAgY29uc3QgbGluZXNCID0gdGhpcy5wb2VtQkxpbmVzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5wb2VtLWxpbmUnKTtcbiAgICAgICAgaWYgKGxpbmVzQS5sZW5ndGggPiAwICYmIGxpbmVzQi5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgZGVsdGEgPSBlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAnQXJyb3dMZWZ0JyA/IC0xIDogMTtcbiAgICAgICAgICBrYkxpbmVJZHggPSAoa2JMaW5lSWR4ICsgZGVsdGEgKyBsaW5lc0EubGVuZ3RoKSAlIGxpbmVzQS5sZW5ndGg7XG4gICAgICAgICAgbGluZXNBW2tiTGluZUlkeF0uY2xpY2soKTtcbiAgICAgICAgICBsaW5lc0Jba2JMaW5lSWR4XS5jbGljaygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcblxuICAgIHRoaXMudGFiR3JpZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURyb3AoKTtcbiAgICAgIHRoaXMuc3dpdGNoU3RhZ2VWaWV3KCdncmlkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYlRoZXNpc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRhYlRoZXNpc0J0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RHJvcCgpO1xuICAgICAgdGhpcy5zd2l0Y2hTdGFnZVZpZXcoJ3RoZXNpcycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZWFsVGhlc2lzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdWJtaXRUaGVzaXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcGxldGVTdGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RHJvcCgpO1xuICAgICAgdGhpcy5jb21wbGV0ZU1vZGFsRWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb21wbGV0ZU5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTaGltbWVyKCk7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuY3VycmVudFdpbmdJbmRleCArIDEpICUgRVhISUJJVElPTlMubGVuZ3RoO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRFeGhpYml0aW9uKG5leHRJZHgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgZHJhZyBsaXN0ZW5lcnNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4gdGhpcy5oYW5kbGVQb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoKSA9PiB0aGlzLmNhbmNlbERyYWcoKSk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyRXhoaWJpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tb24tdGl0bGUnKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGxvYWRFeGhpYml0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRXaW5nSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihpbmRleCwgRVhISUJJVElPTlMubGVuZ3RoIC0gMSkpO1xuICAgIGNvbnN0IGV4ID0gdGhpcy5nZXRDdXJyZW50RXhoaWJpdGlvbigpO1xuXG4gICAgdGhpcy5jYW52YXNSZW5kZXJlci5zZXRBY2NlbnQoZXguYWNjZW50SGV4KTtcbiAgICB0aGlzLnBoYXNlID0gJ2dyaWQnO1xuICAgIHRoaXMud2luZ1Njb3JlID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzSW5XaW5nID0gMDtcbiAgICB0aGlzLnBsYWNlZEJ5Wm9uZSA9IHsgaW1hZ2VyeTogW10sIHBoaWxvc29waHk6IFtdLCBmb3JtOiBbXSB9O1xuICAgIC8vIERldGVybWluaXN0aWMgaW50ZXJsZWF2ZWQgdG9rZW4gb3JkZXIgc28gem9uZXMgYXJlbid0IGdyb3VwZWQgdHJpdmlhbGx5XG4gICAgdGhpcy51bnBsYWNlZFRva2VucyA9IFtcbiAgICAgIGV4LnRva2Vuc1swXSxcbiAgICAgIGV4LnRva2Vuc1syXSxcbiAgICAgIGV4LnRva2Vuc1s0XSxcbiAgICAgIGV4LnRva2Vuc1sxXSxcbiAgICAgIGV4LnRva2Vuc1szXSxcbiAgICAgIGV4LnRva2Vuc1s1XSxcbiAgICBdO1xuICAgIHRoaXMuc2VsZWN0ZWRUb2tlbklkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkVGhlc2lzT3B0aW9ucyA9IFtudWxsLCBudWxsLCBudWxsXTtcblxuICAgIHRoaXMud2luZ0hlYWRpbmdFbC50ZXh0Q29udGVudCA9IGAke2V4LndpbmdOdW1iZXJ9OiAke2V4LndpbmdUaXRsZX1gO1xuICAgIHRoaXMud2luZ1N1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBleC5zdWJ0aXRsZTtcbiAgICB0aGlzLnRhYlRoZXNpc0J0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5zd2l0Y2hTdGFnZVZpZXcoJ2dyaWQnKTtcbiAgICB0aGlzLnNldEN1cmF0b3JQbGFxdWUoXG4gICAgICBgRXhoaWJpdGlvbiBcIiR7ZXguc3ViamVjdH1cIjogTWFwIGFsbCA2IGNvbXBhcmlzb24gdG9rZW5zIG9udG8gdGhlIHRyZWF0eSB0YWJsZSB0byB1bmxvY2sgdGhlIENvbXBhcmF0aXZlIFRoZXNpcyBwbGFxdWUuYCxcbiAgICAgICduZXV0cmFsJ1xuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlcldpbmdUYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJQb2VtcyhleCk7XG4gICAgdGhpcy5yZW5kZXJTeW50aGVzaXNHcmlkKCk7XG4gICAgdGhpcy5yZW5kZXJUb2tlblRyYXkoKTtcbiAgICB0aGlzLnJlbmRlclRoZXNpc0J1aWxkZXIoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldpbmdUYWJzKCk6IHZvaWQge1xuICAgIHRoaXMud2luZ1RhYnNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBFWEhJQklUSU9OUy5mb3JFYWNoKChleCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZFdpbmdzLmluY2x1ZGVzKGV4LmlkKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRXaW5ncy5pbmNsdWRlcyhleC5pZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3dpbmctdGFiJztcbiAgICAgIGlmIChpZHggPT09IHRoaXMuY3VycmVudFdpbmdJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKGNvbXBsZXRlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvbXBsZXRlZCcpO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuXG4gICAgICBjb25zdCBzdGF0dXNJY29uID0gY29tcGxldGVkID8gJ1x1MjcyNicgOiB1bmxvY2tlZCA/ICdcdTI1QzYnIDogJ1x1RDgzRFx1REQxMic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtzdGF0dXNJY29ufSAke2V4LndpbmdOdW1iZXJ9OiAke2V4LnN1YmplY3R9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCB8fCBpZHggPT09IHRoaXMuY3VycmVudFdpbmdJbmRleCkgcmV0dXJuO1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEcm9wKCk7XG4gICAgICAgIHRoaXMubG9hZEV4aGliaXRpb24oaWR4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy53aW5nVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBvZW1zKGV4OiBFeGhpYml0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJTaW5nbGVQb2VtKFxuICAgICAgZXgucG9lbUEsXG4gICAgICB0aGlzLnBvZW1BVGl0bGUsXG4gICAgICB0aGlzLnBvZW1BUG9ldCxcbiAgICAgIHRoaXMucG9lbUFGb3JtLFxuICAgICAgdGhpcy5wb2VtQVRvbmUsXG4gICAgICB0aGlzLnBvZW1BTGluZXNFbCxcbiAgICAgIHRoaXMucG9lbUFOb3RlRWxcbiAgICApO1xuICAgIHRoaXMucmVuZGVyU2luZ2xlUG9lbShcbiAgICAgIGV4LnBvZW1CLFxuICAgICAgdGhpcy5wb2VtQlRpdGxlLFxuICAgICAgdGhpcy5wb2VtQlBvZXQsXG4gICAgICB0aGlzLnBvZW1CRm9ybSxcbiAgICAgIHRoaXMucG9lbUJUb25lLFxuICAgICAgdGhpcy5wb2VtQkxpbmVzRWwsXG4gICAgICB0aGlzLnBvZW1CTm90ZUVsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2luZ2xlUG9lbShcbiAgICBwb2VtOiBFeGhpYml0aW9uWydwb2VtQSddLFxuICAgIHRpdGxlRWw6IEhUTUxFbGVtZW50LFxuICAgIHBvZXRFbDogSFRNTEVsZW1lbnQsXG4gICAgZm9ybUVsOiBIVE1MRWxlbWVudCxcbiAgICB0b25lRWw6IEhUTUxFbGVtZW50LFxuICAgIGxpbmVzRWw6IEhUTUxFbGVtZW50LFxuICAgIG5vdGVFbDogSFRNTEVsZW1lbnRcbiAgKTogdm9pZCB7XG4gICAgdGl0bGVFbC50ZXh0Q29udGVudCA9IHBvZW0udGl0bGU7XG4gICAgcG9ldEVsLnRleHRDb250ZW50ID0gYGJ5ICR7cG9lbS5wb2V0QWxpYXN9YDtcbiAgICBmb3JtRWwudGV4dENvbnRlbnQgPSBwb2VtLmZvcm1MYWJlbDtcbiAgICB0b25lRWwudGV4dENvbnRlbnQgPSBwb2VtLnRvbmVMYWJlbDtcblxuICAgIGxpbmVzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgcG9lbS5saW5lcy5mb3JFYWNoKChsaW5lLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdwb2VtLWxpbmUnO1xuICAgICAgcm93LmRhdGFzZXQucG9lbSA9IHBvZW0uaWQ7XG4gICAgICByb3cuZGF0YXNldC5saW5lSW5kZXggPSBTdHJpbmcoaWR4KTtcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJsaW5lLW51bVwiPiR7aWR4ICsgMX08L3NwYW4+PHNwYW4+JHtsaW5lLnRleHR9PC9zcGFuPmA7XG5cbiAgICAgIGNvbnN0IHNob3dOb3RlID0gKHBsYXlBdWRpbzogYm9vbGVhbikgPT4ge1xuICAgICAgICBsaW5lc0VsLnF1ZXJ5U2VsZWN0b3JBbGwoJy5wb2VtLWxpbmUuaW5zcGVjdGVkJykuZm9yRWFjaCgobikgPT4gbi5jbGFzc0xpc3QucmVtb3ZlKCdpbnNwZWN0ZWQnKSk7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QuYWRkKCdpbnNwZWN0ZWQnKTtcbiAgICAgICAgbm90ZUVsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImxlbnMtdGFnXCI+JHtsaW5lLnRhZ308L3NwYW4+PHNwYW4+JHtsaW5lLm5vdGV9PC9zcGFuPmA7XG4gICAgICAgIGlmIChwbGF5QXVkaW8pIHRoaXMuYXVkaW8ucGxheUhvdmVyKCk7XG4gICAgICB9O1xuXG4gICAgICByb3cuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VlbnRlcicsICgpID0+IHNob3dOb3RlKHRydWUpKTtcbiAgICAgIHJvdy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgc2hvd05vdGUodHJ1ZSk7XG4gICAgICB9KTtcblxuICAgICAgbGluZXNFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuXG4gICAgbm90ZUVsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImxlbnMtdGFnXCI+SW5zcGVjdDwvc3Bhbj48c3Bhbj5Ib3ZlciBvciBjbGljayBhbnkgbGluZSB0byBpbnNwZWN0IGl0cyBpbWFnZXJ5LCBmb3JtLCBvciBzcGVha2VyIGF0dGl0dWRlLjwvc3Bhbj5gO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTeW50aGVzaXNHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuem9uZXNTdGFja0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgem9uZUlkIG9mIFpPTkVfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBaT05FX01FVEFbem9uZUlkXTtcbiAgICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMucGxhY2VkQnlab25lW3pvbmVJZF07XG5cbiAgICAgIGNvbnN0IHpvbmVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgem9uZUVsLmNsYXNzTmFtZSA9ICdzeW50aGVzaXMtem9uZSc7XG4gICAgICB6b25lRWwuZGF0YXNldC56b25lID0gem9uZUlkO1xuICAgICAgaWYgKHBsYWNlZC5sZW5ndGggPj0gMikgem9uZUVsLmNsYXNzTGlzdC5hZGQoJ3pvbmUtY29tcGxldGUnKTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVG9rZW5JZCAmJiBwbGFjZWQubGVuZ3RoIDwgMikgem9uZUVsLmNsYXNzTGlzdC5hZGQoJ2Ryb3AtcmVhZHknKTtcblxuICAgICAgY29uc3Qgc2xvdHNIdG1sID0gWzAsIDFdXG4gICAgICAgIC5tYXAoKHNsb3RJZHgpID0+IHtcbiAgICAgICAgICBjb25zdCB0b2sgPSBwbGFjZWRbc2xvdElkeF07XG4gICAgICAgICAgaWYgKHRvaykge1xuICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBsYWNlZC1zbG90IGZpbGxlZFwiIGRhdGEtcGxhY2VkLXRva2VuPVwiJHt0b2suaWR9XCI+XG4gICAgICAgICAgICAgICAgPGltZyBzcmM9XCIke21ldGEuaWNvbn1cIiBhbHQ9XCJcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGxhY2VkLXNsb3QtdGV4dFwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwbGFjZWQtc2xvdC1sYWJlbFwiPiR7dG9rLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGxhY2VkLXNsb3Qtc3ViXCI+JHt0b2suc3VidGV4dH08L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYDtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwicGxhY2VkLXNsb3RcIj5Ecm9wIGNvbXBhcmlzb24gdG9rZW5cdTIwMjY8L2Rpdj5gO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHpvbmVFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ6b25lLWhlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS10aXRsZS1ncm91cFwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cInpvbmUtaWNvblwiIHNyYz1cIiR7bWV0YS5pY29ufVwiIGFsdD1cIlwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtbmFtZVwiPiR7bWV0YS5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS1kZXNjXCI+JHttZXRhLmRlc2N9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInpvbmUtY291bnRcIj4ke3BsYWNlZC5sZW5ndGh9LzI8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS1zbG90c1wiPiR7c2xvdHNIdG1sfTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgLy8gVGFwLXRvLXBsYWNlIHdoZW4gYSB0b2tlbiBpcyBzZWxlY3RlZFxuICAgICAgem9uZUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICAgIGNvbnN0IHBsYWNlZENhcmQgPSB0YXJnZXQuY2xvc2VzdCgnW2RhdGEtcGxhY2VkLXRva2VuXScpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKHBsYWNlZENhcmQgJiYgIXRoaXMuc2VsZWN0ZWRUb2tlbklkKSB7XG4gICAgICAgICAgY29uc3QgdG9rSWQgPSBwbGFjZWRDYXJkLmRhdGFzZXQucGxhY2VkVG9rZW47XG4gICAgICAgICAgY29uc3QgdG9rID0gcGxhY2VkLmZpbmQoKHQpID0+IHQuaWQgPT09IHRva0lkKTtcbiAgICAgICAgICBpZiAodG9rKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlIb3ZlcigpO1xuICAgICAgICAgICAgdGhpcy5oaWdobGlnaHRUb2tlbkxpbmVzKHRvaywgem9uZUVsKTtcbiAgICAgICAgICAgIHRoaXMuc2V0Q3VyYXRvclBsYXF1ZSh0b2suY3VyYXRvckluc2lnaHQsICdzdWNjZXNzJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFRva2VuSWQpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZVRva2VuKHRoaXMuc2VsZWN0ZWRUb2tlbklkLCB6b25lSWQsIHpvbmVFbCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnpvbmVzU3RhY2tFbC5hcHBlbmRDaGlsZCh6b25lRWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9rZW5UcmF5KCk6IHZvaWQge1xuICAgIHRoaXMudG9rZW5UcmF5RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHRoaXMudW5wbGFjZWRUb2tlbnMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBkb25lQmFubmVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkb25lQmFubmVyLnN0eWxlLmdyaWRDb2x1bW4gPSAnMSAvIC0xJztcbiAgICAgIGRvbmVCYW5uZXIuc3R5bGUudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBkb25lQmFubmVyLnN0eWxlLnBhZGRpbmcgPSAnOHB4IDRweCc7XG4gICAgICBkb25lQmFubmVyLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGJ1dHRvbiBpZD1cInByb2NlZWQtdGhlc2lzLWJ0blwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJtaW4taGVpZ2h0OjQycHg7cGFkZGluZzo4cHggMjBweDtmb250LXNpemU6MTVweDtcIj5cbiAgICAgICAgICBQcm9jZWVkIHRvIENvbXBhcmF0aXZlIFRoZXNpcyBcdTIxOTJcbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgICAgdGhpcy50b2tlblRyYXlFbC5hcHBlbmRDaGlsZChkb25lQmFubmVyKTtcbiAgICAgIGRvbmVCYW5uZXIucXVlcnlTZWxlY3RvcignI3Byb2NlZWQtdGhlc2lzLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2hpbW1lcigpO1xuICAgICAgICB0aGlzLnN3aXRjaFN0YWdlVmlldygndGhlc2lzJyk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHRva2VuIG9mIHRoaXMudW5wbGFjZWRUb2tlbnMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3Rva2VuLWNhcmQnO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRUb2tlbklkID09PSB0b2tlbi5pZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgY2FyZC5kYXRhc2V0LnRva2VuSWQgPSB0b2tlbi5pZDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9rZW4tY2FyZC10aXRsZVwiPiR7dG9rZW4ubGFiZWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b2tlbi1jYXJkLXN1YlwiPiR7dG9rZW4uc3VidGV4dH08L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS5idXR0b24gIT09IDAgJiYgZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgcmV0dXJuO1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nVG9rZW4gPSB0b2tlbjtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgICB0aGlzLmRyYWdTdGFydFkgPSBlLmNsaWVudFk7XG4gICAgICAgIHRoaXMuaXNBY3RpdmVseURyYWdnaW5nID0gZmFsc2U7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy50b2tlblRyYXlFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ1Rva2VuKSByZXR1cm47XG4gICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFk7XG5cbiAgICBpZiAoIXRoaXMuaXNBY3RpdmVseURyYWdnaW5nICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDYpIHtcbiAgICAgIHRoaXMuaXNBY3RpdmVseURyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgdGhpcy5naG9zdFRpdGxlRWwudGV4dENvbnRlbnQgPSB0aGlzLmRyYWdnaW5nVG9rZW4ubGFiZWw7XG4gICAgICB0aGlzLmdob3N0U3ViRWwudGV4dENvbnRlbnQgPSB0aGlzLmRyYWdnaW5nVG9rZW4uc3VidGV4dDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICBjb25zdCBvcmlnID0gdGhpcy50b2tlblRyYXlFbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS10b2tlbi1pZD1cIiR7dGhpcy5kcmFnZ2luZ1Rva2VuLmlkfVwiXWApO1xuICAgICAgb3JpZz8uY2xhc3NMaXN0LmFkZCgnZHJhZ2dpbmcnKTtcbiAgICAgIHRoaXMuem9uZXNTdGFja0VsLnF1ZXJ5U2VsZWN0b3JBbGwoJy5zeW50aGVzaXMtem9uZScpLmZvckVhY2goKHopID0+IHtcbiAgICAgICAgY29uc3QgeklkID0gKHogYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQuem9uZSBhcyBTeW50aGVzaXNab25lSWQ7XG4gICAgICAgIGlmICh0aGlzLnBsYWNlZEJ5Wm9uZVt6SWRdLmxlbmd0aCA8IDIpIHouY2xhc3NMaXN0LmFkZCgnZHJvcC1yZWFkeScpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaXNBY3RpdmVseURyYWdnaW5nKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLnN0eWxlLmxlZnQgPSBgJHtlLmNsaWVudFh9cHhgO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS50b3AgPSBgJHtlLmNsaWVudFl9cHhgO1xuICAgICAgdGhpcy51cGRhdGVIb3ZlcmVkWm9uZShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcmVkWm9uZShjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBmb3VuZDogU3ludGhlc2lzWm9uZUlkIHwgbnVsbCA9IG51bGw7XG4gICAgdGhpcy56b25lc1N0YWNrRWwucXVlcnlTZWxlY3RvckFsbCgnLnN5bnRoZXNpcy16b25lJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHpJZCA9IChlbCBhcyBIVE1MRWxlbWVudCkuZGF0YXNldC56b25lIGFzIFN5bnRoZXNpc1pvbmVJZDtcbiAgICAgIGNvbnN0IGluc2lkZSA9XG4gICAgICAgIGNsaWVudFggPj0gcmVjdC5sZWZ0ICYmXG4gICAgICAgIGNsaWVudFggPD0gcmVjdC5yaWdodCAmJlxuICAgICAgICBjbGllbnRZID49IHJlY3QudG9wICYmXG4gICAgICAgIGNsaWVudFkgPD0gcmVjdC5ib3R0b207XG4gICAgICBpZiAoaW5zaWRlICYmIHRoaXMucGxhY2VkQnlab25lW3pJZF0ubGVuZ3RoIDwgMikge1xuICAgICAgICBmb3VuZCA9IHpJZDtcbiAgICAgICAgZWwuY2xhc3NMaXN0LmFkZCgnZHJvcC1ob3ZlcicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJvcC1ob3ZlcicpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaG92ZXJlZFpvbmUgPSBmb3VuZDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ1Rva2VuKSByZXR1cm47XG4gICAgY29uc3QgdG9rID0gdGhpcy5kcmFnZ2luZ1Rva2VuO1xuICAgIGNvbnN0IHdhc0RyYWdnaW5nID0gdGhpcy5pc0FjdGl2ZWx5RHJhZ2dpbmc7XG4gICAgY29uc3QgZHJvcFpvbmUgPSB0aGlzLmhvdmVyZWRab25lO1xuXG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG5cbiAgICBpZiAod2FzRHJhZ2dpbmcpIHtcbiAgICAgIGlmIChkcm9wWm9uZSkge1xuICAgICAgICBjb25zdCB6b25lRWwgPSB0aGlzLnpvbmVzU3RhY2tFbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS16b25lPVwiJHtkcm9wWm9uZX1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlVG9rZW4odG9rLmlkLCBkcm9wWm9uZSwgem9uZUVsID8/IHVuZGVmaW5lZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEcm9wKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFRyZWF0IGFzIGEgdGFwL2NsaWNrIHRvIHNlbGVjdCBvciBkZXNlbGVjdCB0aGUgdG9rZW5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgdGhpcy5zZWxlY3RlZFRva2VuSWQgPSB0aGlzLnNlbGVjdGVkVG9rZW5JZCA9PT0gdG9rLmlkID8gbnVsbCA6IHRvay5pZDtcbiAgICAgIHRoaXMucmVuZGVyVG9rZW5UcmF5KCk7XG4gICAgICB0aGlzLnJlbmRlclN5bnRoZXNpc0dyaWQoKTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVG9rZW5JZCkge1xuICAgICAgICB0aGlzLnNldEN1cmF0b3JQbGFxdWUoXG4gICAgICAgICAgYFNlbGVjdGVkIFwiJHt0b2subGFiZWx9XCIgXHUyMDE0IHRhcCBhIHN5bnRoZXNpcyB6b25lIGFib3ZlIHRvIHBsYWNlIGl0LmAsXG4gICAgICAgICAgJ25ldXRyYWwnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICAgIHZvaWQgZTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsRHJhZygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nVG9rZW4gPSBudWxsO1xuICAgIHRoaXMuaXNBY3RpdmVseURyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlcmVkWm9uZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHRoaXMudG9rZW5UcmF5RWwucXVlcnlTZWxlY3RvckFsbCgnLnRva2VuLWNhcmQuZHJhZ2dpbmcnKS5mb3JFYWNoKChjKSA9PiBjLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJykpO1xuICAgIHRoaXMuem9uZXNTdGFja0VsLnF1ZXJ5U2VsZWN0b3JBbGwoJy5zeW50aGVzaXMtem9uZScpLmZvckVhY2goKHopID0+IHtcbiAgICAgIHouY2xhc3NMaXN0LnJlbW92ZSgnZHJvcC1ob3ZlcicsICdkcm9wLXJlYWR5Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0ZW1wdFBsYWNlVG9rZW4oXG4gICAgdG9rZW5JZDogc3RyaW5nLFxuICAgIHpvbmVJZDogU3ludGhlc2lzWm9uZUlkLFxuICAgIHpvbmVFbD86IEhUTUxFbGVtZW50XG4gICk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMudW5wbGFjZWRUb2tlbnMuZmluZEluZGV4KCh0KSA9PiB0LmlkID09PSB0b2tlbklkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy51bnBsYWNlZFRva2Vuc1tpZHhdO1xuXG4gICAgaWYgKHRva2VuLnpvbmUgIT09IHpvbmVJZCkge1xuICAgICAgdGhpcy5taXN0YWtlc0luV2luZyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIGNvbnN0IHRhcmdldEVsID1cbiAgICAgICAgem9uZUVsID8/XG4gICAgICAgICh0aGlzLnpvbmVzU3RhY2tFbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS16b25lPVwiJHt6b25lSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsKTtcbiAgICAgIGlmICh0YXJnZXRFbCkge1xuICAgICAgICB0YXJnZXRFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgICB2b2lkIHRhcmdldEVsLm9mZnNldFdpZHRoO1xuICAgICAgICB0YXJnZXRFbC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgICAgfVxuICAgICAgY29uc3QgaGludE1hcDogUmVjb3JkPFN5bnRoZXNpc1pvbmVJZCwgc3RyaW5nPiA9IHtcbiAgICAgICAgaW1hZ2VyeTogYFwiJHt0b2tlbi5sYWJlbH1cIiBpcyBub3Qgc2hhcmVkIHZpc3VhbCBpbWFnZXJ5XHUyMDE0Y2hlY2sgd2hldGhlciBpdCBjb250cmFzdHMgc3BlYWtlciBwaGlsb3NvcGh5IG9yIHBvZXRpYyBmb3JtL2VuZGluZy5gLFxuICAgICAgICBwaGlsb3NvcGh5OiBgXCIke3Rva2VuLmxhYmVsfVwiIGlzbid0IGEgcGhpbG9zb3BoaWNhbCBjbGFzaFx1MjAxNGNvbnNpZGVyIGlmIGl0IG1hcHMgc2hhcmVkIGltYWdlcnkgb3IgcG9ldGljIHN0cnVjdHVyZS9yZXNvbHV0aW9uLmAsXG4gICAgICAgIGZvcm06IGBcIiR7dG9rZW4ubGFiZWx9XCIgZm9jdXNlcyBtb3JlIG9uIGltYWdlcnkgb3Igc3BlYWtlciBhdHRpdHVkZSB0aGFuIHBvZXRpYyBzdHJ1Y3R1cmUgb3IgY2xvc2luZyB0dXJuLmAsXG4gICAgICB9O1xuICAgICAgdGhpcy5zZXRDdXJhdG9yUGxhcXVlKGhpbnRNYXBbem9uZUlkXSwgJ2Vycm9yJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ29ycmVjdCBwbGFjZW1lbnQhXG4gICAgdGhpcy51bnBsYWNlZFRva2Vucy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnBsYWNlZEJ5Wm9uZVt6b25lSWRdLnB1c2godG9rZW4pO1xuICAgIHRoaXMuc2VsZWN0ZWRUb2tlbklkID0gbnVsbDtcblxuICAgIGNvbnN0IHBvaW50cyA9IHRoaXMubWlzdGFrZXNJbldpbmcgPT09IDAgPyAxMDAgOiA4MDtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICB0aGlzLndpbmdTY29yZSArPSBwb2ludHM7XG4gICAgdGhpcy5hdWRpby5wbGF5U2hpbW1lcigpO1xuXG4gICAgdGhpcy5yZW5kZXJTeW50aGVzaXNHcmlkKCk7XG4gICAgdGhpcy5yZW5kZXJUb2tlblRyYXkoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgY29uc3QgZnJlc2hab25lRWwgPSB0aGlzLnpvbmVzU3RhY2tFbC5xdWVyeVNlbGVjdG9yKGBbZGF0YS16b25lPVwiJHt6b25lSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIHRoaXMuaGlnaGxpZ2h0VG9rZW5MaW5lcyh0b2tlbiwgZnJlc2hab25lRWwgPz8gdW5kZWZpbmVkKTtcbiAgICB0aGlzLnNldEN1cmF0b3JQbGFxdWUodG9rZW4uY3VyYXRvckluc2lnaHQsICdzdWNjZXNzJyk7XG5cbiAgICBpZiAodGhpcy51bnBsYWNlZFRva2Vucy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMucGhhc2UgPSAndGhlc2lzJztcbiAgICAgIHRoaXMudGFiVGhlc2lzQnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnNldEN1cmF0b3JQbGFxdWUoXG4gICAgICAgIGAke3Rva2VuLmN1cmF0b3JJbnNpZ2h0fSBcdTIwMTQgU3ludGhlc2lzIEdyaWQgY29tcGxldGUhIENsaWNrIFwiMi4gVGhlc2lzXCIgdG8gY3JhZnQgeW91ciBjb21wYXJhdGl2ZSB0aGVzaXMuYCxcbiAgICAgICAgJ3N1Y2Nlc3MnXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodFRva2VuTGluZXModG9rZW46IENvbXBhcmlzb25Ub2tlbiwgdGFyZ2V0Wm9uZUVsPzogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcucG9lbS1saW5lLnNoaW1tZXInKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hpbW1lcicpKTtcblxuICAgIGNvbnN0IHpvbmVSZWN0ID0gdGFyZ2V0Wm9uZUVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBkZXN0WCA9IHpvbmVSZWN0ID8gem9uZVJlY3QubGVmdCArIHpvbmVSZWN0LndpZHRoICogMC41IDogd2luZG93LmlubmVyV2lkdGggKiAwLjU7XG4gICAgY29uc3QgZGVzdFkgPSB6b25lUmVjdCA/IHpvbmVSZWN0LnRvcCArIHpvbmVSZWN0LmhlaWdodCAqIDAuNSA6IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNDU7XG4gICAgY29uc3QgYXJjQ29sb3IgPSBaT05FX01FVEFbdG9rZW4uem9uZV0uY29sb3I7XG5cbiAgICBjb25zdCB0cmlnZ2VyRnJvbUxpbmUgPSAoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgbGluZUluZGV4OiBudW1iZXIsIGlzTGVmdDogYm9vbGVhbikgPT4ge1xuICAgICAgY29uc3QgbGluZUVsID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWxpbmUtaW5kZXg9XCIke2xpbmVJbmRleH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIWxpbmVFbCkgcmV0dXJuO1xuICAgICAgbGluZUVsLmNsYXNzTGlzdC5hZGQoJ3NoaW1tZXInKTtcbiAgICAgIGNvbnN0IHIgPSBsaW5lRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBmcm9tWCA9IGlzTGVmdCA/IHIucmlnaHQgLSA4IDogci5sZWZ0ICsgODtcbiAgICAgIGNvbnN0IGZyb21ZID0gci50b3AgKyByLmhlaWdodCAqIDAuNTtcbiAgICAgIHRoaXMuY2FudmFzUmVuZGVyZXIudHJpZ2dlcklua1NoaW1tZXIoZnJvbVgsIGZyb21ZLCBkZXN0WCwgZGVzdFksIGFyY0NvbG9yKTtcbiAgICB9O1xuXG4gICAgdG9rZW4ucG9lbUFMaW5lcy5mb3JFYWNoKChsaSkgPT4gdHJpZ2dlckZyb21MaW5lKHRoaXMucG9lbUFMaW5lc0VsLCBsaSwgdHJ1ZSkpO1xuICAgIHRva2VuLnBvZW1CTGluZXMuZm9yRWFjaCgobGkpID0+IHRyaWdnZXJGcm9tTGluZSh0aGlzLnBvZW1CTGluZXNFbCwgbGksIGZhbHNlKSk7XG4gIH1cblxuICBwcml2YXRlIHN3aXRjaFN0YWdlVmlldyh2aWV3OiAnZ3JpZCcgfCAndGhlc2lzJyk6IHZvaWQge1xuICAgIGlmICh2aWV3ID09PSAnZ3JpZCcpIHtcbiAgICAgIHRoaXMuZ3JpZFN0YWdlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRoZXNpc1N0YWdlRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRhYkdyaWRCdG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLnRhYlRoZXNpc0J0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ncmlkU3RhZ2VFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGhlc2lzU3RhZ2VFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGFiR3JpZEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMudGFiVGhlc2lzQnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5yZW5kZXJUaGVzaXNCdWlsZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaGVzaXNCdWlsZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGV4ID0gdGhpcy5nZXRDdXJyZW50RXhoaWJpdGlvbigpO1xuICAgIHRoaXMudGhlc2lzU2xvdHNMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBsZXQgdW5pZmllZENvdW50ID0gMDtcbiAgICBjb25zdCBzZW50ZW5jZVBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgZXgudGhlc2lzU2xvdHMuZm9yRWFjaCgoc2xvdCwgc2xvdElkeCkgPT4ge1xuICAgICAgY29uc3QgY2hvc2VuSWQgPSB0aGlzLnNlbGVjdGVkVGhlc2lzT3B0aW9uc1tzbG90SWR4XTtcbiAgICAgIGNvbnN0IGNob3Nlbk9wdCA9IHNsb3Qub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBjaG9zZW5JZCkgPz8gbnVsbDtcblxuICAgICAgaWYgKGNob3Nlbk9wdCkge1xuICAgICAgICBpZiAoY2hvc2VuT3B0LmlzQ29tcGFyYXRpdmUpIHVuaWZpZWRDb3VudCArPSAxO1xuICAgICAgICBzZW50ZW5jZVBhcnRzLnB1c2goXG4gICAgICAgICAgYDxzcGFuIGNsYXNzPVwidGhlc2lzLWZpbGxlZCAke2Nob3Nlbk9wdC5pc0NvbXBhcmF0aXZlID8gJ2dvb2QnIDogJ3dlYWsnfVwiPiR7Y2hvc2VuT3B0LnRleHR9PC9zcGFuPmBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbnRlbmNlUGFydHMucHVzaChgPHNwYW4gY2xhc3M9XCJ0aGVzaXMtYmxhbmtcIj5bJHtzbG90LnJvbGVMYWJlbH1dPC9zcGFuPmApO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd0aGVzaXMtc2xvdC1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidGhlc2lzLXNsb3QtaGVhZGVyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aGVzaXMtc2xvdC1yb2xlXCI+JHtzbG90LnJvbGVMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aGVzaXMtc2xvdC1oaW50XCI+JHtzbG90LnByb21wdEhpbnR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRoZXNpcy1vcHRpb25zXCI+PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBvcHRzV3JhcCA9IGNhcmQucXVlcnlTZWxlY3RvcignLnRoZXNpcy1vcHRpb25zJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBzbG90Lm9wdGlvbnMuZm9yRWFjaCgob3B0KSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2NsYXVzZS1idG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICAgICAgaWYgKGNob3NlbklkID09PSBvcHQuaWQpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZChvcHQuaXNDb21wYXJhdGl2ZSA/ICdzZWxlY3RlZC1nb29kJyA6ICdzZWxlY3RlZC13ZWFrJyk7XG4gICAgICAgIH1cbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHZvaWQgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RUaGVzaXNPcHRpb24oc2xvdElkeCwgb3B0LmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIG9wdHNXcmFwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy50aGVzaXNTbG90c0xpc3RFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGhlc2lzU2VudGVuY2VFbC5pbm5lckhUTUwgPSBzZW50ZW5jZVBhcnRzLmpvaW4oJyAnKTtcbiAgICB0aGlzLnN5bnRoZXNpc01ldGVyRWwudGV4dENvbnRlbnQgPSBgJHt1bmlmaWVkQ291bnR9LzMgVW5pZmllZGA7XG4gICAgdGhpcy5zeW50aGVzaXNNZXRlckVsLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgdW5pZmllZENvdW50ID09PSAzKTtcbiAgICB0aGlzLnNlYWxUaGVzaXNCdG4uZGlzYWJsZWQgPSB1bmlmaWVkQ291bnQgPCAzO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRoZXNpc09wdGlvbihzbG90SW5kZXg6IG51bWJlciwgb3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGV4ID0gdGhpcy5nZXRDdXJyZW50RXhoaWJpdGlvbigpO1xuICAgIGNvbnN0IHNsb3QgPSBleC50aGVzaXNTbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIGNvbnN0IG9wdCA9IHNsb3Qub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0ZWRUaGVzaXNPcHRpb25zW3Nsb3RJbmRleF0gPSBvcHRpb25JZDtcbiAgICBpZiAob3B0LmlzQ29tcGFyYXRpdmUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNoaW1tZXIoKTtcbiAgICAgIHRoaXMuc2V0Q3VyYXRvclBsYXF1ZShvcHQuZmVlZGJhY2ssICdzdWNjZXNzJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICB0aGlzLnNldEN1cmF0b3JQbGFxdWUob3B0LmZlZWRiYWNrLCAnZXJyb3InKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJUaGVzaXNCdWlsZGVyKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRUaGVzaXMoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZXggPSB0aGlzLmdldEN1cnJlbnRFeGhpYml0aW9uKCk7XG4gICAgY29uc3QgYWxsR29vZCA9IGV4LnRoZXNpc1Nsb3RzLmV2ZXJ5KChzbG90LCBpKSA9PiB7XG4gICAgICBjb25zdCBvcHQgPSBzbG90Lm9wdGlvbnMuZmluZCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZFRoZXNpc09wdGlvbnNbaV0pO1xuICAgICAgcmV0dXJuIEJvb2xlYW4ob3B0Py5pc0NvbXBhcmF0aXZlKTtcbiAgICB9KTtcbiAgICBpZiAoIWFsbEdvb2QpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRoZXNpc0JvbnVzID0gMjUwO1xuICAgIHRoaXMuc2NvcmUgKz0gdGhlc2lzQm9udXM7XG4gICAgdGhpcy53aW5nU2NvcmUgKz0gdGhlc2lzQm9udXM7XG4gICAgdGhpcy5waGFzZSA9ICdjb21wbGV0ZSc7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRXaW5ncy5pbmNsdWRlcyhleC5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRXaW5ncy5wdXNoKGV4LmlkKTtcbiAgICB9XG4gICAgY29uc3QgbmV4dEV4ID0gRVhISUJJVElPTlNbdGhpcy5jdXJyZW50V2luZ0luZGV4ICsgMV07XG4gICAgaWYgKG5leHRFeCAmJiAhdGhpcy5zYXZlLnVubG9ja2VkV2luZ3MuaW5jbHVkZXMobmV4dEV4LmlkKSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkV2luZ3MucHVzaChuZXh0RXguaWQpO1xuICAgIH1cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5yZW5kZXJXaW5nVGFicygpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAvLyBDZWxlYnJhdGlvbiBhdWRpbyAmIGdvbGRlbiBpbmsgYnVyc3RcbiAgICB0aGlzLmF1ZGlvLnBsYXlDb21wbGV0ZSgpO1xuICAgIHRoaXMuY2FudmFzUmVuZGVyZXIuc3Bhd25CdXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC40NSwgNDIsICcjZjdkNjgwJyk7XG4gICAgdGhpcy5jYW52YXNSZW5kZXJlci5zcGF3bkJ1cnN0KHdpbmRvdy5pbm5lcldpZHRoICogMC4yNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC41LCAyMiwgZXguYWNjZW50SGV4KTtcbiAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnNwYXduQnVyc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjc1LCB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjUsIDIyLCBleC5hY2NlbnRIZXgpO1xuXG4gICAgY29uc3QgZnVsbFRoZXNpcyA9IGV4LnRoZXNpc1Nsb3RzXG4gICAgICAubWFwKChzbG90LCBpKSA9PiBzbG90Lm9wdGlvbnMuZmluZCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZFRoZXNpc09wdGlvbnNbaV0pPy50ZXh0ID8/ICcnKVxuICAgICAgLmpvaW4oJyAnKTtcblxuICAgIGNvbnN0IGlzR3JhbmRGaW5hbGUgPSB0aGlzLnNhdmUuY29tcGxldGVkV2luZ3MubGVuZ3RoID49IEVYSElCSVRJT05TLmxlbmd0aDtcbiAgICB0aGlzLmNvbXBsZXRlS2lja2VyRWwudGV4dENvbnRlbnQgPSBpc0dyYW5kRmluYWxlXG4gICAgICA/ICdHcmFuZCBBbnRob2xvZ3kgQ29tcGxldGUnXG4gICAgICA6IG5leHRFeFxuICAgICAgICA/IGBVbmxvY2tlZCAke25leHRFeC53aW5nTnVtYmVyfTogJHtuZXh0RXgud2luZ1RpdGxlfWBcbiAgICAgICAgOiAnRXhoaWJpdGlvbiBTZWFsZWQnO1xuICAgIHRoaXMuY29tcGxldGVUaXRsZUVsLnRleHRDb250ZW50ID0gYCR7ZXgud2luZ1RpdGxlfSBTZWFsZWRgO1xuICAgIHRoaXMuY29tcGxldGVTdW1tYXJ5RWwudGV4dENvbnRlbnQgPSBleC5jdXJhdG9yUGxhcXVlU3VtbWFyeTtcbiAgICB0aGlzLmNvbXBsZXRlUXVvdGVFbC50ZXh0Q29udGVudCA9IGBcdTIwMUMke2Z1bGxUaGVzaXN9XHUyMDFEYDtcbiAgICB0aGlzLmNvbXBsZXRlV2luZ1Njb3JlRWwudGV4dENvbnRlbnQgPSBgKyR7dGhpcy53aW5nU2NvcmV9YDtcbiAgICB0aGlzLmNvbXBsZXRlVG90YWxTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuY29tcGxldGVOZXh0QnRuLnRleHRDb250ZW50ID0gbmV4dEV4XG4gICAgICA/IGBPcGVuICR7bmV4dEV4LndpbmdOdW1iZXJ9OiAke25leHRFeC5zdWJqZWN0fSBcdTIxOTJgXG4gICAgICA6ICdSZXZpc2l0IFdpbmcgSTogV2ludGVyIFx1MjE5Mic7XG5cbiAgICB0aGlzLmNvbXBsZXRlTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgdGhpcy5zY3JlZW4gPSBpc0dyYW5kRmluYWxlID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRDdXJhdG9yUGxhcXVlKHRleHQ6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ3N1Y2Nlc3MnIHwgJ2Vycm9yJyk6IHZvaWQge1xuICAgIHRoaXMuY3VyYXRvclBsYXF1ZUVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmN1cmF0b3JQbGFxdWVFbC5jbGFzc0xpc3QucmVtb3ZlKCdzdWNjZXNzJywgJ2Vycm9yJyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdWNjZXNzJykgdGhpcy5jdXJhdG9yUGxhcXVlRWwuY2xhc3NMaXN0LmFkZCgnc3VjY2VzcycpO1xuICAgIGlmICh0b25lID09PSAnZXJyb3InKSB0aGlzLmN1cmF0b3JQbGFxdWVFbC5jbGFzc0xpc3QuYWRkKCdlcnJvcicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGxhY2VkQ291bnQgPVxuICAgICAgdGhpcy5wbGFjZWRCeVpvbmUuaW1hZ2VyeS5sZW5ndGggK1xuICAgICAgdGhpcy5wbGFjZWRCeVpvbmUucGhpbG9zb3BoeS5sZW5ndGggK1xuICAgICAgdGhpcy5wbGFjZWRCeVpvbmUuZm9ybS5sZW5ndGg7XG4gICAgdGhpcy5odWRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NFbC50ZXh0Q29udGVudCA9XG4gICAgICBwbGFjZWRDb3VudCA8IDYgPyBgJHtwbGFjZWRDb3VudH0vNiBNYXBwZWRgIDogdGhpcy5waGFzZSA9PT0gJ2NvbXBsZXRlJyA/ICdTZWFsZWQgXHUyNzI2JyA6ICdUaGVzaXMgUmVhZHknO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGV4ID0gdGhpcy5nZXRDdXJyZW50RXhoaWJpdGlvbigpO1xuICAgIGNvbnN0IHBsYWNlZENvdW50ID1cbiAgICAgIHRoaXMucGxhY2VkQnlab25lLmltYWdlcnkubGVuZ3RoICtcbiAgICAgIHRoaXMucGxhY2VkQnlab25lLnBoaWxvc29waHkubGVuZ3RoICtcbiAgICAgIHRoaXMucGxhY2VkQnlab25lLmZvcm0ubGVuZ3RoO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHdpbmdJZDogZXguaWQsXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBwbGFjZWRUb2tlbnM6IHBsYWNlZENvdW50LFxuICAgICAgICB0b3RhbFRva2VuczogZXgudG9rZW5zLmxlbmd0aCxcbiAgICAgICAgdW5sb2NrZWRDb3VudDogdGhpcy5zYXZlLnVubG9ja2VkV2luZ3MubGVuZ3RoLFxuICAgICAgICBjb21wbGV0ZWRDb3VudDogdGhpcy5zYXZlLmNvbXBsZXRlZFdpbmdzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY2FudmFzUmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0RXhoaWJpdGlvbjogKHdpbmdJZD86IFdpbmdJZCkgPT4ge1xuICAgICAgICB0aGlzLmVudGVyRXhoaWJpdGlvbigpO1xuICAgICAgICBpZiAod2luZ0lkKSB7XG4gICAgICAgICAgY29uc3QgaWR4ID0gRVhISUJJVElPTlMuZmluZEluZGV4KChlKSA9PiBlLmlkID09PSB3aW5nSWQpO1xuICAgICAgICAgIGlmIChpZHggPj0gMCkgdGhpcy5sb2FkRXhoaWJpdGlvbihpZHgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGxhY2VUb2tlbjogKHRva2VuSWQ6IHN0cmluZywgem9uZUlkOiBTeW50aGVzaXNab25lSWQpID0+IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYXR0ZW1wdFBsYWNlVG9rZW4odG9rZW5JZCwgem9uZUlkKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RUaGVzaXNPcHRpb246IChzbG90SW5kZXg6IG51bWJlciwgb3B0aW9uSWQ6IHN0cmluZykgPT4ge1xuICAgICAgICB0aGlzLnN3aXRjaFN0YWdlVmlldygndGhlc2lzJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0VGhlc2lzT3B0aW9uKHNsb3RJbmRleCwgb3B0aW9uSWQpO1xuICAgICAgfSxcbiAgICAgIHN1Ym1pdFRoZXNpczogKCkgPT4ge1xuICAgICAgICByZXR1cm4gdGhpcy5zdWJtaXRUaGVzaXMoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwLCAwLjEpO1xuICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnN0ZXAoZHQpO1xuICAgICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgdm9pZCBkb2N1bWVudC5mb250cz8ucmVhZHkudGhlbigoKSA9PiB7XG4gICAgbmV3IFR3aW5WZXJzZUdhbGxlcnlBcHAoKTtcbiAgfSk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJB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LE9BQU87QUFBQSxRQUNMLElBQUk7QUFBQSxRQUNKLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxVQUNMO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLElBQUk7QUFBQSxRQUNKLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxVQUNMO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFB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S0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsSUFBSTtBQUFBLFFBQ0osT0FBTztBQUFBLFFBQ1AsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFVBQ0w7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEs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QUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxJQUFJO0FBQUEsUUFDSixPQUFPO0FBQUEsUUFDUCxXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsVUFDTDtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSO0FBQUEsVUFDQTtBQUFBLFlBQ0UsTUFBTTtBQUFBLFlBQ04sS0FBSztBQUFBLFlBQ0wsTUFBTTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsWUFDRSxNQUFNO0FBQUEsWUFDTixLQUFLO0FBQUEsWUFDTCxNQUFNO0FBQUEsVUFDUjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FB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
