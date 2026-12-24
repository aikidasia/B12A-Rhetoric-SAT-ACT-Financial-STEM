import type { CivicDocument } from '../types';

export const CIVIC_DOCUMENTS: CivicDocument[] = [
  {
    id: 'colonial-charter',
    romanNumeral: 'Case I',
    title: 'The Colonial Charter of Rights',
    eraLabel: 'Circa 1689 · Foundational Charter',
    subtitle: 'Consent of the Governed, Assembly Taxation, and Habeas Safeguards',
    archiveCode: 'ARC-1689-A',
    clauses: [
      {
        id: 'cc-1',
        sectionLabel: 'Article I · Opening Declaration',
        archaicText:
          'Whereas the welfare of this Commonwealth resteth upon the mutual covenant of free inhabitants, we do ordain this Charter to secure lawful order, impartial justice, and the enduring liberty of posterity.',
        keyPhrase: 'we do ordain this Charter to secure lawful order, impartial justice',
        part: 'preamble',
        plainSummary: 'Establishes the charter’s core purpose: lawful order, fair justice, and lasting liberty.',
        options: [
          {
            id: 'cc-1-a',
            text: 'States that the charter is created by mutual agreement to guarantee fair justice and lasting public liberty.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cc-1-b',
            text: 'Grants the Governor emergency authority to suspend local courts during times of civil unrest.',
            isCorrect: false,
            hint: 'Look at the opening words "Whereas... we do ordain this Charter to secure." It states the charter’s broad purpose rather than granting emergency power.',
          },
          {
            id: 'cc-1-c',
            text: 'Requires every coastal town to contribute an annual shipping levy to the royal treasury.',
            isCorrect: false,
            hint: 'No tax or shipping levy is mentioned here—this passage sets out the overarching ideals behind the charter.',
          },
        ],
        explanation:
          'Opening phrases like "Whereas... we do ordain" signal a Preamble: they frame the charter’s legitimacy and purpose without yet granting a specific operational power.',
      },
      {
        id: 'cc-2',
        sectionLabel: 'Article II · Statement of Redress',
        archaicText:
          'Seeing that Crown magistrates have heretofore levied customs without common consent and dissolved elected councils at mere pleasure, we affirm that legitimate rule derives solely from the consent of the governed.',
        keyPhrase: 'levied customs without common consent and dissolved elected councils',
        part: 'grievances',
        plainSummary: 'Documents past royal abuses and affirms that lawful authority requires public consent.',
        options: [
          {
            id: 'cc-2-a',
            text: 'Lists past abuses—unapproved taxes and dissolved assemblies—and declares that valid government requires public consent.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cc-2-b',
            text: 'Authorizes Crown magistrates to collect customs duties whenever local councils fail to convene.',
            isCorrect: false,
            hint: 'Re-read "heretofore levied... without common consent." The clause criticizes that practice as an abuse rather than approving it.',
          },
          {
            id: 'cc-2-c',
            text: 'Establishes a permanent admiralty court to settle disputes between harbor merchants.',
            isCorrect: false,
            hint: 'This passage does not create a court; it records grievances and states a foundational civic principle.',
          },
        ],
        explanation:
          'By naming concrete past abuses ("heretofore levied customs without common consent") and pairing them with a governing principle ("consent of the governed"), this clause serves as Grievances / Principles.',
      },
      {
        id: 'cc-3',
        sectionLabel: 'Article III · Assembly Authority',
        archaicText:
          'The General Assembly, duly chosen by the freemen of each shire, shall hold sole power to assess public rates, charter municipal roads, and appropriate funds for the common defense.',
        keyPhrase: 'shall hold sole power to assess public rates... and appropriate funds',
        part: 'powers',
        plainSummary: 'Gives the elected Assembly exclusive authority to levy taxes and fund public works and defense.',
        options: [
          {
            id: 'cc-3-a',
            text: 'Grants the elected Assembly exclusive authority to levy taxes, fund infrastructure, and allocate defense budgets.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cc-3-b',
            text: 'Forbids the General Assembly from spending public revenue on road construction or defense.',
            isCorrect: false,
            hint: 'Notice "shall hold sole power to assess... and appropriate." That is an affirmative grant of authority, not a prohibition.',
          },
          {
            id: 'cc-3-c',
            text: 'Allows the Governor to veto any local election held within the coastal shires.',
            isCorrect: false,
            hint: 'The clause focuses on what the General Assembly is empowered to do—taxing and appropriating funds.',
          },
        ],
        explanation:
          '"Shall hold sole power to..." is classic Enumerated Powers language: it explicitly assigns taxing and spending authority to the representative legislature.',
      },
      {
        id: 'cc-4',
        sectionLabel: 'Article IV · Safeguard of Liberty',
        archaicText:
          'No person within this jurisdiction shall be seized, held in ward, or stripped of freehold estate save by written warrant specifying the charge and by lawful judgment of an impartial jury of peers.',
        keyPhrase: 'No person... shall be seized... save by written warrant... and impartial jury',
        part: 'limitations',
        plainSummary: 'Bars officials from arresting people or seizing property without a specific warrant and jury trial.',
        options: [
          {
            id: 'cc-4-a',
            text: 'Prohibits officials from detaining residents or taking property unless they have a specific written warrant and a jury’s verdict.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cc-4-b',
            text: 'Empowers sheriffs to hold suspects indefinitely while awaiting testimony from harbor witnesses.',
            isCorrect: false,
            hint: 'Watch the negative qualifier "No person... shall be seized... save by." It places a strict limit on detention.',
          },
          {
            id: 'cc-4-c',
            text: 'Requires every property owner to serve on a jury twice each calendar year.',
            isCorrect: false,
            hint: 'This clause protects residents from arbitrary arrest and seizure rather than imposing a yearly jury quota.',
          },
        ],
        explanation:
          'Negative phrasing ("No person... shall be... save by") signals a Limitation: it carves out a protected zone of personal liberty that officials cannot cross without due process.',
      },
    ],
    checks: [
      {
        id: 'cc-chk-1',
        clauseId: 'cc-3',
        clauseSummary: 'Assembly holds sole power to assess taxes and appropriate public funds.',
        oversightId: 'cc-ov-1',
        oversightTitle: 'Regular Shire Elections',
        oversightDetail: 'Voters can replace Assembly members who impose unfair or excessive public rates.',
        explanation:
          'Granting taxing power exclusively to an elected Assembly checks executive overreach, while regular shire elections keep the Assembly accountable to taxpayers.',
      },
      {
        id: 'cc-chk-2',
        clauseId: 'cc-4',
        clauseSummary: 'No detention or property seizure without written warrant and impartial jury.',
        oversightId: 'cc-ov-2',
        oversightTitle: 'Independent Magistrate & Jury Review',
        oversightDetail: 'Courts must review written charges and empanel peers before liberty or estate is taken.',
        explanation:
          'Requiring both a written judicial warrant and an impartial jury prevents executive officers from acting as sole accuser and judge.',
      },
    ],
    scenarios: [
      {
        id: 'cc-sc-1',
        title: 'Harbor Port Tariff Decree',
        contextTag: 'Fiscal Authority Dispute',
        narrative:
          'During a winter recess, the Royal Governor issues a unilateral proclamation imposing a 5% duty on timber exports to pay for barracks repairs, without convening the General Assembly.',
        governingClauseId: 'cc-3',
        rulingExplanation:
          'Article III vests the sole power to assess public rates and appropriate funds in the General Assembly. The Governor cannot impose export duties unilaterally.',
        wrongHint:
          'Ask which clause explicitly decides who holds the sole power to assess taxes ("public rates") and appropriate funds.',
      },
      {
        id: 'cc-sc-2',
        title: 'Unwarranted Detainment at the Wharf',
        contextTag: 'Due Process Challenge',
        narrative:
          'A customs officer arrests a printer suspected of publishing critical pamphlets and locks his pressroom for ten days without presenting a written charge or bringing him before a court.',
        governingClauseId: 'cc-4',
        rulingExplanation:
          'Article IV strictly forbids detaining any person or seizing property without a written warrant specifying the charge and lawful judgment of an impartial jury.',
        wrongHint:
          'Look for the Limitation clause that prohibits holding a person or seizing property without a written warrant and jury process.',
      },
    ],
  },
  {
    id: 'federal-compact',
    romanNumeral: 'Case II',
    title: 'The Federal Compact & Powers',
    eraLabel: 'Circa 1787 · Constitutional Framework',
    subtitle: 'Separation of Powers, Enumerated Commerce, and Executive Restraints',
    archiveCode: 'ARC-1787-B',
    clauses: [
      {
        id: 'fc-1',
        sectionLabel: 'Preamble · Union Covenant',
        archaicText:
          'We, the Citizens of the federated provinces, in order to bind our common defense, harmonize trade among sister states, and uphold constitutional liberty, do establish this Federal Compact.',
        keyPhrase: 'in order to bind our common defense, harmonize trade... do establish',
        part: 'preamble',
        plainSummary: 'Declares that the citizens form a federal union for shared defense, smooth interstate trade, and liberty.',
        options: [
          {
            id: 'fc-1-a',
            text: 'States that the citizens unite under one compact to ensure shared defense, smoother trade, and constitutional liberty.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'fc-1-b',
            text: 'Transfers all provincial police powers permanently to the national executive.',
            isCorrect: false,
            hint: 'Notice "in order to... do establish." This opening clause states collective goals, not a transfer of local police powers.',
          },
          {
            id: 'fc-1-c',
            text: 'Abolishes provincial legislatures in favor of a single appointed council.',
            isCorrect: false,
            hint: 'The text refers to "federated provinces" uniting for shared goals—it does not abolish provincial legislatures.',
          },
        ],
        explanation:
          'The phrase "We, the Citizens... in order to... do establish" is a textbook Preamble establishing popular sovereignty and the overarching aims of the union.',
      },
      {
        id: 'fc-2',
        sectionLabel: 'Article I · Principle of Divided Authority',
        archaicText:
          'Whereas the concentration of lawmaking, execution, and judgment in a single hand is the very definition of arbitrary rule, the powers of this Republic shall remain distinct across three co-equal departments.',
        keyPhrase: 'concentration of lawmaking, execution, and judgment in a single hand',
        part: 'grievances',
        plainSummary: 'Warns against concentrating power in one ruler and establishes separation into three co-equal branches.',
        options: [
          {
            id: 'fc-2-a',
            text: 'Declares that combining legislative, executive, and judicial power invites tyranny, so authority must stay divided among three equal branches.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'fc-2-b',
            text: 'Allows the Chief Executive to serve simultaneously as Chief Justice during wartime.',
            isCorrect: false,
            hint: 'The clause argues the exact opposite—combining execution and judgment in one hand is called "arbitrary rule."',
          },
          {
            id: 'fc-2-c',
            text: 'Sets the exact number of representatives each province may send to the lower chamber.',
            isCorrect: false,
            hint: 'No apportionment formula appears here; this clause articulates the foundational principle of separation of powers.',
          },
        ],
        explanation:
          'This passage articulates a core structural principle ("three co-equal departments") grounded in a constitutional warning against concentrated authority—hallmarks of Grievances / Principles.',
      },
      {
        id: 'fc-3',
        sectionLabel: 'Article II · Enumerated Legislative Power',
        archaicText:
          'The Federal Congress shall have power to regulate commerce across provincial borders, coin uniform currency, establish post roads, and enact statutes necessary and proper to execute these enumerated duties.',
        keyPhrase: 'shall have power to regulate commerce... coin uniform currency',
        part: 'powers',
        plainSummary: 'Empowers Congress to manage interstate commerce, issue national currency, build post roads, and pass supporting laws.',
        options: [
          {
            id: 'fc-3-a',
            text: 'Authorizes Congress to regulate cross-border trade, mint uniform money, maintain postal routes, and pass laws needed to carry out those duties.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'fc-3-b',
            text: 'Permits each province to print its own competing banknotes and tax neighboring provinces’ goods.',
            isCorrect: false,
            hint: 'Look closely: Congress is given power to "coin uniform currency" and "regulate commerce across provincial borders" to prevent fragmented rules.',
          },
          {
            id: 'fc-3-c',
            text: 'Prohibits Congress from passing any law related to transportation or banking.',
            isCorrect: false,
            hint: '"Shall have power to..." is an affirmative grant of legislative authority, not a ban.',
          },
        ],
        explanation:
          'Listing concrete domains ("regulate commerce", "coin uniform currency", "establish post roads") paired with "shall have power to" defines Enumerated Powers—including the qualified "necessary and proper" clause.',
      },
      {
        id: 'fc-4',
        sectionLabel: 'Article III · Restraint on Retroactive Law',
        archaicText:
          'No bill of attainder or ex post facto statute shall be enacted by the Congress, nor shall any treasury money be drawn except in consequence of appropriations duly made by law.',
        keyPhrase: 'No bill of attainder or ex post facto statute shall be enacted',
        part: 'limitations',
        plainSummary: 'Forbids Congress from punishing people retroactively or without trial, and bans unappropriated treasury spending.',
        options: [
          {
            id: 'fc-4-a',
            text: 'Bars lawmakers from passing retroactive criminal penalties or legislative punishments without trial, and requires lawful appropriations before spending public funds.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'fc-4-b',
            text: 'Gives the Treasury Secretary discretion to spend reserve funds whenever Congress is out of session.',
            isCorrect: false,
            hint: 'Check the restriction: "nor shall any treasury money be drawn except in consequence of appropriations duly made by law."',
          },
          {
            id: 'fc-4-c',
            text: 'Allows Congress to criminalize past actions if two-thirds of provinces approve.',
            isCorrect: false,
            hint: '"Ex post facto" means retroactive—and the clause flatly forbids enacting any such statute.',
          },
        ],
        explanation:
          'Both "No bill of attainder or ex post facto statute" and "nor shall any treasury money be drawn except..." place explicit constitutional Limitations on legislative and executive power.',
      },
    ],
    checks: [
      {
        id: 'fc-chk-1',
        clauseId: 'fc-3',
        clauseSummary: 'Congress regulates interstate commerce and passes necessary and proper statutes.',
        oversightId: 'fc-ov-1',
        oversightTitle: 'Executive Veto & Judicial Review',
        oversightDetail: 'The Executive may veto overreaching bills, and the High Court can strike down statutes exceeding enumerated bounds.',
        explanation:
          'Even enumerated powers are bounded: presidential veto power and judicial review ensure "necessary and proper" stays tethered to constitutional text.',
      },
      {
        id: 'fc-chk-2',
        clauseId: 'fc-4',
        clauseSummary: 'No treasury money may be drawn except through appropriations made by law.',
        oversightId: 'fc-ov-2',
        oversightTitle: 'Legislative Power of the Purse',
        oversightDetail: 'Congress checks executive agencies by controlling every dollar authorized from the public treasury.',
        explanation:
          'The Appropriations Limitation ensures the Executive cannot unilaterally fund initiatives without open legislative authorization.',
      },
      {
        id: 'fc-chk-3',
        clauseId: 'fc-2',
        clauseSummary: 'Lawmaking, execution, and judgment must remain distinct across three branches.',
        oversightId: 'fc-ov-3',
        oversightTitle: 'Senate Confirmation & Impeachment',
        oversightDetail: 'Appointment oversight and removal authority prevent any single branch from dominating the others.',
        explanation:
          'Shared institutional checks like confirmation and impeachment keep the three co-equal departments balanced in practice.',
      },
    ],
    scenarios: [
      {
        id: 'fc-sc-1',
        title: 'Retroactive Timber Penalty Act',
        contextTag: 'Constitutional Limit Test',
        narrative:
          'After a river barge dispute, Congress passes a law imposing criminal fines on shipping firms for hauling uninspected logs during the previous two years—when no inspection rule yet existed.',
        governingClauseId: 'fc-4',
        rulingExplanation:
          'Article III expressly prohibits ex post facto statutes. Congress cannot retroactively criminalize conduct that was lawful when it occurred.',
        wrongHint:
          'Look for the Limitation clause that prohibits "ex post facto" (after-the-fact) statutes.',
      },
      {
        id: 'fc-sc-2',
        title: 'Provincial River Toll Conflict',
        contextTag: 'Interstate Commerce Case',
        narrative:
          'Two neighboring provinces impose conflicting inspection fees and local script currencies on grain barges crossing their shared river border, halting regional trade. Congress passes a uniform navigation statute.',
        governingClauseId: 'fc-3',
        rulingExplanation:
          'Article II explicitly empowers Congress to regulate commerce across provincial borders and coin uniform currency, resolving fragmented state barriers.',
        wrongHint:
          'Which Enumerated Powers clause grants Congress authority over cross-border commerce and uniform currency?',
      },
    ],
  },
  {
    id: 'treaty-accord',
    romanNumeral: 'Case III',
    title: 'The Treaty of Mutual Accord',
    eraLabel: 'Circa 1814 · Diplomatic & Maritime Compact',
    subtitle: 'Sovereign Equality, Joint Arbitration, and Non-Intervention Limits',
    archiveCode: 'ARC-1814-C',
    clauses: [
      {
        id: 'ta-1',
        sectionLabel: 'Preamble · Diplomatic Purpose',
        archaicText:
          'Desiring to replace maritime rivalry with enduring concord, the High Contracting Republics enter into this Treaty to safeguard peaceful navigation and settle future differences by lawful arbitration.',
        keyPhrase: 'Desiring to replace maritime rivalry with enduring concord',
        part: 'preamble',
        plainSummary: 'Sets the treaty’s diplomatic goal: peaceful sea travel and lawful arbitration instead of conflict.',
        options: [
          {
            id: 'ta-1-a',
            text: 'Declares that the signing nations adopt the treaty to protect peaceful sea navigation and resolve disputes through arbitration.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'ta-1-b',
            text: 'Transfers ownership of all merchant fleets to an international maritime command.',
            isCorrect: false,
            hint: 'Notice the opening "Desiring to replace..."—this states the treaty’s diplomatic aim rather than transferring fleet ownership.',
          },
          {
            id: 'ta-1-c',
            text: 'Imposes a ten-year trade embargo on any nation that refuses to sign.',
            isCorrect: false,
            hint: 'There is no embargo here; the clause introduces the peaceful intent of the contracting republics.',
          },
        ],
        explanation:
          'Treaty Preambles typically open with participial phrases like "Desiring to..." to state shared diplomatic aims that guide how later articles are interpreted.',
      },
      {
        id: 'ta-2',
        sectionLabel: 'Article I · Principle of Sovereign Parity',
        archaicText:
          'Recognizing that lasting peace cannot endure where stronger fleets coerce weaker ports, the Parties affirm the equal sovereignty of every signatory state and the freedom of open-sea passage in time of peace.',
        keyPhrase: 'affirm the equal sovereignty of every signatory state',
        part: 'grievances',
        plainSummary: 'Rejects naval coercion and establishes sovereign equality and free peacetime sea passage as core principles.',
        options: [
          {
            id: 'ta-2-a',
            text: 'Rejects coercion by larger navies and affirms that all treaty nations hold equal sovereignty and open-sea rights during peacetime.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'ta-2-b',
            text: 'Grants larger fleets priority docking rights in every signatory port.',
            isCorrect: false,
            hint: 'Read carefully: the clause specifically warns against stronger fleets coercing weaker ports and affirms equal sovereignty.',
          },
          {
            id: 'ta-2-c',
            text: 'Requires signatory states to merge their domestic tax codes within five years.',
            isCorrect: false,
            hint: 'Sovereign parity protects each state’s independence rather than merging domestic tax codes.',
          },
        ],
        explanation:
          'Naming the historical problem ("stronger fleets coerce weaker ports") and affirming a foundational norm ("equal sovereignty") marks this as Grievances / Principles.',
      },
      {
        id: 'ta-3',
        sectionLabel: 'Article II · Joint Arbitration Tribunal',
        archaicText:
          'A Joint Maritime Tribunal, composed of two jurists named by each Party and one neutral chair chosen by mutual lot, shall have jurisdiction to hear salvage claims, verify boundary charts, and issue binding monetary awards.',
        keyPhrase: 'shall have jurisdiction to hear salvage claims... and issue binding monetary awards',
        part: 'powers',
        plainSummary: 'Creates a balanced Joint Maritime Tribunal empowered to resolve salvage disputes, boundaries, and compensation.',
        options: [
          {
            id: 'ta-3-a',
            text: 'Establishes a Joint Maritime Tribunal with authority to adjudicate salvage claims, confirm sea boundaries, and award binding compensation.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'ta-3-b',
            text: 'Allows either nation to unilaterally arrest foreign ambassadors whenever a salvage claim arises.',
            isCorrect: false,
            hint: 'This article empowers a neutral Joint Tribunal to settle claims lawfully—not unilateral arrests.',
          },
          {
            id: 'ta-3-c',
            text: 'Forbids the tribunal from issuing any financial compensation to damaged merchant vessels.',
            isCorrect: false,
            hint: 'Notice it explicitly grants power to "issue binding monetary awards."',
          },
        ],
        explanation:
          '"Shall have jurisdiction to hear... verify... and issue" explicitly enumerates the Tribunal’s delegated institutional Powers.',
      },
      {
        id: 'ta-4',
        sectionLabel: 'Article III · Qualification & Non-Intervention',
        archaicText:
          'Nothing in this Treaty shall be construed to authorize either Party to interfere in the domestic legislation of the other, nor shall any award take effect until ratified under each nation’s constitutional procedures.',
        keyPhrase: 'Nothing in this Treaty shall be construed to authorize... interfere in the domestic legislation',
        part: 'limitations',
        plainSummary: 'Protects domestic self-governance and requires constitutional ratification before binding treaty awards take effect.',
        options: [
          {
            id: 'ta-4-a',
            text: 'Prohibits interference in domestic laws and clarifies that treaty awards require each country’s own constitutional ratification to take effect.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'ta-4-b',
            text: 'Automatically overrides every local municipal ordinance upon signature by foreign envoys.',
            isCorrect: false,
            hint: 'Watch the qualification "Nothing in this Treaty shall be construed to authorize..."—it strictly protects domestic legislation.',
          },
          {
            id: 'ta-4-c',
            text: 'Allows the neutral chair to amend either nation’s constitution without parliamentary approval.',
            isCorrect: false,
            hint: 'The clause requires domestic constitutional ratification and bars interference in internal lawmaking.',
          },
        ],
        explanation:
          'Qualifying clauses beginning with "Nothing in this Treaty shall be construed to..." set clear Limitations that bound how far an agreement can reach.',
      },
    ],
    checks: [
      {
        id: 'ta-chk-1',
        clauseId: 'ta-3',
        clauseSummary: 'Joint Maritime Tribunal hears salvage and boundary claims with binding awards.',
        oversightId: 'ta-ov-1',
        oversightTitle: 'Neutral Chair & Equal Representation',
        oversightDetail: 'Two jurists from each Party plus a mutually chosen neutral chair prevent partisan bias.',
        explanation:
          'Balanced membership checks unilateral favoritism inside the Tribunal so both signatory nations trust its rulings.',
      },
      {
        id: 'ta-chk-2',
        clauseId: 'ta-4',
        clauseSummary: 'Treaty awards cannot interfere in domestic laws and require constitutional ratification.',
        oversightId: 'ta-ov-2',
        oversightTitle: 'Domestic Legislative Ratification',
        oversightDetail: 'Each nation’s legislature reviews treaty obligations to ensure domestic constitutional compliance.',
        explanation:
          'Requiring domestic ratification ensures international envoys cannot bypass a nation’s elected lawmakers or constitution.',
      },
    ],
    scenarios: [
      {
        id: 'ta-sc-1',
        title: 'Disputed Reef Salvage Claim',
        contextTag: 'Maritime Jurisdiction',
        narrative:
          'Two merchant schooners from opposite signatory republics collide near a foggy shoal, and both captains dispute the boundary line and cargo salvage compensation.',
        governingClauseId: 'ta-3',
        rulingExplanation:
          'Article II assigns the Joint Maritime Tribunal clear jurisdiction to verify boundary charts, hear salvage claims, and issue binding monetary awards.',
        wrongHint:
          'Which Enumerated Powers clause creates a body with authority to hear salvage claims and verify boundary charts?',
      },
      {
        id: 'ta-sc-2',
        title: 'Foreign Demand to Alter Harbor Zoning',
        contextTag: 'Sovereignty Boundary',
        narrative:
          'A foreign trade commissioner invokes the Treaty to demand that a coastal city repeal its domestic labor safety ordinance for dockworkers, claiming it slows cargo unloading.',
        governingClauseId: 'ta-4',
        rulingExplanation:
          'Article III expressly forbids construing the Treaty to authorize interference in the other Party’s domestic legislation.',
        wrongHint:
          'Check the Limitation clause that states "Nothing in this Treaty shall be construed to authorize... interfere in domestic legislation."',
      },
    ],
  },
  {
    id: 'civic-protections',
    romanNumeral: 'Case IV',
    title: 'The Bill of Civic Protections',
    eraLabel: 'Circa 1791 · Charter of Individual Liberties',
    subtitle: 'Free Inquiry, Petition & Assembly, Search Protections, and Due Process',
    archiveCode: 'ARC-1791-D',
    clauses: [
      {
        id: 'cp-1',
        sectionLabel: 'Preamble · Safeguard of Conscience',
        archaicText:
          'To prevent misconstruction or abuse of public authority, and to extend the ground of public confidence in the Republic, the following declaratory and restrictive articles are hereby appended to the Supreme Law.',
        keyPhrase: 'To prevent misconstruction or abuse of public authority',
        part: 'preamble',
        plainSummary: 'Explains that these amendments are added to prevent government overreach and strengthen public trust.',
        options: [
          {
            id: 'cp-1-a',
            text: 'States that these articles are added to guard against abuse of authority and deepen citizens’ trust in constitutional rule.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cp-1-b',
            text: 'Repeals all earlier constitutional articles concerning federal courts and taxation.',
            isCorrect: false,
            hint: 'Notice "hereby appended to the Supreme Law"—these articles supplement and clarify protections rather than repealing the constitution.',
          },
          {
            id: 'cp-1-c',
            text: 'Grants municipal councils authority to censor pamphlets during election months.',
            isCorrect: false,
            hint: 'This opening clause states the protective purpose of the Bill of Civic Protections.',
          },
        ],
        explanation:
          '"To prevent misconstruction or abuse..." explains *why* the Bill of Civic Protections was appended—a classic Preamble framing restrictive amendments.',
      },
      {
        id: 'cp-2',
        sectionLabel: 'Article I · Principle of Free Inquiry',
        archaicText:
          'Because open inquiry and the peaceable exchange of grievances are indispensable to self-government, the right of citizens to publish opinions, assemble peaceably, and petition magistrates for redress shall remain inviolate.',
        keyPhrase: 'open inquiry and the peaceable exchange of grievances are indispensable',
        part: 'grievances',
        plainSummary: 'Declares free speech, peaceful assembly, and petitioning officials essential principles of self-government.',
        options: [
          {
            id: 'cp-2-a',
            text: 'Affirms that free expression, peaceful assembly, and petitioning officials for redress are essential civic principles that must remain protected.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cp-2-b',
            text: 'Limits the right of petition strictly to licensed attorneys arguing before the High Court.',
            isCorrect: false,
            hint: 'The clause protects "the right of citizens" broadly—not just licensed attorneys.',
          },
          {
            id: 'cp-2-c',
            text: 'Empowers magistrates to fine citizens who submit written petitions critical of city budgets.',
            isCorrect: false,
            hint: 'It explicitly declares the right to petition magistrates for redress "inviolate" (unbreakable).',
          },
        ],
        explanation:
          'Starting with "Because open inquiry... are indispensable to self-government," this article states the foundational civic Principle underpinning expressive freedoms.',
      },
      {
        id: 'cp-3',
        sectionLabel: 'Article II · Judicial Enforcement Power',
        archaicText:
          'The Courts of Record shall possess authority to issue writs of injunction halting unlawful official acts, compel the disclosure of detention records, and enforce remedies guaranteed under this Bill.',
        keyPhrase: 'Courts of Record shall possess authority to issue writs of injunction',
        part: 'powers',
        plainSummary: 'Empowers courts to halt unlawful official actions, inspect detention records, and enforce citizens’ rights.',
        options: [
          {
            id: 'cp-3-a',
            text: 'Grants courts the concrete power to issue injunctions stopping unlawful government acts and enforce citizens’ legal remedies.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cp-3-b',
            text: 'Removes judges from reviewing any dispute involving municipal officials.',
            isCorrect: false,
            hint: 'Notice "shall possess authority to issue writs of injunction halting unlawful official acts"—it empowers judicial enforcement.',
          },
          {
            id: 'cp-3-c',
            text: 'Allows executive agencies to seal detention records permanently from judicial review.',
            isCorrect: false,
            hint: 'The clause specifically empowers courts to "compel the disclosure of detention records."',
          },
        ],
        explanation:
          'Rights need enforcement mechanisms: "shall possess authority to issue writs..." is an Enumerated Power granting courts the tools to vindicate civic protections.',
      },
      {
        id: 'cp-4',
        sectionLabel: 'Article III · Protection Against General Searches',
        archaicText:
          'The security of citizens in their dwellings, ledgers, and correspondence against unreasonable searches shall not be infringed, and no warrant shall issue except upon sworn probable cause particularly describing the place and papers sought.',
        keyPhrase: 'no warrant shall issue except upon sworn probable cause particularly describing',
        part: 'limitations',
        plainSummary: 'Forbids general searches and requires warrants backed by sworn probable cause naming the exact place and items.',
        options: [
          {
            id: 'cp-4-a',
            text: 'Bars broad, unjustified searches and requires sworn probable cause plus a specific description of the location and items before any warrant is issued.',
            isCorrect: true,
            hint: '',
          },
          {
            id: 'cp-4-b',
            text: 'Permits inspectors to search every house on a street using a single blank warrant.',
            isCorrect: false,
            hint: 'Notice the strict qualification: "particularly describing the place and papers sought." Blank or general warrants are barred.',
          },
          {
            id: 'cp-4-c',
            text: 'Exempts commercial ledgers and written correspondence from privacy safeguards.',
            isCorrect: false,
            hint: 'The text explicitly includes "dwellings, ledgers, and correspondence" within the protected zone.',
          },
        ],
        explanation:
          'The paired restrictions "shall not be infringed" and "no warrant shall issue except upon..." establish a strict Limitation on investigative power.',
      },
    ],
    checks: [
      {
        id: 'cp-chk-1',
        clauseId: 'cp-2',
        clauseSummary: 'Citizens hold inviolate rights to publish opinions, assemble peaceably, and petition.',
        oversightId: 'cp-ov-1',
        oversightTitle: 'Public Press & Civic Petition',
        oversightDetail: 'Open reporting and organized citizen petitions expose official misconduct to public scrutiny.',
        explanation:
          'A free press and right of petition act as a direct civic check, enabling citizens to hold lawmakers and officials accountable between elections.',
      },
      {
        id: 'cp-chk-2',
        clauseId: 'cp-3',
        clauseSummary: 'Courts may issue writs of injunction halting unlawful official acts.',
        oversightId: 'cp-ov-2',
        oversightTitle: 'Judicial Injunction & Habeas Review',
        oversightDetail: 'Independent judges can immediately freeze unconstitutional executive or municipal orders.',
        explanation:
          'Judicial writs turn parchment guarantees into enforceable checks against executive overreach.',
      },
      {
        id: 'cp-chk-3',
        clauseId: 'cp-4',
        clauseSummary: 'No search warrant shall issue except upon sworn probable cause describing specifics.',
        oversightId: 'cp-ov-3',
        oversightTitle: 'Magistrate Probable-Cause Gatekeeping',
        oversightDetail: 'Neutral magistrates review sworn evidence before officers may search private spaces or records.',
        explanation:
          'Requiring a neutral magistrate to verify sworn probable cause prevents investigators from authorizing their own broad searches.',
      },
    ],
    scenarios: [
      {
        id: 'cp-sc-1',
        title: 'Blanket Warehouse & Ledger Sweep',
        contextTag: 'Search Warrant Qualification',
        narrative:
          'City revenue inspectors obtain a single open-ended order allowing them to enter any merchant office in the harbor ward and seize all private correspondence to look for unpaid fees.',
        governingClauseId: 'cp-4',
        rulingExplanation:
          'Article III bars general searches: every warrant must rest on sworn probable cause and particularly describe the exact place and papers sought.',
        wrongHint:
          'Look for the Limitation clause governing warrants, probable cause, and protection of dwellings, ledgers, and correspondence.',
      },
      {
        id: 'cp-sc-2',
        title: 'Town Square Petition Ban',
        contextTag: 'Assembly & Petition Rights',
        narrative:
          'After residents circulate a peaceable petition protesting a water-rate hike, the municipal council bans public gatherings on the town green and fines the petition’s organizers.',
        governingClauseId: 'cp-2',
        rulingExplanation:
          'Article I guarantees that the right of citizens to publish opinions, assemble peaceably, and petition magistrates for redress remains inviolate.',
        wrongHint:
          'Which clause specifically protects peaceable assembly and petitioning magistrates for redress?',
      },
    ],
  },
];
