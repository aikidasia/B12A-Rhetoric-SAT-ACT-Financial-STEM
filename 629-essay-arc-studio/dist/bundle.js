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

  // src/data/drafts.ts
  var ESSAY_DRAFTS = [
    {
      id: "robotics-soldering",
      title: "The 3 AM Soldering Iron",
      studentName: "Maya Chen",
      topicTag: "Robotics & Failure",
      promptCue: "Anchor the essay in the midnight wiring failure instead of listing club titles.",
      baseRadar: {
        voice: 38,
        specificity: 30,
        turningPoint: 34,
        reflection: 32,
        arc: 36
      },
      paragraphs: [
        {
          id: "rob-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Resume-recap boast \u2014 replace with a concrete sensory moment.",
          initialArcLevel: 26,
          initialText: "Since freshman year, I have always been a natural leader and passionate STEM student who overcame many difficult challenges as Captain of the Robotics Club.",
          choices: [
            {
              id: "rob-1-strong",
              quality: "strong",
              label: "Grounded Scene",
              text: "At 2:47 a.m., the smell of scorched rosin meant I had just fried our drivetrain board nine hours before regional inspection.",
              marginNote: "Vivid sensory hook \u2014 drops us straight into the stakes!",
              mentorFeedback: "Specific timestamp and sensory detail immediately establish voice.",
              radarDelta: { voice: 18, specificity: 22, turningPoint: 10, arc: 16 },
              arcLift: 84
            },
            {
              id: "rob-1-tell",
              quality: "tell_heavy",
              label: "Dramatic Summary",
              text: "Nothing in my entire high school career could have prepared my trembling soul for the catastrophic engineering crisis that struck that fateful night.",
              marginNote: "Overwritten melodrama \u2014 tell-heavy.",
              mentorFeedback: "Melodramatic adjectives tell us it was intense instead of showing the scene.",
              radarDelta: { voice: 4, specificity: 4, arc: 6 },
              arcLift: 46
            },
            {
              id: "rob-1-cliche",
              quality: "cliche",
              label: "Abstract Resume",
              text: "Being Robotics Captain taught me that true leaders never give up, no matter how tough the competition becomes.",
              marginNote: "Clich\xE9 slogan \u2014 sounds like a brochure.",
              mentorFeedback: "Generic platitude; admissions readers see this sentence hundreds of times.",
              radarDelta: { voice: -4, specificity: -4 },
              arcLift: 22
            }
          ]
        },
        {
          id: "rob-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Vague summary of teamwork \u2014 zoom in on one decisive turning point.",
          initialArcLevel: 28,
          initialText: "When our robot broke, I worked very hard with my teammates to fix the problem and we all collaborated effectively under pressure to make it work.",
          choices: [
            {
              id: "rob-2-cliche",
              quality: "cliche",
              label: "Generic Teamwork",
              text: "I rallied the team with positive energy and reminded everyone that teamwork makes the dream work until morning.",
              marginNote: "Resume buzzwords \u2014 no concrete action.",
              mentorFeedback: "Lacks specific visual action; who did what in the room?",
              radarDelta: { turningPoint: -4, specificity: -4 },
              arcLift: 24
            },
            {
              id: "rob-2-strong",
              quality: "strong",
              label: "Turning-Point Moment",
              text: "My blistered thumb hovered over the spare board until Priya, a freshman I had barely let touch a wrench, slid a hand-drawn wiring bypass across the bench. For the first time all season, I put down the iron and listened.",
              marginNote: "Breakthrough pivot \u2014 letting go of control!",
              mentorFeedback: 'A single physical gesture ("put down the iron") anchors the emotional turn.',
              radarDelta: { voice: 16, specificity: 20, turningPoint: 28, reflection: 10, arc: 20 },
              arcLift: 96
            },
            {
              id: "rob-2-tell",
              quality: "tell_heavy",
              label: "Telling the Lesson",
              text: "In that earth-shattering moment, I suddenly realized I had been controlling too much and immediately became a humble listener.",
              marginNote: "Instant epiphany \u2014 unearned shift.",
              mentorFeedback: "Announcing a sudden realization skips the actual human moment that caused it.",
              radarDelta: { turningPoint: 8, reflection: 4, arc: 6 },
              arcLift: 50
            }
          ]
        },
        {
          id: "rob-3",
          role: "Reflection & Growth",
          needsRevision: false,
          diagnosisHint: "Already grounded and reflective.",
          initialMarginNote: "Model anchor \u2014 strong concrete reflection.",
          initialArcLevel: 82,
          initialText: "Our patched chassis limped into eleventh place, two spots short of finals. Yet watching Priya explain her bypass circuit to the judges felt sharper than any trophy I had chased alone.",
          choices: []
        },
        {
          id: "rob-4",
          role: "Closing Insight",
          needsRevision: true,
          diagnosisHint: "Clich\xE9 wrap-up \u2014 earn a quieter, specific closing insight.",
          initialArcLevel: 25,
          initialText: "In conclusion, this unforgettable experience taught me leadership, resilience, and perseverance that will help me succeed in college and beyond.",
          choices: [
            {
              id: "rob-4-tell",
              quality: "tell_heavy",
              label: "Grandiose Promise",
              text: "Armed with these invaluable life lessons, I am ready to revolutionize engineering teams on your campus and change the world.",
              marginNote: "Overblown sales pitch.",
              mentorFeedback: "Keep the ending grounded in your real voice rather than a grand pledge.",
              radarDelta: { reflection: 4, arc: 5 },
              arcLift: 48
            },
            {
              id: "rob-4-cliche",
              quality: "cliche",
              label: "Five-Paragraph Summary",
              text: "Overall, robotics proved that failure is simply a stepping stone to success for any determined student.",
              marginNote: "Fortune-cookie clich\xE9.",
              mentorFeedback: "Avoid summarizing the moral like a motivational poster.",
              radarDelta: { reflection: -5, voice: -4 },
              arcLift: 20
            },
            {
              id: "rob-4-strong",
              quality: "strong",
              label: "Earned Closing Image",
              text: "I still keep that scorched board taped above my desk\u2014not as proof that I survived a late night, but as a reminder that the smartest circuit in the room is rarely the one I wire alone.",
              marginNote: "Callback image + earned insight!",
              mentorFeedback: "Callbacks to the scorched board close the narrative arc with quiet authority.",
              radarDelta: { voice: 16, specificity: 14, turningPoint: 12, reflection: 30, arc: 22 },
              arcLift: 92
            }
          ]
        }
      ]
    },
    {
      id: "grandmothers-kitchen",
      title: "Cardamom & Chipped Enamel",
      studentName: "Arjun Patel",
      topicTag: "Family & Heritage",
      promptCue: 'Move past generic "food brings us together" into a specific moment of translation.',
      baseRadar: {
        voice: 36,
        specificity: 32,
        turningPoint: 30,
        reflection: 30,
        arc: 34
      },
      paragraphs: [
        {
          id: "kit-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Broad cultural clich\xE9 \u2014 ground us in the kitchen with sensory detail.",
          initialArcLevel: 24,
          initialText: "Food has always been the heart of my culture and brings my family closer together every single holiday in a truly special way.",
          choices: [
            {
              id: "kit-1-strong",
              quality: "strong",
              label: "Sensory Anchor",
              text: "Dadi measures cardamom in the hollow of her palm, tapping the chipped enamel pot twice when the milk smells faintly of toasted sugar.",
              marginNote: "Tactile & aromatic \u2014 unmistakable voice!",
              mentorFeedback: 'Specific physical habits ("tapping the chipped enamel pot") beat generalities.',
              radarDelta: { voice: 20, specificity: 24, turningPoint: 10, arc: 16 },
              arcLift: 85
            },
            {
              id: "kit-1-cliche",
              quality: "cliche",
              label: "Textbook Generalization",
              text: "Throughout human history, cooking has united generations across language barriers and preserved cherished traditions.",
              marginNote: "Encyclopedia opener \u2014 zero personal voice.",
              mentorFeedback: 'Skip "throughout human history"\u2014start in your own kitchen.',
              radarDelta: { voice: -6, specificity: -4 },
              arcLift: 18
            },
            {
              id: "kit-1-tell",
              quality: "tell_heavy",
              label: "Overstated Emotion",
              text: "Every moment I spend in my grandmother\u2019s sacred kitchen fills my heart with overwhelming gratitude and deep ancestral pride.",
              marginNote: "Tells feelings without showing why.",
              mentorFeedback: 'Let the details evoke warmth instead of declaring "overwhelming gratitude."',
              radarDelta: { voice: 4, reflection: 4, arc: 4 },
              arcLift: 44
            }
          ]
        },
        {
          id: "kit-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Tells about a language gap \u2014 show the exact turning-point exchange.",
          initialArcLevel: 28,
          initialText: "Because my Gujarati was not very fluent, it was hard to communicate with her sometimes, so I decided to write down her recipes to preserve our heritage.",
          choices: [
            {
              id: "kit-2-tell",
              quality: "tell_heavy",
              label: "Summary of Effort",
              text: "I bravely took out a notebook and worked tirelessly every weekend to bridge the communication barrier between our two worlds.",
              marginNote: "Summarized montage \u2014 missing a scene.",
              mentorFeedback: 'Zoom in on one afternoon rather than summarizing "every weekend."',
              radarDelta: { turningPoint: 6, specificity: 6, arc: 6 },
              arcLift: 48
            },
            {
              id: "kit-2-strong",
              quality: "strong",
              label: "Concrete Turning Point",
              text: 'When I asked for exact teaspoons, Dadi laughed, closed my lined notebook, and guided my wrist over the simmering ginger until my fingers learned the pause before a boil. Instead of numbers, I sketched steam curls and wrote "until the windows fog."',
              marginNote: "Rich turning point \u2014 translating by senses!",
              mentorFeedback: "Showing her close the notebook creates a vivid, memorable narrative pivot.",
              radarDelta: { voice: 16, specificity: 22, turningPoint: 30, reflection: 12, arc: 22 },
              arcLift: 95
            },
            {
              id: "kit-2-cliche",
              quality: "cliche",
              label: "Flat Explanation",
              text: "I quickly discovered that cooking is a universal language that does not require words to understand.",
              marginNote: "Clich\xE9 aphorism.",
              mentorFeedback: '"Universal language" is a worn phrase\u2014show how you communicated instead.',
              radarDelta: { turningPoint: -4, voice: -4 },
              arcLift: 22
            }
          ]
        },
        {
          id: "kit-3",
          role: "Reflection & Growth",
          needsRevision: true,
          diagnosisHint: "Generic takeaway \u2014 connect the recipe notation to how you think today.",
          initialArcLevel: 30,
          initialText: "This project made me appreciate my roots more and taught me to be patient and observant in all aspects of my life.",
          choices: [
            {
              id: "kit-3-cliche",
              quality: "cliche",
              label: "Vague Moral",
              text: "I now cherish every moment with my elders because family traditions are priceless treasures.",
              marginNote: "Greeting-card phrasing.",
              mentorFeedback: "Too generic; tie your insight to the specific way you learned to observe.",
              radarDelta: { reflection: -4, voice: -4 },
              arcLift: 24
            },
            {
              id: "kit-3-tell",
              quality: "tell_heavy",
              label: "Abstract Realization",
              text: "I realized that precision is not always found in textbooks, and that wisdom comes in many unexpected forms.",
              marginNote: "True idea, but still abstract.",
              mentorFeedback: "Good kernel of insight, but ground it in a concrete area of your life.",
              radarDelta: { reflection: 10, arc: 8 },
              arcLift: 56
            },
            {
              id: "kit-3-strong",
              quality: "strong",
              label: "Earned Connection",
              text: "Translating Dadi\u2019s instincts reshaped how I approach chemistry lab, too: data tables matter, yet the real clue is often the faint shift in color or scent before the equation catches up.",
              marginNote: "Unexpected bridge \u2014 links kitchen to intellect!",
              mentorFeedback: "Connecting sensory observation to lab work shows authentic intellectual growth.",
              radarDelta: { voice: 16, specificity: 14, turningPoint: 12, reflection: 28, arc: 20 },
              arcLift: 90
            }
          ]
        },
        {
          id: "kit-4",
          role: "Closing Insight",
          needsRevision: false,
          diagnosisHint: "Strong grounded closing image.",
          initialMarginNote: "Model anchor \u2014 quiet, resonant ending.",
          initialArcLevel: 88,
          initialText: "Twelve stained index cards now live inside my backpack\u2014half Gujarati verbs, half margin sketches\u2014reminding me that fluency begins the moment you stop demanding a neat translation.",
          choices: []
        }
      ]
    },
    {
      id: "night-shift-bakery",
      title: "Flour Dust at 4:45 AM",
      studentName: "Elena Morales",
      topicTag: "Work & Responsibility",
      promptCue: 'Replace "hard work pays off" clich\xE9s with the texture of pre-dawn bakery labor.',
      baseRadar: {
        voice: 34,
        specificity: 30,
        turningPoint: 32,
        reflection: 30,
        arc: 32
      },
      paragraphs: [
        {
          id: "bak-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Generic work-ethic claim \u2014 open inside the 4:45 AM bakery.",
          initialArcLevel: 24,
          initialText: "Working a part-time job while maintaining straight A\u2019s taught me time management, discipline, and the true value of hard work.",
          choices: [
            {
              id: "bak-1-strong",
              quality: "strong",
              label: "In-the-Moment Hook",
              text: "Before the streetlights click off on Cedar Avenue, my sneakers leave pale flour footprints between the proofing rack and the cast-iron deck oven.",
              marginNote: "Immediate atmosphere & place!",
              mentorFeedback: "Sensory imagery grounds the reader in your pre-dawn world immediately.",
              radarDelta: { voice: 18, specificity: 22, turningPoint: 10, arc: 16 },
              arcLift: 84
            },
            {
              id: "bak-1-tell",
              quality: "tell_heavy",
              label: "Dramatic Struggle",
              text: "Waking up in the freezing dark every morning was the ultimate test of my willpower and determination.",
              marginNote: "Telling us you have willpower.",
              mentorFeedback: "Show the pre-dawn routine instead of scoring your own willpower.",
              radarDelta: { voice: 4, specificity: 4, arc: 5 },
              arcLift: 44
            },
            {
              id: "bak-1-cliche",
              quality: "cliche",
              label: "Resume Bullet",
              text: "As a dedicated bakery assistant for two years, I balanced 20 weekly hours with AP coursework.",
              marginNote: "Belongs in the Activities list, not the essay.",
              mentorFeedback: "Admissions already sees your hours on the application\u2014give them the human story.",
              radarDelta: { voice: -6, specificity: -2 },
              arcLift: 20
            }
          ]
        },
        {
          id: "bak-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Skims over a mistake \u2014 dramatize the ruined sourdough batch.",
          initialArcLevel: 26,
          initialText: "One busy Saturday I accidentally messed up a large order of bread, felt terrible about it, and vowed to pay closer attention to detail from then on.",
          choices: [
            {
              id: "bak-2-cliche",
              quality: "cliche",
              label: "Surface Apology",
              text: "Mistakes happen to everyone, and I learned that owning up to errors is the mark of true maturity.",
              marginNote: "Abstract truism \u2014 no scene.",
              mentorFeedback: "What actually happened to the loaves? Give us the concrete stakes.",
              radarDelta: { turningPoint: -5, specificity: -4 },
              arcLift: 20
            },
            {
              id: "bak-2-strong",
              quality: "strong",
              label: "Specific Turning Point",
              text: "When I pulled eighteen flat, dense sourdough boules from the deck\u2014I had misread the humid rain and over-proofed the rack\u2014I reached for the trash bin. Mr. Alvarez stopped my elbow, sliced one warm heel, and turned the whole batch into garlic croutons for the soup kitchen next door.",
              marginNote: "Memorable pivot \u2014 salvage over shame!",
              mentorFeedback: "Specific details (18 boules, humid rain, garlic croutons) make the lesson earned.",
              radarDelta: { voice: 16, specificity: 22, turningPoint: 28, reflection: 12, arc: 22 },
              arcLift: 96
            },
            {
              id: "bak-2-tell",
              quality: "tell_heavy",
              label: "Hasty Summary",
              text: "Seeing the ruined bread devastated me, yet my boss showed incredible kindness and taught me how to turn lemons into lemonade.",
              marginNote: "Clich\xE9 idiom + summary.",
              mentorFeedback: 'Replace "lemons into lemonade" with what Mr. Alvarez actually did.',
              radarDelta: { turningPoint: 6, arc: 6 },
              arcLift: 46
            }
          ]
        },
        {
          id: "bak-3",
          role: "Reflection & Growth",
          needsRevision: false,
          diagnosisHint: "Strong earned reflection.",
          initialMarginNote: "Model anchor \u2014 nuanced self-awareness.",
          initialArcLevel: 84,
          initialText: "I used to equate competence with never letting anyone see a cracked crust. Watching a ruined batch feed thirty neighbors broke my habit of treating every flaw as a verdict.",
          choices: []
        },
        {
          id: "bak-4",
          role: "Closing Insight",
          needsRevision: true,
          diagnosisHint: "Generic ending \u2014 close with a grounded, forward-looking image.",
          initialArcLevel: 26,
          initialText: "Because of my bakery job, I know I have the grit and perseverance to achieve all of my future goals in college.",
          choices: [
            {
              id: "bak-4-tell",
              quality: "tell_heavy",
              label: "Big Claim",
              text: "I will carry this tireless work ethic into every lecture hall and laboratory, never settling for anything less than excellence.",
              marginNote: "Sounds like a cover letter.",
              mentorFeedback: "Stay in your personal voice instead of shifting into cover-letter jargon.",
              radarDelta: { reflection: 4, arc: 5 },
              arcLift: 46
            },
            {
              id: "bak-4-strong",
              quality: "strong",
              label: "Grounded Closing",
              text: "Now, whether I am revising a stubborn proof or scoring dough before dawn, I check the weather first\u2014and leave room for what can still be remade.",
              marginNote: "Callback to humidity + earned perspective!",
              mentorFeedback: "Subtle, specific, and links back to the turning-point scene.",
              radarDelta: { voice: 18, specificity: 14, turningPoint: 12, reflection: 28, arc: 22 },
              arcLift: 92
            },
            {
              id: "bak-4-cliche",
              quality: "cliche",
              label: "Predictable Moral",
              text: "In the end, hard work truly pays off when you give 110 percent every day.",
              marginNote: 'Clich\xE9 slogan ("110 percent").',
              mentorFeedback: "Avoid sports/workplace clich\xE9s in your final sentence.",
              radarDelta: { reflection: -5, voice: -4 },
              arcLift: 18
            }
          ]
        }
      ]
    },
    {
      id: "community-garden",
      title: "Plot 14\u2019s Stubborn Clay",
      studentName: "Marcus Vance",
      topicTag: "Community & Patience",
      promptCue: 'Swap "passionate about sustainability" for November mud, frost-bitten kale, and quiet patience.',
      baseRadar: {
        voice: 32,
        specificity: 28,
        turningPoint: 30,
        reflection: 28,
        arc: 30
      },
      paragraphs: [
        {
          id: "gar-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Abstract passion statement \u2014 start with the stubborn soil of Plot 14.",
          initialArcLevel: 22,
          initialText: "I have always been deeply passionate about environmental sustainability and making a positive impact on my local community.",
          choices: [
            {
              id: "gar-1-strong",
              quality: "strong",
              label: "Concrete Detail",
              text: "Nobody on the waiting list wanted Plot 14: six feet of brick-red clay packed so hard it bent my borrowed trowel on the first shove.",
              marginNote: "Instant visual conflict & humor!",
              mentorFeedback: 'A bent trowel in brick-red clay says more than ten sentences about "passion."',
              radarDelta: { voice: 18, specificity: 20, turningPoint: 10, arc: 16 },
              arcLift: 84
            },
            {
              id: "gar-1-cliche",
              quality: "cliche",
              label: "Global Clich\xE9",
              text: "Climate change is the defining issue of our generation, and I wanted to do my part to save the planet.",
              marginNote: "Too broad \u2014 zooms out instead of in.",
              mentorFeedback: "Keep the lens on your specific corner of the world.",
              radarDelta: { voice: -5, specificity: -4 },
              arcLift: 20
            },
            {
              id: "gar-1-tell",
              quality: "tell_heavy",
              label: "Self-Praise",
              text: "Driven by an unstoppable urge to heal the earth, I boldly volunteered to transform a neglected corner of the neighborhood.",
              marginNote: "Heroic self-framing \u2014 feels boastful.",
              mentorFeedback: 'Let your actions show care rather than calling yourself "unstoppable."',
              radarDelta: { voice: 2, specificity: 4, arc: 4 },
              arcLift: 42
            }
          ]
        },
        {
          id: "gar-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Rushes past the failure \u2014 show the November freeze and neighbor\u2019s advice.",
          initialArcLevel: 26,
          initialText: "My first few crops did not grow very well, which was frustrating, but after doing some research and getting advice I figured out how to improve the soil.",
          choices: [
            {
              id: "gar-2-tell",
              quality: "tell_heavy",
              label: "Vague Summary",
              text: "Watching my seedlings fail broke my spirit, until a wise mentor shared the secret of patience and soil science.",
              marginNote: 'Vague "secret" \u2014 show the moment.',
              mentorFeedback: 'Replace "shared the secret" with the actual conversation and detail.',
              radarDelta: { turningPoint: 6, specificity: 5, arc: 6 },
              arcLift: 48
            },
            {
              id: "gar-2-cliche",
              quality: "cliche",
              label: "Generic Persistence",
              text: "I refused to quit, read twenty articles online, and proved that determination conquers every obstacle.",
              marginNote: "Resume hustle clich\xE9.",
              mentorFeedback: "Skips the human moment and emotional turn.",
              radarDelta: { turningPoint: -4, reflection: -4 },
              arcLift: 22
            },
            {
              id: "gar-2-strong",
              quality: "strong",
              label: "Grounded Turning Point",
              text: 'After my third tray of lettuce bolted in a week, Mrs. Kowalski leaned over the chicken wire in November drizzle, dropped a bucket of coffee grounds at my boots, and said, "Stop feeding the leaves. Feed the dirt for spring."',
              marginNote: "Dialogue + concrete pivot!",
              mentorFeedback: "One sharp line of dialogue shifts the entire direction of the essay.",
              radarDelta: { voice: 16, specificity: 20, turningPoint: 26, reflection: 10, arc: 20 },
              arcLift: 95
            }
          ]
        },
        {
          id: "gar-3",
          role: "Reflection & Growth",
          needsRevision: true,
          diagnosisHint: 'Flat summary \u2014 unpack how "feeding the dirt" changed your approach.',
          initialArcLevel: 28,
          initialText: "By hauling compost all winter, I learned that patience is important and good results take time to appear.",
          choices: [
            {
              id: "gar-3-strong",
              quality: "strong",
              label: "Earned Insight",
              text: "For four gray months, Plot 14 looked completely empty\u2014no harvest to photograph, no metric to boast about. Yet turning kitchen scraps into dark loam cured my itch for instant applause.",
              marginNote: "Honest self-reflection \u2014 resists performative wins!",
              mentorFeedback: 'Admitting you craved "instant applause" makes the growth genuinely earned.',
              radarDelta: { voice: 16, specificity: 16, turningPoint: 12, reflection: 24, arc: 18 },
              arcLift: 88
            },
            {
              id: "gar-3-cliche",
              quality: "cliche",
              label: "Proverb",
              text: "Good things truly come to those who wait and work hard behind the scenes.",
              marginNote: "Clich\xE9 proverb.",
              mentorFeedback: "Use your own concrete language instead of a recycled proverb.",
              radarDelta: { reflection: -4, voice: -4 },
              arcLift: 22
            },
            {
              id: "gar-3-tell",
              quality: "tell_heavy",
              label: "Overstated Lesson",
              text: "That winter transformed me into a deeply patient steward of the earth who values long-term vision.",
              marginNote: 'Tells us a label ("deeply patient steward").',
              mentorFeedback: "Show what changed in your habits rather than awarding yourself a title.",
              radarDelta: { reflection: 6, arc: 6 },
              arcLift: 50
            }
          ]
        },
        {
          id: "gar-4",
          role: "Closing Insight",
          needsRevision: true,
          diagnosisHint: "Resume tie-in \u2014 land on a vivid, modest closing image.",
          initialArcLevel: 24,
          initialText: "In college, I look forward to joining environmental clubs and continuing to make a difference in sustainability.",
          choices: [
            {
              id: "gar-4-cliche",
              quality: "cliche",
              label: "Generic College Plug",
              text: "I cannot wait to plant the seeds of my future at your esteemed university.",
              marginNote: "Forced pun + clich\xE9.",
              mentorFeedback: "Avoid cheesy metaphor puns in the closing line.",
              radarDelta: { voice: -5, reflection: -4 },
              arcLift: 20
            },
            {
              id: "gar-4-strong",
              quality: "strong",
              label: "Resonant Final Image",
              text: "When purple kale finally pushed through Plot 14 in April, I left the first bunch on Mrs. Kowalski\u2019s porch\u2014knowing the real work had happened under the frost, out of sight.",
              marginNote: "Full-circle image \u2014 earned quiet resonance!",
              mentorFeedback: "Closes the loop with Mrs. Kowalski and reinforces the unseen-work theme.",
              radarDelta: { voice: 14, specificity: 14, turningPoint: 12, reflection: 24, arc: 20 },
              arcLift: 92
            },
            {
              id: "gar-4-tell",
              quality: "tell_heavy",
              label: "Summary Statement",
              text: "Plot 14 taught me that lasting change always starts beneath the surface, a lesson I will never forget.",
              marginNote: "A bit neat/tidy \u2014 tell-heavy ending.",
              mentorFeedback: 'Ending on a concrete image lingers longer than "a lesson I will never forget."',
              radarDelta: { reflection: 8, arc: 8 },
              arcLift: 54
            }
          ]
        }
      ]
    },
    {
      id: "debate-finals",
      title: "The Unread Rebuttal Card",
      studentName: "Sofia Al-Mansoor",
      topicTag: "Debate & Listening",
      promptCue: 'Shift from "winning trophies gave me confidence" to freezing at the podium and truly listening.',
      baseRadar: {
        voice: 34,
        specificity: 30,
        turningPoint: 30,
        reflection: 30,
        arc: 32
      },
      paragraphs: [
        {
          id: "deb-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Trophy-case opener \u2014 start in the tense silence at the podium.",
          initialArcLevel: 24,
          initialText: "As a four-year varsity debater and state finalist, public speaking has given me the confidence and analytical skills to defend any argument.",
          choices: [
            {
              id: "deb-1-strong",
              quality: "strong",
              label: "Concrete Tension",
              text: "Forty seconds into state finals, my thumb smudged the highlighter on Card 7\u2014and I realized my opponent had never made the argument I was about to demolish.",
              marginNote: "Sharp narrative hook with instant stakes!",
              mentorFeedback: 'Specific detail ("smudged the highlighter on Card 7") pulls the reader right in.',
              radarDelta: { voice: 18, specificity: 22, turningPoint: 12, arc: 16 },
              arcLift: 86
            },
            {
              id: "deb-1-tell",
              quality: "tell_heavy",
              label: "Dramatic Claim",
              text: "Standing before the packed auditorium, my heart pounded with fierce ambition to claim the championship I had trained so hard for.",
              marginNote: "Generic sports/competition framing.",
              mentorFeedback: "Focus on the specific intellectual dilemma, not standard stage-fright clich\xE9s.",
              radarDelta: { voice: 4, specificity: 4, arc: 5 },
              arcLift: 44
            },
            {
              id: "deb-1-cliche",
              quality: "cliche",
              label: "Dictionary / Quote Opener",
              text: "Webster\u2019s dictionary defines debate as a formal discussion, yet to me it has been a transformative journey of self-discovery.",
              marginNote: "Classic admissions clich\xE9 \u2014 avoid dictionary openers!",
              mentorFeedback: 'Never open with "Webster\u2019s dictionary defines..."\u2014start in your scene.',
              radarDelta: { voice: -6, specificity: -5 },
              arcLift: 16
            }
          ]
        },
        {
          id: "deb-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Tells instead of showing \u2014 capture the exact pause when you set the cards down.",
          initialArcLevel: 26,
          initialText: "Instead of sticking to my prepared script, I adapted on the fly and responded thoughtfully to what the other debater actually said.",
          choices: [
            {
              id: "deb-2-cliche",
              quality: "cliche",
              label: "Buzzword Summary",
              text: "I stayed calm under pressure, thought outside the box, and delivered an inspiring rebuttal.",
              marginNote: '"Think outside the box" \u2014 hollow buzzword.',
              mentorFeedback: "Show the actual choice you made at the lectern.",
              radarDelta: { turningPoint: -4, specificity: -4 },
              arcLift: 22
            },
            {
              id: "deb-2-strong",
              quality: "strong",
              label: "Decisive Moment",
              text: "The timer clicked down: 2:54, 2:53. I slid my color-coded deck face-down on the lectern, looked past my own outline, and answered the quiet ethical question she had actually raised about rural transit.",
              marginNote: "Clear physical turning point \u2014 listening over scripting!",
              mentorFeedback: "Sliding the deck face-down visually dramatizes the mental shift.",
              radarDelta: { voice: 16, specificity: 20, turningPoint: 28, reflection: 12, arc: 22 },
              arcLift: 96
            },
            {
              id: "deb-2-tell",
              quality: "tell_heavy",
              label: "Over-Explained Shift",
              text: "In that breathtaking pause, I cast aside my ego and discovered the profound power of active listening.",
              marginNote: "Tells the moral mid-scene.",
              mentorFeedback: "Show the action first; let the reflection arrive after the moment.",
              radarDelta: { turningPoint: 6, reflection: 6, arc: 6 },
              arcLift: 48
            }
          ]
        },
        {
          id: "deb-3",
          role: "Reflection & Growth",
          needsRevision: false,
          diagnosisHint: "Strong honest reflection.",
          initialMarginNote: "Model anchor \u2014 authentic self-critique.",
          initialArcLevel: 84,
          initialText: "We lost the round by a single judge\u2019s ballot. On the bus ride home, though, I noticed how often I had treated conversations like cross-examinations\u2014preparing my rebuttal while the other person was still mid-sentence.",
          choices: []
        },
        {
          id: "deb-4",
          role: "Closing Insight",
          needsRevision: true,
          diagnosisHint: "Weak wrap-up \u2014 end with an earned, specific shift in how you engage.",
          initialArcLevel: 26,
          initialText: "Therefore, debate taught me that listening is just as important as speaking, and I will use this skill in college seminars.",
          choices: [
            {
              id: "deb-4-tell",
              quality: "tell_heavy",
              label: "Stiff Essay Conclusion",
              text: "In summary, this pivotal round reshaped my communication philosophy and prepared me to excel in collaborative academic environments.",
              marginNote: "Sounds like a 5-paragraph thesis recap.",
              mentorFeedback: 'Drop "In summary" and end with a human, lived detail.',
              radarDelta: { reflection: 4, arc: 5 },
              arcLift: 46
            },
            {
              id: "deb-4-cliche",
              quality: "cliche",
              label: "Canned Wisdom",
              text: "Win or lose, the real victory is the friendships and knowledge we gain along the way.",
              marginNote: "Clich\xE9 platitude.",
              mentorFeedback: "Too generic; anchor the closing in your specific insight about listening.",
              radarDelta: { reflection: -5, voice: -4 },
              arcLift: 18
            },
            {
              id: "deb-4-strong",
              quality: "strong",
              label: "Earned Insight",
              text: "Card 7 still sits unread in my binder\u2014a quiet bookmark reminding me that the sharpest response begins only after I stop rehearsing my own voice.",
              marginNote: "Crisp callback + genuine insight!",
              mentorFeedback: "Returning to Card 7 ties the entire arc together effortlessly.",
              radarDelta: { voice: 18, specificity: 14, turningPoint: 10, reflection: 28, arc: 20 },
              arcLift: 92
            }
          ]
        }
      ]
    },
    {
      id: "backstage-stage-manager",
      title: "Two Chairs Behind the Curtain",
      studentName: "Devon Brooks",
      topicTag: "Theater & Quiet Leadership",
      promptCue: 'Trade "perfectionist multitasker" boasts for a snapped rigging cue and calm backstage leadership.',
      baseRadar: {
        voice: 32,
        specificity: 30,
        turningPoint: 28,
        reflection: 28,
        arc: 30
      },
      paragraphs: [
        {
          id: "stg-1",
          role: "Opening Hook",
          needsRevision: true,
          diagnosisHint: "Resume boast \u2014 drop us into the dark wing with the headset and glow tape.",
          initialArcLevel: 22,
          initialText: "As Head Stage Manager for six school productions, I am an organized perfectionist who thrives on multitasking behind the scenes.",
          choices: [
            {
              id: "stg-1-strong",
              quality: "strong",
              label: "Backstage Sensory Hook",
              text: "From the left wing, the entire play reduces to green glow tape, a cracked stopwatch, and six quiet voices breathing through one shared headset.",
              marginNote: "Specific craft details \u2014 instant immersion!",
              mentorFeedback: "Green glow tape and a cracked stopwatch establish your world in one breath.",
              radarDelta: { voice: 18, specificity: 20, turningPoint: 10, arc: 16 },
              arcLift: 85
            },
            {
              id: "stg-1-cliche",
              quality: "cliche",
              label: "Humblebrag Clich\xE9",
              text: "My biggest weakness is being a perfectionist, because I care so deeply about making every show flawless.",
              marginNote: 'Classic interview clich\xE9 ("perfectionist").',
              mentorFeedback: "Avoid calling perfectionism a weakness\u2014show your actual backstage craft.",
              radarDelta: { voice: -5, specificity: -4 },
              arcLift: 18
            },
            {
              id: "stg-1-tell",
              quality: "tell_heavy",
              label: "Generic Drama",
              text: "Theater magic happens because of unsung heroes like me who dedicate countless hours backstage.",
              marginNote: "Self-congratulatory tone.",
              mentorFeedback: 'Show the work quietly; calling yourself an "unsung hero" undercuts authenticity.',
              radarDelta: { voice: 2, specificity: 4, arc: 4 },
              arcLift: 42
            }
          ]
        },
        {
          id: "stg-2",
          role: "Turning-Point Scene",
          needsRevision: true,
          diagnosisHint: "Too abstract \u2014 show the snapped backdrop cue on opening night.",
          initialArcLevel: 26,
          initialText: "During opening night of Act Two, a major technical glitch occurred, and I had to stay calm and direct the crew so the audience would not notice.",
          choices: [
            {
              id: "stg-2-tell",
              quality: "tell_heavy",
              label: "Melodramatic Summary",
              text: "Chaos erupted backstage as disaster struck, yet my steady leadership miraculously saved the entire production.",
              marginNote: 'Overblown + vague ("disaster struck").',
              mentorFeedback: "What broke? What did you say into the mic? Specifics build real tension.",
              radarDelta: { turningPoint: 6, arc: 6 },
              arcLift: 46
            },
            {
              id: "stg-2-strong",
              quality: "strong",
              label: "Live Turning Point",
              text: 'Mid-monologue, the forest backdrop jammed three feet off the floor with a metallic snap. Before panic could ripple through the sophomore rail crew, I lowered my voice an octave on comms: "Hold line four. Sam, bring amber floods up ten percent. We\u2019re playing it in dusk."',
              marginNote: "Crisp dialogue + calm under fire!",
              mentorFeedback: 'Lowering your voice on comms shows leadership without ever using the word "leader."',
              radarDelta: { voice: 16, specificity: 20, turningPoint: 28, reflection: 10, arc: 20 },
              arcLift: 96
            },
            {
              id: "stg-2-cliche",
              quality: "cliche",
              label: "Clich\xE9 Slogan",
              text: "I reminded everyone that the show must go on and we pulled together like a family.",
              marginNote: '"The show must go on" \u2014 worn phrase.',
              mentorFeedback: "Swap the clich\xE9 for the exact technical call you made.",
              radarDelta: { turningPoint: -4, specificity: -4 },
              arcLift: 20
            }
          ]
        },
        {
          id: "stg-3",
          role: "Reflection & Growth",
          needsRevision: true,
          diagnosisHint: "Surface takeaway \u2014 reflect on why steady calm matters more than control.",
          initialArcLevel: 28,
          initialText: "That night proved that quick thinking and staying calm are essential traits for any good manager.",
          choices: [
            {
              id: "stg-3-cliche",
              quality: "cliche",
              label: "Textbook Trait List",
              text: "Through theater, I developed crisis management, communication, and adaptability.",
              marginNote: "Reads like a LinkedIn skills bar.",
              mentorFeedback: "Reflect on how your internal mindset shifted, not just a list of skills.",
              radarDelta: { reflection: -4, voice: -4 },
              arcLift: 22
            },
            {
              id: "stg-3-strong",
              quality: "strong",
              label: "Genuine Reflection",
              text: "All rehearsal week I had obsessed over preventing every flaw. In the dark wing, I discovered my real job wasn\u2019t perfection\u2014it was lending the room a steadier pulse when the script tore.",
              marginNote: "Earned insight \u2014 redefines leadership!",
              mentorFeedback: 'Contrasting your old perfectionism with "lending the room a steadier pulse" is deeply authentic.',
              radarDelta: { voice: 16, specificity: 14, turningPoint: 12, reflection: 26, arc: 18 },
              arcLift: 90
            },
            {
              id: "stg-3-tell",
              quality: "tell_heavy",
              label: "Abstract Lesson",
              text: "I learned that true leadership isn\u2019t about being in the spotlight, it\u2019s about supporting others.",
              marginNote: "Familiar idea \u2014 needs fresher phrasing.",
              mentorFeedback: "Push past the familiar phrasing to connect directly to your own change.",
              radarDelta: { reflection: 8, arc: 6 },
              arcLift: 54
            }
          ]
        },
        {
          id: "stg-4",
          role: "Closing Insight",
          needsRevision: true,
          diagnosisHint: "Generic finale \u2014 close with a quiet backstage image.",
          initialArcLevel: 24,
          initialText: "I hope to bring my stage management experience and teamwork to your campus theater community next fall.",
          choices: [
            {
              id: "stg-4-strong",
              quality: "strong",
              label: "Quiet Closing Image",
              text: "When the cast took their curtain call, Sam and I sat on two folding chairs behind the velvet leg, peeling warm glow tape off the floor\u2014already grinning at how dusk had saved Act Two.",
              marginNote: "Warm, grounded finale \u2014 earned closure!",
              mentorFeedback: 'Brings the essay back to the title image ("two chairs behind the curtain") with grace.',
              radarDelta: { voice: 14, specificity: 14, turningPoint: 12, reflection: 24, arc: 20 },
              arcLift: 92
            },
            {
              id: "stg-4-tell",
              quality: "tell_heavy",
              label: "Grand Statement",
              text: "Standing in the wings taught me lessons about courage and collaboration that will guide every chapter of my life.",
              marginNote: 'Generic "every chapter of my life" closer.',
              mentorFeedback: "Trust a specific closing image over a sweeping life-lesson summary.",
              radarDelta: { reflection: 6, arc: 6 },
              arcLift: 48
            },
            {
              id: "stg-4-cliche",
              quality: "cliche",
              label: "Predictable Sign-off",
              text: "After all, behind every great performance is an even greater crew.",
              marginNote: "Bumper-sticker sign-off.",
              mentorFeedback: "Too pat\u2014leave the reader with a living detail from that night.",
              radarDelta: { voice: -4, reflection: -4 },
              arcLift: 20
            }
          ]
        }
      ]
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

  // src/systems/audio.ts
  var StudioAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "essay_arc_studio_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/studio_bgm.mp3",
        bell_chord: "assets/audio/typewriter_bell_chord.wav",
        paper_swap: "assets/audio/paper_swap.wav",
        breakthrough: "assets/audio/breakthrough.wav",
        cliche_tap: "assets/audio/cliche_tap.wav",
        coffee_steam: "assets/audio/coffee_steam.wav",
        printer_jam: "assets/audio/printer_jam.wav",
        printer_fix: "assets/audio/printer_fix.wav"
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    playPaperSwap() {
      this.audio.playSfx("paper_swap", { volume: 0.65, jitter: 0.06 });
    }
    playBreakthrough() {
      this.audio.playSfx("breakthrough", { volume: 0.72, jitter: 0.03 });
    }
    playClicheTap() {
      this.audio.playSfx("cliche_tap", { volume: 0.62, jitter: 0.05 });
    }
    playDraftComplete() {
      this.audio.playSfx("bell_chord", { volume: 0.85 });
    }
    playCoffeeSteam() {
      this.audio.playSfx("coffee_steam", { volume: 0.75 });
    }
    playPrinterJam() {
      this.audio.playSfx("printer_jam", { volume: 0.72 });
    }
    playPrinterFix() {
      this.audio.playSfx("printer_fix", { volume: 0.72, jitter: 0.08 });
    }
  };

  // src/systems/deskAmbient.ts
  var DeskAmbientRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    motes = [];
    sparkles = [];
    time = 0;
    coffeeSlowActive = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D context for desk ambient canvas");
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/studio_desk.png";
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          vx: 4e-3 + Math.random() * 8e-3,
          vy: -2e-3 - Math.random() * 5e-3,
          alpha: 0.16 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    setCoffeeSlow(active) {
      this.coffeeSlowActive = active;
    }
    burstGoldSparkles() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.42;
      const cy = h * 0.48;
      for (let i = 0; i < 26; i++) {
        const angle = Math.PI * 2 * i / 26 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 145;
        this.sparkles.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    update(dt) {
      const speedScale = this.coffeeSlowActive ? 0.38 : 1;
      this.time += dt * speedScale;
      for (const m of this.motes) {
        m.x += m.vx * dt * speedScale;
        m.y += m.vy * dt * speedScale;
        if (m.x > 1.05) m.x = -0.05;
        if (m.y < -0.05) m.y = 1.05;
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 120 * dt;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.width / dpr;
      const h = this.canvas.height / dpr;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#4b3321";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawW = w;
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawH = h;
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      }
      const vignette = ctx.createRadialGradient(
        w * 0.35,
        h * 0.25,
        w * 0.1,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78
      );
      if (this.coffeeSlowActive) {
        vignette.addColorStop(0, "rgba(255, 214, 130, 0.16)");
        vignette.addColorStop(1, "rgba(34, 20, 10, 0.42)");
      } else {
        vignette.addColorStop(0, "rgba(255, 232, 185, 0.08)");
        vignette.addColorStop(1, "rgba(30, 18, 10, 0.34)");
      }
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const shimmer = 0.5 + 0.5 * Math.sin(this.time * 2.1 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 228, 168, ${(m.alpha * shimmer).toFixed(3)})`;
        ctx.fill();
      }
      for (const s of this.sparkles) {
        const progress = s.life / s.maxLife;
        const alpha = Math.max(0, 1 - progress);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#f8c957";
        ctx.shadowColor = "rgba(248, 201, 87, 0.9)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  };

  // src/systems/radarCanvas.ts
  var AXIS_META = [
    { key: "voice", label: "Authentic Voice", shortLabel: "Voice" },
    { key: "specificity", label: "Specificity", shortLabel: "Specificity" },
    { key: "turningPoint", label: "Turning Point", shortLabel: "Turning Pt" },
    { key: "reflection", label: "Reflection", shortLabel: "Reflection" },
    { key: "arc", label: "Narrative Arc", shortLabel: "Arc" }
  ];
  var TARGET_THRESHOLD = 75;
  var RadarAndArcRenderer = class {
    radarCanvas;
    radarCtx;
    arcCanvas;
    arcCtx;
    currentAxes = {
      voice: 35,
      specificity: 30,
      turningPoint: 32,
      reflection: 30,
      arc: 34
    };
    targetAxes = { ...this.currentAxes };
    currentArc = [25, 28, 75, 25];
    targetArc = [25, 28, 75, 25];
    activeBeatIndex = -1;
    pulseTime = 0;
    glowBoost = 0;
    constructor(radarCanvas, arcCanvas) {
      this.radarCanvas = radarCanvas;
      this.arcCanvas = arcCanvas;
      const rCtx = radarCanvas.getContext("2d");
      const aCtx = arcCanvas.getContext("2d");
      if (!rCtx || !aCtx) {
        throw new Error("Could not acquire 2D canvas context for radar/arc");
      }
      this.radarCtx = rCtx;
      this.arcCtx = aCtx;
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.sizeCanvas(this.radarCanvas, dpr);
      this.sizeCanvas(this.arcCanvas, dpr);
    }
    sizeCanvas(canvas, dpr) {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(80, Math.round(rect.height));
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }
    setTargets(axes, arcLevels, activeBeatIndex, boost = false) {
      this.targetAxes = { ...axes };
      this.targetArc = arcLevels.slice(0, 4);
      this.activeBeatIndex = activeBeatIndex;
      if (boost) {
        this.glowBoost = 1;
      }
    }
    update(dt) {
      this.pulseTime += dt;
      const lerp = 1 - Math.exp(-dt * 8.5);
      for (const meta of AXIS_META) {
        const k = meta.key;
        this.currentAxes[k] += (this.targetAxes[k] - this.currentAxes[k]) * lerp;
      }
      for (let i = 0; i < 4; i++) {
        const target = this.targetArc[i] ?? 25;
        this.currentArc[i] += (target - this.currentArc[i]) * lerp;
      }
      if (this.glowBoost > 0) {
        this.glowBoost = Math.max(0, this.glowBoost - dt * 1.4);
      }
    }
    render() {
      this.renderRadar();
      this.renderArcCurve();
    }
    renderRadar() {
      const ctx = this.radarCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.radarCanvas.width / dpr;
      const h = this.radarCanvas.height / dpr;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const compact = w < 340 || h < 210;
      const cx = w * 0.5;
      const cy = h * 0.54;
      const radius = Math.max(
        26,
        Math.min(w * (compact ? 0.25 : 0.3), h * (compact ? 0.29 : 0.34))
      );
      const count = AXIS_META.length;
      const startAngle = -Math.PI / 2;
      const pointAt = (index, pct) => {
        const angle = startAngle + index * Math.PI * 2 / count;
        const r = Math.max(0, Math.min(100, pct)) / 100 * radius;
        return {
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
          angle
        };
      };
      for (const ring of [25, 50, 75, 100]) {
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const pt = pointAt(i, ring);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        if (ring === TARGET_THRESHOLD) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(212, 138, 32, 0.72)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = "rgba(110, 82, 54, 0.22)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      for (let i = 0; i < count; i++) {
        const outer = pointAt(i, 100);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(outer.x, outer.y);
        ctx.strokeStyle = "rgba(110, 82, 54, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      const avg = (this.currentAxes.voice + this.currentAxes.specificity + this.currentAxes.turningPoint + this.currentAxes.reflection + this.currentAxes.arc) / 5;
      const isStrong = avg >= TARGET_THRESHOLD;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const val = this.currentAxes[AXIS_META[i].key];
        const pt = pointAt(i, val);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
      if (isStrong) {
        grad.addColorStop(0, "rgba(245, 184, 65, 0.48)");
        grad.addColorStop(1, "rgba(42, 138, 114, 0.36)");
      } else {
        grad.addColorStop(0, "rgba(230, 162, 60, 0.38)");
        grad.addColorStop(1, "rgba(196, 108, 42, 0.24)");
      }
      ctx.fillStyle = grad;
      ctx.shadowColor = isStrong ? "rgba(245, 184, 65, 0.65)" : "rgba(216, 132, 46, 0.45)";
      ctx.shadowBlur = 10 + this.glowBoost * 14 + Math.sin(this.pulseTime * 2.5) * 2;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = isStrong ? "#1f7a65" : "#c6731f";
      ctx.stroke();
      ctx.restore();
      ctx.font = compact ? '700 9.5px "SpaceMono", monospace' : '700 11px "SpaceMono", monospace';
      for (let i = 0; i < count; i++) {
        const meta = AXIS_META[i];
        const val = this.currentAxes[meta.key];
        const pt = pointAt(i, val);
        const axisHit = val >= TARGET_THRESHOLD;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, axisHit ? 4.5 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = axisHit ? "#f5b841" : "#d27d2d";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#3b2818";
        ctx.stroke();
        const labelDist = radius + (compact ? 18 : 24);
        const lx = cx + Math.cos(pt.angle) * labelDist;
        const ly = cy + Math.sin(pt.angle) * labelDist;
        ctx.textAlign = Math.cos(pt.angle) > 0.25 ? "left" : Math.cos(pt.angle) < -0.25 ? "right" : "center";
        ctx.textBaseline = Math.sin(pt.angle) > 0.4 ? "top" : Math.sin(pt.angle) < -0.4 ? "bottom" : "middle";
        const displayLabel = compact ? meta.shortLabel : meta.label;
        ctx.fillStyle = axisHit ? "#1c5e4e" : "#4a3320";
        ctx.fillText(displayLabel, lx, ly - 5);
        ctx.fillStyle = axisHit ? "#b3740e" : "#7b5b3e";
        ctx.fillText(`${Math.round(val)}%`, lx, ly + 8);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 13px "SpaceMono", monospace';
      ctx.fillStyle = isStrong ? "#1c5e4e" : "#6e4522";
      ctx.fillText(`${Math.round(avg)}%`, cx, cy);
      ctx.restore();
    }
    renderArcCurve() {
      const ctx = this.arcCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.arcCanvas.width / dpr;
      const h = this.arcCanvas.height / dpr;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const padX = 28;
      const padTop = 16;
      const padBottom = 22;
      const usableW = Math.max(40, w - padX * 2);
      const usableH = Math.max(24, h - padTop - padBottom);
      for (let i = 0; i <= 3; i++) {
        const y = padTop + usableH * i / 3;
        ctx.beginPath();
        ctx.moveTo(padX - 8, y);
        ctx.lineTo(w - padX + 8, y);
        ctx.strokeStyle = i === 1 ? "rgba(212, 138, 32, 0.35)" : "rgba(110, 82, 54, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      const beatLabels = ["Hook", "Turn", "Reflect", "Close"];
      const pts = this.currentArc.map((val, idx) => ({
        x: padX + usableW * idx / 3,
        y: padTop + usableH * (1 - Math.max(0, Math.min(100, val)) / 100),
        val,
        label: beatLabels[idx] || `B${idx + 1}`
      }));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, padTop + usableH);
      ctx.lineTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midX = (p0.x + p1.x) * 0.5;
        ctx.bezierCurveTo(midX, p0.y, midX, p1.y, p1.x, p1.y);
      }
      ctx.lineTo(pts[pts.length - 1].x, padTop + usableH);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + usableH);
      fillGrad.addColorStop(0, "rgba(245, 184, 65, 0.36)");
      fillGrad.addColorStop(1, "rgba(245, 184, 65, 0.02)");
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midX = (p0.x + p1.x) * 0.5;
        ctx.bezierCurveTo(midX, p0.y, midX, p1.y, p1.x, p1.y);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#d4871e";
      ctx.shadowColor = "rgba(245, 184, 65, 0.85)";
      ctx.shadowBlur = 10 + this.glowBoost * 12;
      ctx.stroke();
      ctx.restore();
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.textAlign = "center";
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const strong = p.val >= 72;
        const selected = i === this.activeBeatIndex;
        if (selected || strong) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, selected ? 9 : 7, 0, Math.PI * 2);
          ctx.fillStyle = selected ? "rgba(31, 122, 101, 0.25)" : "rgba(245, 184, 65, 0.32)";
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, selected ? 5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = strong ? "#f5b841" : "#c97a3a";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = selected ? "#1f7a65" : "#3b2818";
        ctx.stroke();
        ctx.fillStyle = selected ? "#1c5e4e" : "#5b3f28";
        ctx.textBaseline = "top";
        ctx.fillText(p.label, p.x, padTop + usableH + 5);
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var SESSION_DURATION = 180;
  var DRAFT_TIME_BONUS = 12;
  var COFFEE_DURATION = 12;
  var COFFEE_COOLDOWN = 32;
  var COFFEE_TIME_SCALE = 0.35;
  var JAM_CLICKS_REQUIRED = 3;
  var DEFAULT_RECORDS = {
    schemaVersion: 1,
    bestScore: 0,
    bestDraftsInSession: 0,
    bestAuthenticity: 0,
    totalDraftsRefined: 0
  };
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function shuffleChoices(choices, seed) {
    const arr = [...choices];
    let s = seed + 17;
    for (let i = arr.length - 1; i > 0; i--) {
      s = s * 1664525 + 1013904223 >>> 0;
      const j = s % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  var EssayArcStudioGame = class {
    audio = new StudioAudio();
    deskAmbient;
    radarRenderer;
    // DOM Elements
    hudTimerEl = document.getElementById("hud-timer");
    timerPillEl = document.getElementById("timer-pill");
    hudDraftsEl = document.getElementById("hud-drafts");
    hudScoreEl = document.getElementById("hud-score");
    btnMuteEl = document.getElementById("btn-mute");
    draftTitleEl = document.getElementById("draft-title");
    draftSubEl = document.getElementById("draft-sub");
    draftCueEl = document.getElementById("draft-cue");
    paragraphsEl = document.getElementById("notebook-paragraphs");
    revisionDrawerEl = document.getElementById("revision-drawer");
    revisionTitleEl = document.getElementById("revision-title");
    revisionFeedbackEl = document.getElementById("revision-feedback");
    choicesGridEl = document.getElementById("choices-grid");
    stampOverlayEl = document.getElementById("stamp-overlay");
    stampSubEl = document.getElementById("stamp-sub");
    jamLockOverlayEl = document.getElementById("jam-lock-overlay");
    btnClearJamModalEl = document.getElementById("btn-clear-jam-modal");
    radarTargetPillEl = document.getElementById("radar-target-pill");
    arcStatusPillEl = document.getElementById("arc-status-pill");
    propCoffeeEl = document.getElementById("prop-coffee");
    coffeeSubEl = document.getElementById("coffee-sub");
    propPrinterEl = document.getElementById("prop-printer");
    printerSpriteEl = document.getElementById("printer-sprite");
    printerSubEl = document.getElementById("printer-sub");
    stackSubEl = document.getElementById("stack-sub");
    titleOverlayEl = document.getElementById("title-overlay");
    studioShellEl = document.getElementById("studio-shell");
    btnStartEl = document.getElementById("btn-start");
    summaryOverlayEl = document.getElementById("summary-overlay");
    btnPlayAgainEl = document.getElementById("btn-play-again");
    sumDraftsEl = document.getElementById("sum-drafts");
    sumAuthEl = document.getElementById("sum-auth");
    sumScoreEl = document.getElementById("sum-score");
    sumBestArcEl = document.getElementById("sum-best-arc");
    // Game State
    screen = "title";
    paused = false;
    score = 0;
    streak = 0;
    timeRemaining = SESSION_DURATION;
    activeDraftIndex = 0;
    draftCycleCount = 0;
    activeDraft = ESSAY_DRAFTS[0];
    paragraphStates = [];
    selectedParagraphId = null;
    completedRecords = [];
    records = { ...DEFAULT_RECORDS };
    radarAxes = { ...ESSAY_DRAFTS[0].baseRadar };
    stampTimer = 0;
    // Coffee Perk
    coffeeActive = false;
    coffeeRemaining = 0;
    coffeeCooldown = 0;
    // Printer Jam Event
    printerJammed = false;
    printerClicksRemaining = 0;
    nextJamTimer = 36;
    // Loop & Gamepad
    lastFrameMs = 0;
    prevGamepadButtons = [];
    constructor() {
      const deskCanvas = document.getElementById("desk-canvas");
      const radarCanvas = document.getElementById("radar-canvas");
      const arcCanvas = document.getElementById("arc-canvas");
      this.deskAmbient = new DeskAmbientRenderer(deskCanvas);
      this.radarRenderer = new RadarAndArcRenderer(radarCanvas, arcCanvas);
      this.bindEvents();
      this.loadDraft(0, false);
      this.syncMuteButton();
      this.registerWindowHandle();
      void this.audio.init();
      void this.hydrateRecords();
      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(() => {
          this.radarRenderer.resize();
          this.radarRenderer.render();
        });
      }
      this.lastFrameMs = performance.now();
      requestAnimationFrame(this.loop);
    }
    async hydrateRecords() {
      try {
        const saved = await loadState("studio_records", DEFAULT_RECORDS);
        if (saved && typeof saved === "object") {
          this.records = {
            ...DEFAULT_RECORDS,
            ...saved,
            bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
            bestDraftsInSession: Number.isFinite(saved.bestDraftsInSession) ? saved.bestDraftsInSession : 0,
            bestAuthenticity: Number.isFinite(saved.bestAuthenticity) ? saved.bestAuthenticity : 0,
            totalDraftsRefined: Number.isFinite(saved.totalDraftsRefined) ? saved.totalDraftsRefined : 0
          };
        }
      } catch {
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.deskAmbient.resize();
        this.radarRenderer.resize();
      });
      this.btnStartEl.addEventListener("click", () => this.startSession());
      this.btnPlayAgainEl.addEventListener("click", () => this.startSession());
      this.titleOverlayEl.addEventListener("click", (e) => {
        if (e.target === this.titleOverlayEl) {
          this.startSession();
        }
      });
      this.btnMuteEl.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.propCoffeeEl.addEventListener("click", () => {
        this.activateCoffee();
      });
      this.propPrinterEl.addEventListener("click", () => {
        if (this.printerJammed) {
          this.handlePrinterRepairClick();
        }
      });
      this.btnClearJamModalEl.addEventListener("click", () => {
        if (this.printerJammed) {
          this.handlePrinterRepairClick();
        }
      });
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    }
    handleKeyDown(e) {
      if (e.key === "m" || e.key === "M") {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteButton();
        return;
      }
      if (this.screen === "title" || this.screen === "gameover") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startSession();
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      if (this.printerJammed) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          this.handlePrinterRepairClick();
        }
        return;
      }
      if (this.stampTimer > 0) return;
      if (e.key === "c" || e.key === "C") {
        this.activateCoffee();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        this.cycleSelectedParagraph(e.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        const idx = Number(e.key) - 1;
        const runtime = this.getSelectedParagraphRuntime();
        if (runtime && runtime.shuffledChoices[idx]) {
          this.applyChoice(runtime.block.id, runtime.shuffledChoices[idx]);
        }
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const curr = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevGamepadButtons[idx]);
        return curr && !prev;
      };
      if (this.screen === "title" || this.screen === "gameover") {
        if (pressed(0) || pressed(9)) {
          this.startSession();
        }
      } else if (this.screen === "playing" && !this.paused) {
        if (this.printerJammed) {
          if (pressed(0) || pressed(2)) this.handlePrinterRepairClick();
        } else if (this.stampTimer <= 0) {
          if (pressed(12)) this.cycleSelectedParagraph(-1);
          if (pressed(13)) this.cycleSelectedParagraph(1);
          if (pressed(3)) this.activateCoffee();
          const runtime = this.getSelectedParagraphRuntime();
          if (runtime) {
            if (pressed(0) && runtime.shuffledChoices[0]) {
              this.applyChoice(runtime.block.id, runtime.shuffledChoices[0]);
            } else if (pressed(2) && runtime.shuffledChoices[1]) {
              this.applyChoice(runtime.block.id, runtime.shuffledChoices[1]);
            } else if (pressed(1) && runtime.shuffledChoices[2]) {
              this.applyChoice(runtime.block.id, runtime.shuffledChoices[2]);
            }
          }
        }
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    syncMuteButton() {
      this.btnMuteEl.textContent = this.audio.isMuted() ? "SFX: OFF" : "SFX: ON";
    }
    startSession() {
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.streak = 0;
      this.timeRemaining = SESSION_DURATION;
      this.activeDraftIndex = 0;
      this.draftCycleCount = 0;
      this.completedRecords = [];
      this.stampTimer = 0;
      this.coffeeActive = false;
      this.coffeeRemaining = 0;
      this.coffeeCooldown = 0;
      this.deskAmbient.setCoffeeSlow(false);
      this.printerJammed = false;
      this.printerClicksRemaining = 0;
      this.nextJamTimer = 38;
      this.titleOverlayEl.classList.add("hidden");
      this.summaryOverlayEl.classList.add("hidden");
      this.studioShellEl.classList.remove("modal-hidden");
      this.stampOverlayEl.classList.remove("visible");
      this.jamLockOverlayEl.classList.remove("visible");
      this.loadDraft(0, true);
      this.updateHud();
      this.updatePropsUi();
      this.radarRenderer.resize();
    }
    loadDraft(index, autoSelectFirstWeak) {
      this.activeDraftIndex = index % ESSAY_DRAFTS.length;
      this.activeDraft = ESSAY_DRAFTS[this.activeDraftIndex];
      const seedBase = (this.draftCycleCount + 1) * 97 + this.activeDraftIndex * 31;
      this.paragraphStates = this.activeDraft.paragraphs.map((block, pIdx) => ({
        block,
        selectedChoice: null,
        hadMistake: false,
        shuffledChoices: block.needsRevision ? shuffleChoices(block.choices, seedBase + pIdx * 13) : []
      }));
      this.selectedParagraphId = null;
      if (autoSelectFirstWeak) {
        const firstWeak = this.paragraphStates.find((p) => p.block.needsRevision);
        if (firstWeak) {
          this.selectedParagraphId = firstWeak.block.id;
        }
      }
      const displayNum = this.completedRecords.length + 1;
      this.draftTitleEl.textContent = this.activeDraft.title;
      this.draftSubEl.textContent = `Draft #${displayNum} \u2022 ${this.activeDraft.studentName} \u2022 ${this.activeDraft.topicTag}`;
      this.draftCueEl.textContent = this.activeDraft.promptCue;
      this.recomputeRadar(false);
      this.renderNotebook();
      this.renderRevisionDrawer();
    }
    getSelectedParagraphRuntime() {
      if (!this.selectedParagraphId) return null;
      return this.paragraphStates.find((p) => p.block.id === this.selectedParagraphId) || null;
    }
    cycleSelectedParagraph(dir) {
      const editable = this.paragraphStates.filter((p) => p.block.needsRevision);
      if (editable.length === 0) return;
      const currIdx = editable.findIndex((p) => p.block.id === this.selectedParagraphId);
      const nextIdx = currIdx < 0 ? 0 : (currIdx + dir + editable.length) % editable.length;
      this.selectParagraph(editable[nextIdx].block.id);
    }
    selectParagraph(paragraphId) {
      if (this.screen !== "playing" || this.printerJammed || this.stampTimer > 0) return;
      const target = this.paragraphStates.find((p) => p.block.id === paragraphId);
      if (!target || !target.block.needsRevision) return;
      this.selectedParagraphId = paragraphId;
      this.audio.playPaperSwap();
      this.recomputeRadar(false);
      this.renderNotebook();
      this.renderRevisionDrawer();
    }
    applyChoice(paragraphId, choice) {
      if (this.screen !== "playing" || this.printerJammed || this.stampTimer > 0) return;
      const runtime = this.paragraphStates.find((p) => p.block.id === paragraphId);
      if (!runtime) return;
      const alreadyStrong = runtime.selectedChoice?.quality === "strong";
      runtime.selectedChoice = choice;
      if (choice.quality === "strong") {
        if (!alreadyStrong) {
          const basePts = runtime.hadMistake ? 90 : 125;
          this.streak += 1;
          this.score += basePts + Math.min(40, (this.streak - 1) * 10);
        }
        this.audio.playPaperSwap();
        this.audio.playBreakthrough();
        this.recomputeRadar(true);
        const remainingWeak = this.paragraphStates.filter(
          (p) => p.block.needsRevision && p.selectedChoice?.quality !== "strong"
        );
        if (remainingWeak.length === 0) {
          this.completeCurrentDraft();
        } else {
          this.selectedParagraphId = remainingWeak[0].block.id;
          this.renderNotebook();
          this.renderRevisionDrawer(choice.mentorFeedback, false);
        }
      } else {
        runtime.hadMistake = true;
        this.streak = 0;
        this.audio.playClicheTap();
        this.recomputeRadar(false);
        this.renderNotebook();
        this.renderRevisionDrawer(choice.mentorFeedback, true);
      }
      this.updateHud();
    }
    recomputeRadar(glowBoost) {
      const axes = { ...this.activeDraft.baseRadar };
      const arcLevels = [];
      for (const p of this.paragraphStates) {
        if (p.selectedChoice) {
          const d = p.selectedChoice.radarDelta;
          axes.voice = clamp(axes.voice + (d.voice || 0), 8, 100);
          axes.specificity = clamp(axes.specificity + (d.specificity || 0), 8, 100);
          axes.turningPoint = clamp(axes.turningPoint + (d.turningPoint || 0), 8, 100);
          axes.reflection = clamp(axes.reflection + (d.reflection || 0), 8, 100);
          axes.arc = clamp(axes.arc + (d.arc || 0), 8, 100);
          arcLevels.push(p.selectedChoice.arcLift);
        } else {
          arcLevels.push(p.block.initialArcLevel);
        }
      }
      this.radarAxes = axes;
      const avg = this.getAuthenticityAverage();
      const activeBeatIndex = this.paragraphStates.findIndex(
        (p) => p.block.id === this.selectedParagraphId
      );
      this.radarRenderer.setTargets(axes, arcLevels, activeBeatIndex, glowBoost);
      this.radarTargetPillEl.textContent = avg >= TARGET_THRESHOLD ? `Target Hit (${avg}%)` : `Target ${TARGET_THRESHOLD}%+`;
      this.arcStatusPillEl.textContent = avg >= TARGET_THRESHOLD ? "Luminous Arc" : "Refining Beats";
    }
    getAuthenticityAverage() {
      const a = this.radarAxes;
      return Math.round((a.voice + a.specificity + a.turningPoint + a.reflection + a.arc) / 5);
    }
    completeCurrentDraft() {
      const auth = this.getAuthenticityAverage();
      const perfect = this.paragraphStates.every((p) => !p.hadMistake);
      const completionBonus = 250 + (perfect ? 75 : 0);
      this.score += completionBonus;
      this.timeRemaining = Math.min(SESSION_DURATION, this.timeRemaining + DRAFT_TIME_BONUS);
      if (this.coffeeCooldown > 0) {
        this.coffeeCooldown = Math.max(0, this.coffeeCooldown - 12);
      }
      this.completedRecords.push({
        draftId: this.activeDraft.id,
        title: this.activeDraft.title,
        studentName: this.activeDraft.studentName,
        authenticityScore: auth,
        perfectFirstTry: perfect
      });
      this.audio.playDraftComplete();
      this.deskAmbient.burstGoldSparkles();
      this.renderNotebook();
      this.revisionDrawerEl.classList.add("hidden");
      this.stampSubEl.textContent = `Authenticity ${auth}% \u2022 +${DRAFT_TIME_BONUS}s Bonus`;
      this.stampOverlayEl.classList.add("visible");
      this.stampTimer = 1.4;
      this.updateHud();
      this.updatePropsUi();
    }
    renderNotebook() {
      this.paragraphsEl.innerHTML = "";
      for (const p of this.paragraphStates) {
        const card = document.createElement("div");
        card.className = "para-card";
        card.dataset.paraId = p.block.id;
        const isSelected = p.block.id === this.selectedParagraphId;
        const quality = p.selectedChoice?.quality ?? null;
        if (!p.block.needsRevision) {
          card.classList.add("anchor", "refined");
        } else if (quality === "strong") {
          card.classList.add("refined");
        } else {
          card.classList.add("needs-work");
        }
        if (isSelected) {
          card.classList.add("selected");
        }
        const textCol = document.createElement("div");
        const roleRow = document.createElement("div");
        roleRow.className = "para-role-row";
        const roleSpan = document.createElement("span");
        roleSpan.className = "para-role";
        roleSpan.textContent = p.block.role;
        roleRow.appendChild(roleSpan);
        const statusSpan = document.createElement("span");
        statusSpan.className = "para-status";
        if (!p.block.needsRevision) {
          statusSpan.classList.add("strong");
          statusSpan.textContent = "ANCHOR";
        } else if (quality === "strong") {
          statusSpan.classList.add("strong");
          statusSpan.textContent = "REFINED";
        } else if (quality === "tell_heavy") {
          statusSpan.classList.add("tell");
          statusSpan.textContent = "TELL-HEAVY";
        } else {
          statusSpan.classList.add("weak");
          statusSpan.textContent = "CLICH\xC9 / WEAK";
        }
        roleRow.appendChild(statusSpan);
        const bodyP = document.createElement("p");
        bodyP.className = "para-text";
        bodyP.textContent = p.selectedChoice ? p.selectedChoice.text : p.block.initialText;
        textCol.appendChild(roleRow);
        textCol.appendChild(bodyP);
        const noteEl = document.createElement("div");
        noteEl.className = "margin-note";
        if (!p.block.needsRevision) {
          noteEl.classList.add("glowing");
          noteEl.textContent = p.block.initialMarginNote || "Strong model paragraph.";
        } else if (p.selectedChoice) {
          if (p.selectedChoice.quality === "strong") {
            noteEl.classList.add("glowing");
          } else {
            noteEl.classList.add("warning");
          }
          noteEl.textContent = p.selectedChoice.marginNote;
        } else {
          noteEl.textContent = p.block.diagnosisHint;
        }
        card.appendChild(textCol);
        card.appendChild(noteEl);
        if (p.block.needsRevision) {
          card.setAttribute("role", "button");
          card.setAttribute("tabindex", "0");
          card.addEventListener("click", () => this.selectParagraph(p.block.id));
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              this.selectParagraph(p.block.id);
            }
          });
        }
        this.paragraphsEl.appendChild(card);
      }
      const selectedEl = this.paragraphsEl.querySelector(".para-card.selected");
      if (selectedEl && typeof selectedEl.scrollIntoView === "function") {
        selectedEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
    renderRevisionDrawer(feedbackOverride, isWarning = false) {
      const runtime = this.getSelectedParagraphRuntime();
      if (!runtime || !runtime.block.needsRevision || this.stampTimer > 0) {
        this.revisionDrawerEl.classList.add("hidden");
        return;
      }
      this.revisionDrawerEl.classList.remove("hidden");
      this.revisionTitleEl.textContent = `Revise: ${runtime.block.role}`;
      const feedbackText = feedbackOverride ?? (runtime.selectedChoice ? runtime.selectedChoice.mentorFeedback : "Pick the grounded, specific revision to lift the radar");
      this.revisionFeedbackEl.textContent = feedbackText;
      this.revisionFeedbackEl.classList.toggle("warn", isWarning);
      this.choicesGridEl.innerHTML = "";
      runtime.shuffledChoices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        if (runtime.selectedChoice?.id === choice.id) {
          btn.classList.add(choice.quality === "strong" ? "picked-strong" : "picked-weak");
        }
        const tag = document.createElement("span");
        tag.className = "choice-tag";
        tag.textContent = `Option ${idx + 1}`;
        const txt = document.createElement("span");
        txt.textContent = choice.text;
        btn.appendChild(tag);
        btn.appendChild(txt);
        btn.addEventListener("click", () => this.applyChoice(runtime.block.id, choice));
        this.choicesGridEl.appendChild(btn);
      });
    }
    activateCoffee() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.coffeeActive || this.coffeeCooldown > 0) return false;
      this.coffeeActive = true;
      this.coffeeRemaining = COFFEE_DURATION;
      this.deskAmbient.setCoffeeSlow(true);
      this.audio.playCoffeeSteam();
      this.updatePropsUi();
      this.updateHud();
      return true;
    }
    triggerPrinterJam() {
      if (this.screen !== "playing" || this.printerJammed || this.stampTimer > 0) return;
      this.printerJammed = true;
      this.printerClicksRemaining = JAM_CLICKS_REQUIRED;
      this.audio.playPrinterJam();
      this.updatePropsUi();
    }
    handlePrinterRepairClick() {
      if (!this.printerJammed) return;
      this.printerClicksRemaining = Math.max(0, this.printerClicksRemaining - 1);
      this.audio.playPrinterFix();
      if (this.printerClicksRemaining <= 0) {
        this.printerJammed = false;
        this.nextJamTimer = 38 + Math.random() * 14;
        this.score += 50;
        this.updateHud();
      }
      this.updatePropsUi();
    }
    updatePropsUi() {
      const coffeeReady = !this.coffeeActive && this.coffeeCooldown <= 0;
      this.propCoffeeEl.disabled = !coffeeReady && !this.coffeeActive;
      this.propCoffeeEl.classList.toggle("ready-steam", coffeeReady);
      this.propCoffeeEl.classList.toggle("active-glow", this.coffeeActive);
      if (this.coffeeActive) {
        this.coffeeSubEl.textContent = `Slow ${Math.ceil(this.coffeeRemaining)}s`;
      } else if (this.coffeeCooldown > 0) {
        this.coffeeSubEl.textContent = `Brewing ${Math.ceil(this.coffeeCooldown)}s`;
      } else {
        this.coffeeSubEl.textContent = "Ready! Slow Clock";
      }
      this.propPrinterEl.classList.toggle("jam-alert", this.printerJammed);
      this.printerSpriteEl.classList.toggle("jammed", this.printerJammed);
      this.jamLockOverlayEl.classList.toggle("visible", this.printerJammed);
      if (this.printerJammed) {
        this.printerSubEl.textContent = `JAM! (${this.printerClicksRemaining}x)`;
        this.btnClearJamModalEl.textContent = `Clear Jam (${this.printerClicksRemaining} click${this.printerClicksRemaining === 1 ? "" : "s"} left)`;
      } else {
        this.printerSubEl.textContent = "Ready";
      }
      const count = this.completedRecords.length;
      this.stackSubEl.textContent = `${count} Refined`;
    }
    updateHud() {
      const secs = Math.max(0, Math.ceil(this.timeRemaining));
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      this.hudTimerEl.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      this.timerPillEl.classList.toggle("timer-slow", this.coffeeActive);
      this.timerPillEl.classList.toggle("timer-low", !this.coffeeActive && secs <= 20);
      this.hudDraftsEl.textContent = String(this.completedRecords.length);
      this.hudScoreEl.textContent = String(this.score);
    }
    finishSession() {
      this.screen = "gameover";
      this.coffeeActive = false;
      this.printerJammed = false;
      this.deskAmbient.setCoffeeSlow(false);
      this.jamLockOverlayEl.classList.remove("visible");
      this.stampOverlayEl.classList.remove("visible");
      const count = this.completedRecords.length;
      const avgAuth = count > 0 ? Math.round(
        this.completedRecords.reduce((acc, r) => acc + r.authenticityScore, 0) / count
      ) : this.getAuthenticityAverage();
      let bestArcText = "Keep diagnosing clich\xE9s to craft your first complete arc!";
      if (count > 0) {
        const best = [...this.completedRecords].sort(
          (a, b) => b.authenticityScore - a.authenticityScore
        )[0];
        bestArcText = `Best Narrative Arc: "${best.title}" (${best.authenticityScore}% Authenticity)`;
      }
      this.sumDraftsEl.textContent = String(count);
      this.sumAuthEl.textContent = `${avgAuth}%`;
      this.sumScoreEl.textContent = String(this.score);
      this.sumBestArcEl.textContent = bestArcText;
      this.studioShellEl.classList.add("modal-hidden");
      this.summaryOverlayEl.classList.remove("hidden");
      this.records = {
        schemaVersion: 1,
        bestScore: Math.max(this.records.bestScore, this.score),
        bestDraftsInSession: Math.max(this.records.bestDraftsInSession, count),
        bestAuthenticity: Math.max(this.records.bestAuthenticity, avgAuth),
        totalDraftsRefined: this.records.totalDraftsRefined + count
      };
      void saveState("studio_records", this.records);
      this.updatePropsUi();
    }
    step(dt) {
      this.deskAmbient.update(dt);
      this.radarRenderer.update(dt);
      if (this.screen === "playing" && !this.paused) {
        if (this.coffeeActive) {
          this.coffeeRemaining -= dt;
          if (this.coffeeRemaining <= 0) {
            this.coffeeActive = false;
            this.coffeeRemaining = 0;
            this.coffeeCooldown = COFFEE_COOLDOWN;
            this.deskAmbient.setCoffeeSlow(false);
          }
        } else if (this.coffeeCooldown > 0) {
          this.coffeeCooldown = Math.max(0, this.coffeeCooldown - dt);
        }
        if (this.stampTimer > 0) {
          this.stampTimer -= dt;
          if (this.stampTimer <= 0) {
            this.stampTimer = 0;
            this.stampOverlayEl.classList.remove("visible");
            const nextIdx = (this.activeDraftIndex + 1) % ESSAY_DRAFTS.length;
            if (nextIdx === 0) this.draftCycleCount += 1;
            this.loadDraft(nextIdx, true);
          }
        } else {
          const clockScale = this.coffeeActive ? COFFEE_TIME_SCALE : 1;
          this.timeRemaining = Math.max(0, this.timeRemaining - dt * clockScale);
          if (!this.printerJammed && this.timeRemaining > 18) {
            this.nextJamTimer -= dt;
            if (this.nextJamTimer <= 0) {
              this.triggerPrinterJam();
            }
          }
          if (this.timeRemaining <= 0) {
            this.finishSession();
          }
        }
        this.updateHud();
        this.updatePropsUi();
      }
    }
    loop = (nowMs) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      this.pollGamepad();
      this.step(dt);
      this.deskAmbient.render();
      this.radarRenderer.render();
      requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.printerJammed ? 0 : 1,
        timeRemaining: Math.round(this.timeRemaining * 100) / 100,
        sessionDuration: SESSION_DURATION,
        draftsCompleted: this.completedRecords.length,
        activeDraftIndex: this.activeDraftIndex,
        activeDraftTitle: this.activeDraft.title,
        selectedParagraphId: this.selectedParagraphId,
        radarAxes: { ...this.radarAxes },
        authenticityAvg: this.getAuthenticityAverage(),
        targetThreshold: TARGET_THRESHOLD,
        coffeeActive: this.coffeeActive,
        coffeeRemaining: Math.round(this.coffeeRemaining * 100) / 100,
        coffeeCooldown: Math.round(this.coffeeCooldown * 100) / 100,
        coffeeReady: !this.coffeeActive && this.coffeeCooldown <= 0,
        printerJammed: this.printerJammed,
        printerClicksRemaining: this.printerClicksRemaining,
        muted: this.audio.isMuted(),
        paused: this.paused,
        player: {
          x: 0,
          y: 0,
          draftsCompleted: this.completedRecords.length,
          streak: this.streak
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.deskAmbient.render();
          self.radarRenderer.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        triggerPrinterJam() {
          self.triggerPrinterJam();
        },
        activateCoffee() {
          return self.activateCoffee();
        },
        startSession() {
          self.startSession();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new EssayArcStudioGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9kcmFmdHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9kZXNrQW1iaWVudC50cyIsICIuLi9zcmMvc3lzdGVtcy9yYWRhckNhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgRXNzYXlEcmFmdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVTU0FZX0RSQUZUUzogRXNzYXlEcmFmdFtdID0gW1xuICB7XG4gICAgaWQ6ICdyb2JvdGljcy1zb2xkZXJpbmcnLFxuICAgIHRpdGxlOiAnVGhlIDMgQU0gU29sZGVyaW5nIElyb24nLFxuICAgIHN0dWRlbnROYW1lOiAnTWF5YSBDaGVuJyxcbiAgICB0b3BpY1RhZzogJ1JvYm90aWNzICYgRmFpbHVyZScsXG4gICAgcHJvbXB0Q3VlOiAnQW5jaG9yIHRoZSBlc3NheSBpbiB0aGUgbWlkbmlnaHQgd2lyaW5nIGZhaWx1cmUgaW5zdGVhZCBvZiBsaXN0aW5nIGNsdWIgdGl0bGVzLicsXG4gICAgYmFzZVJhZGFyOiB7XG4gICAgICB2b2ljZTogMzgsXG4gICAgICBzcGVjaWZpY2l0eTogMzAsXG4gICAgICB0dXJuaW5nUG9pbnQ6IDM0LFxuICAgICAgcmVmbGVjdGlvbjogMzIsXG4gICAgICBhcmM6IDM2LFxuICAgIH0sXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3JvYi0xJyxcbiAgICAgICAgcm9sZTogJ09wZW5pbmcgSG9vaycsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdSZXN1bWUtcmVjYXAgYm9hc3QgXHUyMDE0IHJlcGxhY2Ugd2l0aCBhIGNvbmNyZXRlIHNlbnNvcnkgbW9tZW50LicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjYsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdTaW5jZSBmcmVzaG1hbiB5ZWFyLCBJIGhhdmUgYWx3YXlzIGJlZW4gYSBuYXR1cmFsIGxlYWRlciBhbmQgcGFzc2lvbmF0ZSBTVEVNIHN0dWRlbnQgd2hvIG92ZXJjYW1lIG1hbnkgZGlmZmljdWx0IGNoYWxsZW5nZXMgYXMgQ2FwdGFpbiBvZiB0aGUgUm9ib3RpY3MgQ2x1Yi4nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyb2ItMS1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ0dyb3VuZGVkIFNjZW5lJyxcbiAgICAgICAgICAgIHRleHQ6ICdBdCAyOjQ3IGEubS4sIHRoZSBzbWVsbCBvZiBzY29yY2hlZCByb3NpbiBtZWFudCBJIGhhZCBqdXN0IGZyaWVkIG91ciBkcml2ZXRyYWluIGJvYXJkIG5pbmUgaG91cnMgYmVmb3JlIHJlZ2lvbmFsIGluc3BlY3Rpb24uJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdWaXZpZCBzZW5zb3J5IGhvb2sgXHUyMDE0IGRyb3BzIHVzIHN0cmFpZ2h0IGludG8gdGhlIHN0YWtlcyEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTcGVjaWZpYyB0aW1lc3RhbXAgYW5kIHNlbnNvcnkgZGV0YWlsIGltbWVkaWF0ZWx5IGVzdGFibGlzaCB2b2ljZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTgsIHNwZWNpZmljaXR5OiAyMiwgdHVybmluZ1BvaW50OiAxMCwgYXJjOiAxNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogODQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi0xLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdEcmFtYXRpYyBTdW1tYXJ5JyxcbiAgICAgICAgICAgIHRleHQ6ICdOb3RoaW5nIGluIG15IGVudGlyZSBoaWdoIHNjaG9vbCBjYXJlZXIgY291bGQgaGF2ZSBwcmVwYXJlZCBteSB0cmVtYmxpbmcgc291bCBmb3IgdGhlIGNhdGFzdHJvcGhpYyBlbmdpbmVlcmluZyBjcmlzaXMgdGhhdCBzdHJ1Y2sgdGhhdCBmYXRlZnVsIG5pZ2h0LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnT3ZlcndyaXR0ZW4gbWVsb2RyYW1hIFx1MjAxNCB0ZWxsLWhlYXZ5LicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ01lbG9kcmFtYXRpYyBhZGplY3RpdmVzIHRlbGwgdXMgaXQgd2FzIGludGVuc2UgaW5zdGVhZCBvZiBzaG93aW5nIHRoZSBzY2VuZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogNCwgc3BlY2lmaWNpdHk6IDQsIGFyYzogNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi0xLWNsaWNoZScsXG4gICAgICAgICAgICBxdWFsaXR5OiAnY2xpY2hlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQWJzdHJhY3QgUmVzdW1lJyxcbiAgICAgICAgICAgIHRleHQ6ICdCZWluZyBSb2JvdGljcyBDYXB0YWluIHRhdWdodCBtZSB0aGF0IHRydWUgbGVhZGVycyBuZXZlciBnaXZlIHVwLCBubyBtYXR0ZXIgaG93IHRvdWdoIHRoZSBjb21wZXRpdGlvbiBiZWNvbWVzLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnQ2xpY2hcdTAwRTkgc2xvZ2FuIFx1MjAxNCBzb3VuZHMgbGlrZSBhIGJyb2NodXJlLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0dlbmVyaWMgcGxhdGl0dWRlOyBhZG1pc3Npb25zIHJlYWRlcnMgc2VlIHRoaXMgc2VudGVuY2UgaHVuZHJlZHMgb2YgdGltZXMuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IC00LCBzcGVjaWZpY2l0eTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JvYi0yJyxcbiAgICAgICAgcm9sZTogJ1R1cm5pbmctUG9pbnQgU2NlbmUnLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnVmFndWUgc3VtbWFyeSBvZiB0ZWFtd29yayBcdTIwMTQgem9vbSBpbiBvbiBvbmUgZGVjaXNpdmUgdHVybmluZyBwb2ludC4nLFxuICAgICAgICBpbml0aWFsQXJjTGV2ZWw6IDI4LFxuICAgICAgICBpbml0aWFsVGV4dDpcbiAgICAgICAgICAnV2hlbiBvdXIgcm9ib3QgYnJva2UsIEkgd29ya2VkIHZlcnkgaGFyZCB3aXRoIG15IHRlYW1tYXRlcyB0byBmaXggdGhlIHByb2JsZW0gYW5kIHdlIGFsbCBjb2xsYWJvcmF0ZWQgZWZmZWN0aXZlbHkgdW5kZXIgcHJlc3N1cmUgdG8gbWFrZSBpdCB3b3JrLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi0yLWNsaWNoZScsXG4gICAgICAgICAgICBxdWFsaXR5OiAnY2xpY2hlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnR2VuZXJpYyBUZWFtd29yaycsXG4gICAgICAgICAgICB0ZXh0OiAnSSByYWxsaWVkIHRoZSB0ZWFtIHdpdGggcG9zaXRpdmUgZW5lcmd5IGFuZCByZW1pbmRlZCBldmVyeW9uZSB0aGF0IHRlYW13b3JrIG1ha2VzIHRoZSBkcmVhbSB3b3JrIHVudGlsIG1vcm5pbmcuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdSZXN1bWUgYnV6endvcmRzIFx1MjAxNCBubyBjb25jcmV0ZSBhY3Rpb24uJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnTGFja3Mgc3BlY2lmaWMgdmlzdWFsIGFjdGlvbjsgd2hvIGRpZCB3aGF0IGluIHRoZSByb29tPycsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHR1cm5pbmdQb2ludDogLTQsIHNwZWNpZmljaXR5OiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMjQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi0yLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnVHVybmluZy1Qb2ludCBNb21lbnQnLFxuICAgICAgICAgICAgdGV4dDogJ015IGJsaXN0ZXJlZCB0aHVtYiBob3ZlcmVkIG92ZXIgdGhlIHNwYXJlIGJvYXJkIHVudGlsIFByaXlhLCBhIGZyZXNobWFuIEkgaGFkIGJhcmVseSBsZXQgdG91Y2ggYSB3cmVuY2gsIHNsaWQgYSBoYW5kLWRyYXduIHdpcmluZyBieXBhc3MgYWNyb3NzIHRoZSBiZW5jaC4gRm9yIHRoZSBmaXJzdCB0aW1lIGFsbCBzZWFzb24sIEkgcHV0IGRvd24gdGhlIGlyb24gYW5kIGxpc3RlbmVkLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnQnJlYWt0aHJvdWdoIHBpdm90IFx1MjAxNCBsZXR0aW5nIGdvIG9mIGNvbnRyb2whJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnQSBzaW5nbGUgcGh5c2ljYWwgZ2VzdHVyZSAoXCJwdXQgZG93biB0aGUgaXJvblwiKSBhbmNob3JzIHRoZSBlbW90aW9uYWwgdHVybi4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTYsIHNwZWNpZmljaXR5OiAyMCwgdHVybmluZ1BvaW50OiAyOCwgcmVmbGVjdGlvbjogMTAsIGFyYzogMjAgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDk2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdyb2ItMi10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnVGVsbGluZyB0aGUgTGVzc29uJyxcbiAgICAgICAgICAgIHRleHQ6ICdJbiB0aGF0IGVhcnRoLXNoYXR0ZXJpbmcgbW9tZW50LCBJIHN1ZGRlbmx5IHJlYWxpemVkIEkgaGFkIGJlZW4gY29udHJvbGxpbmcgdG9vIG11Y2ggYW5kIGltbWVkaWF0ZWx5IGJlY2FtZSBhIGh1bWJsZSBsaXN0ZW5lci4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0luc3RhbnQgZXBpcGhhbnkgXHUyMDE0IHVuZWFybmVkIHNoaWZ0LicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0Fubm91bmNpbmcgYSBzdWRkZW4gcmVhbGl6YXRpb24gc2tpcHMgdGhlIGFjdHVhbCBodW1hbiBtb21lbnQgdGhhdCBjYXVzZWQgaXQuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdHVybmluZ1BvaW50OiA4LCByZWZsZWN0aW9uOiA0LCBhcmM6IDYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDUwLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JvYi0zJyxcbiAgICAgICAgcm9sZTogJ1JlZmxlY3Rpb24gJiBHcm93dGgnLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiBmYWxzZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ0FscmVhZHkgZ3JvdW5kZWQgYW5kIHJlZmxlY3RpdmUuJyxcbiAgICAgICAgaW5pdGlhbE1hcmdpbk5vdGU6ICdNb2RlbCBhbmNob3IgXHUyMDE0IHN0cm9uZyBjb25jcmV0ZSByZWZsZWN0aW9uLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogODIsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdPdXIgcGF0Y2hlZCBjaGFzc2lzIGxpbXBlZCBpbnRvIGVsZXZlbnRoIHBsYWNlLCB0d28gc3BvdHMgc2hvcnQgb2YgZmluYWxzLiBZZXQgd2F0Y2hpbmcgUHJpeWEgZXhwbGFpbiBoZXIgYnlwYXNzIGNpcmN1aXQgdG8gdGhlIGp1ZGdlcyBmZWx0IHNoYXJwZXIgdGhhbiBhbnkgdHJvcGh5IEkgaGFkIGNoYXNlZCBhbG9uZS4nLFxuICAgICAgICBjaG9pY2VzOiBbXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncm9iLTQnLFxuICAgICAgICByb2xlOiAnQ2xvc2luZyBJbnNpZ2h0JyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ0NsaWNoXHUwMEU5IHdyYXAtdXAgXHUyMDE0IGVhcm4gYSBxdWlldGVyLCBzcGVjaWZpYyBjbG9zaW5nIGluc2lnaHQuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNSxcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0luIGNvbmNsdXNpb24sIHRoaXMgdW5mb3JnZXR0YWJsZSBleHBlcmllbmNlIHRhdWdodCBtZSBsZWFkZXJzaGlwLCByZXNpbGllbmNlLCBhbmQgcGVyc2V2ZXJhbmNlIHRoYXQgd2lsbCBoZWxwIG1lIHN1Y2NlZWQgaW4gY29sbGVnZSBhbmQgYmV5b25kLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi00LXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdHcmFuZGlvc2UgUHJvbWlzZScsXG4gICAgICAgICAgICB0ZXh0OiAnQXJtZWQgd2l0aCB0aGVzZSBpbnZhbHVhYmxlIGxpZmUgbGVzc29ucywgSSBhbSByZWFkeSB0byByZXZvbHV0aW9uaXplIGVuZ2luZWVyaW5nIHRlYW1zIG9uIHlvdXIgY2FtcHVzIGFuZCBjaGFuZ2UgdGhlIHdvcmxkLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnT3ZlcmJsb3duIHNhbGVzIHBpdGNoLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0tlZXAgdGhlIGVuZGluZyBncm91bmRlZCBpbiB5b3VyIHJlYWwgdm9pY2UgcmF0aGVyIHRoYW4gYSBncmFuZCBwbGVkZ2UuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgcmVmbGVjdGlvbjogNCwgYXJjOiA1IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA0OCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAncm9iLTQtY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdGaXZlLVBhcmFncmFwaCBTdW1tYXJ5JyxcbiAgICAgICAgICAgIHRleHQ6ICdPdmVyYWxsLCByb2JvdGljcyBwcm92ZWQgdGhhdCBmYWlsdXJlIGlzIHNpbXBseSBhIHN0ZXBwaW5nIHN0b25lIHRvIHN1Y2Nlc3MgZm9yIGFueSBkZXRlcm1pbmVkIHN0dWRlbnQuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdGb3J0dW5lLWNvb2tpZSBjbGljaFx1MDBFOS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdBdm9pZCBzdW1tYXJpemluZyB0aGUgbW9yYWwgbGlrZSBhIG1vdGl2YXRpb25hbCBwb3N0ZXIuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgcmVmbGVjdGlvbjogLTUsIHZvaWNlOiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMjAsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3JvYi00LXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRWFybmVkIENsb3NpbmcgSW1hZ2UnLFxuICAgICAgICAgICAgdGV4dDogJ0kgc3RpbGwga2VlcCB0aGF0IHNjb3JjaGVkIGJvYXJkIHRhcGVkIGFib3ZlIG15IGRlc2tcdTIwMTRub3QgYXMgcHJvb2YgdGhhdCBJIHN1cnZpdmVkIGEgbGF0ZSBuaWdodCwgYnV0IGFzIGEgcmVtaW5kZXIgdGhhdCB0aGUgc21hcnRlc3QgY2lyY3VpdCBpbiB0aGUgcm9vbSBpcyByYXJlbHkgdGhlIG9uZSBJIHdpcmUgYWxvbmUuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDYWxsYmFjayBpbWFnZSArIGVhcm5lZCBpbnNpZ2h0IScsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0NhbGxiYWNrcyB0byB0aGUgc2NvcmNoZWQgYm9hcmQgY2xvc2UgdGhlIG5hcnJhdGl2ZSBhcmMgd2l0aCBxdWlldCBhdXRob3JpdHkuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE2LCBzcGVjaWZpY2l0eTogMTQsIHR1cm5pbmdQb2ludDogMTIsIHJlZmxlY3Rpb246IDMwLCBhcmM6IDIyIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA5MixcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmFuZG1vdGhlcnMta2l0Y2hlbicsXG4gICAgdGl0bGU6ICdDYXJkYW1vbSAmIENoaXBwZWQgRW5hbWVsJyxcbiAgICBzdHVkZW50TmFtZTogJ0FyanVuIFBhdGVsJyxcbiAgICB0b3BpY1RhZzogJ0ZhbWlseSAmIEhlcml0YWdlJyxcbiAgICBwcm9tcHRDdWU6ICdNb3ZlIHBhc3QgZ2VuZXJpYyBcImZvb2QgYnJpbmdzIHVzIHRvZ2V0aGVyXCIgaW50byBhIHNwZWNpZmljIG1vbWVudCBvZiB0cmFuc2xhdGlvbi4nLFxuICAgIGJhc2VSYWRhcjoge1xuICAgICAgdm9pY2U6IDM2LFxuICAgICAgc3BlY2lmaWNpdHk6IDMyLFxuICAgICAgdHVybmluZ1BvaW50OiAzMCxcbiAgICAgIHJlZmxlY3Rpb246IDMwLFxuICAgICAgYXJjOiAzNCxcbiAgICB9LFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdraXQtMScsXG4gICAgICAgIHJvbGU6ICdPcGVuaW5nIEhvb2snLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnQnJvYWQgY3VsdHVyYWwgY2xpY2hcdTAwRTkgXHUyMDE0IGdyb3VuZCB1cyBpbiB0aGUga2l0Y2hlbiB3aXRoIHNlbnNvcnkgZGV0YWlsLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdGb29kIGhhcyBhbHdheXMgYmVlbiB0aGUgaGVhcnQgb2YgbXkgY3VsdHVyZSBhbmQgYnJpbmdzIG15IGZhbWlseSBjbG9zZXIgdG9nZXRoZXIgZXZlcnkgc2luZ2xlIGhvbGlkYXkgaW4gYSB0cnVseSBzcGVjaWFsIHdheS4nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdraXQtMS1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ1NlbnNvcnkgQW5jaG9yJyxcbiAgICAgICAgICAgIHRleHQ6ICdEYWRpIG1lYXN1cmVzIGNhcmRhbW9tIGluIHRoZSBob2xsb3cgb2YgaGVyIHBhbG0sIHRhcHBpbmcgdGhlIGNoaXBwZWQgZW5hbWVsIHBvdCB0d2ljZSB3aGVuIHRoZSBtaWxrIHNtZWxscyBmYWludGx5IG9mIHRvYXN0ZWQgc3VnYXIuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdUYWN0aWxlICYgYXJvbWF0aWMgXHUyMDE0IHVubWlzdGFrYWJsZSB2b2ljZSEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTcGVjaWZpYyBwaHlzaWNhbCBoYWJpdHMgKFwidGFwcGluZyB0aGUgY2hpcHBlZCBlbmFtZWwgcG90XCIpIGJlYXQgZ2VuZXJhbGl0aWVzLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAyMCwgc3BlY2lmaWNpdHk6IDI0LCB0dXJuaW5nUG9pbnQ6IDEwLCBhcmM6IDE2IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA4NSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAna2l0LTEtY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdUZXh0Ym9vayBHZW5lcmFsaXphdGlvbicsXG4gICAgICAgICAgICB0ZXh0OiAnVGhyb3VnaG91dCBodW1hbiBoaXN0b3J5LCBjb29raW5nIGhhcyB1bml0ZWQgZ2VuZXJhdGlvbnMgYWNyb3NzIGxhbmd1YWdlIGJhcnJpZXJzIGFuZCBwcmVzZXJ2ZWQgY2hlcmlzaGVkIHRyYWRpdGlvbnMuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdFbmN5Y2xvcGVkaWEgb3BlbmVyIFx1MjAxNCB6ZXJvIHBlcnNvbmFsIHZvaWNlLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1NraXAgXCJ0aHJvdWdob3V0IGh1bWFuIGhpc3RvcnlcIlx1MjAxNHN0YXJ0IGluIHlvdXIgb3duIGtpdGNoZW4uJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IC02LCBzcGVjaWZpY2l0eTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDE4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdraXQtMS10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3ZlcnN0YXRlZCBFbW90aW9uJyxcbiAgICAgICAgICAgIHRleHQ6ICdFdmVyeSBtb21lbnQgSSBzcGVuZCBpbiBteSBncmFuZG1vdGhlclx1MjAxOXMgc2FjcmVkIGtpdGNoZW4gZmlsbHMgbXkgaGVhcnQgd2l0aCBvdmVyd2hlbG1pbmcgZ3JhdGl0dWRlIGFuZCBkZWVwIGFuY2VzdHJhbCBwcmlkZS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1RlbGxzIGZlZWxpbmdzIHdpdGhvdXQgc2hvd2luZyB3aHkuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnTGV0IHRoZSBkZXRhaWxzIGV2b2tlIHdhcm10aCBpbnN0ZWFkIG9mIGRlY2xhcmluZyBcIm92ZXJ3aGVsbWluZyBncmF0aXR1ZGUuXCInLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogNCwgcmVmbGVjdGlvbjogNCwgYXJjOiA0IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA0NCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdraXQtMicsXG4gICAgICAgIHJvbGU6ICdUdXJuaW5nLVBvaW50IFNjZW5lJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ1RlbGxzIGFib3V0IGEgbGFuZ3VhZ2UgZ2FwIFx1MjAxNCBzaG93IHRoZSBleGFjdCB0dXJuaW5nLXBvaW50IGV4Y2hhbmdlLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjgsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdCZWNhdXNlIG15IEd1amFyYXRpIHdhcyBub3QgdmVyeSBmbHVlbnQsIGl0IHdhcyBoYXJkIHRvIGNvbW11bmljYXRlIHdpdGggaGVyIHNvbWV0aW1lcywgc28gSSBkZWNpZGVkIHRvIHdyaXRlIGRvd24gaGVyIHJlY2lwZXMgdG8gcHJlc2VydmUgb3VyIGhlcml0YWdlLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2tpdC0yLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdTdW1tYXJ5IG9mIEVmZm9ydCcsXG4gICAgICAgICAgICB0ZXh0OiAnSSBicmF2ZWx5IHRvb2sgb3V0IGEgbm90ZWJvb2sgYW5kIHdvcmtlZCB0aXJlbGVzc2x5IGV2ZXJ5IHdlZWtlbmQgdG8gYnJpZGdlIHRoZSBjb21tdW5pY2F0aW9uIGJhcnJpZXIgYmV0d2VlbiBvdXIgdHdvIHdvcmxkcy4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1N1bW1hcml6ZWQgbW9udGFnZSBcdTIwMTQgbWlzc2luZyBhIHNjZW5lLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1pvb20gaW4gb24gb25lIGFmdGVybm9vbiByYXRoZXIgdGhhbiBzdW1tYXJpemluZyBcImV2ZXJ5IHdlZWtlbmQuXCInLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IDYsIHNwZWNpZmljaXR5OiA2LCBhcmM6IDYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDQ4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdraXQtMi1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ0NvbmNyZXRlIFR1cm5pbmcgUG9pbnQnLFxuICAgICAgICAgICAgdGV4dDogJ1doZW4gSSBhc2tlZCBmb3IgZXhhY3QgdGVhc3Bvb25zLCBEYWRpIGxhdWdoZWQsIGNsb3NlZCBteSBsaW5lZCBub3RlYm9vaywgYW5kIGd1aWRlZCBteSB3cmlzdCBvdmVyIHRoZSBzaW1tZXJpbmcgZ2luZ2VyIHVudGlsIG15IGZpbmdlcnMgbGVhcm5lZCB0aGUgcGF1c2UgYmVmb3JlIGEgYm9pbC4gSW5zdGVhZCBvZiBudW1iZXJzLCBJIHNrZXRjaGVkIHN0ZWFtIGN1cmxzIGFuZCB3cm90ZSBcInVudGlsIHRoZSB3aW5kb3dzIGZvZy5cIicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnUmljaCB0dXJuaW5nIHBvaW50IFx1MjAxNCB0cmFuc2xhdGluZyBieSBzZW5zZXMhJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnU2hvd2luZyBoZXIgY2xvc2UgdGhlIG5vdGVib29rIGNyZWF0ZXMgYSB2aXZpZCwgbWVtb3JhYmxlIG5hcnJhdGl2ZSBwaXZvdC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTYsIHNwZWNpZmljaXR5OiAyMiwgdHVybmluZ1BvaW50OiAzMCwgcmVmbGVjdGlvbjogMTIsIGFyYzogMjIgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDk1LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdraXQtMi1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ0ZsYXQgRXhwbGFuYXRpb24nLFxuICAgICAgICAgICAgdGV4dDogJ0kgcXVpY2tseSBkaXNjb3ZlcmVkIHRoYXQgY29va2luZyBpcyBhIHVuaXZlcnNhbCBsYW5ndWFnZSB0aGF0IGRvZXMgbm90IHJlcXVpcmUgd29yZHMgdG8gdW5kZXJzdGFuZC4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0NsaWNoXHUwMEU5IGFwaG9yaXNtLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1wiVW5pdmVyc2FsIGxhbmd1YWdlXCIgaXMgYSB3b3JuIHBocmFzZVx1MjAxNHNob3cgaG93IHlvdSBjb21tdW5pY2F0ZWQgaW5zdGVhZC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IC00LCB2b2ljZTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2tpdC0zJyxcbiAgICAgICAgcm9sZTogJ1JlZmxlY3Rpb24gJiBHcm93dGgnLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnR2VuZXJpYyB0YWtlYXdheSBcdTIwMTQgY29ubmVjdCB0aGUgcmVjaXBlIG5vdGF0aW9uIHRvIGhvdyB5b3UgdGhpbmsgdG9kYXkuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAzMCxcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ1RoaXMgcHJvamVjdCBtYWRlIG1lIGFwcHJlY2lhdGUgbXkgcm9vdHMgbW9yZSBhbmQgdGF1Z2h0IG1lIHRvIGJlIHBhdGllbnQgYW5kIG9ic2VydmFudCBpbiBhbGwgYXNwZWN0cyBvZiBteSBsaWZlLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2tpdC0zLWNsaWNoZScsXG4gICAgICAgICAgICBxdWFsaXR5OiAnY2xpY2hlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnVmFndWUgTW9yYWwnLFxuICAgICAgICAgICAgdGV4dDogJ0kgbm93IGNoZXJpc2ggZXZlcnkgbW9tZW50IHdpdGggbXkgZWxkZXJzIGJlY2F1c2UgZmFtaWx5IHRyYWRpdGlvbnMgYXJlIHByaWNlbGVzcyB0cmVhc3VyZXMuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdHcmVldGluZy1jYXJkIHBocmFzaW5nLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1RvbyBnZW5lcmljOyB0aWUgeW91ciBpbnNpZ2h0IHRvIHRoZSBzcGVjaWZpYyB3YXkgeW91IGxlYXJuZWQgdG8gb2JzZXJ2ZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiAtNCwgdm9pY2U6IC00IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiAyNCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAna2l0LTMtdGVsbCcsXG4gICAgICAgICAgICBxdWFsaXR5OiAndGVsbF9oZWF2eScsXG4gICAgICAgICAgICBsYWJlbDogJ0Fic3RyYWN0IFJlYWxpemF0aW9uJyxcbiAgICAgICAgICAgIHRleHQ6ICdJIHJlYWxpemVkIHRoYXQgcHJlY2lzaW9uIGlzIG5vdCBhbHdheXMgZm91bmQgaW4gdGV4dGJvb2tzLCBhbmQgdGhhdCB3aXNkb20gY29tZXMgaW4gbWFueSB1bmV4cGVjdGVkIGZvcm1zLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnVHJ1ZSBpZGVhLCBidXQgc3RpbGwgYWJzdHJhY3QuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnR29vZCBrZXJuZWwgb2YgaW5zaWdodCwgYnV0IGdyb3VuZCBpdCBpbiBhIGNvbmNyZXRlIGFyZWEgb2YgeW91ciBsaWZlLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHJlZmxlY3Rpb246IDEwLCBhcmM6IDggfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDU2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdraXQtMy1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ0Vhcm5lZCBDb25uZWN0aW9uJyxcbiAgICAgICAgICAgIHRleHQ6ICdUcmFuc2xhdGluZyBEYWRpXHUyMDE5cyBpbnN0aW5jdHMgcmVzaGFwZWQgaG93IEkgYXBwcm9hY2ggY2hlbWlzdHJ5IGxhYiwgdG9vOiBkYXRhIHRhYmxlcyBtYXR0ZXIsIHlldCB0aGUgcmVhbCBjbHVlIGlzIG9mdGVuIHRoZSBmYWludCBzaGlmdCBpbiBjb2xvciBvciBzY2VudCBiZWZvcmUgdGhlIGVxdWF0aW9uIGNhdGNoZXMgdXAuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdVbmV4cGVjdGVkIGJyaWRnZSBcdTIwMTQgbGlua3Mga2l0Y2hlbiB0byBpbnRlbGxlY3QhJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnQ29ubmVjdGluZyBzZW5zb3J5IG9ic2VydmF0aW9uIHRvIGxhYiB3b3JrIHNob3dzIGF1dGhlbnRpYyBpbnRlbGxlY3R1YWwgZ3Jvd3RoLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAxNiwgc3BlY2lmaWNpdHk6IDE0LCB0dXJuaW5nUG9pbnQ6IDEyLCByZWZsZWN0aW9uOiAyOCwgYXJjOiAyMCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogOTAsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAna2l0LTQnLFxuICAgICAgICByb2xlOiAnQ2xvc2luZyBJbnNpZ2h0JyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogZmFsc2UsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdTdHJvbmcgZ3JvdW5kZWQgY2xvc2luZyBpbWFnZS4nLFxuICAgICAgICBpbml0aWFsTWFyZ2luTm90ZTogJ01vZGVsIGFuY2hvciBcdTIwMTQgcXVpZXQsIHJlc29uYW50IGVuZGluZy4nLFxuICAgICAgICBpbml0aWFsQXJjTGV2ZWw6IDg4LFxuICAgICAgICBpbml0aWFsVGV4dDpcbiAgICAgICAgICAnVHdlbHZlIHN0YWluZWQgaW5kZXggY2FyZHMgbm93IGxpdmUgaW5zaWRlIG15IGJhY2twYWNrXHUyMDE0aGFsZiBHdWphcmF0aSB2ZXJicywgaGFsZiBtYXJnaW4gc2tldGNoZXNcdTIwMTRyZW1pbmRpbmcgbWUgdGhhdCBmbHVlbmN5IGJlZ2lucyB0aGUgbW9tZW50IHlvdSBzdG9wIGRlbWFuZGluZyBhIG5lYXQgdHJhbnNsYXRpb24uJyxcbiAgICAgICAgY2hvaWNlczogW10sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ25pZ2h0LXNoaWZ0LWJha2VyeScsXG4gICAgdGl0bGU6ICdGbG91ciBEdXN0IGF0IDQ6NDUgQU0nLFxuICAgIHN0dWRlbnROYW1lOiAnRWxlbmEgTW9yYWxlcycsXG4gICAgdG9waWNUYWc6ICdXb3JrICYgUmVzcG9uc2liaWxpdHknLFxuICAgIHByb21wdEN1ZTogJ1JlcGxhY2UgXCJoYXJkIHdvcmsgcGF5cyBvZmZcIiBjbGljaFx1MDBFOXMgd2l0aCB0aGUgdGV4dHVyZSBvZiBwcmUtZGF3biBiYWtlcnkgbGFib3IuJyxcbiAgICBiYXNlUmFkYXI6IHtcbiAgICAgIHZvaWNlOiAzNCxcbiAgICAgIHNwZWNpZmljaXR5OiAzMCxcbiAgICAgIHR1cm5pbmdQb2ludDogMzIsXG4gICAgICByZWZsZWN0aW9uOiAzMCxcbiAgICAgIGFyYzogMzIsXG4gICAgfSxcbiAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFrLTEnLFxuICAgICAgICByb2xlOiAnT3BlbmluZyBIb29rJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ0dlbmVyaWMgd29yay1ldGhpYyBjbGFpbSBcdTIwMTQgb3BlbiBpbnNpZGUgdGhlIDQ6NDUgQU0gYmFrZXJ5LicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdXb3JraW5nIGEgcGFydC10aW1lIGpvYiB3aGlsZSBtYWludGFpbmluZyBzdHJhaWdodCBBXHUyMDE5cyB0YXVnaHQgbWUgdGltZSBtYW5hZ2VtZW50LCBkaXNjaXBsaW5lLCBhbmQgdGhlIHRydWUgdmFsdWUgb2YgaGFyZCB3b3JrLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2Jhay0xLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnSW4tdGhlLU1vbWVudCBIb29rJyxcbiAgICAgICAgICAgIHRleHQ6ICdCZWZvcmUgdGhlIHN0cmVldGxpZ2h0cyBjbGljayBvZmYgb24gQ2VkYXIgQXZlbnVlLCBteSBzbmVha2VycyBsZWF2ZSBwYWxlIGZsb3VyIGZvb3RwcmludHMgYmV0d2VlbiB0aGUgcHJvb2ZpbmcgcmFjayBhbmQgdGhlIGNhc3QtaXJvbiBkZWNrIG92ZW4uJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdJbW1lZGlhdGUgYXRtb3NwaGVyZSAmIHBsYWNlIScsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1NlbnNvcnkgaW1hZ2VyeSBncm91bmRzIHRoZSByZWFkZXIgaW4geW91ciBwcmUtZGF3biB3b3JsZCBpbW1lZGlhdGVseS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTgsIHNwZWNpZmljaXR5OiAyMiwgdHVybmluZ1BvaW50OiAxMCwgYXJjOiAxNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogODQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2Jhay0xLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdEcmFtYXRpYyBTdHJ1Z2dsZScsXG4gICAgICAgICAgICB0ZXh0OiAnV2FraW5nIHVwIGluIHRoZSBmcmVlemluZyBkYXJrIGV2ZXJ5IG1vcm5pbmcgd2FzIHRoZSB1bHRpbWF0ZSB0ZXN0IG9mIG15IHdpbGxwb3dlciBhbmQgZGV0ZXJtaW5hdGlvbi4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1RlbGxpbmcgdXMgeW91IGhhdmUgd2lsbHBvd2VyLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1Nob3cgdGhlIHByZS1kYXduIHJvdXRpbmUgaW5zdGVhZCBvZiBzY29yaW5nIHlvdXIgb3duIHdpbGxwb3dlci4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogNCwgc3BlY2lmaWNpdHk6IDQsIGFyYzogNSB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDQsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2Jhay0xLWNsaWNoZScsXG4gICAgICAgICAgICBxdWFsaXR5OiAnY2xpY2hlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUmVzdW1lIEJ1bGxldCcsXG4gICAgICAgICAgICB0ZXh0OiAnQXMgYSBkZWRpY2F0ZWQgYmFrZXJ5IGFzc2lzdGFudCBmb3IgdHdvIHllYXJzLCBJIGJhbGFuY2VkIDIwIHdlZWtseSBob3VycyB3aXRoIEFQIGNvdXJzZXdvcmsuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdCZWxvbmdzIGluIHRoZSBBY3Rpdml0aWVzIGxpc3QsIG5vdCB0aGUgZXNzYXkuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnQWRtaXNzaW9ucyBhbHJlYWR5IHNlZXMgeW91ciBob3VycyBvbiB0aGUgYXBwbGljYXRpb25cdTIwMTRnaXZlIHRoZW0gdGhlIGh1bWFuIHN0b3J5LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAtNiwgc3BlY2lmaWNpdHk6IC0yIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiAyMCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWstMicsXG4gICAgICAgIHJvbGU6ICdUdXJuaW5nLVBvaW50IFNjZW5lJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ1NraW1zIG92ZXIgYSBtaXN0YWtlIFx1MjAxNCBkcmFtYXRpemUgdGhlIHJ1aW5lZCBzb3VyZG91Z2ggYmF0Y2guJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ09uZSBidXN5IFNhdHVyZGF5IEkgYWNjaWRlbnRhbGx5IG1lc3NlZCB1cCBhIGxhcmdlIG9yZGVyIG9mIGJyZWFkLCBmZWx0IHRlcnJpYmxlIGFib3V0IGl0LCBhbmQgdm93ZWQgdG8gcGF5IGNsb3NlciBhdHRlbnRpb24gdG8gZGV0YWlsIGZyb20gdGhlbiBvbi4nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiYWstMi1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ1N1cmZhY2UgQXBvbG9neScsXG4gICAgICAgICAgICB0ZXh0OiAnTWlzdGFrZXMgaGFwcGVuIHRvIGV2ZXJ5b25lLCBhbmQgSSBsZWFybmVkIHRoYXQgb3duaW5nIHVwIHRvIGVycm9ycyBpcyB0aGUgbWFyayBvZiB0cnVlIG1hdHVyaXR5LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnQWJzdHJhY3QgdHJ1aXNtIFx1MjAxNCBubyBzY2VuZS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdXaGF0IGFjdHVhbGx5IGhhcHBlbmVkIHRvIHRoZSBsb2F2ZXM/IEdpdmUgdXMgdGhlIGNvbmNyZXRlIHN0YWtlcy4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IC01LCBzcGVjaWZpY2l0eTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiYWstMi1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ1NwZWNpZmljIFR1cm5pbmcgUG9pbnQnLFxuICAgICAgICAgICAgdGV4dDogJ1doZW4gSSBwdWxsZWQgZWlnaHRlZW4gZmxhdCwgZGVuc2Ugc291cmRvdWdoIGJvdWxlcyBmcm9tIHRoZSBkZWNrXHUyMDE0SSBoYWQgbWlzcmVhZCB0aGUgaHVtaWQgcmFpbiBhbmQgb3Zlci1wcm9vZmVkIHRoZSByYWNrXHUyMDE0SSByZWFjaGVkIGZvciB0aGUgdHJhc2ggYmluLiBNci4gQWx2YXJleiBzdG9wcGVkIG15IGVsYm93LCBzbGljZWQgb25lIHdhcm0gaGVlbCwgYW5kIHR1cm5lZCB0aGUgd2hvbGUgYmF0Y2ggaW50byBnYXJsaWMgY3JvdXRvbnMgZm9yIHRoZSBzb3VwIGtpdGNoZW4gbmV4dCBkb29yLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnTWVtb3JhYmxlIHBpdm90IFx1MjAxNCBzYWx2YWdlIG92ZXIgc2hhbWUhJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnU3BlY2lmaWMgZGV0YWlscyAoMTggYm91bGVzLCBodW1pZCByYWluLCBnYXJsaWMgY3JvdXRvbnMpIG1ha2UgdGhlIGxlc3NvbiBlYXJuZWQuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE2LCBzcGVjaWZpY2l0eTogMjIsIHR1cm5pbmdQb2ludDogMjgsIHJlZmxlY3Rpb246IDEyLCBhcmM6IDIyIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA5NixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnYmFrLTItdGVsbCcsXG4gICAgICAgICAgICBxdWFsaXR5OiAndGVsbF9oZWF2eScsXG4gICAgICAgICAgICBsYWJlbDogJ0hhc3R5IFN1bW1hcnknLFxuICAgICAgICAgICAgdGV4dDogJ1NlZWluZyB0aGUgcnVpbmVkIGJyZWFkIGRldmFzdGF0ZWQgbWUsIHlldCBteSBib3NzIHNob3dlZCBpbmNyZWRpYmxlIGtpbmRuZXNzIGFuZCB0YXVnaHQgbWUgaG93IHRvIHR1cm4gbGVtb25zIGludG8gbGVtb25hZGUuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDbGljaFx1MDBFOSBpZGlvbSArIHN1bW1hcnkuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnUmVwbGFjZSBcImxlbW9ucyBpbnRvIGxlbW9uYWRlXCIgd2l0aCB3aGF0IE1yLiBBbHZhcmV6IGFjdHVhbGx5IGRpZC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IDYsIGFyYzogNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDYsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFrLTMnLFxuICAgICAgICByb2xlOiAnUmVmbGVjdGlvbiAmIEdyb3d0aCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IGZhbHNlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnU3Ryb25nIGVhcm5lZCByZWZsZWN0aW9uLicsXG4gICAgICAgIGluaXRpYWxNYXJnaW5Ob3RlOiAnTW9kZWwgYW5jaG9yIFx1MjAxNCBudWFuY2VkIHNlbGYtYXdhcmVuZXNzLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogODQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdJIHVzZWQgdG8gZXF1YXRlIGNvbXBldGVuY2Ugd2l0aCBuZXZlciBsZXR0aW5nIGFueW9uZSBzZWUgYSBjcmFja2VkIGNydXN0LiBXYXRjaGluZyBhIHJ1aW5lZCBiYXRjaCBmZWVkIHRoaXJ0eSBuZWlnaGJvcnMgYnJva2UgbXkgaGFiaXQgb2YgdHJlYXRpbmcgZXZlcnkgZmxhdyBhcyBhIHZlcmRpY3QuJyxcbiAgICAgICAgY2hvaWNlczogW10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jhay00JyxcbiAgICAgICAgcm9sZTogJ0Nsb3NpbmcgSW5zaWdodCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdHZW5lcmljIGVuZGluZyBcdTIwMTQgY2xvc2Ugd2l0aCBhIGdyb3VuZGVkLCBmb3J3YXJkLWxvb2tpbmcgaW1hZ2UuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0JlY2F1c2Ugb2YgbXkgYmFrZXJ5IGpvYiwgSSBrbm93IEkgaGF2ZSB0aGUgZ3JpdCBhbmQgcGVyc2V2ZXJhbmNlIHRvIGFjaGlldmUgYWxsIG9mIG15IGZ1dHVyZSBnb2FscyBpbiBjb2xsZWdlLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2Jhay00LXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdCaWcgQ2xhaW0nLFxuICAgICAgICAgICAgdGV4dDogJ0kgd2lsbCBjYXJyeSB0aGlzIHRpcmVsZXNzIHdvcmsgZXRoaWMgaW50byBldmVyeSBsZWN0dXJlIGhhbGwgYW5kIGxhYm9yYXRvcnksIG5ldmVyIHNldHRsaW5nIGZvciBhbnl0aGluZyBsZXNzIHRoYW4gZXhjZWxsZW5jZS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1NvdW5kcyBsaWtlIGEgY292ZXIgbGV0dGVyLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1N0YXkgaW4geW91ciBwZXJzb25hbCB2b2ljZSBpbnN0ZWFkIG9mIHNoaWZ0aW5nIGludG8gY292ZXItbGV0dGVyIGphcmdvbi4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiA0LCBhcmM6IDUgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDQ2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiYWstNC1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ0dyb3VuZGVkIENsb3NpbmcnLFxuICAgICAgICAgICAgdGV4dDogJ05vdywgd2hldGhlciBJIGFtIHJldmlzaW5nIGEgc3R1YmJvcm4gcHJvb2Ygb3Igc2NvcmluZyBkb3VnaCBiZWZvcmUgZGF3biwgSSBjaGVjayB0aGUgd2VhdGhlciBmaXJzdFx1MjAxNGFuZCBsZWF2ZSByb29tIGZvciB3aGF0IGNhbiBzdGlsbCBiZSByZW1hZGUuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDYWxsYmFjayB0byBodW1pZGl0eSArIGVhcm5lZCBwZXJzcGVjdGl2ZSEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTdWJ0bGUsIHNwZWNpZmljLCBhbmQgbGlua3MgYmFjayB0byB0aGUgdHVybmluZy1wb2ludCBzY2VuZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTgsIHNwZWNpZmljaXR5OiAxNCwgdHVybmluZ1BvaW50OiAxMiwgcmVmbGVjdGlvbjogMjgsIGFyYzogMjIgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDkyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdiYWstNC1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ1ByZWRpY3RhYmxlIE1vcmFsJyxcbiAgICAgICAgICAgIHRleHQ6ICdJbiB0aGUgZW5kLCBoYXJkIHdvcmsgdHJ1bHkgcGF5cyBvZmYgd2hlbiB5b3UgZ2l2ZSAxMTAgcGVyY2VudCBldmVyeSBkYXkuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDbGljaFx1MDBFOSBzbG9nYW4gKFwiMTEwIHBlcmNlbnRcIikuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnQXZvaWQgc3BvcnRzL3dvcmtwbGFjZSBjbGljaFx1MDBFOXMgaW4geW91ciBmaW5hbCBzZW50ZW5jZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiAtNSwgdm9pY2U6IC00IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiAxOCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21tdW5pdHktZ2FyZGVuJyxcbiAgICB0aXRsZTogJ1Bsb3QgMTRcdTIwMTlzIFN0dWJib3JuIENsYXknLFxuICAgIHN0dWRlbnROYW1lOiAnTWFyY3VzIFZhbmNlJyxcbiAgICB0b3BpY1RhZzogJ0NvbW11bml0eSAmIFBhdGllbmNlJyxcbiAgICBwcm9tcHRDdWU6ICdTd2FwIFwicGFzc2lvbmF0ZSBhYm91dCBzdXN0YWluYWJpbGl0eVwiIGZvciBOb3ZlbWJlciBtdWQsIGZyb3N0LWJpdHRlbiBrYWxlLCBhbmQgcXVpZXQgcGF0aWVuY2UuJyxcbiAgICBiYXNlUmFkYXI6IHtcbiAgICAgIHZvaWNlOiAzMixcbiAgICAgIHNwZWNpZmljaXR5OiAyOCxcbiAgICAgIHR1cm5pbmdQb2ludDogMzAsXG4gICAgICByZWZsZWN0aW9uOiAyOCxcbiAgICAgIGFyYzogMzAsXG4gICAgfSxcbiAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FyLTEnLFxuICAgICAgICByb2xlOiAnT3BlbmluZyBIb29rJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ0Fic3RyYWN0IHBhc3Npb24gc3RhdGVtZW50IFx1MjAxNCBzdGFydCB3aXRoIHRoZSBzdHViYm9ybiBzb2lsIG9mIFBsb3QgMTQuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyMixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0kgaGF2ZSBhbHdheXMgYmVlbiBkZWVwbHkgcGFzc2lvbmF0ZSBhYm91dCBlbnZpcm9ubWVudGFsIHN1c3RhaW5hYmlsaXR5IGFuZCBtYWtpbmcgYSBwb3NpdGl2ZSBpbXBhY3Qgb24gbXkgbG9jYWwgY29tbXVuaXR5LicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2dhci0xLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ29uY3JldGUgRGV0YWlsJyxcbiAgICAgICAgICAgIHRleHQ6ICdOb2JvZHkgb24gdGhlIHdhaXRpbmcgbGlzdCB3YW50ZWQgUGxvdCAxNDogc2l4IGZlZXQgb2YgYnJpY2stcmVkIGNsYXkgcGFja2VkIHNvIGhhcmQgaXQgYmVudCBteSBib3Jyb3dlZCB0cm93ZWwgb24gdGhlIGZpcnN0IHNob3ZlLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnSW5zdGFudCB2aXN1YWwgY29uZmxpY3QgJiBodW1vciEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdBIGJlbnQgdHJvd2VsIGluIGJyaWNrLXJlZCBjbGF5IHNheXMgbW9yZSB0aGFuIHRlbiBzZW50ZW5jZXMgYWJvdXQgXCJwYXNzaW9uLlwiJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE4LCBzcGVjaWZpY2l0eTogMjAsIHR1cm5pbmdQb2ludDogMTAsIGFyYzogMTYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDg0LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItMS1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dsb2JhbCBDbGljaFx1MDBFOScsXG4gICAgICAgICAgICB0ZXh0OiAnQ2xpbWF0ZSBjaGFuZ2UgaXMgdGhlIGRlZmluaW5nIGlzc3VlIG9mIG91ciBnZW5lcmF0aW9uLCBhbmQgSSB3YW50ZWQgdG8gZG8gbXkgcGFydCB0byBzYXZlIHRoZSBwbGFuZXQuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdUb28gYnJvYWQgXHUyMDE0IHpvb21zIG91dCBpbnN0ZWFkIG9mIGluLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0tlZXAgdGhlIGxlbnMgb24geW91ciBzcGVjaWZpYyBjb3JuZXIgb2YgdGhlIHdvcmxkLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAtNSwgc3BlY2lmaWNpdHk6IC00IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiAyMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZ2FyLTEtdGVsbCcsXG4gICAgICAgICAgICBxdWFsaXR5OiAndGVsbF9oZWF2eScsXG4gICAgICAgICAgICBsYWJlbDogJ1NlbGYtUHJhaXNlJyxcbiAgICAgICAgICAgIHRleHQ6ICdEcml2ZW4gYnkgYW4gdW5zdG9wcGFibGUgdXJnZSB0byBoZWFsIHRoZSBlYXJ0aCwgSSBib2xkbHkgdm9sdW50ZWVyZWQgdG8gdHJhbnNmb3JtIGEgbmVnbGVjdGVkIGNvcm5lciBvZiB0aGUgbmVpZ2hib3Job29kLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnSGVyb2ljIHNlbGYtZnJhbWluZyBcdTIwMTQgZmVlbHMgYm9hc3RmdWwuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnTGV0IHlvdXIgYWN0aW9ucyBzaG93IGNhcmUgcmF0aGVyIHRoYW4gY2FsbGluZyB5b3Vyc2VsZiBcInVuc3RvcHBhYmxlLlwiJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDIsIHNwZWNpZmljaXR5OiA0LCBhcmM6IDQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDQyLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dhci0yJyxcbiAgICAgICAgcm9sZTogJ1R1cm5pbmctUG9pbnQgU2NlbmUnLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnUnVzaGVzIHBhc3QgdGhlIGZhaWx1cmUgXHUyMDE0IHNob3cgdGhlIE5vdmVtYmVyIGZyZWV6ZSBhbmQgbmVpZ2hib3JcdTIwMTlzIGFkdmljZS4nLFxuICAgICAgICBpbml0aWFsQXJjTGV2ZWw6IDI2LFxuICAgICAgICBpbml0aWFsVGV4dDpcbiAgICAgICAgICAnTXkgZmlyc3QgZmV3IGNyb3BzIGRpZCBub3QgZ3JvdyB2ZXJ5IHdlbGwsIHdoaWNoIHdhcyBmcnVzdHJhdGluZywgYnV0IGFmdGVyIGRvaW5nIHNvbWUgcmVzZWFyY2ggYW5kIGdldHRpbmcgYWR2aWNlIEkgZmlndXJlZCBvdXQgaG93IHRvIGltcHJvdmUgdGhlIHNvaWwuJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZ2FyLTItdGVsbCcsXG4gICAgICAgICAgICBxdWFsaXR5OiAndGVsbF9oZWF2eScsXG4gICAgICAgICAgICBsYWJlbDogJ1ZhZ3VlIFN1bW1hcnknLFxuICAgICAgICAgICAgdGV4dDogJ1dhdGNoaW5nIG15IHNlZWRsaW5ncyBmYWlsIGJyb2tlIG15IHNwaXJpdCwgdW50aWwgYSB3aXNlIG1lbnRvciBzaGFyZWQgdGhlIHNlY3JldCBvZiBwYXRpZW5jZSBhbmQgc29pbCBzY2llbmNlLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnVmFndWUgXCJzZWNyZXRcIiBcdTIwMTQgc2hvdyB0aGUgbW9tZW50LicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1JlcGxhY2UgXCJzaGFyZWQgdGhlIHNlY3JldFwiIHdpdGggdGhlIGFjdHVhbCBjb252ZXJzYXRpb24gYW5kIGRldGFpbC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IDYsIHNwZWNpZmljaXR5OiA1LCBhcmM6IDYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDQ4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItMi1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ0dlbmVyaWMgUGVyc2lzdGVuY2UnLFxuICAgICAgICAgICAgdGV4dDogJ0kgcmVmdXNlZCB0byBxdWl0LCByZWFkIHR3ZW50eSBhcnRpY2xlcyBvbmxpbmUsIGFuZCBwcm92ZWQgdGhhdCBkZXRlcm1pbmF0aW9uIGNvbnF1ZXJzIGV2ZXJ5IG9ic3RhY2xlLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnUmVzdW1lIGh1c3RsZSBjbGljaFx1MDBFOS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTa2lwcyB0aGUgaHVtYW4gbW9tZW50IGFuZCBlbW90aW9uYWwgdHVybi4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IC00LCByZWZsZWN0aW9uOiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2dhci0yLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnR3JvdW5kZWQgVHVybmluZyBQb2ludCcsXG4gICAgICAgICAgICB0ZXh0OiAnQWZ0ZXIgbXkgdGhpcmQgdHJheSBvZiBsZXR0dWNlIGJvbHRlZCBpbiBhIHdlZWssIE1ycy4gS293YWxza2kgbGVhbmVkIG92ZXIgdGhlIGNoaWNrZW4gd2lyZSBpbiBOb3ZlbWJlciBkcml6emxlLCBkcm9wcGVkIGEgYnVja2V0IG9mIGNvZmZlZSBncm91bmRzIGF0IG15IGJvb3RzLCBhbmQgc2FpZCwgXCJTdG9wIGZlZWRpbmcgdGhlIGxlYXZlcy4gRmVlZCB0aGUgZGlydCBmb3Igc3ByaW5nLlwiJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdEaWFsb2d1ZSArIGNvbmNyZXRlIHBpdm90IScsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ09uZSBzaGFycCBsaW5lIG9mIGRpYWxvZ3VlIHNoaWZ0cyB0aGUgZW50aXJlIGRpcmVjdGlvbiBvZiB0aGUgZXNzYXkuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE2LCBzcGVjaWZpY2l0eTogMjAsIHR1cm5pbmdQb2ludDogMjYsIHJlZmxlY3Rpb246IDEwLCBhcmM6IDIwIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA5NSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnYXItMycsXG4gICAgICAgIHJvbGU6ICdSZWZsZWN0aW9uICYgR3Jvd3RoJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogdHJ1ZSxcbiAgICAgICAgZGlhZ25vc2lzSGludDogJ0ZsYXQgc3VtbWFyeSBcdTIwMTQgdW5wYWNrIGhvdyBcImZlZWRpbmcgdGhlIGRpcnRcIiBjaGFuZ2VkIHlvdXIgYXBwcm9hY2guJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyOCxcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0J5IGhhdWxpbmcgY29tcG9zdCBhbGwgd2ludGVyLCBJIGxlYXJuZWQgdGhhdCBwYXRpZW5jZSBpcyBpbXBvcnRhbnQgYW5kIGdvb2QgcmVzdWx0cyB0YWtlIHRpbWUgdG8gYXBwZWFyLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2dhci0zLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRWFybmVkIEluc2lnaHQnLFxuICAgICAgICAgICAgdGV4dDogJ0ZvciBmb3VyIGdyYXkgbW9udGhzLCBQbG90IDE0IGxvb2tlZCBjb21wbGV0ZWx5IGVtcHR5XHUyMDE0bm8gaGFydmVzdCB0byBwaG90b2dyYXBoLCBubyBtZXRyaWMgdG8gYm9hc3QgYWJvdXQuIFlldCB0dXJuaW5nIGtpdGNoZW4gc2NyYXBzIGludG8gZGFyayBsb2FtIGN1cmVkIG15IGl0Y2ggZm9yIGluc3RhbnQgYXBwbGF1c2UuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdIb25lc3Qgc2VsZi1yZWZsZWN0aW9uIFx1MjAxNCByZXNpc3RzIHBlcmZvcm1hdGl2ZSB3aW5zIScsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0FkbWl0dGluZyB5b3UgY3JhdmVkIFwiaW5zdGFudCBhcHBsYXVzZVwiIG1ha2VzIHRoZSBncm93dGggZ2VudWluZWx5IGVhcm5lZC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTYsIHNwZWNpZmljaXR5OiAxNiwgdHVybmluZ1BvaW50OiAxMiwgcmVmbGVjdGlvbjogMjQsIGFyYzogMTggfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDg4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItMy1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ1Byb3ZlcmInLFxuICAgICAgICAgICAgdGV4dDogJ0dvb2QgdGhpbmdzIHRydWx5IGNvbWUgdG8gdGhvc2Ugd2hvIHdhaXQgYW5kIHdvcmsgaGFyZCBiZWhpbmQgdGhlIHNjZW5lcy4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0NsaWNoXHUwMEU5IHByb3ZlcmIuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnVXNlIHlvdXIgb3duIGNvbmNyZXRlIGxhbmd1YWdlIGluc3RlYWQgb2YgYSByZWN5Y2xlZCBwcm92ZXJiLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHJlZmxlY3Rpb246IC00LCB2b2ljZTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItMy10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnT3ZlcnN0YXRlZCBMZXNzb24nLFxuICAgICAgICAgICAgdGV4dDogJ1RoYXQgd2ludGVyIHRyYW5zZm9ybWVkIG1lIGludG8gYSBkZWVwbHkgcGF0aWVudCBzdGV3YXJkIG9mIHRoZSBlYXJ0aCB3aG8gdmFsdWVzIGxvbmctdGVybSB2aXNpb24uJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdUZWxscyB1cyBhIGxhYmVsIChcImRlZXBseSBwYXRpZW50IHN0ZXdhcmRcIikuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnU2hvdyB3aGF0IGNoYW5nZWQgaW4geW91ciBoYWJpdHMgcmF0aGVyIHRoYW4gYXdhcmRpbmcgeW91cnNlbGYgYSB0aXRsZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiA2LCBhcmM6IDYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDUwLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dhci00JyxcbiAgICAgICAgcm9sZTogJ0Nsb3NpbmcgSW5zaWdodCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdSZXN1bWUgdGllLWluIFx1MjAxNCBsYW5kIG9uIGEgdml2aWQsIG1vZGVzdCBjbG9zaW5nIGltYWdlLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdJbiBjb2xsZWdlLCBJIGxvb2sgZm9yd2FyZCB0byBqb2luaW5nIGVudmlyb25tZW50YWwgY2x1YnMgYW5kIGNvbnRpbnVpbmcgdG8gbWFrZSBhIGRpZmZlcmVuY2UgaW4gc3VzdGFpbmFiaWxpdHkuJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZ2FyLTQtY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdHZW5lcmljIENvbGxlZ2UgUGx1ZycsXG4gICAgICAgICAgICB0ZXh0OiAnSSBjYW5ub3Qgd2FpdCB0byBwbGFudCB0aGUgc2VlZHMgb2YgbXkgZnV0dXJlIGF0IHlvdXIgZXN0ZWVtZWQgdW5pdmVyc2l0eS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0ZvcmNlZCBwdW4gKyBjbGljaFx1MDBFOS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdBdm9pZCBjaGVlc3kgbWV0YXBob3IgcHVucyBpbiB0aGUgY2xvc2luZyBsaW5lLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAtNSwgcmVmbGVjdGlvbjogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIwLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItNC1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ1Jlc29uYW50IEZpbmFsIEltYWdlJyxcbiAgICAgICAgICAgIHRleHQ6ICdXaGVuIHB1cnBsZSBrYWxlIGZpbmFsbHkgcHVzaGVkIHRocm91Z2ggUGxvdCAxNCBpbiBBcHJpbCwgSSBsZWZ0IHRoZSBmaXJzdCBidW5jaCBvbiBNcnMuIEtvd2Fsc2tpXHUyMDE5cyBwb3JjaFx1MjAxNGtub3dpbmcgdGhlIHJlYWwgd29yayBoYWQgaGFwcGVuZWQgdW5kZXIgdGhlIGZyb3N0LCBvdXQgb2Ygc2lnaHQuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdGdWxsLWNpcmNsZSBpbWFnZSBcdTIwMTQgZWFybmVkIHF1aWV0IHJlc29uYW5jZSEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdDbG9zZXMgdGhlIGxvb3Agd2l0aCBNcnMuIEtvd2Fsc2tpIGFuZCByZWluZm9yY2VzIHRoZSB1bnNlZW4td29yayB0aGVtZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMTQsIHNwZWNpZmljaXR5OiAxNCwgdHVybmluZ1BvaW50OiAxMiwgcmVmbGVjdGlvbjogMjQsIGFyYzogMjAgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDkyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdnYXItNC10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnU3VtbWFyeSBTdGF0ZW1lbnQnLFxuICAgICAgICAgICAgdGV4dDogJ1Bsb3QgMTQgdGF1Z2h0IG1lIHRoYXQgbGFzdGluZyBjaGFuZ2UgYWx3YXlzIHN0YXJ0cyBiZW5lYXRoIHRoZSBzdXJmYWNlLCBhIGxlc3NvbiBJIHdpbGwgbmV2ZXIgZm9yZ2V0LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnQSBiaXQgbmVhdC90aWR5IFx1MjAxNCB0ZWxsLWhlYXZ5IGVuZGluZy4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdFbmRpbmcgb24gYSBjb25jcmV0ZSBpbWFnZSBsaW5nZXJzIGxvbmdlciB0aGFuIFwiYSBsZXNzb24gSSB3aWxsIG5ldmVyIGZvcmdldC5cIicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHJlZmxlY3Rpb246IDgsIGFyYzogOCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNTQsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGViYXRlLWZpbmFscycsXG4gICAgdGl0bGU6ICdUaGUgVW5yZWFkIFJlYnV0dGFsIENhcmQnLFxuICAgIHN0dWRlbnROYW1lOiAnU29maWEgQWwtTWFuc29vcicsXG4gICAgdG9waWNUYWc6ICdEZWJhdGUgJiBMaXN0ZW5pbmcnLFxuICAgIHByb21wdEN1ZTogJ1NoaWZ0IGZyb20gXCJ3aW5uaW5nIHRyb3BoaWVzIGdhdmUgbWUgY29uZmlkZW5jZVwiIHRvIGZyZWV6aW5nIGF0IHRoZSBwb2RpdW0gYW5kIHRydWx5IGxpc3RlbmluZy4nLFxuICAgIGJhc2VSYWRhcjoge1xuICAgICAgdm9pY2U6IDM0LFxuICAgICAgc3BlY2lmaWNpdHk6IDMwLFxuICAgICAgdHVybmluZ1BvaW50OiAzMCxcbiAgICAgIHJlZmxlY3Rpb246IDMwLFxuICAgICAgYXJjOiAzMixcbiAgICB9LFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkZWItMScsXG4gICAgICAgIHJvbGU6ICdPcGVuaW5nIEhvb2snLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnVHJvcGh5LWNhc2Ugb3BlbmVyIFx1MjAxNCBzdGFydCBpbiB0aGUgdGVuc2Ugc2lsZW5jZSBhdCB0aGUgcG9kaXVtLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdBcyBhIGZvdXIteWVhciB2YXJzaXR5IGRlYmF0ZXIgYW5kIHN0YXRlIGZpbmFsaXN0LCBwdWJsaWMgc3BlYWtpbmcgaGFzIGdpdmVuIG1lIHRoZSBjb25maWRlbmNlIGFuZCBhbmFseXRpY2FsIHNraWxscyB0byBkZWZlbmQgYW55IGFyZ3VtZW50LicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RlYi0xLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnQ29uY3JldGUgVGVuc2lvbicsXG4gICAgICAgICAgICB0ZXh0OiAnRm9ydHkgc2Vjb25kcyBpbnRvIHN0YXRlIGZpbmFscywgbXkgdGh1bWIgc211ZGdlZCB0aGUgaGlnaGxpZ2h0ZXIgb24gQ2FyZCA3XHUyMDE0YW5kIEkgcmVhbGl6ZWQgbXkgb3Bwb25lbnQgaGFkIG5ldmVyIG1hZGUgdGhlIGFyZ3VtZW50IEkgd2FzIGFib3V0IHRvIGRlbW9saXNoLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnU2hhcnAgbmFycmF0aXZlIGhvb2sgd2l0aCBpbnN0YW50IHN0YWtlcyEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTcGVjaWZpYyBkZXRhaWwgKFwic211ZGdlZCB0aGUgaGlnaGxpZ2h0ZXIgb24gQ2FyZCA3XCIpIHB1bGxzIHRoZSByZWFkZXIgcmlnaHQgaW4uJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE4LCBzcGVjaWZpY2l0eTogMjIsIHR1cm5pbmdQb2ludDogMTIsIGFyYzogMTYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDg2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkZWItMS10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnRHJhbWF0aWMgQ2xhaW0nLFxuICAgICAgICAgICAgdGV4dDogJ1N0YW5kaW5nIGJlZm9yZSB0aGUgcGFja2VkIGF1ZGl0b3JpdW0sIG15IGhlYXJ0IHBvdW5kZWQgd2l0aCBmaWVyY2UgYW1iaXRpb24gdG8gY2xhaW0gdGhlIGNoYW1waW9uc2hpcCBJIGhhZCB0cmFpbmVkIHNvIGhhcmQgZm9yLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnR2VuZXJpYyBzcG9ydHMvY29tcGV0aXRpb24gZnJhbWluZy4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdGb2N1cyBvbiB0aGUgc3BlY2lmaWMgaW50ZWxsZWN0dWFsIGRpbGVtbWEsIG5vdCBzdGFuZGFyZCBzdGFnZS1mcmlnaHQgY2xpY2hcdTAwRTlzLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiA0LCBzcGVjaWZpY2l0eTogNCwgYXJjOiA1IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA0NCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZGViLTEtY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdEaWN0aW9uYXJ5IC8gUXVvdGUgT3BlbmVyJyxcbiAgICAgICAgICAgIHRleHQ6ICdXZWJzdGVyXHUyMDE5cyBkaWN0aW9uYXJ5IGRlZmluZXMgZGViYXRlIGFzIGEgZm9ybWFsIGRpc2N1c3Npb24sIHlldCB0byBtZSBpdCBoYXMgYmVlbiBhIHRyYW5zZm9ybWF0aXZlIGpvdXJuZXkgb2Ygc2VsZi1kaXNjb3ZlcnkuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDbGFzc2ljIGFkbWlzc2lvbnMgY2xpY2hcdTAwRTkgXHUyMDE0IGF2b2lkIGRpY3Rpb25hcnkgb3BlbmVycyEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdOZXZlciBvcGVuIHdpdGggXCJXZWJzdGVyXHUyMDE5cyBkaWN0aW9uYXJ5IGRlZmluZXMuLi5cIlx1MjAxNHN0YXJ0IGluIHlvdXIgc2NlbmUuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IC02LCBzcGVjaWZpY2l0eTogLTUgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDE2LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RlYi0yJyxcbiAgICAgICAgcm9sZTogJ1R1cm5pbmctUG9pbnQgU2NlbmUnLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnVGVsbHMgaW5zdGVhZCBvZiBzaG93aW5nIFx1MjAxNCBjYXB0dXJlIHRoZSBleGFjdCBwYXVzZSB3aGVuIHlvdSBzZXQgdGhlIGNhcmRzIGRvd24uJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0luc3RlYWQgb2Ygc3RpY2tpbmcgdG8gbXkgcHJlcGFyZWQgc2NyaXB0LCBJIGFkYXB0ZWQgb24gdGhlIGZseSBhbmQgcmVzcG9uZGVkIHRob3VnaHRmdWxseSB0byB3aGF0IHRoZSBvdGhlciBkZWJhdGVyIGFjdHVhbGx5IHNhaWQuJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZGViLTItY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdCdXp6d29yZCBTdW1tYXJ5JyxcbiAgICAgICAgICAgIHRleHQ6ICdJIHN0YXllZCBjYWxtIHVuZGVyIHByZXNzdXJlLCB0aG91Z2h0IG91dHNpZGUgdGhlIGJveCwgYW5kIGRlbGl2ZXJlZCBhbiBpbnNwaXJpbmcgcmVidXR0YWwuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdcIlRoaW5rIG91dHNpZGUgdGhlIGJveFwiIFx1MjAxNCBob2xsb3cgYnV6endvcmQuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnU2hvdyB0aGUgYWN0dWFsIGNob2ljZSB5b3UgbWFkZSBhdCB0aGUgbGVjdGVybi4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IC00LCBzcGVjaWZpY2l0eTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIyLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkZWItMi1zdHJvbmcnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgICAgICBsYWJlbDogJ0RlY2lzaXZlIE1vbWVudCcsXG4gICAgICAgICAgICB0ZXh0OiAnVGhlIHRpbWVyIGNsaWNrZWQgZG93bjogMjo1NCwgMjo1My4gSSBzbGlkIG15IGNvbG9yLWNvZGVkIGRlY2sgZmFjZS1kb3duIG9uIHRoZSBsZWN0ZXJuLCBsb29rZWQgcGFzdCBteSBvd24gb3V0bGluZSwgYW5kIGFuc3dlcmVkIHRoZSBxdWlldCBldGhpY2FsIHF1ZXN0aW9uIHNoZSBoYWQgYWN0dWFsbHkgcmFpc2VkIGFib3V0IHJ1cmFsIHRyYW5zaXQuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDbGVhciBwaHlzaWNhbCB0dXJuaW5nIHBvaW50IFx1MjAxNCBsaXN0ZW5pbmcgb3ZlciBzY3JpcHRpbmchJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnU2xpZGluZyB0aGUgZGVjayBmYWNlLWRvd24gdmlzdWFsbHkgZHJhbWF0aXplcyB0aGUgbWVudGFsIHNoaWZ0LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAxNiwgc3BlY2lmaWNpdHk6IDIwLCB0dXJuaW5nUG9pbnQ6IDI4LCByZWZsZWN0aW9uOiAxMiwgYXJjOiAyMiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogOTYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RlYi0yLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdPdmVyLUV4cGxhaW5lZCBTaGlmdCcsXG4gICAgICAgICAgICB0ZXh0OiAnSW4gdGhhdCBicmVhdGh0YWtpbmcgcGF1c2UsIEkgY2FzdCBhc2lkZSBteSBlZ28gYW5kIGRpc2NvdmVyZWQgdGhlIHByb2ZvdW5kIHBvd2VyIG9mIGFjdGl2ZSBsaXN0ZW5pbmcuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdUZWxscyB0aGUgbW9yYWwgbWlkLXNjZW5lLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1Nob3cgdGhlIGFjdGlvbiBmaXJzdDsgbGV0IHRoZSByZWZsZWN0aW9uIGFycml2ZSBhZnRlciB0aGUgbW9tZW50LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHR1cm5pbmdQb2ludDogNiwgcmVmbGVjdGlvbjogNiwgYXJjOiA2IH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA0OCxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkZWItMycsXG4gICAgICAgIHJvbGU6ICdSZWZsZWN0aW9uICYgR3Jvd3RoJyxcbiAgICAgICAgbmVlZHNSZXZpc2lvbjogZmFsc2UsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdTdHJvbmcgaG9uZXN0IHJlZmxlY3Rpb24uJyxcbiAgICAgICAgaW5pdGlhbE1hcmdpbk5vdGU6ICdNb2RlbCBhbmNob3IgXHUyMDE0IGF1dGhlbnRpYyBzZWxmLWNyaXRpcXVlLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogODQsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdXZSBsb3N0IHRoZSByb3VuZCBieSBhIHNpbmdsZSBqdWRnZVx1MjAxOXMgYmFsbG90LiBPbiB0aGUgYnVzIHJpZGUgaG9tZSwgdGhvdWdoLCBJIG5vdGljZWQgaG93IG9mdGVuIEkgaGFkIHRyZWF0ZWQgY29udmVyc2F0aW9ucyBsaWtlIGNyb3NzLWV4YW1pbmF0aW9uc1x1MjAxNHByZXBhcmluZyBteSByZWJ1dHRhbCB3aGlsZSB0aGUgb3RoZXIgcGVyc29uIHdhcyBzdGlsbCBtaWQtc2VudGVuY2UuJyxcbiAgICAgICAgY2hvaWNlczogW10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RlYi00JyxcbiAgICAgICAgcm9sZTogJ0Nsb3NpbmcgSW5zaWdodCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdXZWFrIHdyYXAtdXAgXHUyMDE0IGVuZCB3aXRoIGFuIGVhcm5lZCwgc3BlY2lmaWMgc2hpZnQgaW4gaG93IHlvdSBlbmdhZ2UuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ1RoZXJlZm9yZSwgZGViYXRlIHRhdWdodCBtZSB0aGF0IGxpc3RlbmluZyBpcyBqdXN0IGFzIGltcG9ydGFudCBhcyBzcGVha2luZywgYW5kIEkgd2lsbCB1c2UgdGhpcyBza2lsbCBpbiBjb2xsZWdlIHNlbWluYXJzLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RlYi00LXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdTdGlmZiBFc3NheSBDb25jbHVzaW9uJyxcbiAgICAgICAgICAgIHRleHQ6ICdJbiBzdW1tYXJ5LCB0aGlzIHBpdm90YWwgcm91bmQgcmVzaGFwZWQgbXkgY29tbXVuaWNhdGlvbiBwaGlsb3NvcGh5IGFuZCBwcmVwYXJlZCBtZSB0byBleGNlbCBpbiBjb2xsYWJvcmF0aXZlIGFjYWRlbWljIGVudmlyb25tZW50cy4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1NvdW5kcyBsaWtlIGEgNS1wYXJhZ3JhcGggdGhlc2lzIHJlY2FwLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0Ryb3AgXCJJbiBzdW1tYXJ5XCIgYW5kIGVuZCB3aXRoIGEgaHVtYW4sIGxpdmVkIGRldGFpbC4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiA0LCBhcmM6IDUgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDQ2LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdkZWItNC1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ0Nhbm5lZCBXaXNkb20nLFxuICAgICAgICAgICAgdGV4dDogJ1dpbiBvciBsb3NlLCB0aGUgcmVhbCB2aWN0b3J5IGlzIHRoZSBmcmllbmRzaGlwcyBhbmQga25vd2xlZGdlIHdlIGdhaW4gYWxvbmcgdGhlIHdheS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0NsaWNoXHUwMEU5IHBsYXRpdHVkZS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdUb28gZ2VuZXJpYzsgYW5jaG9yIHRoZSBjbG9zaW5nIGluIHlvdXIgc3BlY2lmaWMgaW5zaWdodCBhYm91dCBsaXN0ZW5pbmcuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgcmVmbGVjdGlvbjogLTUsIHZvaWNlOiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMTgsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2RlYi00LXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnRWFybmVkIEluc2lnaHQnLFxuICAgICAgICAgICAgdGV4dDogJ0NhcmQgNyBzdGlsbCBzaXRzIHVucmVhZCBpbiBteSBiaW5kZXJcdTIwMTRhIHF1aWV0IGJvb2ttYXJrIHJlbWluZGluZyBtZSB0aGF0IHRoZSBzaGFycGVzdCByZXNwb25zZSBiZWdpbnMgb25seSBhZnRlciBJIHN0b3AgcmVoZWFyc2luZyBteSBvd24gdm9pY2UuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDcmlzcCBjYWxsYmFjayArIGdlbnVpbmUgaW5zaWdodCEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdSZXR1cm5pbmcgdG8gQ2FyZCA3IHRpZXMgdGhlIGVudGlyZSBhcmMgdG9nZXRoZXIgZWZmb3J0bGVzc2x5LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAxOCwgc3BlY2lmaWNpdHk6IDE0LCB0dXJuaW5nUG9pbnQ6IDEwLCByZWZsZWN0aW9uOiAyOCwgYXJjOiAyMCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogOTIsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmFja3N0YWdlLXN0YWdlLW1hbmFnZXInLFxuICAgIHRpdGxlOiAnVHdvIENoYWlycyBCZWhpbmQgdGhlIEN1cnRhaW4nLFxuICAgIHN0dWRlbnROYW1lOiAnRGV2b24gQnJvb2tzJyxcbiAgICB0b3BpY1RhZzogJ1RoZWF0ZXIgJiBRdWlldCBMZWFkZXJzaGlwJyxcbiAgICBwcm9tcHRDdWU6ICdUcmFkZSBcInBlcmZlY3Rpb25pc3QgbXVsdGl0YXNrZXJcIiBib2FzdHMgZm9yIGEgc25hcHBlZCByaWdnaW5nIGN1ZSBhbmQgY2FsbSBiYWNrc3RhZ2UgbGVhZGVyc2hpcC4nLFxuICAgIGJhc2VSYWRhcjoge1xuICAgICAgdm9pY2U6IDMyLFxuICAgICAgc3BlY2lmaWNpdHk6IDMwLFxuICAgICAgdHVybmluZ1BvaW50OiAyOCxcbiAgICAgIHJlZmxlY3Rpb246IDI4LFxuICAgICAgYXJjOiAzMCxcbiAgICB9LFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGctMScsXG4gICAgICAgIHJvbGU6ICdPcGVuaW5nIEhvb2snLFxuICAgICAgICBuZWVkc1JldmlzaW9uOiB0cnVlLFxuICAgICAgICBkaWFnbm9zaXNIaW50OiAnUmVzdW1lIGJvYXN0IFx1MjAxNCBkcm9wIHVzIGludG8gdGhlIGRhcmsgd2luZyB3aXRoIHRoZSBoZWFkc2V0IGFuZCBnbG93IHRhcGUuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyMixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0FzIEhlYWQgU3RhZ2UgTWFuYWdlciBmb3Igc2l4IHNjaG9vbCBwcm9kdWN0aW9ucywgSSBhbSBhbiBvcmdhbml6ZWQgcGVyZmVjdGlvbmlzdCB3aG8gdGhyaXZlcyBvbiBtdWx0aXRhc2tpbmcgYmVoaW5kIHRoZSBzY2VuZXMuJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc3RnLTEtc3Ryb25nJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICAgICAgbGFiZWw6ICdCYWNrc3RhZ2UgU2Vuc29yeSBIb29rJyxcbiAgICAgICAgICAgIHRleHQ6ICdGcm9tIHRoZSBsZWZ0IHdpbmcsIHRoZSBlbnRpcmUgcGxheSByZWR1Y2VzIHRvIGdyZWVuIGdsb3cgdGFwZSwgYSBjcmFja2VkIHN0b3B3YXRjaCwgYW5kIHNpeCBxdWlldCB2b2ljZXMgYnJlYXRoaW5nIHRocm91Z2ggb25lIHNoYXJlZCBoZWFkc2V0LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnU3BlY2lmaWMgY3JhZnQgZGV0YWlscyBcdTIwMTQgaW5zdGFudCBpbW1lcnNpb24hJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnR3JlZW4gZ2xvdyB0YXBlIGFuZCBhIGNyYWNrZWQgc3RvcHdhdGNoIGVzdGFibGlzaCB5b3VyIHdvcmxkIGluIG9uZSBicmVhdGguJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE4LCBzcGVjaWZpY2l0eTogMjAsIHR1cm5pbmdQb2ludDogMTAsIGFyYzogMTYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDg1LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzdGctMS1jbGljaGUnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ2NsaWNoZScsXG4gICAgICAgICAgICBsYWJlbDogJ0h1bWJsZWJyYWcgQ2xpY2hcdTAwRTknLFxuICAgICAgICAgICAgdGV4dDogJ015IGJpZ2dlc3Qgd2Vha25lc3MgaXMgYmVpbmcgYSBwZXJmZWN0aW9uaXN0LCBiZWNhdXNlIEkgY2FyZSBzbyBkZWVwbHkgYWJvdXQgbWFraW5nIGV2ZXJ5IHNob3cgZmxhd2xlc3MuJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDbGFzc2ljIGludGVydmlldyBjbGljaFx1MDBFOSAoXCJwZXJmZWN0aW9uaXN0XCIpLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ0F2b2lkIGNhbGxpbmcgcGVyZmVjdGlvbmlzbSBhIHdlYWtuZXNzXHUyMDE0c2hvdyB5b3VyIGFjdHVhbCBiYWNrc3RhZ2UgY3JhZnQuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IC01LCBzcGVjaWZpY2l0eTogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDE4LFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzdGctMS10ZWxsJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICd0ZWxsX2hlYXZ5JyxcbiAgICAgICAgICAgIGxhYmVsOiAnR2VuZXJpYyBEcmFtYScsXG4gICAgICAgICAgICB0ZXh0OiAnVGhlYXRlciBtYWdpYyBoYXBwZW5zIGJlY2F1c2Ugb2YgdW5zdW5nIGhlcm9lcyBsaWtlIG1lIHdobyBkZWRpY2F0ZSBjb3VudGxlc3MgaG91cnMgYmFja3N0YWdlLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnU2VsZi1jb25ncmF0dWxhdG9yeSB0b25lLicsXG4gICAgICAgICAgICBtZW50b3JGZWVkYmFjazogJ1Nob3cgdGhlIHdvcmsgcXVpZXRseTsgY2FsbGluZyB5b3Vyc2VsZiBhbiBcInVuc3VuZyBoZXJvXCIgdW5kZXJjdXRzIGF1dGhlbnRpY2l0eS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB2b2ljZTogMiwgc3BlY2lmaWNpdHk6IDQsIGFyYzogNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDIsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RnLTInLFxuICAgICAgICByb2xlOiAnVHVybmluZy1Qb2ludCBTY2VuZScsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdUb28gYWJzdHJhY3QgXHUyMDE0IHNob3cgdGhlIHNuYXBwZWQgYmFja2Ryb3AgY3VlIG9uIG9wZW5pbmcgbmlnaHQuJyxcbiAgICAgICAgaW5pdGlhbEFyY0xldmVsOiAyNixcbiAgICAgICAgaW5pdGlhbFRleHQ6XG4gICAgICAgICAgJ0R1cmluZyBvcGVuaW5nIG5pZ2h0IG9mIEFjdCBUd28sIGEgbWFqb3IgdGVjaG5pY2FsIGdsaXRjaCBvY2N1cnJlZCwgYW5kIEkgaGFkIHRvIHN0YXkgY2FsbSBhbmQgZGlyZWN0IHRoZSBjcmV3IHNvIHRoZSBhdWRpZW5jZSB3b3VsZCBub3Qgbm90aWNlLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy0yLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdNZWxvZHJhbWF0aWMgU3VtbWFyeScsXG4gICAgICAgICAgICB0ZXh0OiAnQ2hhb3MgZXJ1cHRlZCBiYWNrc3RhZ2UgYXMgZGlzYXN0ZXIgc3RydWNrLCB5ZXQgbXkgc3RlYWR5IGxlYWRlcnNoaXAgbWlyYWN1bG91c2x5IHNhdmVkIHRoZSBlbnRpcmUgcHJvZHVjdGlvbi4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ092ZXJibG93biArIHZhZ3VlIChcImRpc2FzdGVyIHN0cnVja1wiKS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdXaGF0IGJyb2tlPyBXaGF0IGRpZCB5b3Ugc2F5IGludG8gdGhlIG1pYz8gU3BlY2lmaWNzIGJ1aWxkIHJlYWwgdGVuc2lvbi4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyB0dXJuaW5nUG9pbnQ6IDYsIGFyYzogNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDYsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy0yLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnTGl2ZSBUdXJuaW5nIFBvaW50JyxcbiAgICAgICAgICAgIHRleHQ6ICdNaWQtbW9ub2xvZ3VlLCB0aGUgZm9yZXN0IGJhY2tkcm9wIGphbW1lZCB0aHJlZSBmZWV0IG9mZiB0aGUgZmxvb3Igd2l0aCBhIG1ldGFsbGljIHNuYXAuIEJlZm9yZSBwYW5pYyBjb3VsZCByaXBwbGUgdGhyb3VnaCB0aGUgc29waG9tb3JlIHJhaWwgY3JldywgSSBsb3dlcmVkIG15IHZvaWNlIGFuIG9jdGF2ZSBvbiBjb21tczogXCJIb2xkIGxpbmUgZm91ci4gU2FtLCBicmluZyBhbWJlciBmbG9vZHMgdXAgdGVuIHBlcmNlbnQuIFdlXHUyMDE5cmUgcGxheWluZyBpdCBpbiBkdXNrLlwiJyxcbiAgICAgICAgICAgIG1hcmdpbk5vdGU6ICdDcmlzcCBkaWFsb2d1ZSArIGNhbG0gdW5kZXIgZmlyZSEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdMb3dlcmluZyB5b3VyIHZvaWNlIG9uIGNvbW1zIHNob3dzIGxlYWRlcnNoaXAgd2l0aG91dCBldmVyIHVzaW5nIHRoZSB3b3JkIFwibGVhZGVyLlwiJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE2LCBzcGVjaWZpY2l0eTogMjAsIHR1cm5pbmdQb2ludDogMjgsIHJlZmxlY3Rpb246IDEwLCBhcmM6IDIwIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA5NixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc3RnLTItY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdDbGljaFx1MDBFOSBTbG9nYW4nLFxuICAgICAgICAgICAgdGV4dDogJ0kgcmVtaW5kZWQgZXZlcnlvbmUgdGhhdCB0aGUgc2hvdyBtdXN0IGdvIG9uIGFuZCB3ZSBwdWxsZWQgdG9nZXRoZXIgbGlrZSBhIGZhbWlseS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ1wiVGhlIHNob3cgbXVzdCBnbyBvblwiIFx1MjAxNCB3b3JuIHBocmFzZS4nLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdTd2FwIHRoZSBjbGljaFx1MDBFOSBmb3IgdGhlIGV4YWN0IHRlY2huaWNhbCBjYWxsIHlvdSBtYWRlLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHR1cm5pbmdQb2ludDogLTQsIHNwZWNpZmljaXR5OiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMjAsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3RnLTMnLFxuICAgICAgICByb2xlOiAnUmVmbGVjdGlvbiAmIEdyb3d0aCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdTdXJmYWNlIHRha2Vhd2F5IFx1MjAxNCByZWZsZWN0IG9uIHdoeSBzdGVhZHkgY2FsbSBtYXR0ZXJzIG1vcmUgdGhhbiBjb250cm9sLicsXG4gICAgICAgIGluaXRpYWxBcmNMZXZlbDogMjgsXG4gICAgICAgIGluaXRpYWxUZXh0OlxuICAgICAgICAgICdUaGF0IG5pZ2h0IHByb3ZlZCB0aGF0IHF1aWNrIHRoaW5raW5nIGFuZCBzdGF5aW5nIGNhbG0gYXJlIGVzc2VudGlhbCB0cmFpdHMgZm9yIGFueSBnb29kIG1hbmFnZXIuJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc3RnLTMtY2xpY2hlJyxcbiAgICAgICAgICAgIHF1YWxpdHk6ICdjbGljaGUnLFxuICAgICAgICAgICAgbGFiZWw6ICdUZXh0Ym9vayBUcmFpdCBMaXN0JyxcbiAgICAgICAgICAgIHRleHQ6ICdUaHJvdWdoIHRoZWF0ZXIsIEkgZGV2ZWxvcGVkIGNyaXNpcyBtYW5hZ2VtZW50LCBjb21tdW5pY2F0aW9uLCBhbmQgYWRhcHRhYmlsaXR5LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnUmVhZHMgbGlrZSBhIExpbmtlZEluIHNraWxscyBiYXIuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnUmVmbGVjdCBvbiBob3cgeW91ciBpbnRlcm5hbCBtaW5kc2V0IHNoaWZ0ZWQsIG5vdCBqdXN0IGEgbGlzdCBvZiBza2lsbHMuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgcmVmbGVjdGlvbjogLTQsIHZvaWNlOiAtNCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogMjIsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy0zLXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnR2VudWluZSBSZWZsZWN0aW9uJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbGwgcmVoZWFyc2FsIHdlZWsgSSBoYWQgb2JzZXNzZWQgb3ZlciBwcmV2ZW50aW5nIGV2ZXJ5IGZsYXcuIEluIHRoZSBkYXJrIHdpbmcsIEkgZGlzY292ZXJlZCBteSByZWFsIGpvYiB3YXNuXHUyMDE5dCBwZXJmZWN0aW9uXHUyMDE0aXQgd2FzIGxlbmRpbmcgdGhlIHJvb20gYSBzdGVhZGllciBwdWxzZSB3aGVuIHRoZSBzY3JpcHQgdG9yZS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0Vhcm5lZCBpbnNpZ2h0IFx1MjAxNCByZWRlZmluZXMgbGVhZGVyc2hpcCEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdDb250cmFzdGluZyB5b3VyIG9sZCBwZXJmZWN0aW9uaXNtIHdpdGggXCJsZW5kaW5nIHRoZSByb29tIGEgc3RlYWRpZXIgcHVsc2VcIiBpcyBkZWVwbHkgYXV0aGVudGljLicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAxNiwgc3BlY2lmaWNpdHk6IDE0LCB0dXJuaW5nUG9pbnQ6IDEyLCByZWZsZWN0aW9uOiAyNiwgYXJjOiAxOCB9LFxuICAgICAgICAgICAgYXJjTGlmdDogOTAsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy0zLXRlbGwnLFxuICAgICAgICAgICAgcXVhbGl0eTogJ3RlbGxfaGVhdnknLFxuICAgICAgICAgICAgbGFiZWw6ICdBYnN0cmFjdCBMZXNzb24nLFxuICAgICAgICAgICAgdGV4dDogJ0kgbGVhcm5lZCB0aGF0IHRydWUgbGVhZGVyc2hpcCBpc25cdTIwMTl0IGFib3V0IGJlaW5nIGluIHRoZSBzcG90bGlnaHQsIGl0XHUyMDE5cyBhYm91dCBzdXBwb3J0aW5nIG90aGVycy4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0ZhbWlsaWFyIGlkZWEgXHUyMDE0IG5lZWRzIGZyZXNoZXIgcGhyYXNpbmcuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnUHVzaCBwYXN0IHRoZSBmYW1pbGlhciBwaHJhc2luZyB0byBjb25uZWN0IGRpcmVjdGx5IHRvIHlvdXIgb3duIGNoYW5nZS4nLFxuICAgICAgICAgICAgcmFkYXJEZWx0YTogeyByZWZsZWN0aW9uOiA4LCBhcmM6IDYgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDU0LFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0Zy00JyxcbiAgICAgICAgcm9sZTogJ0Nsb3NpbmcgSW5zaWdodCcsXG4gICAgICAgIG5lZWRzUmV2aXNpb246IHRydWUsXG4gICAgICAgIGRpYWdub3Npc0hpbnQ6ICdHZW5lcmljIGZpbmFsZSBcdTIwMTQgY2xvc2Ugd2l0aCBhIHF1aWV0IGJhY2tzdGFnZSBpbWFnZS4nLFxuICAgICAgICBpbml0aWFsQXJjTGV2ZWw6IDI0LFxuICAgICAgICBpbml0aWFsVGV4dDpcbiAgICAgICAgICAnSSBob3BlIHRvIGJyaW5nIG15IHN0YWdlIG1hbmFnZW1lbnQgZXhwZXJpZW5jZSBhbmQgdGVhbXdvcmsgdG8geW91ciBjYW1wdXMgdGhlYXRlciBjb21tdW5pdHkgbmV4dCBmYWxsLicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy00LXN0cm9uZycsXG4gICAgICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUXVpZXQgQ2xvc2luZyBJbWFnZScsXG4gICAgICAgICAgICB0ZXh0OiAnV2hlbiB0aGUgY2FzdCB0b29rIHRoZWlyIGN1cnRhaW4gY2FsbCwgU2FtIGFuZCBJIHNhdCBvbiB0d28gZm9sZGluZyBjaGFpcnMgYmVoaW5kIHRoZSB2ZWx2ZXQgbGVnLCBwZWVsaW5nIHdhcm0gZ2xvdyB0YXBlIG9mZiB0aGUgZmxvb3JcdTIwMTRhbHJlYWR5IGdyaW5uaW5nIGF0IGhvdyBkdXNrIGhhZCBzYXZlZCBBY3QgVHdvLicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnV2FybSwgZ3JvdW5kZWQgZmluYWxlIFx1MjAxNCBlYXJuZWQgY2xvc3VyZSEnLFxuICAgICAgICAgICAgbWVudG9yRmVlZGJhY2s6ICdCcmluZ3MgdGhlIGVzc2F5IGJhY2sgdG8gdGhlIHRpdGxlIGltYWdlIChcInR3byBjaGFpcnMgYmVoaW5kIHRoZSBjdXJ0YWluXCIpIHdpdGggZ3JhY2UuJyxcbiAgICAgICAgICAgIHJhZGFyRGVsdGE6IHsgdm9pY2U6IDE0LCBzcGVjaWZpY2l0eTogMTQsIHR1cm5pbmdQb2ludDogMTIsIHJlZmxlY3Rpb246IDI0LCBhcmM6IDIwIH0sXG4gICAgICAgICAgICBhcmNMaWZ0OiA5MixcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc3RnLTQtdGVsbCcsXG4gICAgICAgICAgICBxdWFsaXR5OiAndGVsbF9oZWF2eScsXG4gICAgICAgICAgICBsYWJlbDogJ0dyYW5kIFN0YXRlbWVudCcsXG4gICAgICAgICAgICB0ZXh0OiAnU3RhbmRpbmcgaW4gdGhlIHdpbmdzIHRhdWdodCBtZSBsZXNzb25zIGFib3V0IGNvdXJhZ2UgYW5kIGNvbGxhYm9yYXRpb24gdGhhdCB3aWxsIGd1aWRlIGV2ZXJ5IGNoYXB0ZXIgb2YgbXkgbGlmZS4nLFxuICAgICAgICAgICAgbWFyZ2luTm90ZTogJ0dlbmVyaWMgXCJldmVyeSBjaGFwdGVyIG9mIG15IGxpZmVcIiBjbG9zZXIuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnVHJ1c3QgYSBzcGVjaWZpYyBjbG9zaW5nIGltYWdlIG92ZXIgYSBzd2VlcGluZyBsaWZlLWxlc3NvbiBzdW1tYXJ5LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHJlZmxlY3Rpb246IDYsIGFyYzogNiB9LFxuICAgICAgICAgICAgYXJjTGlmdDogNDgsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3N0Zy00LWNsaWNoZScsXG4gICAgICAgICAgICBxdWFsaXR5OiAnY2xpY2hlJyxcbiAgICAgICAgICAgIGxhYmVsOiAnUHJlZGljdGFibGUgU2lnbi1vZmYnLFxuICAgICAgICAgICAgdGV4dDogJ0FmdGVyIGFsbCwgYmVoaW5kIGV2ZXJ5IGdyZWF0IHBlcmZvcm1hbmNlIGlzIGFuIGV2ZW4gZ3JlYXRlciBjcmV3LicsXG4gICAgICAgICAgICBtYXJnaW5Ob3RlOiAnQnVtcGVyLXN0aWNrZXIgc2lnbi1vZmYuJyxcbiAgICAgICAgICAgIG1lbnRvckZlZWRiYWNrOiAnVG9vIHBhdFx1MjAxNGxlYXZlIHRoZSByZWFkZXIgd2l0aCBhIGxpdmluZyBkZXRhaWwgZnJvbSB0aGF0IG5pZ2h0LicsXG4gICAgICAgICAgICByYWRhckRlbHRhOiB7IHZvaWNlOiAtNCwgcmVmbGVjdGlvbjogLTQgfSxcbiAgICAgICAgICAgIGFyY0xpZnQ6IDIwLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdlc3NheV9hcmNfc3R1ZGlvX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgICAgIGJlbGxfY2hvcmQ6ICdhc3NldHMvYXVkaW8vdHlwZXdyaXRlcl9iZWxsX2Nob3JkLndhdicsXG4gICAgICBwYXBlcl9zd2FwOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX3N3YXAud2F2JyxcbiAgICAgIGJyZWFrdGhyb3VnaDogJ2Fzc2V0cy9hdWRpby9icmVha3Rocm91Z2gud2F2JyxcbiAgICAgIGNsaWNoZV90YXA6ICdhc3NldHMvYXVkaW8vY2xpY2hlX3RhcC53YXYnLFxuICAgICAgY29mZmVlX3N0ZWFtOiAnYXNzZXRzL2F1ZGlvL2NvZmZlZV9zdGVhbS53YXYnLFxuICAgICAgcHJpbnRlcl9qYW06ICdhc3NldHMvYXVkaW8vcHJpbnRlcl9qYW0ud2F2JyxcbiAgICAgIHByaW50ZXJfZml4OiAnYXNzZXRzL2F1ZGlvL3ByaW50ZXJfZml4LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDcwMCB9KTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheVBhcGVyU3dhcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3N3YXAnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheUJyZWFrdGhyb3VnaCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JyZWFrdGhyb3VnaCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2hlVGFwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2hlX3RhcCcsIHsgdm9sdW1lOiAwLjYyLCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5RHJhZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlbGxfY2hvcmQnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlDb2ZmZWVTdGVhbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvZmZlZV9zdGVhbScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheVByaW50ZXJKYW0oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwcmludGVyX2phbScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcGxheVByaW50ZXJGaXgoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwcmludGVyX2ZpeCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR29sZFNwYXJrbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIERlc2tBbWJpZW50UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogR29sZFNwYXJrbGVbXSA9IFtdO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGNvZmZlZVNsb3dBY3RpdmUgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY29udGV4dCBmb3IgZGVzayBhbWJpZW50IGNhbnZhcycpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdHVkaW9fZGVzay5wbmcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogMC4wMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIHZ5OiAtMC4wMDIgLSBNYXRoLnJhbmRvbSgpICogMC4wMDUsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKGggKiBkcHIpO1xuICB9XG5cbiAgc2V0Q29mZmVlU2xvdyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvZmZlZVNsb3dBY3RpdmUgPSBhY3RpdmU7XG4gIH1cblxuICBidXJzdEdvbGRTcGFya2xlcygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjQyO1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMjYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDUwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDM1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWVkU2NhbGUgPSB0aGlzLmNvZmZlZVNsb3dBY3RpdmUgPyAwLjM4IDogMS4wO1xuICAgIHRoaXMudGltZSArPSBkdCAqIHNwZWVkU2NhbGU7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdCAqIHNwZWVkU2NhbGU7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0ICogc3BlZWRTY2FsZTtcbiAgICAgIGlmIChtLnggPiAxLjA1KSBtLnggPSAtMC4wNTtcbiAgICAgIGlmIChtLnkgPCAtMC4wNSkgbS55ID0gMS4wNTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnkgKz0gMTIwICogZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IHRoaXMuY2FudmFzLndpZHRoIC8gZHByO1xuICAgIGNvbnN0IGggPSB0aGlzLmNhbnZhcy5oZWlnaHQgLyBkcHI7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gRmFsbGJhY2sgd2FybSB3YWxudXQgZmlsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRiMzMyMSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQ292ZXItZml0IGhhbmQtcGFpbnRlZCB3b29kZW4gc3R1ZGlvIGRlc2tcbiAgICBpZiAodGhpcy5iZ1JlYWR5ICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdSYXRpbyA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3VyA9IHc7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBveSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd0ggPSBoO1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBveCwgb3ksIGRyYXdXLCBkcmF3SCk7XG4gICAgfVxuXG4gICAgLy8gV2FybSBzdW5saXQgdmlnbmV0dGUgKyBjb2ZmZWUgc2xvdy10aW1lIGFtYmVyIGdsb3dcbiAgICBjb25zdCB2aWduZXR0ZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHcgKiAwLjM1LFxuICAgICAgaCAqIDAuMjUsXG4gICAgICB3ICogMC4xLFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjUsXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuNzhcbiAgICApO1xuICAgIGlmICh0aGlzLmNvZmZlZVNsb3dBY3RpdmUpIHtcbiAgICAgIHZpZ25ldHRlLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIxNCwgMTMwLCAwLjE2KScpO1xuICAgICAgdmlnbmV0dGUuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM0LCAyMCwgMTAsIDAuNDIpJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZpZ25ldHRlLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIzMiwgMTg1LCAwLjA4KScpO1xuICAgICAgdmlnbmV0dGUuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMwLCAxOCwgMTAsIDAuMzQpJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSB2aWduZXR0ZTtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBGbG9hdGluZyBzdW5saXQgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBzaGltbWVyID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lICogMi4xICsgbS5waGFzZSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI4LCAxNjgsICR7KG0uYWxwaGEgKiBzaGltbWVyKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBnb2xkZW4gaW5rIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcHJvZ3Jlc3MpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhjOTU3JztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDI0OCwgMjAxLCA4NywgMC45KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiAoMSAtIHByb2dyZXNzICogMC40KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFJhZGFyQXhlcywgUmFkYXJBeGlzS2V5IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBBWElTX01FVEE6IHsga2V5OiBSYWRhckF4aXNLZXk7IGxhYmVsOiBzdHJpbmc7IHNob3J0TGFiZWw6IHN0cmluZyB9W10gPSBbXG4gIHsga2V5OiAndm9pY2UnLCBsYWJlbDogJ0F1dGhlbnRpYyBWb2ljZScsIHNob3J0TGFiZWw6ICdWb2ljZScgfSxcbiAgeyBrZXk6ICdzcGVjaWZpY2l0eScsIGxhYmVsOiAnU3BlY2lmaWNpdHknLCBzaG9ydExhYmVsOiAnU3BlY2lmaWNpdHknIH0sXG4gIHsga2V5OiAndHVybmluZ1BvaW50JywgbGFiZWw6ICdUdXJuaW5nIFBvaW50Jywgc2hvcnRMYWJlbDogJ1R1cm5pbmcgUHQnIH0sXG4gIHsga2V5OiAncmVmbGVjdGlvbicsIGxhYmVsOiAnUmVmbGVjdGlvbicsIHNob3J0TGFiZWw6ICdSZWZsZWN0aW9uJyB9LFxuICB7IGtleTogJ2FyYycsIGxhYmVsOiAnTmFycmF0aXZlIEFyYycsIHNob3J0TGFiZWw6ICdBcmMnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVEFSR0VUX1RIUkVTSE9MRCA9IDc1O1xuXG5leHBvcnQgY2xhc3MgUmFkYXJBbmRBcmNSZW5kZXJlciB7XG4gIHByaXZhdGUgcmFkYXJDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJhZGFyQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXJjQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICBwcml2YXRlIGN1cnJlbnRBeGVzOiBSYWRhckF4ZXMgPSB7XG4gICAgdm9pY2U6IDM1LFxuICAgIHNwZWNpZmljaXR5OiAzMCxcbiAgICB0dXJuaW5nUG9pbnQ6IDMyLFxuICAgIHJlZmxlY3Rpb246IDMwLFxuICAgIGFyYzogMzQsXG4gIH07XG4gIHByaXZhdGUgdGFyZ2V0QXhlczogUmFkYXJBeGVzID0geyAuLi50aGlzLmN1cnJlbnRBeGVzIH07XG5cbiAgcHJpdmF0ZSBjdXJyZW50QXJjOiBudW1iZXJbXSA9IFsyNSwgMjgsIDc1LCAyNV07XG4gIHByaXZhdGUgdGFyZ2V0QXJjOiBudW1iZXJbXSA9IFsyNSwgMjgsIDc1LCAyNV07XG4gIHByaXZhdGUgYWN0aXZlQmVhdEluZGV4ID0gLTE7XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcbiAgcHJpdmF0ZSBnbG93Qm9vc3QgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHJhZGFyQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgYXJjQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucmFkYXJDYW52YXMgPSByYWRhckNhbnZhcztcbiAgICB0aGlzLmFyY0NhbnZhcyA9IGFyY0NhbnZhcztcbiAgICBjb25zdCByQ3R4ID0gcmFkYXJDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBjb25zdCBhQ3R4ID0gYXJjQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFyQ3R4IHx8ICFhQ3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0IGZvciByYWRhci9hcmMnKTtcbiAgICB9XG4gICAgdGhpcy5yYWRhckN0eCA9IHJDdHg7XG4gICAgdGhpcy5hcmNDdHggPSBhQ3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5zaXplQ2FudmFzKHRoaXMucmFkYXJDYW52YXMsIGRwcik7XG4gICAgdGhpcy5zaXplQ2FudmFzKHRoaXMuYXJjQ2FudmFzLCBkcHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaXplQ2FudmFzKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGRwcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMTIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoODAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQpKTtcbiAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgICBpZiAoY2FudmFzLndpZHRoICE9PSB0YXJnZXRXIHx8IGNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIGNhbnZhcy53aWR0aCA9IHRhcmdldFc7XG4gICAgICBjYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgICB9XG4gIH1cblxuICBzZXRUYXJnZXRzKGF4ZXM6IFJhZGFyQXhlcywgYXJjTGV2ZWxzOiBudW1iZXJbXSwgYWN0aXZlQmVhdEluZGV4OiBudW1iZXIsIGJvb3N0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRhcmdldEF4ZXMgPSB7IC4uLmF4ZXMgfTtcbiAgICB0aGlzLnRhcmdldEFyYyA9IGFyY0xldmVscy5zbGljZSgwLCA0KTtcbiAgICB0aGlzLmFjdGl2ZUJlYXRJbmRleCA9IGFjdGl2ZUJlYXRJbmRleDtcbiAgICBpZiAoYm9vc3QpIHtcbiAgICAgIHRoaXMuZ2xvd0Jvb3N0ID0gMS4wO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgbGVycCA9IDEgLSBNYXRoLmV4cCgtZHQgKiA4LjUpO1xuICAgIGZvciAoY29uc3QgbWV0YSBvZiBBWElTX01FVEEpIHtcbiAgICAgIGNvbnN0IGsgPSBtZXRhLmtleTtcbiAgICAgIHRoaXMuY3VycmVudEF4ZXNba10gKz0gKHRoaXMudGFyZ2V0QXhlc1trXSAtIHRoaXMuY3VycmVudEF4ZXNba10pICogbGVycDtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMudGFyZ2V0QXJjW2ldID8/IDI1O1xuICAgICAgdGhpcy5jdXJyZW50QXJjW2ldICs9ICh0YXJnZXQgLSB0aGlzLmN1cnJlbnRBcmNbaV0pICogbGVycDtcbiAgICB9XG4gICAgaWYgKHRoaXMuZ2xvd0Jvb3N0ID4gMCkge1xuICAgICAgdGhpcy5nbG93Qm9vc3QgPSBNYXRoLm1heCgwLCB0aGlzLmdsb3dCb29zdCAtIGR0ICogMS40KTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJSYWRhcigpO1xuICAgIHRoaXMucmVuZGVyQXJjQ3VydmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmFkYXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5yYWRhckN0eDtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB3ID0gdGhpcy5yYWRhckNhbnZhcy53aWR0aCAvIGRwcjtcbiAgICBjb25zdCBoID0gdGhpcy5yYWRhckNhbnZhcy5oZWlnaHQgLyBkcHI7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDM0MCB8fCBoIDwgMjEwO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU0O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KFxuICAgICAgMjYsXG4gICAgICBNYXRoLm1pbih3ICogKGNvbXBhY3QgPyAwLjI1IDogMC4zMCksIGggKiAoY29tcGFjdCA/IDAuMjkgOiAwLjM0KSlcbiAgICApO1xuICAgIGNvbnN0IGNvdW50ID0gQVhJU19NRVRBLmxlbmd0aDtcbiAgICBjb25zdCBzdGFydEFuZ2xlID0gLU1hdGguUEkgLyAyO1xuXG4gICAgY29uc3QgcG9pbnRBdCA9IChpbmRleDogbnVtYmVyLCBwY3Q6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgYW5nbGUgPSBzdGFydEFuZ2xlICsgKGluZGV4ICogTWF0aC5QSSAqIDIpIC8gY291bnQ7XG4gICAgICBjb25zdCByID0gKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGN0KSkgLyAxMDApICogcmFkaXVzO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByLFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHIsXG4gICAgICAgIGFuZ2xlLFxuICAgICAgfTtcbiAgICB9O1xuXG4gICAgLy8gU3VidGxlIHBhcmNobWVudCBjb29yZGluYXRlIHJpbmdzXG4gICAgZm9yIChjb25zdCByaW5nIG9mIFsyNSwgNTAsIDc1LCAxMDBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSBwb2ludEF0KGksIHJpbmcpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB0LngsIHB0LnkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgaWYgKHJpbmcgPT09IFRBUkdFVF9USFJFU0hPTEQpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxMiwgMTM4LCAzMiwgMC43MiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDgyLCA1NCwgMC4yMiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwb2tlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgb3V0ZXIgPSBwb2ludEF0KGksIDEwMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICBjdHgubGluZVRvKG91dGVyLngsIG91dGVyLnkpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTEwLCA4MiwgNTQsIDAuMjIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgYXZlcmFnZSBmb3IgY29sb3Igc2hpZnRcbiAgICBjb25zdCBhdmcgPVxuICAgICAgKHRoaXMuY3VycmVudEF4ZXMudm9pY2UgK1xuICAgICAgICB0aGlzLmN1cnJlbnRBeGVzLnNwZWNpZmljaXR5ICtcbiAgICAgICAgdGhpcy5jdXJyZW50QXhlcy50dXJuaW5nUG9pbnQgK1xuICAgICAgICB0aGlzLmN1cnJlbnRBeGVzLnJlZmxlY3Rpb24gK1xuICAgICAgICB0aGlzLmN1cnJlbnRBeGVzLmFyYykgL1xuICAgICAgNTtcbiAgICBjb25zdCBpc1N0cm9uZyA9IGF2ZyA+PSBUQVJHRVRfVEhSRVNIT0xEO1xuXG4gICAgLy8gR2xvd2luZyBkYXRhIHBvbHlnb25cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuY3VycmVudEF4ZXNbQVhJU19NRVRBW2ldLmtleV07XG4gICAgICBjb25zdCBwdCA9IHBvaW50QXQoaSwgdmFsKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB0LngsIHB0LnkpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgNCwgY3gsIGN5LCByYWRpdXMpO1xuICAgIGlmIChpc1N0cm9uZykge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ1LCAxODQsIDY1LCAwLjQ4KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDIsIDEzOCwgMTE0LCAwLjM2KScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMzAsIDE2MiwgNjAsIDAuMzgpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxOTYsIDEwOCwgNDIsIDAuMjQpJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGlzU3Ryb25nXG4gICAgICA/ICdyZ2JhKDI0NSwgMTg0LCA2NSwgMC42NSknXG4gICAgICA6ICdyZ2JhKDIxNiwgMTMyLCA0NiwgMC40NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTAgKyB0aGlzLmdsb3dCb29zdCAqIDE0ICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiAyLjUpICogMjtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1N0cm9uZyA/ICcjMWY3YTY1JyA6ICcjYzY3MzFmJztcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFZlcnRleCBub2RlcyAmIGNyaXNwIGxhYmVsc1xuICAgIGN0eC5mb250ID0gY29tcGFjdFxuICAgICAgPyAnNzAwIDkuNXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSdcbiAgICAgIDogJzcwMCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBBWElTX01FVEFbaV07XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLmN1cnJlbnRBeGVzW21ldGEua2V5XTtcbiAgICAgIGNvbnN0IHB0ID0gcG9pbnRBdChpLCB2YWwpO1xuICAgICAgY29uc3QgYXhpc0hpdCA9IHZhbCA+PSBUQVJHRVRfVEhSRVNIT0xEO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB0LngsIHB0LnksIGF4aXNIaXQgPyA0LjUgOiAzLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBheGlzSGl0ID8gJyNmNWI4NDEnIDogJyNkMjdkMmQnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNiMjgxOCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIExhYmVsIHBsYWNlbWVudCBvdXRzaWRlIHRoZSAxMDAlIHJpbmdcbiAgICAgIGNvbnN0IGxhYmVsRGlzdCA9IHJhZGl1cyArIChjb21wYWN0ID8gMTggOiAyNCk7XG4gICAgICBjb25zdCBseCA9IGN4ICsgTWF0aC5jb3MocHQuYW5nbGUpICogbGFiZWxEaXN0O1xuICAgICAgY29uc3QgbHkgPSBjeSArIE1hdGguc2luKHB0LmFuZ2xlKSAqIGxhYmVsRGlzdDtcblxuICAgICAgY3R4LnRleHRBbGlnbiA9XG4gICAgICAgIE1hdGguY29zKHB0LmFuZ2xlKSA+IDAuMjVcbiAgICAgICAgICA/ICdsZWZ0J1xuICAgICAgICAgIDogTWF0aC5jb3MocHQuYW5nbGUpIDwgLTAuMjVcbiAgICAgICAgICAgID8gJ3JpZ2h0J1xuICAgICAgICAgICAgOiAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPVxuICAgICAgICBNYXRoLnNpbihwdC5hbmdsZSkgPiAwLjRcbiAgICAgICAgICA/ICd0b3AnXG4gICAgICAgICAgOiBNYXRoLnNpbihwdC5hbmdsZSkgPCAtMC40XG4gICAgICAgICAgICA/ICdib3R0b20nXG4gICAgICAgICAgICA6ICdtaWRkbGUnO1xuXG4gICAgICBjb25zdCBkaXNwbGF5TGFiZWwgPSBjb21wYWN0ID8gbWV0YS5zaG9ydExhYmVsIDogbWV0YS5sYWJlbDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBheGlzSGl0ID8gJyMxYzVlNGUnIDogJyM0YTMzMjAnO1xuICAgICAgY3R4LmZpbGxUZXh0KGRpc3BsYXlMYWJlbCwgbHgsIGx5IC0gNSk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBheGlzSGl0ID8gJyNiMzc0MGUnIDogJyM3YjViM2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke01hdGgucm91bmQodmFsKX0lYCwgbHgsIGx5ICsgOCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIHRocmVzaG9sZCBjdWVcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzU3Ryb25nID8gJyMxYzVlNGUnIDogJyM2ZTQ1MjInO1xuICAgIGN0eC5maWxsVGV4dChgJHtNYXRoLnJvdW5kKGF2Zyl9JWAsIGN4LCBjeSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBcmNDdXJ2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmFyY0N0eDtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB3ID0gdGhpcy5hcmNDYW52YXMud2lkdGggLyBkcHI7XG4gICAgY29uc3QgaCA9IHRoaXMuYXJjQ2FudmFzLmhlaWdodCAvIGRwcjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBhZFggPSAyODtcbiAgICBjb25zdCBwYWRUb3AgPSAxNjtcbiAgICBjb25zdCBwYWRCb3R0b20gPSAyMjtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoNDAsIHcgLSBwYWRYICogMik7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDI0LCBoIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIC8vIFN1YnRsZSBydWxlZCBub3RlYm9vayBiYXNlbGluZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBwYWRUb3AgKyAodXNhYmxlSCAqIGkpIC8gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkWCAtIDgsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkWCArIDgsIHkpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaSA9PT0gMSA/ICdyZ2JhKDIxMiwgMTM4LCAzMiwgMC4zNSknIDogJ3JnYmEoMTEwLCA4MiwgNTQsIDAuMTQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IGJlYXRMYWJlbHMgPSBbJ0hvb2snLCAnVHVybicsICdSZWZsZWN0JywgJ0Nsb3NlJ107XG4gICAgY29uc3QgcHRzID0gdGhpcy5jdXJyZW50QXJjLm1hcCgodmFsLCBpZHgpID0+ICh7XG4gICAgICB4OiBwYWRYICsgKHVzYWJsZVcgKiBpZHgpIC8gMyxcbiAgICAgIHk6IHBhZFRvcCArIHVzYWJsZUggKiAoMSAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdmFsKSkgLyAxMDApLFxuICAgICAgdmFsLFxuICAgICAgbGFiZWw6IGJlYXRMYWJlbHNbaWR4XSB8fCBgQiR7aWR4ICsgMX1gLFxuICAgIH0pKTtcblxuICAgIC8vIEdsb3dpbmcgYXJlYSB1bmRlciBjdXJ2ZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHBhZFRvcCArIHVzYWJsZUgpO1xuICAgIGN0eC5saW5lVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IHAwID0gcHRzW2ldO1xuICAgICAgY29uc3QgcDEgPSBwdHNbaSArIDFdO1xuICAgICAgY29uc3QgbWlkWCA9IChwMC54ICsgcDEueCkgKiAwLjU7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhtaWRYLCBwMC55LCBtaWRYLCBwMS55LCBwMS54LCBwMS55KTtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyhwdHNbcHRzLmxlbmd0aCAtIDFdLngsIHBhZFRvcCArIHVzYWJsZUgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBmaWxsR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBwYWRUb3AsIDAsIHBhZFRvcCArIHVzYWJsZUgpO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNDUsIDE4NCwgNjUsIDAuMzYpJyk7XG4gICAgZmlsbEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NSwgMTg0LCA2NSwgMC4wMiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmlsbEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gR2xvd2luZyBuYXJyYXRpdmUtYXJjIHN0cm9rZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IHAwID0gcHRzW2ldO1xuICAgICAgY29uc3QgcDEgPSBwdHNbaSArIDFdO1xuICAgICAgY29uc3QgbWlkWCA9IChwMC54ICsgcDEueCkgKiAwLjU7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhtaWRYLCBwMC55LCBtaWRYLCBwMS55LCBwMS54LCBwMS55KTtcbiAgICB9XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNkNDg3MWUnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDI0NSwgMTg0LCA2NSwgMC44NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTAgKyB0aGlzLmdsb3dCb29zdCAqIDEyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQmVhdCBub2RlcyAmIGxhYmVsc1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gcHRzW2ldO1xuICAgICAgY29uc3Qgc3Ryb25nID0gcC52YWwgPj0gNzI7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IGkgPT09IHRoaXMuYWN0aXZlQmVhdEluZGV4O1xuXG4gICAgICBpZiAoc2VsZWN0ZWQgfHwgc3Ryb25nKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgc2VsZWN0ZWQgPyA5IDogNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc2VsZWN0ZWRcbiAgICAgICAgICA/ICdyZ2JhKDMxLCAxMjIsIDEwMSwgMC4yNSknXG4gICAgICAgICAgOiAncmdiYSgyNDUsIDE4NCwgNjUsIDAuMzIpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgc2VsZWN0ZWQgPyA1IDogNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHN0cm9uZyA/ICcjZjViODQxJyA6ICcjYzk3YTNhJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2VsZWN0ZWQgPyAnIzFmN2E2NScgOiAnIzNiMjgxOCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzZWxlY3RlZCA/ICcjMWM1ZTRlJyA6ICcjNWIzZjI4JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgIGN0eC5maWxsVGV4dChwLmxhYmVsLCBwLngsIHBhZFRvcCArIHVzYWJsZUggKyA1KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEVTU0FZX0RSQUZUUyB9IGZyb20gJy4vZGF0YS9kcmFmdHMnO1xuaW1wb3J0IHsgU3R1ZGlvQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgRGVza0FtYmllbnRSZW5kZXJlciB9IGZyb20gJy4vc3lzdGVtcy9kZXNrQW1iaWVudCc7XG5pbXBvcnQgeyBSYWRhckFuZEFyY1JlbmRlcmVyLCBUQVJHRVRfVEhSRVNIT0xEIH0gZnJvbSAnLi9zeXN0ZW1zL3JhZGFyQ2FudmFzJztcbmltcG9ydCB7XG4gIENvbXBsZXRlZERyYWZ0UmVjb3JkLFxuICBFc3NheURyYWZ0LFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGFyYWdyYXBoQmxvY2ssXG4gIFJhZGFyQXhlcyxcbiAgUmV2aXNpb25DaG9pY2UsXG4gIFNhdmVkU3R1ZGlvUmVjb3Jkcyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNFU1NJT05fRFVSQVRJT04gPSAxODA7IC8vIDMgbWludXRlc1xuY29uc3QgRFJBRlRfVElNRV9CT05VUyA9IDEyO1xuY29uc3QgQ09GRkVFX0RVUkFUSU9OID0gMTI7XG5jb25zdCBDT0ZGRUVfQ09PTERPV04gPSAzMjtcbmNvbnN0IENPRkZFRV9USU1FX1NDQUxFID0gMC4zNTtcbmNvbnN0IEpBTV9DTElDS1NfUkVRVUlSRUQgPSAzO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkU3R1ZGlvUmVjb3JkcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0RHJhZnRzSW5TZXNzaW9uOiAwLFxuICBiZXN0QXV0aGVudGljaXR5OiAwLFxuICB0b3RhbERyYWZ0c1JlZmluZWQ6IDAsXG59O1xuXG5pbnRlcmZhY2UgUGFyYWdyYXBoUnVudGltZSB7XG4gIGJsb2NrOiBQYXJhZ3JhcGhCbG9jaztcbiAgc2VsZWN0ZWRDaG9pY2U6IFJldmlzaW9uQ2hvaWNlIHwgbnVsbDtcbiAgaGFkTWlzdGFrZTogYm9vbGVhbjtcbiAgc2h1ZmZsZWRDaG9pY2VzOiBSZXZpc2lvbkNob2ljZVtdO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2YWw6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2YWwpKTtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZUNob2ljZXMoY2hvaWNlczogUmV2aXNpb25DaG9pY2VbXSwgc2VlZDogbnVtYmVyKTogUmV2aXNpb25DaG9pY2VbXSB7XG4gIGNvbnN0IGFyciA9IFsuLi5jaG9pY2VzXTtcbiAgbGV0IHMgPSBzZWVkICsgMTc7XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICBjb25zdCBqID0gcyAlIChpICsgMSk7XG4gICAgY29uc3QgdG1wID0gYXJyW2ldO1xuICAgIGFycltpXSA9IGFycltqXTtcbiAgICBhcnJbal0gPSB0bXA7XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuY2xhc3MgRXNzYXlBcmNTdHVkaW9HYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBTdHVkaW9BdWRpbygpO1xuICBwcml2YXRlIGRlc2tBbWJpZW50OiBEZXNrQW1iaWVudFJlbmRlcmVyO1xuICBwcml2YXRlIHJhZGFyUmVuZGVyZXI6IFJhZGFyQW5kQXJjUmVuZGVyZXI7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgaHVkVGltZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lclBpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lci1waWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRHJhZnRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRyYWZ0cycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkcmFmdFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmFmdFN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWZ0LXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRyYWZ0Q3VlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnQtY3VlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFyYWdyYXBoc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25vdGVib29rLXBhcmFncmFwaHMnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJldmlzaW9uRHJhd2VyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV2aXNpb24tZHJhd2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV2aXNpb25UaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JldmlzaW9uLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV2aXNpb25GZWVkYmFja0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JldmlzaW9uLWZlZWRiYWNrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hvaWNlc0dyaWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaG9pY2VzLWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN0YW1wT3ZlcmxheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YW1wLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFtcFN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YW1wLXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGphbUxvY2tPdmVybGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLWxvY2stb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsZWFySmFtTW9kYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXItamFtLW1vZGFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByYWRhclRhcmdldFBpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYWRhci10YXJnZXQtcGlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFyY1N0YXR1c1BpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmMtc3RhdHVzLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHByb3BDb2ZmZWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9wLWNvZmZlZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvZmZlZVN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvZmZlZS1zdWInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9wUHJpbnRlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtcHJpbnRlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHByaW50ZXJTcHJpdGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmludGVyLXNwcml0ZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByaW50ZXJTdWJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmludGVyLXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YWNrU3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhY2stc3ViJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3R1ZGlvU2hlbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHVkaW8tc2hlbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1EcmFmdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tZHJhZnRzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQXV0aEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1hdXRoJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1CZXN0QXJjRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWJlc3QtYXJjJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBTdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IFNFU1NJT05fRFVSQVRJT047XG4gIHByaXZhdGUgYWN0aXZlRHJhZnRJbmRleCA9IDA7XG4gIHByaXZhdGUgZHJhZnRDeWNsZUNvdW50ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVEcmFmdDogRXNzYXlEcmFmdCA9IEVTU0FZX0RSQUZUU1swXTtcbiAgcHJpdmF0ZSBwYXJhZ3JhcGhTdGF0ZXM6IFBhcmFncmFwaFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkUGFyYWdyYXBoSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXBsZXRlZFJlY29yZHM6IENvbXBsZXRlZERyYWZ0UmVjb3JkW10gPSBbXTtcbiAgcHJpdmF0ZSByZWNvcmRzOiBTYXZlZFN0dWRpb1JlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuXG4gIHByaXZhdGUgcmFkYXJBeGVzOiBSYWRhckF4ZXMgPSB7IC4uLkVTU0FZX0RSQUZUU1swXS5iYXNlUmFkYXIgfTtcbiAgcHJpdmF0ZSBzdGFtcFRpbWVyID0gMDtcblxuICAvLyBDb2ZmZWUgUGVya1xuICBwcml2YXRlIGNvZmZlZUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGNvZmZlZVJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgY29mZmVlQ29vbGRvd24gPSAwO1xuXG4gIC8vIFByaW50ZXIgSmFtIEV2ZW50XG4gIHByaXZhdGUgcHJpbnRlckphbW1lZCA9IGZhbHNlO1xuICBwcml2YXRlIHByaW50ZXJDbGlja3NSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIG5leHRKYW1UaW1lciA9IDM2O1xuXG4gIC8vIExvb3AgJiBHYW1lcGFkXG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgZGVza0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IHJhZGFyQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGFyY0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmMtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgICB0aGlzLmRlc2tBbWJpZW50ID0gbmV3IERlc2tBbWJpZW50UmVuZGVyZXIoZGVza0NhbnZhcyk7XG4gICAgdGhpcy5yYWRhclJlbmRlcmVyID0gbmV3IFJhZGFyQW5kQXJjUmVuZGVyZXIocmFkYXJDYW52YXMsIGFyY0NhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmxvYWREcmFmdCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVSZWNvcmRzKCk7XG5cbiAgICAvLyBFbnN1cmUgY3VzdG9tIGZvbnRzIHRyaWdnZXIgY3Jpc3AgcmVkcmF3IG9uY2UgcmVhZHlcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIHZvaWQgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMucmFkYXJSZW5kZXJlci5yZXNpemUoKTtcbiAgICAgICAgdGhpcy5yYWRhclJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUmVjb3JkcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRTdHVkaW9SZWNvcmRzPignc3R1ZGlvX3JlY29yZHMnLCBERUZBVUxUX1JFQ09SRFMpO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICAgIC4uLkRFRkFVTFRfUkVDT1JEUyxcbiAgICAgICAgICAuLi5zYXZlZCxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0U2NvcmUpID8gc2F2ZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgICAgICBiZXN0RHJhZnRzSW5TZXNzaW9uOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdERyYWZ0c0luU2Vzc2lvbilcbiAgICAgICAgICAgID8gc2F2ZWQuYmVzdERyYWZ0c0luU2Vzc2lvblxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGJlc3RBdXRoZW50aWNpdHk6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0QXV0aGVudGljaXR5KVxuICAgICAgICAgICAgPyBzYXZlZC5iZXN0QXV0aGVudGljaXR5XG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgdG90YWxEcmFmdHNSZWZpbmVkOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQudG90YWxEcmFmdHNSZWZpbmVkKVxuICAgICAgICAgICAgPyBzYXZlZC50b3RhbERyYWZ0c1JlZmluZWRcbiAgICAgICAgICAgIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHRvIGRlZmF1bHRzIHNpbGVudGx5XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRlc2tBbWJpZW50LnJlc2l6ZSgpO1xuICAgICAgdGhpcy5yYWRhclJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdGFydEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydFNlc3Npb24oKSk7XG4gICAgdGhpcy5idG5QbGF5QWdhaW5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRTZXNzaW9uKCkpO1xuXG4gICAgLy8gQWxsb3cgY2xpY2tpbmcgYmFja2Ryb3Agb24gdGl0bGUgdG8gc3RhcnQgaW1tZWRpYXRlbHkgZm9yIG1vYmlsZS9xdWljayBlbnRyeVxuICAgIHRoaXMudGl0bGVPdmVybGF5RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheUVsKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTZXNzaW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGVFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wcm9wQ29mZmVlRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2YXRlQ29mZmVlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnByb3BQcmludGVyRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5wcmludGVySmFtbWVkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJpbnRlclJlcGFpckNsaWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsZWFySmFtTW9kYWxFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnByaW50ZXJKYW1tZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQcmludGVyUmVwYWlyQ2xpY2soKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24oZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQge1xuICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2Vzc2lvbigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5wcmludGVySmFtbWVkKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJpbnRlclJlcGFpckNsaWNrKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhbXBUaW1lciA+IDApIHJldHVybjtcblxuICAgIGlmIChlLmtleSA9PT0gJ2MnIHx8IGUua2V5ID09PSAnQycpIHtcbiAgICAgIHRoaXMuYWN0aXZhdGVDb2ZmZWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAnQXJyb3dVcCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY3ljbGVTZWxlY3RlZFBhcmFncmFwaChlLmtleSA9PT0gJ0Fycm93RG93bicgPyAxIDogLTEpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmtleSA9PT0gJzEnIHx8IGUua2V5ID09PSAnMicgfHwgZS5rZXkgPT09ICczJykge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICBjb25zdCBydW50aW1lID0gdGhpcy5nZXRTZWxlY3RlZFBhcmFncmFwaFJ1bnRpbWUoKTtcbiAgICAgIGlmIChydW50aW1lICYmIHJ1bnRpbWUuc2h1ZmZsZWRDaG9pY2VzW2lkeF0pIHtcbiAgICAgICAgdGhpcy5hcHBseUNob2ljZShydW50aW1lLmJsb2NrLmlkLCBydW50aW1lLnNodWZmbGVkQ2hvaWNlc1tpZHhdKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgJiYgcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3QgY3VyciA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBwcmV2ID0gQm9vbGVhbih0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHJldHVybiBjdXJyICYmICFwcmV2O1xuICAgIH07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpIHtcbiAgICAgICAgdGhpcy5zdGFydFNlc3Npb24oKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBpZiAodGhpcy5wcmludGVySmFtbWVkKSB7XG4gICAgICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoMikpIHRoaXMuaGFuZGxlUHJpbnRlclJlcGFpckNsaWNrKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhbXBUaW1lciA8PSAwKSB7XG4gICAgICAgIGlmIChwcmVzc2VkKDEyKSkgdGhpcy5jeWNsZVNlbGVjdGVkUGFyYWdyYXBoKC0xKTsgLy8gRC1wYWQgdXBcbiAgICAgICAgaWYgKHByZXNzZWQoMTMpKSB0aGlzLmN5Y2xlU2VsZWN0ZWRQYXJhZ3JhcGgoMSk7ICAvLyBELXBhZCBkb3duXG4gICAgICAgIGlmIChwcmVzc2VkKDMpKSB0aGlzLmFjdGl2YXRlQ29mZmVlKCk7ICAgICAgICAgICAgLy8gWSBidXR0b25cbiAgICAgICAgY29uc3QgcnVudGltZSA9IHRoaXMuZ2V0U2VsZWN0ZWRQYXJhZ3JhcGhSdW50aW1lKCk7XG4gICAgICAgIGlmIChydW50aW1lKSB7XG4gICAgICAgICAgaWYgKHByZXNzZWQoMCkgJiYgcnVudGltZS5zaHVmZmxlZENob2ljZXNbMF0pIHtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlDaG9pY2UocnVudGltZS5ibG9jay5pZCwgcnVudGltZS5zaHVmZmxlZENob2ljZXNbMF0pO1xuICAgICAgICAgIH0gZWxzZSBpZiAocHJlc3NlZCgyKSAmJiBydW50aW1lLnNodWZmbGVkQ2hvaWNlc1sxXSkge1xuICAgICAgICAgICAgdGhpcy5hcHBseUNob2ljZShydW50aW1lLmJsb2NrLmlkLCBydW50aW1lLnNodWZmbGVkQ2hvaWNlc1sxXSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDEpICYmIHJ1bnRpbWUuc2h1ZmZsZWRDaG9pY2VzWzJdKSB7XG4gICAgICAgICAgICB0aGlzLmFwcGx5Q2hvaWNlKHJ1bnRpbWUuYmxvY2suaWQsIHJ1bnRpbWUuc2h1ZmZsZWRDaG9pY2VzWzJdKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiPy5wcmVzc2VkKSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZUVsLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2Vzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gU0VTU0lPTl9EVVJBVElPTjtcbiAgICB0aGlzLmFjdGl2ZURyYWZ0SW5kZXggPSAwO1xuICAgIHRoaXMuZHJhZnRDeWNsZUNvdW50ID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZFJlY29yZHMgPSBbXTtcbiAgICB0aGlzLnN0YW1wVGltZXIgPSAwO1xuXG4gICAgdGhpcy5jb2ZmZWVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNvZmZlZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5jb2ZmZWVDb29sZG93biA9IDA7XG4gICAgdGhpcy5kZXNrQW1iaWVudC5zZXRDb2ZmZWVTbG93KGZhbHNlKTtcblxuICAgIHRoaXMucHJpbnRlckphbW1lZCA9IGZhbHNlO1xuICAgIHRoaXMucHJpbnRlckNsaWNrc1JlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5uZXh0SmFtVGltZXIgPSAzODtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3R1ZGlvU2hlbGxFbC5jbGFzc0xpc3QucmVtb3ZlKCdtb2RhbC1oaWRkZW4nKTtcbiAgICB0aGlzLnN0YW1wT3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmphbUxvY2tPdmVybGF5RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuXG4gICAgdGhpcy5sb2FkRHJhZnQoMCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnVwZGF0ZVByb3BzVWkoKTtcbiAgICB0aGlzLnJhZGFyUmVuZGVyZXIucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWREcmFmdChpbmRleDogbnVtYmVyLCBhdXRvU2VsZWN0Rmlyc3RXZWFrOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVEcmFmdEluZGV4ID0gaW5kZXggJSBFU1NBWV9EUkFGVFMubGVuZ3RoO1xuICAgIHRoaXMuYWN0aXZlRHJhZnQgPSBFU1NBWV9EUkFGVFNbdGhpcy5hY3RpdmVEcmFmdEluZGV4XTtcbiAgICBjb25zdCBzZWVkQmFzZSA9ICh0aGlzLmRyYWZ0Q3ljbGVDb3VudCArIDEpICogOTcgKyB0aGlzLmFjdGl2ZURyYWZ0SW5kZXggKiAzMTtcblxuICAgIHRoaXMucGFyYWdyYXBoU3RhdGVzID0gdGhpcy5hY3RpdmVEcmFmdC5wYXJhZ3JhcGhzLm1hcCgoYmxvY2ssIHBJZHgpID0+ICh7XG4gICAgICBibG9jayxcbiAgICAgIHNlbGVjdGVkQ2hvaWNlOiBudWxsLFxuICAgICAgaGFkTWlzdGFrZTogZmFsc2UsXG4gICAgICBzaHVmZmxlZENob2ljZXM6IGJsb2NrLm5lZWRzUmV2aXNpb25cbiAgICAgICAgPyBzaHVmZmxlQ2hvaWNlcyhibG9jay5jaG9pY2VzLCBzZWVkQmFzZSArIHBJZHggKiAxMylcbiAgICAgICAgOiBbXSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLnNlbGVjdGVkUGFyYWdyYXBoSWQgPSBudWxsO1xuICAgIGlmIChhdXRvU2VsZWN0Rmlyc3RXZWFrKSB7XG4gICAgICBjb25zdCBmaXJzdFdlYWsgPSB0aGlzLnBhcmFncmFwaFN0YXRlcy5maW5kKChwKSA9PiBwLmJsb2NrLm5lZWRzUmV2aXNpb24pO1xuICAgICAgaWYgKGZpcnN0V2Vhaykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkUGFyYWdyYXBoSWQgPSBmaXJzdFdlYWsuYmxvY2suaWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZGlzcGxheU51bSA9IHRoaXMuY29tcGxldGVkUmVjb3Jkcy5sZW5ndGggKyAxO1xuICAgIHRoaXMuZHJhZnRUaXRsZUVsLnRleHRDb250ZW50ID0gdGhpcy5hY3RpdmVEcmFmdC50aXRsZTtcbiAgICB0aGlzLmRyYWZ0U3ViRWwudGV4dENvbnRlbnQgPSBgRHJhZnQgIyR7ZGlzcGxheU51bX0gXHUyMDIyICR7dGhpcy5hY3RpdmVEcmFmdC5zdHVkZW50TmFtZX0gXHUyMDIyICR7dGhpcy5hY3RpdmVEcmFmdC50b3BpY1RhZ31gO1xuICAgIHRoaXMuZHJhZnRDdWVFbC50ZXh0Q29udGVudCA9IHRoaXMuYWN0aXZlRHJhZnQucHJvbXB0Q3VlO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVSYWRhcihmYWxzZSk7XG4gICAgdGhpcy5yZW5kZXJOb3RlYm9vaygpO1xuICAgIHRoaXMucmVuZGVyUmV2aXNpb25EcmF3ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2VsZWN0ZWRQYXJhZ3JhcGhSdW50aW1lKCk6IFBhcmFncmFwaFJ1bnRpbWUgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGhJZCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMucGFyYWdyYXBoU3RhdGVzLmZpbmQoKHApID0+IHAuYmxvY2suaWQgPT09IHRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGhJZCkgfHwgbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVTZWxlY3RlZFBhcmFncmFwaChkaXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVkaXRhYmxlID0gdGhpcy5wYXJhZ3JhcGhTdGF0ZXMuZmlsdGVyKChwKSA9PiBwLmJsb2NrLm5lZWRzUmV2aXNpb24pO1xuICAgIGlmIChlZGl0YWJsZS5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBjdXJySWR4ID0gZWRpdGFibGUuZmluZEluZGV4KChwKSA9PiBwLmJsb2NrLmlkID09PSB0aGlzLnNlbGVjdGVkUGFyYWdyYXBoSWQpO1xuICAgIGNvbnN0IG5leHRJZHggPVxuICAgICAgY3VycklkeCA8IDBcbiAgICAgICAgPyAwXG4gICAgICAgIDogKGN1cnJJZHggKyBkaXIgKyBlZGl0YWJsZS5sZW5ndGgpICUgZWRpdGFibGUubGVuZ3RoO1xuICAgIHRoaXMuc2VsZWN0UGFyYWdyYXBoKGVkaXRhYmxlW25leHRJZHhdLmJsb2NrLmlkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0UGFyYWdyYXBoKHBhcmFncmFwaElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnByaW50ZXJKYW1tZWQgfHwgdGhpcy5zdGFtcFRpbWVyID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMucGFyYWdyYXBoU3RhdGVzLmZpbmQoKHApID0+IHAuYmxvY2suaWQgPT09IHBhcmFncmFwaElkKTtcbiAgICBpZiAoIXRhcmdldCB8fCAhdGFyZ2V0LmJsb2NrLm5lZWRzUmV2aXNpb24pIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGhJZCA9IHBhcmFncmFwaElkO1xuICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyU3dhcCgpO1xuICAgIHRoaXMucmVjb21wdXRlUmFkYXIoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyTm90ZWJvb2soKTtcbiAgICB0aGlzLnJlbmRlclJldmlzaW9uRHJhd2VyKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2hvaWNlKHBhcmFncmFwaElkOiBzdHJpbmcsIGNob2ljZTogUmV2aXNpb25DaG9pY2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnByaW50ZXJKYW1tZWQgfHwgdGhpcy5zdGFtcFRpbWVyID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJ1bnRpbWUgPSB0aGlzLnBhcmFncmFwaFN0YXRlcy5maW5kKChwKSA9PiBwLmJsb2NrLmlkID09PSBwYXJhZ3JhcGhJZCk7XG4gICAgaWYgKCFydW50aW1lKSByZXR1cm47XG5cbiAgICBjb25zdCBhbHJlYWR5U3Ryb25nID0gcnVudGltZS5zZWxlY3RlZENob2ljZT8ucXVhbGl0eSA9PT0gJ3N0cm9uZyc7XG4gICAgcnVudGltZS5zZWxlY3RlZENob2ljZSA9IGNob2ljZTtcblxuICAgIGlmIChjaG9pY2UucXVhbGl0eSA9PT0gJ3N0cm9uZycpIHtcbiAgICAgIGlmICghYWxyZWFkeVN0cm9uZykge1xuICAgICAgICBjb25zdCBiYXNlUHRzID0gcnVudGltZS5oYWRNaXN0YWtlID8gOTAgOiAxMjU7XG4gICAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gYmFzZVB0cyArIE1hdGgubWluKDQwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDEwKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyU3dhcCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QnJlYWt0aHJvdWdoKCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZVJhZGFyKHRydWUpO1xuXG4gICAgICAvLyBDaGVjayBpZiBlbnRpcmUgZHJhZnQgaXMgcmVmaW5lZFxuICAgICAgY29uc3QgcmVtYWluaW5nV2VhayA9IHRoaXMucGFyYWdyYXBoU3RhdGVzLmZpbHRlcihcbiAgICAgICAgKHApID0+IHAuYmxvY2submVlZHNSZXZpc2lvbiAmJiBwLnNlbGVjdGVkQ2hvaWNlPy5xdWFsaXR5ICE9PSAnc3Ryb25nJ1xuICAgICAgKTtcblxuICAgICAgaWYgKHJlbWFpbmluZ1dlYWsubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50RHJhZnQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEF1dG8tc2VsZWN0IG5leHQgdW5yZWZpbmVkIHBhcmFncmFwaCBmb3Igc21vb3RoIGZsb3dcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBhcmFncmFwaElkID0gcmVtYWluaW5nV2Vha1swXS5ibG9jay5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJOb3RlYm9vaygpO1xuICAgICAgICB0aGlzLnJlbmRlclJldmlzaW9uRHJhd2VyKGNob2ljZS5tZW50b3JGZWVkYmFjaywgZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBydW50aW1lLmhhZE1pc3Rha2UgPSB0cnVlO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2hlVGFwKCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZVJhZGFyKGZhbHNlKTtcbiAgICAgIHRoaXMucmVuZGVyTm90ZWJvb2soKTtcbiAgICAgIHRoaXMucmVuZGVyUmV2aXNpb25EcmF3ZXIoY2hvaWNlLm1lbnRvckZlZWRiYWNrLCB0cnVlKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVSYWRhcihnbG93Qm9vc3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBheGVzOiBSYWRhckF4ZXMgPSB7IC4uLnRoaXMuYWN0aXZlRHJhZnQuYmFzZVJhZGFyIH07XG4gICAgY29uc3QgYXJjTGV2ZWxzOiBudW1iZXJbXSA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFyYWdyYXBoU3RhdGVzKSB7XG4gICAgICBpZiAocC5zZWxlY3RlZENob2ljZSkge1xuICAgICAgICBjb25zdCBkID0gcC5zZWxlY3RlZENob2ljZS5yYWRhckRlbHRhO1xuICAgICAgICBheGVzLnZvaWNlID0gY2xhbXAoYXhlcy52b2ljZSArIChkLnZvaWNlIHx8IDApLCA4LCAxMDApO1xuICAgICAgICBheGVzLnNwZWNpZmljaXR5ID0gY2xhbXAoYXhlcy5zcGVjaWZpY2l0eSArIChkLnNwZWNpZmljaXR5IHx8IDApLCA4LCAxMDApO1xuICAgICAgICBheGVzLnR1cm5pbmdQb2ludCA9IGNsYW1wKGF4ZXMudHVybmluZ1BvaW50ICsgKGQudHVybmluZ1BvaW50IHx8IDApLCA4LCAxMDApO1xuICAgICAgICBheGVzLnJlZmxlY3Rpb24gPSBjbGFtcChheGVzLnJlZmxlY3Rpb24gKyAoZC5yZWZsZWN0aW9uIHx8IDApLCA4LCAxMDApO1xuICAgICAgICBheGVzLmFyYyA9IGNsYW1wKGF4ZXMuYXJjICsgKGQuYXJjIHx8IDApLCA4LCAxMDApO1xuICAgICAgICBhcmNMZXZlbHMucHVzaChwLnNlbGVjdGVkQ2hvaWNlLmFyY0xpZnQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYXJjTGV2ZWxzLnB1c2gocC5ibG9jay5pbml0aWFsQXJjTGV2ZWwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmFkYXJBeGVzID0gYXhlcztcbiAgICBjb25zdCBhdmcgPSB0aGlzLmdldEF1dGhlbnRpY2l0eUF2ZXJhZ2UoKTtcbiAgICBjb25zdCBhY3RpdmVCZWF0SW5kZXggPSB0aGlzLnBhcmFncmFwaFN0YXRlcy5maW5kSW5kZXgoXG4gICAgICAocCkgPT4gcC5ibG9jay5pZCA9PT0gdGhpcy5zZWxlY3RlZFBhcmFncmFwaElkXG4gICAgKTtcbiAgICB0aGlzLnJhZGFyUmVuZGVyZXIuc2V0VGFyZ2V0cyhheGVzLCBhcmNMZXZlbHMsIGFjdGl2ZUJlYXRJbmRleCwgZ2xvd0Jvb3N0KTtcblxuICAgIHRoaXMucmFkYXJUYXJnZXRQaWxsRWwudGV4dENvbnRlbnQgPVxuICAgICAgYXZnID49IFRBUkdFVF9USFJFU0hPTEQgPyBgVGFyZ2V0IEhpdCAoJHthdmd9JSlgIDogYFRhcmdldCAke1RBUkdFVF9USFJFU0hPTER9JStgO1xuICAgIHRoaXMuYXJjU3RhdHVzUGlsbEVsLnRleHRDb250ZW50ID1cbiAgICAgIGF2ZyA+PSBUQVJHRVRfVEhSRVNIT0xEID8gJ0x1bWlub3VzIEFyYycgOiAnUmVmaW5pbmcgQmVhdHMnO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBdXRoZW50aWNpdHlBdmVyYWdlKCk6IG51bWJlciB7XG4gICAgY29uc3QgYSA9IHRoaXMucmFkYXJBeGVzO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKChhLnZvaWNlICsgYS5zcGVjaWZpY2l0eSArIGEudHVybmluZ1BvaW50ICsgYS5yZWZsZWN0aW9uICsgYS5hcmMpIC8gNSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ3VycmVudERyYWZ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGF1dGggPSB0aGlzLmdldEF1dGhlbnRpY2l0eUF2ZXJhZ2UoKTtcbiAgICBjb25zdCBwZXJmZWN0ID0gdGhpcy5wYXJhZ3JhcGhTdGF0ZXMuZXZlcnkoKHApID0+ICFwLmhhZE1pc3Rha2UpO1xuICAgIGNvbnN0IGNvbXBsZXRpb25Cb251cyA9IDI1MCArIChwZXJmZWN0ID8gNzUgOiAwKTtcblxuICAgIHRoaXMuc2NvcmUgKz0gY29tcGxldGlvbkJvbnVzO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWluKFNFU1NJT05fRFVSQVRJT04sIHRoaXMudGltZVJlbWFpbmluZyArIERSQUZUX1RJTUVfQk9OVVMpO1xuXG4gICAgLy8gUmV3YXJkIGNvZmZlZSByZWNoYXJnZSBmYXN0ZXIgYmV0d2VlbiByb3VuZHNcbiAgICBpZiAodGhpcy5jb2ZmZWVDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuY29mZmVlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmNvZmZlZUNvb2xkb3duIC0gMTIpO1xuICAgIH1cblxuICAgIHRoaXMuY29tcGxldGVkUmVjb3Jkcy5wdXNoKHtcbiAgICAgIGRyYWZ0SWQ6IHRoaXMuYWN0aXZlRHJhZnQuaWQsXG4gICAgICB0aXRsZTogdGhpcy5hY3RpdmVEcmFmdC50aXRsZSxcbiAgICAgIHN0dWRlbnROYW1lOiB0aGlzLmFjdGl2ZURyYWZ0LnN0dWRlbnROYW1lLFxuICAgICAgYXV0aGVudGljaXR5U2NvcmU6IGF1dGgsXG4gICAgICBwZXJmZWN0Rmlyc3RUcnk6IHBlcmZlY3QsXG4gICAgfSk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlEcmFmdENvbXBsZXRlKCk7XG4gICAgdGhpcy5kZXNrQW1iaWVudC5idXJzdEdvbGRTcGFya2xlcygpO1xuICAgIHRoaXMucmVuZGVyTm90ZWJvb2soKTtcbiAgICB0aGlzLnJldmlzaW9uRHJhd2VyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnN0YW1wU3ViRWwudGV4dENvbnRlbnQgPSBgQXV0aGVudGljaXR5ICR7YXV0aH0lIFx1MjAyMiArJHtEUkFGVF9USU1FX0JPTlVTfXMgQm9udXNgO1xuICAgIHRoaXMuc3RhbXBPdmVybGF5RWwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuc3RhbXBUaW1lciA9IDEuNDtcblxuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy51cGRhdGVQcm9wc1VpKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck5vdGVib29rKCk6IHZvaWQge1xuICAgIHRoaXMucGFyYWdyYXBoc0VsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFyYWdyYXBoU3RhdGVzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdwYXJhLWNhcmQnO1xuICAgICAgY2FyZC5kYXRhc2V0LnBhcmFJZCA9IHAuYmxvY2suaWQ7XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBwLmJsb2NrLmlkID09PSB0aGlzLnNlbGVjdGVkUGFyYWdyYXBoSWQ7XG4gICAgICBjb25zdCBxdWFsaXR5ID0gcC5zZWxlY3RlZENob2ljZT8ucXVhbGl0eSA/PyBudWxsO1xuXG4gICAgICBpZiAoIXAuYmxvY2submVlZHNSZXZpc2lvbikge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ2FuY2hvcicsICdyZWZpbmVkJyk7XG4gICAgICB9IGVsc2UgaWYgKHF1YWxpdHkgPT09ICdzdHJvbmcnKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgncmVmaW5lZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCduZWVkcy13b3JrJyk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGV4dENvbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29uc3Qgcm9sZVJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm9sZVJvdy5jbGFzc05hbWUgPSAncGFyYS1yb2xlLXJvdyc7XG5cbiAgICAgIGNvbnN0IHJvbGVTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcm9sZVNwYW4uY2xhc3NOYW1lID0gJ3BhcmEtcm9sZSc7XG4gICAgICByb2xlU3Bhbi50ZXh0Q29udGVudCA9IHAuYmxvY2sucm9sZTtcbiAgICAgIHJvbGVSb3cuYXBwZW5kQ2hpbGQocm9sZVNwYW4pO1xuXG4gICAgICBjb25zdCBzdGF0dXNTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3RhdHVzU3Bhbi5jbGFzc05hbWUgPSAncGFyYS1zdGF0dXMnO1xuICAgICAgaWYgKCFwLmJsb2NrLm5lZWRzUmV2aXNpb24pIHtcbiAgICAgICAgc3RhdHVzU3Bhbi5jbGFzc0xpc3QuYWRkKCdzdHJvbmcnKTtcbiAgICAgICAgc3RhdHVzU3Bhbi50ZXh0Q29udGVudCA9ICdBTkNIT1InO1xuICAgICAgfSBlbHNlIGlmIChxdWFsaXR5ID09PSAnc3Ryb25nJykge1xuICAgICAgICBzdGF0dXNTcGFuLmNsYXNzTGlzdC5hZGQoJ3N0cm9uZycpO1xuICAgICAgICBzdGF0dXNTcGFuLnRleHRDb250ZW50ID0gJ1JFRklORUQnO1xuICAgICAgfSBlbHNlIGlmIChxdWFsaXR5ID09PSAndGVsbF9oZWF2eScpIHtcbiAgICAgICAgc3RhdHVzU3Bhbi5jbGFzc0xpc3QuYWRkKCd0ZWxsJyk7XG4gICAgICAgIHN0YXR1c1NwYW4udGV4dENvbnRlbnQgPSAnVEVMTC1IRUFWWSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGF0dXNTcGFuLmNsYXNzTGlzdC5hZGQoJ3dlYWsnKTtcbiAgICAgICAgc3RhdHVzU3Bhbi50ZXh0Q29udGVudCA9ICdDTElDSFx1MDBDOSAvIFdFQUsnO1xuICAgICAgfVxuICAgICAgcm9sZVJvdy5hcHBlbmRDaGlsZChzdGF0dXNTcGFuKTtcblxuICAgICAgY29uc3QgYm9keVAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBib2R5UC5jbGFzc05hbWUgPSAncGFyYS10ZXh0JztcbiAgICAgIGJvZHlQLnRleHRDb250ZW50ID0gcC5zZWxlY3RlZENob2ljZSA/IHAuc2VsZWN0ZWRDaG9pY2UudGV4dCA6IHAuYmxvY2suaW5pdGlhbFRleHQ7XG5cbiAgICAgIHRleHRDb2wuYXBwZW5kQ2hpbGQocm9sZVJvdyk7XG4gICAgICB0ZXh0Q29sLmFwcGVuZENoaWxkKGJvZHlQKTtcblxuICAgICAgLy8gR2xvd2luZyBtYXJnaW4gbm90ZSBjb2x1bW5cbiAgICAgIGNvbnN0IG5vdGVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbm90ZUVsLmNsYXNzTmFtZSA9ICdtYXJnaW4tbm90ZSc7XG4gICAgICBpZiAoIXAuYmxvY2submVlZHNSZXZpc2lvbikge1xuICAgICAgICBub3RlRWwuY2xhc3NMaXN0LmFkZCgnZ2xvd2luZycpO1xuICAgICAgICBub3RlRWwudGV4dENvbnRlbnQgPSBwLmJsb2NrLmluaXRpYWxNYXJnaW5Ob3RlIHx8ICdTdHJvbmcgbW9kZWwgcGFyYWdyYXBoLic7XG4gICAgICB9IGVsc2UgaWYgKHAuc2VsZWN0ZWRDaG9pY2UpIHtcbiAgICAgICAgaWYgKHAuc2VsZWN0ZWRDaG9pY2UucXVhbGl0eSA9PT0gJ3N0cm9uZycpIHtcbiAgICAgICAgICBub3RlRWwuY2xhc3NMaXN0LmFkZCgnZ2xvd2luZycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG5vdGVFbC5jbGFzc0xpc3QuYWRkKCd3YXJuaW5nJyk7XG4gICAgICAgIH1cbiAgICAgICAgbm90ZUVsLnRleHRDb250ZW50ID0gcC5zZWxlY3RlZENob2ljZS5tYXJnaW5Ob3RlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbm90ZUVsLnRleHRDb250ZW50ID0gcC5ibG9jay5kaWFnbm9zaXNIaW50O1xuICAgICAgfVxuXG4gICAgICBjYXJkLmFwcGVuZENoaWxkKHRleHRDb2wpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChub3RlRWwpO1xuXG4gICAgICBpZiAocC5ibG9jay5uZWVkc1JldmlzaW9uKSB7XG4gICAgICAgIGNhcmQuc2V0QXR0cmlidXRlKCdyb2xlJywgJ2J1dHRvbicpO1xuICAgICAgICBjYXJkLnNldEF0dHJpYnV0ZSgndGFiaW5kZXgnLCAnMCcpO1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RQYXJhZ3JhcGgocC5ibG9jay5pZCkpO1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdFBhcmFncmFwaChwLmJsb2NrLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBhcmFncmFwaHNFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICBjb25zdCBzZWxlY3RlZEVsID0gdGhpcy5wYXJhZ3JhcGhzRWwucXVlcnlTZWxlY3RvcignLnBhcmEtY2FyZC5zZWxlY3RlZCcpO1xuICAgIGlmIChzZWxlY3RlZEVsICYmIHR5cGVvZiBzZWxlY3RlZEVsLnNjcm9sbEludG9WaWV3ID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBzZWxlY3RlZEVsLnNjcm9sbEludG9WaWV3KHsgYmVoYXZpb3I6ICdzbW9vdGgnLCBibG9jazogJ25lYXJlc3QnIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmV2aXNpb25EcmF3ZXIoZmVlZGJhY2tPdmVycmlkZT86IHN0cmluZywgaXNXYXJuaW5nID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBydW50aW1lID0gdGhpcy5nZXRTZWxlY3RlZFBhcmFncmFwaFJ1bnRpbWUoKTtcbiAgICBpZiAoIXJ1bnRpbWUgfHwgIXJ1bnRpbWUuYmxvY2submVlZHNSZXZpc2lvbiB8fCB0aGlzLnN0YW1wVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnJldmlzaW9uRHJhd2VyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5yZXZpc2lvbkRyYXdlckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmV2aXNpb25UaXRsZUVsLnRleHRDb250ZW50ID0gYFJldmlzZTogJHtydW50aW1lLmJsb2NrLnJvbGV9YDtcblxuICAgIGNvbnN0IGZlZWRiYWNrVGV4dCA9XG4gICAgICBmZWVkYmFja092ZXJyaWRlID8/XG4gICAgICAocnVudGltZS5zZWxlY3RlZENob2ljZVxuICAgICAgICA/IHJ1bnRpbWUuc2VsZWN0ZWRDaG9pY2UubWVudG9yRmVlZGJhY2tcbiAgICAgICAgOiAnUGljayB0aGUgZ3JvdW5kZWQsIHNwZWNpZmljIHJldmlzaW9uIHRvIGxpZnQgdGhlIHJhZGFyJyk7XG4gICAgdGhpcy5yZXZpc2lvbkZlZWRiYWNrRWwudGV4dENvbnRlbnQgPSBmZWVkYmFja1RleHQ7XG4gICAgdGhpcy5yZXZpc2lvbkZlZWRiYWNrRWwuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIGlzV2FybmluZyk7XG5cbiAgICB0aGlzLmNob2ljZXNHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgcnVudGltZS5zaHVmZmxlZENob2ljZXMuZm9yRWFjaCgoY2hvaWNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG5cbiAgICAgIGlmIChydW50aW1lLnNlbGVjdGVkQ2hvaWNlPy5pZCA9PT0gY2hvaWNlLmlkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKGNob2ljZS5xdWFsaXR5ID09PSAnc3Ryb25nJyA/ICdwaWNrZWQtc3Ryb25nJyA6ICdwaWNrZWQtd2VhaycpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0YWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB0YWcuY2xhc3NOYW1lID0gJ2Nob2ljZS10YWcnO1xuICAgICAgdGFnLnRleHRDb250ZW50ID0gYE9wdGlvbiAke2lkeCArIDF9YDtcblxuICAgICAgY29uc3QgdHh0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdHh0LnRleHRDb250ZW50ID0gY2hvaWNlLnRleHQ7XG5cbiAgICAgIGJ0bi5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHR4dCk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFwcGx5Q2hvaWNlKHJ1bnRpbWUuYmxvY2suaWQsIGNob2ljZSkpO1xuICAgICAgdGhpcy5jaG9pY2VzR3JpZEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVDb2ZmZWUoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jb2ZmZWVBY3RpdmUgfHwgdGhpcy5jb2ZmZWVDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuY29mZmVlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmNvZmZlZVJlbWFpbmluZyA9IENPRkZFRV9EVVJBVElPTjtcbiAgICB0aGlzLmRlc2tBbWJpZW50LnNldENvZmZlZVNsb3codHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q29mZmVlU3RlYW0oKTtcbiAgICB0aGlzLnVwZGF0ZVByb3BzVWkoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQcmludGVySmFtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucHJpbnRlckphbW1lZCB8fCB0aGlzLnN0YW1wVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5wcmludGVySmFtbWVkID0gdHJ1ZTtcbiAgICB0aGlzLnByaW50ZXJDbGlja3NSZW1haW5pbmcgPSBKQU1fQ0xJQ0tTX1JFUVVJUkVEO1xuICAgIHRoaXMuYXVkaW8ucGxheVByaW50ZXJKYW0oKTtcbiAgICB0aGlzLnVwZGF0ZVByb3BzVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHJpbnRlclJlcGFpckNsaWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wcmludGVySmFtbWVkKSByZXR1cm47XG4gICAgdGhpcy5wcmludGVyQ2xpY2tzUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5wcmludGVyQ2xpY2tzUmVtYWluaW5nIC0gMSk7XG4gICAgdGhpcy5hdWRpby5wbGF5UHJpbnRlckZpeCgpO1xuXG4gICAgaWYgKHRoaXMucHJpbnRlckNsaWNrc1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLnByaW50ZXJKYW1tZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMubmV4dEphbVRpbWVyID0gMzggKyBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVQcm9wc1VpKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByb3BzVWkoKTogdm9pZCB7XG4gICAgLy8gQ29mZmVlIE11ZyBzdGF0ZVxuICAgIGNvbnN0IGNvZmZlZVJlYWR5ID0gIXRoaXMuY29mZmVlQWN0aXZlICYmIHRoaXMuY29mZmVlQ29vbGRvd24gPD0gMDtcbiAgICB0aGlzLnByb3BDb2ZmZWVFbC5kaXNhYmxlZCA9ICFjb2ZmZWVSZWFkeSAmJiAhdGhpcy5jb2ZmZWVBY3RpdmU7XG4gICAgdGhpcy5wcm9wQ29mZmVlRWwuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHktc3RlYW0nLCBjb2ZmZWVSZWFkeSk7XG4gICAgdGhpcy5wcm9wQ29mZmVlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLWdsb3cnLCB0aGlzLmNvZmZlZUFjdGl2ZSk7XG5cbiAgICBpZiAodGhpcy5jb2ZmZWVBY3RpdmUpIHtcbiAgICAgIHRoaXMuY29mZmVlU3ViRWwudGV4dENvbnRlbnQgPSBgU2xvdyAke01hdGguY2VpbCh0aGlzLmNvZmZlZVJlbWFpbmluZyl9c2A7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNvZmZlZUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5jb2ZmZWVTdWJFbC50ZXh0Q29udGVudCA9IGBCcmV3aW5nICR7TWF0aC5jZWlsKHRoaXMuY29mZmVlQ29vbGRvd24pfXNgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvZmZlZVN1YkVsLnRleHRDb250ZW50ID0gJ1JlYWR5ISBTbG93IENsb2NrJztcbiAgICB9XG5cbiAgICAvLyBQcmludGVyIHN0YXRlXG4gICAgdGhpcy5wcm9wUHJpbnRlckVsLmNsYXNzTGlzdC50b2dnbGUoJ2phbS1hbGVydCcsIHRoaXMucHJpbnRlckphbW1lZCk7XG4gICAgdGhpcy5wcmludGVyU3ByaXRlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnamFtbWVkJywgdGhpcy5wcmludGVySmFtbWVkKTtcbiAgICB0aGlzLmphbUxvY2tPdmVybGF5RWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHRoaXMucHJpbnRlckphbW1lZCk7XG5cbiAgICBpZiAodGhpcy5wcmludGVySmFtbWVkKSB7XG4gICAgICB0aGlzLnByaW50ZXJTdWJFbC50ZXh0Q29udGVudCA9IGBKQU0hICgke3RoaXMucHJpbnRlckNsaWNrc1JlbWFpbmluZ314KWA7XG4gICAgICB0aGlzLmJ0bkNsZWFySmFtTW9kYWxFbC50ZXh0Q29udGVudCA9IGBDbGVhciBKYW0gKCR7dGhpcy5wcmludGVyQ2xpY2tzUmVtYWluaW5nfSBjbGljayR7XG4gICAgICAgIHRoaXMucHJpbnRlckNsaWNrc1JlbWFpbmluZyA9PT0gMSA/ICcnIDogJ3MnXG4gICAgICB9IGxlZnQpYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcmludGVyU3ViRWwudGV4dENvbnRlbnQgPSAnUmVhZHknO1xuICAgIH1cblxuICAgIC8vIERyYWZ0IHN0YWNrXG4gICAgY29uc3QgY291bnQgPSB0aGlzLmNvbXBsZXRlZFJlY29yZHMubGVuZ3RoO1xuICAgIHRoaXMuc3RhY2tTdWJFbC50ZXh0Q29udGVudCA9IGAke2NvdW50fSBSZWZpbmVkYDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKSk7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3Ioc2VjcyAvIDYwKTtcbiAgICBjb25zdCBzID0gc2VjcyAlIDYwO1xuICAgIHRoaXMuaHVkVGltZXJFbC50ZXh0Q29udGVudCA9IGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgdGhpcy50aW1lclBpbGxFbC5jbGFzc0xpc3QudG9nZ2xlKCd0aW1lci1zbG93JywgdGhpcy5jb2ZmZWVBY3RpdmUpO1xuICAgIHRoaXMudGltZXJQaWxsRWwuY2xhc3NMaXN0LnRvZ2dsZSgndGltZXItbG93JywgIXRoaXMuY29mZmVlQWN0aXZlICYmIHNlY3MgPD0gMjApO1xuXG4gICAgdGhpcy5odWREcmFmdHNFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmNvbXBsZXRlZFJlY29yZHMubGVuZ3RoKTtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNlc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuY29mZmVlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wcmludGVySmFtbWVkID0gZmFsc2U7XG4gICAgdGhpcy5kZXNrQW1iaWVudC5zZXRDb2ZmZWVTbG93KGZhbHNlKTtcbiAgICB0aGlzLmphbUxvY2tPdmVybGF5RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuc3RhbXBPdmVybGF5RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuXG4gICAgY29uc3QgY291bnQgPSB0aGlzLmNvbXBsZXRlZFJlY29yZHMubGVuZ3RoO1xuICAgIGNvbnN0IGF2Z0F1dGggPVxuICAgICAgY291bnQgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZChcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVkUmVjb3Jkcy5yZWR1Y2UoKGFjYywgcikgPT4gYWNjICsgci5hdXRoZW50aWNpdHlTY29yZSwgMCkgLyBjb3VudFxuICAgICAgICAgIClcbiAgICAgICAgOiB0aGlzLmdldEF1dGhlbnRpY2l0eUF2ZXJhZ2UoKTtcblxuICAgIGxldCBiZXN0QXJjVGV4dCA9ICdLZWVwIGRpYWdub3NpbmcgY2xpY2hcdTAwRTlzIHRvIGNyYWZ0IHlvdXIgZmlyc3QgY29tcGxldGUgYXJjISc7XG4gICAgaWYgKGNvdW50ID4gMCkge1xuICAgICAgY29uc3QgYmVzdCA9IFsuLi50aGlzLmNvbXBsZXRlZFJlY29yZHNdLnNvcnQoXG4gICAgICAgIChhLCBiKSA9PiBiLmF1dGhlbnRpY2l0eVNjb3JlIC0gYS5hdXRoZW50aWNpdHlTY29yZVxuICAgICAgKVswXTtcbiAgICAgIGJlc3RBcmNUZXh0ID0gYEJlc3QgTmFycmF0aXZlIEFyYzogXCIke2Jlc3QudGl0bGV9XCIgKCR7YmVzdC5hdXRoZW50aWNpdHlTY29yZX0lIEF1dGhlbnRpY2l0eSlgO1xuICAgIH1cblxuICAgIHRoaXMuc3VtRHJhZnRzRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoY291bnQpO1xuICAgIHRoaXMuc3VtQXV0aEVsLnRleHRDb250ZW50ID0gYCR7YXZnQXV0aH0lYDtcbiAgICB0aGlzLnN1bVNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5zdW1CZXN0QXJjRWwudGV4dENvbnRlbnQgPSBiZXN0QXJjVGV4dDtcbiAgICB0aGlzLnN0dWRpb1NoZWxsRWwuY2xhc3NMaXN0LmFkZCgnbW9kYWwtaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgLy8gUGVyc2lzdCBsaWZldGltZSBzdHVkaW8gcmVjb3Jkc1xuICAgIHRoaXMucmVjb3JkcyA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdERyYWZ0c0luU2Vzc2lvbjogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3REcmFmdHNJblNlc3Npb24sIGNvdW50KSxcbiAgICAgIGJlc3RBdXRoZW50aWNpdHk6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0QXV0aGVudGljaXR5LCBhdmdBdXRoKSxcbiAgICAgIHRvdGFsRHJhZnRzUmVmaW5lZDogdGhpcy5yZWNvcmRzLnRvdGFsRHJhZnRzUmVmaW5lZCArIGNvdW50LFxuICAgIH07XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3N0dWRpb19yZWNvcmRzJywgdGhpcy5yZWNvcmRzKTtcbiAgICB0aGlzLnVwZGF0ZVByb3BzVWkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRlc2tBbWJpZW50LnVwZGF0ZShkdCk7XG4gICAgdGhpcy5yYWRhclJlbmRlcmVyLnVwZGF0ZShkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIC8vIENvZmZlZSBwZXJrIHRpbWVyXG4gICAgICBpZiAodGhpcy5jb2ZmZWVBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5jb2ZmZWVSZW1haW5pbmcgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmNvZmZlZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5jb2ZmZWVBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNvZmZlZVJlbWFpbmluZyA9IDA7XG4gICAgICAgICAgdGhpcy5jb2ZmZWVDb29sZG93biA9IENPRkZFRV9DT09MRE9XTjtcbiAgICAgICAgICB0aGlzLmRlc2tBbWJpZW50LnNldENvZmZlZVNsb3coZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29mZmVlQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIHRoaXMuY29mZmVlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmNvZmZlZUNvb2xkb3duIC0gZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmFmdCBjb21wbGV0aW9uIHN0YW1wIHRyYW5zaXRpb25cbiAgICAgIGlmICh0aGlzLnN0YW1wVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuc3RhbXBUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3RhbXBUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGFtcFRpbWVyID0gMDtcbiAgICAgICAgICB0aGlzLnN0YW1wT3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuYWN0aXZlRHJhZnRJbmRleCArIDEpICUgRVNTQVlfRFJBRlRTLmxlbmd0aDtcbiAgICAgICAgICBpZiAobmV4dElkeCA9PT0gMCkgdGhpcy5kcmFmdEN5Y2xlQ291bnQgKz0gMTtcbiAgICAgICAgICB0aGlzLmxvYWREcmFmdChuZXh0SWR4LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2Vzc2lvbiBjbG9jayB0aWNrcyAoc2xvd2VkIGR1cmluZyBjb2ZmZWUgcGVyaylcbiAgICAgICAgY29uc3QgY2xvY2tTY2FsZSA9IHRoaXMuY29mZmVlQWN0aXZlID8gQ09GRkVFX1RJTUVfU0NBTEUgOiAxLjA7XG4gICAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0ICogY2xvY2tTY2FsZSk7XG5cbiAgICAgICAgLy8gUHJpbnRlciBqYW0gcmFuZG9tIHNjaGVkdWxlclxuICAgICAgICBpZiAoIXRoaXMucHJpbnRlckphbW1lZCAmJiB0aGlzLnRpbWVSZW1haW5pbmcgPiAxOCkge1xuICAgICAgICAgIHRoaXMubmV4dEphbVRpbWVyIC09IGR0O1xuICAgICAgICAgIGlmICh0aGlzLm5leHRKYW1UaW1lciA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJQcmludGVySmFtKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hTZXNzaW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgIHRoaXMudXBkYXRlUHJvcHNVaSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIChub3dNcyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIHRoaXMuZGVza0FtYmllbnQucmVuZGVyKCk7XG4gICAgdGhpcy5yYWRhclJlbmRlcmVyLnJlbmRlcigpO1xuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMucHJpbnRlckphbW1lZCA/IDAgOiAxLFxuICAgICAgdGltZVJlbWFpbmluZzogTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiAxMDApIC8gMTAwLFxuICAgICAgc2Vzc2lvbkR1cmF0aW9uOiBTRVNTSU9OX0RVUkFUSU9OLFxuICAgICAgZHJhZnRzQ29tcGxldGVkOiB0aGlzLmNvbXBsZXRlZFJlY29yZHMubGVuZ3RoLFxuICAgICAgYWN0aXZlRHJhZnRJbmRleDogdGhpcy5hY3RpdmVEcmFmdEluZGV4LFxuICAgICAgYWN0aXZlRHJhZnRUaXRsZTogdGhpcy5hY3RpdmVEcmFmdC50aXRsZSxcbiAgICAgIHNlbGVjdGVkUGFyYWdyYXBoSWQ6IHRoaXMuc2VsZWN0ZWRQYXJhZ3JhcGhJZCxcbiAgICAgIHJhZGFyQXhlczogeyAuLi50aGlzLnJhZGFyQXhlcyB9LFxuICAgICAgYXV0aGVudGljaXR5QXZnOiB0aGlzLmdldEF1dGhlbnRpY2l0eUF2ZXJhZ2UoKSxcbiAgICAgIHRhcmdldFRocmVzaG9sZDogVEFSR0VUX1RIUkVTSE9MRCxcbiAgICAgIGNvZmZlZUFjdGl2ZTogdGhpcy5jb2ZmZWVBY3RpdmUsXG4gICAgICBjb2ZmZWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5jb2ZmZWVSZW1haW5pbmcgKiAxMDApIC8gMTAwLFxuICAgICAgY29mZmVlQ29vbGRvd246IE1hdGgucm91bmQodGhpcy5jb2ZmZWVDb29sZG93biAqIDEwMCkgLyAxMDAsXG4gICAgICBjb2ZmZWVSZWFkeTogIXRoaXMuY29mZmVlQWN0aXZlICYmIHRoaXMuY29mZmVlQ29vbGRvd24gPD0gMCxcbiAgICAgIHByaW50ZXJKYW1tZWQ6IHRoaXMucHJpbnRlckphbW1lZCxcbiAgICAgIHByaW50ZXJDbGlja3NSZW1haW5pbmc6IHRoaXMucHJpbnRlckNsaWNrc1JlbWFpbmluZyxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgZHJhZnRzQ29tcGxldGVkOiB0aGlzLmNvbXBsZXRlZFJlY29yZHMubGVuZ3RoLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDMwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmRlc2tBbWJpZW50LnJlbmRlcigpO1xuICAgICAgICBzZWxmLnJhZGFyUmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlclByaW50ZXJKYW0oKTogdm9pZCB7XG4gICAgICAgIHNlbGYudHJpZ2dlclByaW50ZXJKYW0oKTtcbiAgICAgIH0sXG4gICAgICBhY3RpdmF0ZUNvZmZlZSgpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYWN0aXZhdGVDb2ZmZWUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNlc3Npb24oKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRTZXNzaW9uKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBFc3NheUFyY1N0dWRpb0dhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEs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
