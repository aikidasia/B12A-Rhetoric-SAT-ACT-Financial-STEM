import type { RegionMeta, StoryPinData } from '../types';

export const REGIONS: RegionMeta[] = [
  {
    id: 'americas',
    name: 'The Americas',
    tapestryKey: 'tapestry_americas',
    tapestryTitle: 'Tapestry of Woven Memory',
    tapestrySubtitle: 'The Americas — Knotted Records & Rooted Diasporas',
    tapestryX: 0.275,
    tapestryY: 0.54,
    tapestryScale: 0.54,
    themeSummary: 'Indigenous record-keeping, colonial land shifts, and immigrant cultural endurance.',
    accentColor: 0xd98a36,
  },
  {
    id: 'europe',
    name: 'Europe',
    tapestryKey: 'tapestry_europe',
    tapestryTitle: 'Tapestry of Bells & Thresholds',
    tapestrySubtitle: 'Europe — Industrial Transitions & Borderland Kinship',
    tapestryX: 0.52,
    tapestryY: 0.23,
    tapestryScale: 0.44,
    themeSummary: 'Industrial labor dignity, shifting borders, and enduring folk hospitality.',
    accentColor: 0x4b6fa8,
  },
  {
    id: 'africa',
    name: 'Africa',
    tapestryKey: 'tapestry_africa',
    tapestryTitle: 'Tapestry of the Spoken Canopy',
    tapestrySubtitle: 'Africa — Oral Jurisprudence & Ceremonial Presence',
    tapestryX: 0.535,
    tapestryY: 0.65,
    tapestryScale: 0.50,
    themeSummary: 'Proverbial oral testimony under colonial rule and hospitality amid urban speed.',
    accentColor: 0x3b8c5a,
  },
  {
    id: 'asia',
    name: 'Asia',
    tapestryKey: 'tapestry_asia',
    tapestryTitle: 'Tapestry of Gold & Monsoon',
    tapestrySubtitle: 'Asia — Craftsmanship in Transition & Parted Thresholds',
    tapestryX: 0.77,
    tapestryY: 0.34,
    tapestryScale: 0.52,
    themeSummary: 'Artisan grace in an age of steam and poetic remembrance across newly drawn borders.',
    accentColor: 0xc2483b,
  },
];

export const STORIES: StoryPinData[] = [
  // ===================== AMERICAS =====================
  {
    id: 'americas_ledger',
    regionId: 'americas',
    title: 'The Salt-Glass Ledger',
    author: 'Marisol Valenzuela',
    era: '1894',
    setting: 'Andean Highlands',
    historicalForce: 'Colonialism & Oral Tradition',
    mapX: 0.30,
    mapY: 0.69,
    excerpt: [
      'When the railway surveyor spread his linen deed across the stone wall, the district clerk dipped a steel nib and pointed to the blank line beside Doña Cayetana’s name. "Just a cross, grandmother," he murmured, glancing at the impatient engineers. "A mark is all the tribunal needs to close the boundary."',
      'Cayetana did not touch the pen. From her shawl she drew a braided length of indigo alpaca cord knotted at seven uneven intervals, pressed its dampened fringe into the inkwell, and laid the dark cord straight across the surveyor’s margin.'
    ],
    pivotalMoment: 'Why does Cayetana lay the inked, knotted indigo cord across the deed instead of drawing an "X" with the clerk’s pen?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Knotted-Cord Record Keeping',
        body: 'Across the high Andes, elders preserved lineage, tribute, and pasture boundaries in knotted dyed cords long before paper deeds arrived. Each knot spacing encoded a specific terrace, irrigation turn, or ancestral agreement.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"A Mark Without Memory"',
        body: 'Highland villagers used the phrase "a mark without memory" for the hasty X forced onto illiterate tenants by outside clerks—a symbol that erased the history of how land was shared and tended.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: '1890s Highland Railway Enclosures',
        body: 'Late nineteenth-century mineral railways redrew communal pastures into private corridors. Paper tribunals often treated an "X" as full surrender of customary water and grazing rights.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'She is demonstrating that she cannot hold a steel pen and hopes the clerk will forgive her clumsiness.',
        isCorrect: false,
        consequenceTitle: 'The Dismissed Testimony',
        consequenceScene: 'Mistaking her gesture for helplessness, the clerk gently lifts the cord aside, wraps his fingers around her wrist, and guides her hand into a trembling "X." By autumn, the seven terraced pastures encoded in her knots are fenced off for coal depots.',
        curatorNote: 'Reading the cord as mere inability overlooks both the Andean knotted-cord archival tradition (Customs) and the villagers’ distrust of an "X" (Idioms).'
      },
      {
        id: 'b',
        text: 'She is asserting an older, precise archival record of communal boundaries rather than surrendering them to a blank "X."',
        isCorrect: true,
        insightTitle: 'Two Archives Collide',
        insightExplanation: 'By laying her seven-knotted cord directly across the surveyor’s ink, Cayetana refuses to let her community’s history be reduced to an illiterate "X." Her gesture places an Indigenous record system on equal footing with colonial paper law.'
      },
      {
        id: 'c',
        text: 'She is offering the indigo cord as a woven gift to bribe the railway engineers into sparing her home.',
        isCorrect: false,
        consequenceTitle: 'The Misread Tribute',
        consequenceScene: 'The chief engineer pockets the indigo cord with a polite nod, praising "local craft," and orders his crew to drive iron stakes straight through the upper canal at dawn.',
        curatorNote: 'Treating the cord as a decorative gift misses its historical function as a legal boundary record during the 1890s enclosures (Customs & Historical Shifts).'
      }
    ]
  },
  {
    id: 'americas_lemon',
    regionId: 'americas',
    title: 'Letters to the Lemon Tree',
    author: 'Mateo Cordero',
    era: '1958',
    setting: 'Chicago South Side',
    historicalForce: 'Migration & Cultural Memory',
    mapX: 0.24,
    mapY: 0.37,
    excerpt: [
      'On the eve of Tomás’s departure for the state college, snow rattled against the third-floor radiator. Abuela Inés knelt beside the cracked terracotta tub where a spindly dwarf lemon tree barely survived the Illinois winter, pressing three dull copper centavos deep into the potting soil.',
      '"We need every nickel for your bus fare, Abuela," Tomás whispered, embarrassed by the damp dirt on her knuckles. Inés did not look up. "The bus carries your coat," she answered softly. "The roots carry the address."'
    ],
    pivotalMoment: 'What does Abuela Inés mean by burying three copper coins beneath the potted lemon tree and saying, "The roots carry the address"?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Foundation Coins for a New Threshold',
        body: 'In many northern borderland towns, families buried old copper coins beneath a courtyard fruit tree so the household’s luck and lineage remained anchored whenever someone left to seek work far away.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"Carrying the Address"',
        body: 'Among mid-century migrant families, "keeping the address" meant more than a street number—it meant remembering who stood behind you so assimilation or distance would not sever your voice.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: 'Post-War Industrial Migration & First-Generation College',
        body: 'In the 1950s, families who migrated north to steel mills and rail yards often saw their children enter universities where home languages and rural customs felt out of place.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'She is hiding emergency pocket money in the soil because she does not trust banks in Chicago.',
        isCorrect: false,
        consequenceTitle: 'The Dug-Up Blessing',
        consequenceScene: 'Thinking she has hidden spare change for his trip, Tomás quietly digs the three pennies back out before dawn and leaves a note promising to repay her. When Inés finds the disturbed soil, she sighs and closes the curtains against the snow.',
        curatorNote: 'Reading the coins as literal savings ignores the borderland household custom of anchoring a traveler’s return through buried foundation coins (Customs).'
      },
      {
        id: 'b',
        text: 'She is scolding Tomás for leaving the family apartment and insisting he stay in the factory neighborhood.',
        isCorrect: false,
        consequenceTitle: 'The Unspoken Rift',
        consequenceScene: 'Believing his grandmother resents his scholarship, Tomás leaves his winter coat in the hall and boards the greyhound without embracing her, convinced he must choose between education and family.',
        curatorNote: 'Her words do not oppose his departure; they affirm that his family’s roots will steady him as a first-generation student far from home (Idioms & Historical Shifts).'
      },
      {
        id: 'c',
        text: 'She is performing a quiet blessing of belonging—anchoring his heritage so he can step into a new world without losing where he comes from.',
        isCorrect: true,
        insightTitle: 'Roots That Travel',
        insightExplanation: 'Even in a cramped winter apartment, Inés adapts a courtyard blessing to a terracotta pot. She reassures Tomás that moving forward into university does not erase his family’s soil—it carries their address with him.'
      }
    ]
  },

  // ===================== EUROPE =====================
  {
    id: 'europe_almanac',
    regionId: 'europe',
    title: "The Chimney-Sweep's Almanac",
    author: 'Henrik Lindholm',
    era: '1884',
    setting: 'Northern Industrial Port',
    historicalForce: 'Modernization & Class Shift',
    mapX: 0.485,
    mapY: 0.28,
    excerpt: [
      'When the ironworks syndicate installed the new steam whistle, the foreman sent word that old Master Bregman’s daughter should hand over the brass key to the clock-tower belfry at noon. The entire wharf expected Astrid to march straight to the counting-house.',
      'Instead, as midnight struck, Astrid walked alone through the fog, laid the heavy brass key on the worn limestone step of the parish almshouse, and rang the single small handbell once before walking home.'
    ],
    pivotalMoment: 'Why does Astrid leave the belfry key on the parish almshouse step at midnight instead of handing it to the syndicate foreman?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'The Parish Bell as Shared Time',
        body: 'Before factory whistles, northern port towns relied on the parish clock-tower bell—rung by an appointed guild keeper—to mark tides, market hours, and rest days for all citizens alike.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"Returning the Key to the Stone"',
        body: 'Guild artisans said "return the key to the stone" when resigning a civic trust: it signified that the office belonged to the whole town, never to a private merchant.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: 'Clock Time vs. Factory Whistle Time',
        body: 'In the 1880s, industrial syndicates replaced communal town bells with loud steam whistles synchronized strictly to factory shift quotas, stripping workers of shared civic rhythms.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'She is asserting that the town’s time belonged to the whole community—not to the private syndicate replacing it with a steam whistle.',
        isCorrect: true,
        insightTitle: 'A Civic Trust, Not Private Property',
        insightExplanation: 'By returning the key to the parish stone and sounding one final bell, Astrid honors the guild tradition that civic time belongs to the public—quietly protesting the syndicate’s claim over workers’ hours.'
      },
      {
        id: 'b',
        text: 'She is too intimidated by the foreman to face him in daylight and hides the key where no one will blame her.',
        isCorrect: false,
        consequenceTitle: 'The Rumor of Cowardice',
        consequenceScene: 'Assuming Astrid fled in fear, the foreman mocks her father’s guild at the morning muster and melts down the belfry chimes for scrap iron before the harbor workers can protest.',
        curatorNote: 'Calling her act timid misses the deliberate public meaning of "returning the key to the stone" in northern guild custom (Customs & Idioms).'
      },
      {
        id: 'c',
        text: 'She is donating the brass key to the almshouse so the residents can sell it for firewood.',
        isCorrect: false,
        consequenceTitle: 'The Misplaced Charity',
        consequenceScene: 'The puzzled almshouse warden locks the key in the pantry beside donated pewter spoons, never realizing Astrid was invoking the parish’s ancient stewardship over the town clock.',
        curatorNote: 'The almshouse step is a symbolic civic threshold, not a pawnshop drop—the gesture defends communal time against industrial control (Historical Shifts).'
      }
    ]
  },
  {
    id: 'europe_threshold',
    regionId: 'europe',
    title: 'Salt on the Threshold',
    author: 'Elena Dragomirova',
    era: '1922',
    setting: 'Carpathian Border Town',
    historicalForce: 'Migration & Oral Tradition',
    mapX: 0.555,
    mapY: 0.33,
    excerpt: [
      'The new frontier posts stood three miles east of the bakery, painted in fresh stripes that none of the grandmothers recognized. When a dust-coated traveler stepped inside and asked for rye bread in the soft mountain cadence of the upper valley, Toma’s hands paused over the scales.',
      'The traveler laid two new silver coins on the counter. Toma pushed the coins gently back across the oak board, tore a pinch of coarse salt onto a warm loaf, and wrapped it in a braided linen cloth.'
    ],
    pivotalMoment: 'Why does Toma push the traveler’s silver coins back and wrap the salted loaf in braided linen?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Bread, Salt, and Braided Linen',
        body: 'In Carpathian mountain villages, offering bread topped with salt in woven linen was the oldest sign of kinship and safe passage—never a commercial transaction.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"Silver Draws a Border"',
        body: 'A local saying warned that "taking coin from a kinsman turns a neighbor into a foreigner," especially when families were suddenly separated by shifting treaties.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: 'Post-1918 Redrawn Frontiers',
        body: 'After the First World War, newly drawn European borders split valleys that had shared markets, dialects, and marriages for centuries, turning everyday travel into foreign crossing.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'He rejects the new currency as worthless because he only accepts pre-war imperial banknotes.',
        isCorrect: false,
        consequenceTitle: 'The Cold Counter',
        consequenceScene: 'Thinking the baker scorns his money, the traveler flushes with shame, leaves the bread untouched on the counter, and walks back into the freezing rain without another word.',
        curatorNote: 'Toma is not rejecting currency value—he is refusing to treat a fellow valley speaker as a foreign customer (Idioms & Historical Shifts).'
      },
      {
        id: 'b',
        text: 'He is honoring the traveler as kin across a newly drawn border, refusing to let money turn a shared valley into a foreign transaction.',
        isCorrect: true,
        insightTitle: 'Kinship Beyond the Frontier Posts',
        insightExplanation: 'Hearing the upper-valley dialect, Toma invokes the mountain custom of bread, salt, and linen. Returning the silver declares that political border posts cannot erase centuries of neighborly belonging.'
      },
      {
        id: 'c',
        text: 'He suspects the traveler is a border inspector and offers a free loaf to avoid a tax audit.',
        isCorrect: false,
        consequenceTitle: 'The Suspicious Silence',
        consequenceScene: 'Sensing guarded flattery rather than welcome, the traveler stiffens, drops double the coin onto the floorboards, and vows never to speak his home dialect in town again.',
        curatorNote: 'Bread and salt in braided linen is an emblem of sacred mountain kinship, not nervous bribery (Customs).'
      }
    ]
  },

  // ===================== AFRICA =====================
  {
    id: 'africa_baobab',
    regionId: 'africa',
    title: "The Baobab's Two Shadows",
    author: 'Kwame Mensah-Boadi',
    era: '1954',
    setting: 'West African Coastal Town',
    historicalForce: 'Colonialism & Oral Tradition',
    mapX: 0.455,
    mapY: 0.505,
    excerpt: [
      'The district magistrate tapped his brass pencil on the mahogany bench. "Elder Osei, a simple yes or no will suffice. Did your grandfather’s house grant the trading company permanent title to the northern palm grove?"',
      'Osei adjusted the fold of his indigo cloth over his left shoulder and looked calmly around the crowded veranda. "Magistrate," he replied evenly, "a man who lends his talking drum for a festival does not wake up to find the drummer claiming the forest that grew the wood."'
    ],
    pivotalMoment: 'Why does Elder Osei answer the magistrate’s yes-or-no question with a proverb about a borrowed talking drum?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Land Stewardship vs. Permanent Sale',
        body: 'In many West African customary courts, land was held in sacred trust for ancestors and future generations. Outsiders could be granted seasonal harvesting rights, never permanent ownership of the soil itself.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: 'Proverbial Jurisprudence',
        body: 'Among coastal elders, answering a weighty dispute with a proverb is the highest form of precision—it frames the moral logic for the entire community listening, rather than reducing truth to a trap.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: '1950s Colonial District Tribunals',
        body: 'Late-colonial courts demanded binary "yes/no" answers modeled on European freehold property law, which often misrepresented temporary hospitality agreements as permanent land transfers.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'He is stalling for time because he has forgotten what his grandfather agreed to decades earlier.',
        isCorrect: false,
        consequenceTitle: 'The Stricken Record',
        consequenceScene: 'Impatient with what he calls "evasive storytelling," the magistrate instructs the clerk to record Osei’s silence as "no objection," awarding the palm grove to the trading company by default.',
        curatorNote: 'In West African oral jurisprudence, a proverb is not evasion—it is a sharp legal distinction between temporary use and permanent ownership (Idioms & Customs).'
      },
      {
        id: 'b',
        text: 'He is precisely distinguishing temporary harvest permission from permanent ownership, refusing a yes/no trap built on foreign property law.',
        isCorrect: true,
        insightTitle: 'The Precision of the Proverb',
        insightExplanation: 'Osei’s proverb dismantles the magistrate’s binary question: lending a drum for a festival mirrors granting seasonal palm rights—it never meant surrendering the living forest itself.'
      },
      {
        id: 'c',
        text: 'He is accusing the trading company of stealing ceremonial drums from the village square.',
        isCorrect: false,
        consequenceTitle: 'The Literal Mistake',
        consequenceScene: 'The court interpreter translates the proverb literally as a theft complaint; the bewildered magistrate dismisses the testimony as unrelated to the land deed.',
        curatorNote: 'Reading the talking drum literally misses how proverbial metaphor encodes customary law in public hearings (Idioms & Historical Shifts).'
      }
    ]
  },
  {
    id: 'africa_kettle',
    regionId: 'africa',
    title: 'The Brass Kettle of Harar',
    author: 'Selamawit Tesfaye',
    era: '1971',
    setting: 'Horn of Africa Market City',
    historicalForce: 'Modernization & Hospitality Customs',
    mapX: 0.595,
    mapY: 0.575,
    excerpt: [
      'Between two shifts at the municipal telegraph office, Mekdes hurried into her flat and poured steaming black tea from a porcelain pot in under five minutes. "Forgive me, Uncle Dawit," she said, checking her wristwatch. "With the new wire schedules, there is no time to roast beans on charcoal."',
      'Uncle Dawit lifted the warm porcelain cup, inhaled its scent respectfully, and gently set it back on the saucer untouched. "Keep your watch on the table, niece," he murmured. "I did not walk across the old wall because I was thirsty."'
    ],
    pivotalMoment: 'Why does Uncle Dawit set the untouched teacup down and say he did not walk across the city because he was thirsty?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'The Three-Round Coffee Ceremony',
        body: 'In Horn of Africa households, washing, roasting, and brewing coffee over glowing charcoal is an unhurried ritual of blessing and conversation—its purpose is shared presence, not caffeine.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"Not for Thirst Alone"',
        body: 'Saying "I did not come for thirst" gently reminds a host that the true gift of a visit is unhurried attention and fellowship rather than swift refreshment.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: '1970s Urban Clockwork & Telegraph Shifts',
        body: 'As young urban professionals entered strict salaried timetables in telecommunications and offices, generational tension emerged between industrial punctuality and ceremonial family time.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'He dislikes black tea and is offended that Mekdes did not buy expensive imported coffee beans.',
        isCorrect: false,
        consequenceTitle: 'The Wasted Errand',
        consequenceScene: 'Stung by what she thinks is picky criticism, Mekdes rushes down to the corner shop to buy an expensive tin of instant coffee, spending the last fifteen minutes of his visit away from the room.',
        curatorNote: 'Dawit’s quiet gesture is not about beverage preference—it is about the gift of unhurried presence embodied by the coffee ceremony (Customs & Idioms).'
      },
      {
        id: 'b',
        text: 'He is gently reminding her that he came for unhurried connection—not quick refreshment—highlighting the tension between urban schedules and hospitality.',
        isCorrect: true,
        insightTitle: 'Presence Over Speed',
        insightExplanation: 'Uncle Dawit’s tender remark reframes hospitality: he does not scold her job, but reminds her that the coffee ceremony was always about pausing the clock to truly see one another.'
      },
      {
        id: 'c',
        text: 'He is warning her that the telegraph office will dismiss her if she takes a break with relatives.',
        isCorrect: false,
        consequenceTitle: 'The Hurried Farewell',
        consequenceScene: 'Mistaking his calm words for a warning about her supervisor, Mekdes grabs her satchel and hurries back to the telegraph desk ten minutes early, leaving her uncle alone with two cooling cups.',
        curatorNote: 'When Dawit says "keep your watch on the table," he is inviting her to pause industrial urgency, not hurry back to it (Historical Shifts).'
      }
    ]
  },

  // ===================== ASIA =====================
  {
    id: 'asia_kintsugi',
    regionId: 'asia',
    title: 'The Kintsugi Ferryman',
    author: 'Haruka Fujimoto',
    era: '1908',
    setting: 'Inland Sea Port',
    historicalForce: 'Modernization & Craft Tradition',
    mapX: 0.855,
    mapY: 0.38,
    excerpt: [
      'On the morning the iron steam-ferry sounded its horn across the strait, old wooden boatwright Kenzo closed his cedar boathouse for the last time. His rival, the young steam-company clerk who had once dropped a stoneware tea bowl on the pier, braced for bitter words.',
      'Instead, Kenzo placed the clerk’s mended bowl on the shiny brass ticket counter—its jagged fracture now traced in luminous powdered gold—bowed once, and walked toward the cedar hills.'
    ],
    pivotalMoment: 'Why does Kenzo mend his rival’s broken tea bowl with gold lacquer and leave it on the new steam-ferry counter?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Kintsugi — Honoring the Fracture',
        body: 'In traditional Japanese lacquerware repair (kintsugi), artisans join shattered pottery with tree sap dusted in gold, treating breakage and history as part of an object’s dignity rather than a flaw to hide.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"A Seam That Holds Water"',
        body: 'Coastal boatwrights praised a vessel whose repaired planks stayed watertight—a metaphor for carrying past craft gracefully into a changed future without bitterness.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: 'Meiji-Era Steam Transit & Artisan Guilds',
        body: 'Around 1900, iron steam ferries rapidly replaced hand-built wooden skiffs across Japan’s Inland Sea, forcing master craftspeople to decide how their ethos would endure in an industrial era.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'He is honoring the passage from hand-built skiffs to steam ferries—showing that disruption and craft can be joined with grace rather than resentment.',
        isCorrect: true,
        insightTitle: 'Gold Along the Seam of Change',
        insightExplanation: 'Through kintsugi, Kenzo transforms a symbol of rivalry and rupture into an heirloom of continuity. He accepts the steam era without erasing the dignity of the artisan hands that came before.'
      },
      {
        id: 'b',
        text: 'He is subtly shaming the young clerk by pointing out his clumsiness in front of the ferry passengers.',
        isCorrect: false,
        consequenceTitle: 'The Hidden Bowl',
        consequenceScene: 'Embarrassed by the bright gold seam, the young clerk sweeps the bowl into a drawer under the ticket ledger, assuming the old boatwright meant to mock his youth and haste.',
        curatorNote: 'Kintsugi never highlights a crack to shame—it elevates repair as a gesture of respect and continuity (Customs).'
      },
      {
        id: 'c',
        text: 'He is advertising his lacquer-repair skills because he hopes the steam company will hire him as a painter.',
        isCorrect: false,
        consequenceTitle: 'The Misplaced Offer',
        consequenceScene: 'The clerk runs after Kenzo waving a brass maintenance contract, completely missing the quiet farewell of a master craftsman closing his boathouse with dignity.',
        curatorNote: 'Kenzo walks away into the cedar hills; his gift is an artistic blessing on the new era, not a job application (Historical Shifts & Idioms).'
      }
    ]
  },
  {
    id: 'asia_monsoon',
    regionId: 'asia',
    title: 'Monsoon Over the Courtyard',
    author: 'Ananya Deshmukh',
    era: '1946',
    setting: 'Bengal Delta Town',
    historicalForce: 'Colonialism & Migration',
    mapX: 0.71,
    mapY: 0.48,
    excerpt: [
      'Before the dawn river steamer carried her family west across the newly announced partition line, seventeen-year-old Meera paused beside the mossy courtyard well. The neighbors who would remain watched quietly from the veranda.',
      'Slipping a fresh spray of mango leaves and three folded sheets of her monsoon poems into a cotton cord, Meera tied the bundle high on the well’s iron pulley, just out of reach of the rising rainwater.'
    ],
    pivotalMoment: 'Why does Meera tie fresh mango leaves and her unmailed poems to the courtyard well’s iron pulley before departing?',
    dossiers: [
      {
        category: 'customs',
        label: 'Customs',
        title: 'Mango Leaves at Thresholds of Blessing',
        body: 'In Bengal and across South Asia, fresh mango leaves are strung over doorways and wells to invoke abundance, goodwill, and peaceful welcome for whoever enters next.'
      },
      {
        category: 'idioms',
        label: 'Idioms',
        title: '"Leaving Water Sweet"',
        body: 'A delta proverb counsels departing households to "leave the well water sweet"—meaning to part with grace so shared memory is not poisoned by political grief.'
      },
      {
        category: 'historical_shifts',
        label: 'Historical Shifts',
        title: 'Late-1940s Colonial Partition & Displacement',
        body: 'As colonial rule ended in the late 1940s, hastily drawn partition borders uprooted millions of families who had shared courtyards, festivals, and river towns for generations.'
      }
    ],
    choices: [
      {
        id: 'a',
        text: 'She is leaving a blessing of goodwill and shared memory for the neighbors and future families who will draw water from the courtyard.',
        isCorrect: true,
        insightTitle: 'Keeping the Well Water Sweet',
        insightExplanation: 'By pairing festive mango leaves with her monsoon verses on the shared well, Meera refuses to let partition turn a beloved courtyard into bitterness. Her poems remain a quiet bridge of belonging.'
      },
      {
        id: 'b',
        text: 'She is abandoning her poetry forever because she believes literature has no use during political upheaval.',
        isCorrect: false,
        consequenceTitle: 'The Unread Pages',
        consequenceScene: 'Assuming Meera discarded old school drafts in despair, the caretaker nearly tosses the damp bundle onto the compost heap before noticing the fresh mango leaves bound around the cord.',
        curatorNote: 'Tying the poems alongside auspicious mango leaves high above the floodwater shows reverence and blessing, not abandonment (Customs & Idioms).'
      },
      {
        id: 'c',
        text: 'She is marking the well as her family’s private property so no new tenants will dare use it.',
        isCorrect: false,
        consequenceTitle: 'The Guarded Courtyard',
        consequenceScene: 'Fearing a territorial warning, the neighbors draw water from the distant canal for a week, missing the tender farewell Meera wrote for them inside the cotton fold.',
        curatorNote: 'Mango leaves symbolize welcome and shared abundance—the exact opposite of an exclusionary claim during partition (Customs & Historical Shifts).'
      }
    ]
  }
];

export function getStoriesByRegion(regionId: string): StoryPinData[] {
  return STORIES.filter((s) => s.regionId === regionId);
}

export function getStoryById(storyId: string): StoryPinData | undefined {
  return STORIES.find((s) => s.id === storyId);
}

export function getRegionById(regionId: string): RegionMeta | undefined {
  return REGIONS.find((r) => r.id === regionId);
}
