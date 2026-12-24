import type { Exhibition } from '../types';

export const EXHIBITIONS: Exhibition[] = [
  {
    id: 'winter',
    wingNumber: 'Wing I',
    subject: 'Winter',
    wingTitle: 'The Frost Salon',
    subtitle: 'Stillness as Sanctuary vs. Stillness as Siege',
    accentHex: '#7eb3d6',
    poemA: {
      id: 'A',
      title: 'The Glass Orchard',
      poetAlias: 'C. Lindholm',
      formLabel: 'Rhymed Quatrains (ABAB)',
      toneLabel: 'Serene · Contemplative',
      lines: [
        {
          text: 'The silver rime seals every orchard bough,',
          tag: 'imagery',
          note: 'Crystalline frost imagery turns the orchard into delicate glass.',
        },
        {
          text: 'A quiet lantern hung on leafless wood;',
          tag: 'imagery',
          note: 'Warm light suspended in a hushed, snow-locked landscape.',
        },
        {
          text: 'I ask no thaw to break this crystal vow,',
          tag: 'attitude',
          note: 'Speaker actively welcomes winter’s pause rather than wishing it away.',
        },
        {
          text: 'Where frozen stillness keeps the world half-understood.',
          tag: 'attitude',
          note: 'Reveres the mystery and calm that cold silence preserves.',
        },
        {
          text: 'No hurried footstep mars the drifted lane,',
          tag: 'form',
          note: 'Measured iambic cadence mirrors the unhurried winter hush.',
        },
        {
          text: 'No blossom begs the sun to climb too soon;',
          tag: 'attitude',
          note: 'Rejects urgency; finds fullness in suspension.',
        },
        {
          text: 'I fold my hands beneath the frosted pane,',
          tag: 'resolution',
          note: 'Gesture of peaceful acceptance and inward composure.',
        },
        {
          text: 'And keep my peace beside the winter moon.',
          tag: 'resolution',
          note: 'Closes in enduring harmony with the frozen season.',
        },
      ],
    },
    poemB: {
      id: 'B',
      title: 'Iron Thaw',
      poetAlias: 'M. Kovacs',
      formLabel: 'Unrhymed Free Verse',
      toneLabel: 'Defiant · Urgent',
      lines: [
        {
          text: 'Frost locks the iron gate like hammered glass,',
          tag: 'imagery',
          note: 'Shares the glass-and-frost motif, yet pairs it with an iron lock.',
        },
        {
          text: 'white knives along the fence rail—',
          tag: 'imagery',
          note: 'Harsh, edged imagery frames winter as hostile confinement.',
        },
        {
          text: 'yet under packed drifts, stubborn roots',
          tag: 'attitude',
          note: 'Turns immediately to concealed resistance beneath the snow.',
        },
        {
          text: 'crack the stone they cannot move.',
          tag: 'attitude',
          note: 'Celebrates relentless endurance against frozen stasis.',
        },
        {
          text: 'Do not call this hush a blessing;',
          tag: 'attitude',
          note: 'Directly challenges any philosophy that romanticizes stillness.',
        },
        {
          text: 'the river grinds its teeth beneath the ice,',
          tag: 'form',
          note: 'Jagged enjambment and sharp consonants mimic pent-up pressure.',
        },
        {
          text: 'waiting for one warm fracture',
          tag: 'resolution',
          note: 'Builds toward rupture rather than serene settlement.',
        },
        {
          text: 'to shatter silence into flood.',
          tag: 'resolution',
          note: 'Resolves in anticipated upheaval and forceful release.',
        },
      ],
    },
    tokens: [
      {
        id: 'w_img_glass',
        label: 'Crystalline Frost',
        subtext: 'Glass-sealed winter surfaces',
        zone: 'imagery',
        poemALines: [0, 2],
        poemBLines: [0, 1],
        curatorInsight:
          'Both poems cast frost as gleaming glass ("silver rime... crystal vow" vs. "hammered glass"), yet A makes it sacred while B makes it a lock.',
      },
      {
        id: 'w_img_hush',
        label: 'Hushed Snow-Locked World',
        subtext: 'Silent exterior stillness',
        zone: 'imagery',
        poemALines: [1, 4],
        poemBLines: [2, 4],
        curatorInsight:
          'Both speakers survey a quiet, snow-sealed landscape—establishing shared sensory stillness before diverging on what that silence means.',
      },
      {
        id: 'w_phi_sanctuary',
        label: 'Sanctuary vs. Siege',
        subtext: 'Sacred pause vs. hostile cage',
        zone: 'philosophy',
        poemALines: [2, 3],
        poemBLines: [4, 5],
        curatorInsight:
          'Where Poem A asks "no thaw to break this crystal vow," Poem B warns "Do not call this hush a blessing," reframing stillness as entrapment.',
      },
      {
        id: 'w_phi_surrender',
        label: 'Acceptance vs. Resistance',
        subtext: 'Folded hands vs. stubborn roots',
        zone: 'philosophy',
        poemALines: [5, 6],
        poemBLines: [2, 3],
        curatorInsight:
          'Poem A’s speaker folds their hands in calm consent, whereas Poem B champions hidden roots cracking stone beneath the drifts.',
      },
      {
        id: 'w_frm_meter',
        label: 'Balanced Quatrains vs. Free Verse',
        subtext: 'Measured rhyme vs. jagged breaks',
        zone: 'form',
        poemALines: [4, 5],
        poemBLines: [1, 5],
        curatorInsight:
          'Poem A’s regular ABAB rhyme reinforces poised calm; Poem B’s unrhymed enjambment and dash create restless forward tension.',
      },
      {
        id: 'w_frm_ending',
        label: 'Abiding Peace vs. Shattering Flood',
        subtext: 'Winter moon vs. breaking ice',
        zone: 'form',
        poemALines: [6, 7],
        poemBLines: [6, 7],
        curatorInsight:
          'Poem A resolves in quiet coexistence beside the winter moon, while Poem B closes on a "warm fracture" poised to shatter silence into flood.',
      },
    ],
    thesisSlots: [
      {
        id: 'w_slot_1',
        roleLabel: '1. Shared Subject & Imagery',
        promptHint: 'Anchor both poems in their overlapping visual motif.',
        options: [
          {
            id: 'w_s1_good',
            text: 'Both poems depict winter through gleaming glass-like frost and an enveloping hush,',
            isComparative: true,
            feedback: 'Strong comparative anchor—links both poems through shared sensory imagery.',
          },
          {
            id: 'w_s1_bad1',
            text: 'Poem A is a peaceful poem about an orchard in winter with a nice moon,',
            isComparative: false,
            feedback: 'This treats Poem A in isolation instead of synthesizing both poems.',
          },
          {
            id: 'w_s1_bad2',
            text: 'Winter is a cold season that many poets like to write about in different ways,',
            isComparative: false,
            feedback: 'Too general—anchor your claim in specific shared imagery from both texts.',
          },
        ],
      },
      {
        id: 'w_slot_2',
        roleLabel: '2. Divergent Speaker Philosophy',
        promptHint: 'Contrast how each speaker interprets the winter stillness.',
        options: [
          {
            id: 'w_s2_bad1',
            text: 'and both speakers agree that snow makes the landscape completely calm,',
            isComparative: false,
            feedback: 'Look closer: Poem B explicitly rejects calling the hush a blessing.',
          },
          {
            id: 'w_s2_good',
            text: 'yet while Poem A’s speaker embraces frozen stillness as a restorative sanctuary,',
            isComparative: true,
            feedback: 'Sharp analytical pivot—sets up the philosophical divergence clearly.',
          },
          {
            id: 'w_s2_bad2',
            text: 'and then Poem B talks about an iron gate and a river under the ice,',
            isComparative: false,
            feedback: 'Summarizing Poem B separately creates two mini-essays rather than contrast.',
          },
        ],
      },
      {
        id: 'w_slot_3',
        roleLabel: '3. Form & Closing Resolution',
        promptHint: 'Link contrasting poetic craft to each poem’s final turn.',
        options: [
          {
            id: 'w_s3_bad1',
            text: 'whereas Poem A has eight lines that rhyme at the end of every other line.',
            isComparative: false,
            feedback: 'Identifying rhyme alone does not connect form to meaning or contrast Poem B.',
          },
          {
            id: 'w_s3_bad2',
            text: 'so readers can decide which winter weather they prefer to experience.',
            isComparative: false,
            feedback: 'Avoid shifting to reader preference; synthesize the poems’ resolutions.',
          },
          {
            id: 'w_s3_good',
            text: 'Poem B’s jagged free verse frames the freeze as a siege destined to shatter into flood.',
            isComparative: true,
            feedback: 'Masterful synthesis—ties Poem B’s form directly to its defiant resolution!',
          },
        ],
      },
    ],
    curatorPlaqueSummary:
      'Exhibition Sealed: You bridged the Frost Salon by showing how identical glass-frost imagery can yield either serene sanctuary or defiant upheaval.',
  },
  {
    id: 'ambition',
    wingNumber: 'Wing II',
    subject: 'Ambition',
    wingTitle: 'The Gilded Rotunda',
    subtitle: 'Immortal Bronze vs. The Watchtower’s Shadow',
    accentHex: '#e0a958',
    poemA: {
      id: 'A',
      title: 'The Bell-Caster’s Kiln',
      poetAlias: 'R. Valen',
      formLabel: 'Heroic Couplets (AABB)',
      toneLabel: 'Driven · Triumphant',
      lines: [
        {
          text: 'Feed higher still the furnace of the mind,',
          tag: 'imagery',
          note: 'Roaring kiln fire symbolizes relentless intellectual ambition.',
        },
        {
          text: 'Leave timid ash and lesser bronze behind.',
          tag: 'attitude',
          note: 'Scorns caution and mediocrity in pursuit of brilliance.',
        },
        {
          text: 'Each molten pour demands a steadier hand,',
          tag: 'form',
          note: 'Disciplined couplet rhythm echoes controlled craftsmanship.',
        },
        {
          text: 'To cast a chime heard far across the land.',
          tag: 'imagery',
          note: 'Ambition framed as a resonant monument reaching beyond self.',
        },
        {
          text: 'Let sparks singe sleeves; no lofty bell is wrought',
          tag: 'attitude',
          note: 'Accepts personal burns as a worthy toll for greatness.',
        },
        {
          text: 'By cautious hearts that tremble at the cost.',
          tag: 'attitude',
          note: 'Dismisses fear of sacrifice as weakness.',
        },
        {
          text: 'Strike once, ring clear—though fire consumes the clay,',
          tag: 'resolution',
          note: 'Imperative command celebrates the defining moment of creation.',
        },
        {
          text: 'The bronze endures when builders turn to gray.',
          tag: 'resolution',
          note: 'Concludes in triumph: immortal legacy outweighs mortal wear.',
        },
      ],
    },
    poemB: {
      id: 'B',
      title: 'The Watchtower’s Shadow',
      poetAlias: 'E. Sorel',
      formLabel: 'Elegiac Quatrains (ABCB)',
      toneLabel: 'Cautionary · Melancholic',
      lines: [
        {
          text: 'We stoked our fires high upon the ridge,',
          tag: 'imagery',
          note: 'Mirrors Poem A’s high-stoked fire as an emblem of striving.',
        },
        {
          text: 'To carve our names in smoke across the sky,',
          tag: 'imagery',
          note: 'Shows the fragility of fame—names carved only in smoke.',
        },
        {
          text: 'Yet every tower built to claim the dawn',
          tag: 'attitude',
          note: 'Pivots with "Yet" to interrogate the ambition to rise above all.',
        },
        {
          text: 'Throws longer shadows on the fields below.',
          tag: 'attitude',
          note: 'Highlights collateral harm cast by towering pride.',
        },
        {
          text: 'The brass we hammered gleams above the gate,',
          tag: 'imagery',
          note: 'Worked metal echoes Poem A’s bronze, but shifts its emotional weight.',
        },
        {
          text: 'Cold to the palm, unanswering and still;',
          tag: 'attitude',
          note: 'Exposes the emotional hollowness of gleaming monuments.',
        },
        {
          text: 'Come down before the summit steals your voice—',
          tag: 'resolution',
          note: 'Direct plea urges humility before ambition erases humanity.',
        },
        {
          text: 'A warm hearth outlasts crowns upon a hill.',
          tag: 'resolution',
          note: 'Resolves by elevating intimate warmth over distant glory.',
        },
      ],
    },
    tokens: [
      {
        id: 'a_img_forge',
        label: 'Forge Fire & Worked Metal',
        subtext: 'Furnaces, bronze, and hammered brass',
        zone: 'imagery',
        poemALines: [0, 1],
        poemBLines: [0, 4],
        curatorInsight:
          'Both poets visualize ambition through high-stoked fires and forged metal (bronze bell vs. hammered brass), grounding desire in craft.',
      },
      {
        id: 'a_img_height',
        label: 'Elevated Monuments',
        subtext: 'Lofty bell & ridge watchtower',
        zone: 'imagery',
        poemALines: [3, 4],
        poemBLines: [1, 2],
        curatorInsight:
          'Both poems measure ambition by elevation—ringing across the land or rising on a ridge—before questioning what height costs.',
      },
      {
        id: 'a_phi_cost',
        label: 'Noble Toll vs. Collateral Shadow',
        subtext: 'Singed sleeves vs. darkened fields',
        zone: 'philosophy',
        poemALines: [4, 5],
        poemBLines: [2, 3],
        curatorInsight:
          'Poem A welcomes scorched sleeves as proof of courage, while Poem B warns that high towers cast long, darkening shadows below.',
      },
      {
        id: 'a_phi_legacy',
        label: 'Immortal Bronze vs. Cold Brass',
        subtext: 'Enduring triumph vs. hollow gleam',
        zone: 'philosophy',
        poemALines: [7],
        poemBLines: [4, 5],
        curatorInsight:
          'For Poem A, enduring metal redeems mortal aging; for Poem B, hammered brass is "cold to the palm" and emotionally mute.',
      },
      {
        id: 'a_frm_rhythm',
        label: 'Hammered Couplets vs. Elegiac Flow',
        subtext: 'AABB drive vs. ABCB reflection',
        zone: 'form',
        poemALines: [2, 6],
        poemBLines: [2, 5],
        curatorInsight:
          'Poem A’s crisp AABB heroic couplets strike with decisive certainty, whereas Poem B’s looser ABCB quatrains linger in sober reflection.',
      },
      {
        id: 'a_frm_turn',
        label: 'Strike Clear vs. Come Down',
        subtext: 'Triumphant chime vs. humble return',
        zone: 'form',
        poemALines: [6, 7],
        poemBLines: [6, 7],
        curatorInsight:
          'Poem A ends with an imperative to strike and outlast age; Poem B ends with a plea to descend to the living warmth of a hearth.',
      },
    ],
    thesisSlots: [
      {
        id: 'a_slot_1',
        roleLabel: '1. Shared Metaphor of Ambition',
        promptHint: 'Unite both poems through their common imagery of fire and metal.',
        options: [
          {
            id: 'a_s1_bad1',
            text: 'Poem A is about a bell-maker who works very hard near a hot furnace,',
            isComparative: false,
            feedback: 'Focus on both poems together rather than summarizing Poem A alone.',
          },
          {
            id: 'a_s1_good',
            text: 'Both poems figure ambition through blazing fires, forged metal, and towering monuments,',
            isComparative: true,
            feedback: 'Excellent synthesis—establishes the exact shared imagery across both works.',
          },
          {
            id: 'a_s1_bad2',
            text: 'Ambition can be either good or bad depending on how a person acts,',
            isComparative: false,
            feedback: 'Replace this broad truism with specific shared imagery from the poems.',
          },
        ],
      },
      {
        id: 'a_slot_2',
        roleLabel: '2. Clashing Speaker Values',
        promptHint: 'Highlight the sharp divergence over sacrifice and legacy.',
        options: [
          {
            id: 'a_s2_good',
            text: 'yet whereas Poem A’s emphatic couplets exalt sacrifice as the price of immortal legacy,',
            isComparative: true,
            feedback: 'Crisp analytical contrast that connects Poem A’s form to its triumphant ethos.',
          },
          {
            id: 'a_s2_bad1',
            text: 'and both speakers believe bronze and brass will bring lasting happiness,',
            isComparative: false,
            feedback: 'Poem B describes the hammered brass as "cold to the palm, unanswering."',
          },
          {
            id: 'a_s2_bad2',
            text: 'while Poem B mentions a ridge, a gate, and some fields down below,',
            isComparative: false,
            feedback: 'Listing nouns from Poem B misses the philosophical argument about cost.',
          },
        ],
      },
      {
        id: 'a_slot_3',
        roleLabel: '3. Contrasting Resolution',
        promptHint: 'Complete the thesis with Poem B’s cautionary counterpoint.',
        options: [
          {
            id: 'a_s3_bad1',
            text: 'which proves that making bells is more useful than building watchtowers.',
            isComparative: false,
            feedback: 'Keep the focus on thematic meaning rather than literal utility.',
          },
          {
            id: 'a_s3_good',
            text: 'Poem B’s elegiac warning urges descent from hollow glory toward the enduring warmth of a hearth.',
            isComparative: true,
            feedback: 'Brilliant resolution—captures tone, form, and the final thematic contrast!',
          },
          {
            id: 'a_s3_bad2',
            text: 'and Poem B uses a different rhyme scheme in its second stanza.',
            isComparative: false,
            feedback: 'Connect Poem B’s elegiac form directly to its cautionary conclusion.',
          },
        ],
      },
    ],
    curatorPlaqueSummary:
      'Exhibition Sealed: You illuminated the Gilded Rotunda by contrasting triumphant bronze permanence against the human shadow cast by soaring ambition.',
  },
  {
    id: 'memory',
    wingNumber: 'Wing III',
    subject: 'Memory',
    wingTitle: 'The Amber Archive',
    subtitle: 'Faithful Preservation vs. The Tide-Worn Past',
    accentHex: '#6eb89a',
    poemA: {
      id: 'A',
      title: 'The Pressed Fern',
      poetAlias: 'H. Vance',
      formLabel: 'Envelope Rhyme (ABBA CDDC)',
      toneLabel: 'Tender · Archival',
      lines: [
        {
          text: 'Between the linen leaves I keep the fern,',
          tag: 'imagery',
          note: 'A delicate botanical relic safely pressed inside a book.',
        },
        {
          text: 'Its inked green veins still faithful to July,',
          tag: 'imagery',
          note: 'Green summer light preserved as a faithful imprint.',
        },
        {
          text: 'Though forty autumns drifted past the sky,',
          tag: 'attitude',
          note: 'Acknowledges time’s passage only to assert memory’s endurance.',
        },
        {
          text: 'One opened page makes vanished light return.',
          tag: 'attitude',
          note: 'Treats remembrance as faithful restoration of the past.',
        },
        {
          text: 'Time cannot blur what careful hands enclose;',
          tag: 'form',
          note: 'Envelope rhyme literally "encloses" the inner couplet like a clasp.',
        },
        {
          text: 'Each fragile frond recalls the sunlit glen,',
          tag: 'imagery',
          note: 'Concrete object unlocks the whole vanished scene intact.',
        },
        {
          text: 'I close the clasp and hold the past again,',
          tag: 'resolution',
          note: 'Deliberate closing gesture secures permanence.',
        },
        {
          text: 'Unchanged and gilded in its quiet prose.',
          tag: 'resolution',
          note: 'Ends in comforting certainty that memory keeps truth intact.',
        },
      ],
    },
    poemB: {
      id: 'B',
      title: 'Tide-Worn Glass',
      poetAlias: 'S. Moreau',
      formLabel: 'Fluid Unrhymed Lines',
      toneLabel: 'Wistful · Philosophical',
      lines: [
        {
          text: 'I kept a shard of bottle from that shore,',
          tag: 'imagery',
          note: 'Mirrors Poem A’s small preserved keepsake from the past.',
        },
        {
          text: 'Still green with light from summers long undone,',
          tag: 'imagery',
          note: 'Shares the exact green-summer-light motif, yet notes it is "undone."',
        },
        {
          text: 'Yet every turning wave has ground its edge',
          tag: 'attitude',
          note: 'Introduces erosion: time continuously reshapes what we keep.',
        },
        {
          text: 'Until the sharp truth softens into pearl.',
          tag: 'attitude',
          note: 'Memory transforms raw reality into something smoother and altered.',
        },
        {
          text: 'What we recall is half the sea’s own work,',
          tag: 'attitude',
          note: 'Questions archival fidelity—time co-authors every recollection.',
        },
        {
          text: 'Smoothing the cuts we swore we would not lose;',
          tag: 'form',
          note: 'Open unrhymed lines ebb and flow like the tide itself.',
        },
        {
          text: 'I pocket the smooth stone and let it change—',
          tag: 'resolution',
          note: 'Releases the demand for perfection; accepts evolution.',
        },
        {
          text: 'No tide returns the glass the way it broke.',
          tag: 'resolution',
          note: 'Concludes in bittersweet wisdom: memory cannot restore the original.',
        },
      ],
    },
    tokens: [
      {
        id: 'm_img_green',
        label: 'Green Keepsakes of Summer',
        subtext: 'Pressed fern & green sea-glass',
        zone: 'imagery',
        poemALines: [0, 1],
        poemBLines: [0, 1],
        curatorInsight:
          'Both poems anchor memory in a small green keepsake glowing with past summer light ("inked green veins" / "green with light").',
      },
      {
        id: 'm_img_hand',
        label: 'Tactile Relics Kept Close',
        subtext: 'Book clasp & pocketed stone',
        zone: 'imagery',
        poemALines: [4, 6],
        poemBLines: [0, 6],
        curatorInsight:
          'Both speakers hold onto a physical token—clasped in linen pages or slipped into a pocket—to test how the past survives.',
      },
      {
        id: 'm_phi_truth',
        label: 'Faithful Archive vs. Reshaping Tide',
        subtext: 'Unchanged record vs. softened truth',
        zone: 'philosophy',
        poemALines: [3, 4],
        poemBLines: [2, 3],
        curatorInsight:
          'Poem A insists "Time cannot blur what careful hands enclose," whereas Poem B observes that waves soften "sharp truth" into pearl.',
      },
      {
        id: 'm_phi_agency',
        label: 'Curated Control vs. Natural Erosion',
        subtext: 'Careful hands vs. the sea’s work',
        zone: 'philosophy',
        poemALines: [4, 7],
        poemBLines: [4, 5],
        curatorInsight:
          'Poem A credits human care with preserving memory intact; Poem B argues recollection is "half the sea’s own work," editing even our sharpest cuts.',
      },
      {
        id: 'm_frm_structure',
        label: 'Enclosed Rhyme vs. Flowing Lines',
        subtext: 'ABBA clasp vs. unrhymed tide',
        zone: 'form',
        poemALines: [4, 6],
        poemBLines: [2, 5],
        curatorInsight:
          'Poem A’s ABBA envelope rhymes literally seal lines inside a frame like a book clasp; Poem B’s unrhymed lines drift freely like ocean tides.',
      },
      {
        id: 'm_frm_closing',
        label: 'Sealed Permanence vs. Accepted Flux',
        subtext: 'Unchanged prose vs. altered glass',
        zone: 'form',
        poemALines: [6, 7],
        poemBLines: [6, 7],
        curatorInsight:
          'Poem A closes by locking the past "unchanged," while Poem B pockets the smooth stone and accepts that no tide returns glass unbroken.',
      },
    ],
    thesisSlots: [
      {
        id: 'm_slot_1',
        roleLabel: '1. Shared Artifact & Motif',
        promptHint: 'Link both poems through their green summer keepsakes.',
        options: [
          {
            id: 'm_s1_good',
            text: 'Both poems embody memory in a green keepsake holding vanished summer light,',
            isComparative: true,
            feedback: 'Spot on—unifies both speakers through their shared physical relic.',
          },
          {
            id: 'm_s1_bad1',
            text: 'Poem A keeps a dried plant in a book for forty years without losing it,',
            isComparative: false,
            feedback: 'Bring both poems into the opening clause rather than describing Poem A alone.',
          },
          {
            id: 'm_s1_bad2',
            text: 'People often keep souvenirs from vacations to help them remember things,',
            isComparative: false,
            feedback: 'Ground the thesis in the specific imagery of the two poems.',
          },
        ],
      },
      {
        id: 'm_slot_2',
        roleLabel: '2. Contrasting View of Time',
        promptHint: 'Contrast archival permanence with oceanic transformation.',
        options: [
          {
            id: 'm_s2_bad1',
            text: 'and both poets feel sad that they can never remember July clearly,',
            isComparative: false,
            feedback: 'Poem A’s speaker is comforted, believing one opened page restores the light unchanged.',
          },
          {
            id: 'm_s2_bad2',
            text: 'while Poem B happens on a beach where waves roll over broken bottles,',
            isComparative: false,
            feedback: 'Focus on the philosophical contrast, not just the setting.',
          },
          {
            id: 'm_s2_good',
            text: 'yet while Poem A’s enclosed rhymes trust careful curation to hold the past unchanged,',
            isComparative: true,
            feedback: 'Superb comparative hinge—connects Poem A’s envelope form to its archival faith.',
          },
        ],
      },
      {
        id: 'm_slot_3',
        roleLabel: '3. Divergent Resolution',
        promptHint: 'Synthesize Poem B’s fluid acceptance of altered memory.',
        options: [
          {
            id: 'm_s3_good',
            text: 'Poem B’s unrhymed cadence accepts that time inevitably smooths sharp truths into something new.',
            isComparative: true,
            feedback: 'Master Curator thesis—seamlessly weaves imagery, form, philosophy, and resolution!',
          },
          {
            id: 'm_s3_bad1',
            text: 'Poem B ends with the speaker walking away from the ocean with a stone.',
            isComparative: false,
            feedback: 'Go beyond plot summary—articulate the thematic insight of Poem B’s ending.',
          },
          {
            id: 'm_s3_bad2',
            text: 'both poems show that nature is very beautiful in every season.',
            isComparative: false,
            feedback: 'This misses the central debate over whether memory preserves or alters the past.',
          },
        ],
      },
    ],
    curatorPlaqueSummary:
      'Grand Anthology Complete! You unlocked the Amber Archive by revealing how a single green relic can symbolize either faithful preservation or bittersweet transformation.',
  },
];
