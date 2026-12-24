import type { DrawerDef, ArchiveDoc } from '../types';

export const ARCHIVE_DRAWERS: DrawerDef[] = [
  {
    index: 0,
    roman: 'I',
    name: 'Drawer I: Official Dossier',
    subtitle: 'Outer Frames & Premature Dispatches',
    calendarDates: ['Oct 14', 'Oct 16', 'Oct 18', 'Oct 20'],
    stacks: [
      {
        id: 'stack-a',
        code: 'FILE A-01',
        drawerIndex: 0,
        gridCol: 0,
        gridRow: 0,
        docs: [
          {
            id: 'doc-a-outer',
            stackId: 'stack-a',
            drawerIndex: 0,
            layer: 'outer',
            layerLabel: 'Outer Frame · Editor’s Preface',
            title: 'Archivist’s Preface (1946)',
            narrator: 'V. Mercer, Senior Archivist',
            dateLabel: 'Oct 20 (Bound 1946)',
            calendarDate: 'Oct 20',
            reliability: 'thirdhand',
            excerptHtml:
              '“As compiled from official sector records, <mark>Lantern Bridge collapsed on Oct 16</mark> during an accidental munitions fire. All couriers were lost before dawn.”',
            framingNote:
              'Thirdhand editorial framing written three years later—peel the translucent sleeve to examine the primary wartime dispatch inside.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-a-mid',
            stackId: 'stack-a',
            drawerIndex: 0,
            layer: 'middle',
            layerLabel: 'Middle Frame · Press Cable',
            title: 'Correspondent’s Cable',
            narrator: 'H. Vance, Field Correspondent',
            dateLabel: 'Oct 14, 1943',
            calendarDate: 'Oct 14',
            reliability: 'secondhand',
            excerptHtml:
              '“Sector 4 Wire, <mark>Oct 14</mark>: Heavy smoke over the river. Locals swear <mark>Lantern Bridge collapsed last night</mark>, cutting the north road completely.”',
            framingNote:
              'Secondhand rumor filed on Oct 14. Pin it to Oct 14 on the Timeline to test it against firsthand accounts.',
            spriteKey: 'sleeve_middle',
          },
        ],
      },
      {
        id: 'stack-b',
        code: 'FILE B-01',
        drawerIndex: 0,
        gridCol: 1,
        gridRow: 0,
        docs: [
          {
            id: 'doc-b-outer',
            stackId: 'stack-b',
            drawerIndex: 0,
            layer: 'outer',
            layerLabel: 'Outer Frame · Ledger Copy',
            title: 'Quartermaster’s Summary',
            narrator: 'Lt. Bramwell (Transcript)',
            dateLabel: 'Oct 16, 1943',
            calendarDate: 'Oct 16',
            reliability: 'secondhand',
            excerptHtml:
              '“Bridge sentry ledger closed at 02:00 on <mark>Oct 16</mark>. No couriers crossed after midnight; visibility zero.”',
            framingNote:
              'A formal bureaucratic transcript—peel the sleeve to check what is tucked behind the ledger.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-b-inner',
            stackId: 'stack-b',
            drawerIndex: 0,
            layer: 'inner',
            layerLabel: 'Inner Tale · Eyewitness Diary',
            title: 'Clara Bell’s Pocket Diary',
            narrator: 'Clara Bell, Courier #4',
            dateLabel: 'Oct 16, 1943',
            calendarDate: 'Oct 16',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 16, 06:00</mark>: Crossed <mark>Lantern Bridge completely intact</mark> in thick river fog. The stone arches were cold and untouched—whoever wired the press lied.”',
            framingNote:
              'Firsthand eyewitness diary! Pin to Oct 16 on the Timeline alongside Vance’s Oct 14 cable to expose the temporal clash.',
            spriteKey: 'sleeve_inner',
          },
        ],
      },
      {
        id: 'stack-c',
        code: 'FILE C-01',
        drawerIndex: 0,
        gridCol: 2,
        gridRow: 0,
        docs: [
          {
            id: 'doc-c-outer',
            stackId: 'stack-c',
            drawerIndex: 0,
            layer: 'outer',
            layerLabel: 'Outer Frame · Oral Interview',
            title: 'Widow’s Interview (1947)',
            narrator: 'Recorded by V. Mercer',
            dateLabel: 'Oct 20 (Recorded 1947)',
            calendarDate: 'Oct 20',
            reliability: 'thirdhand',
            excerptHtml:
              '“Mercer told me my brother Thomas never reached the north bank. His satchel was returned dry from the south depot.”',
            framingNote:
              'Thirdhand testimony filtered through Mercer’s interview notes. Peel back the sleeve to read Thomas’s own letter.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-c-mid',
            stackId: 'stack-c',
            drawerIndex: 0,
            layer: 'middle',
            layerLabel: 'Inner Tale · Wartime Letter',
            title: 'Thomas Wren’s Letter',
            narrator: 'Thomas Wren, Courier #2',
            dateLabel: 'Oct 18, 1943',
            calendarDate: 'Oct 18',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 18, North Belltower</mark>: The bridge is finally gone, yet I am alive on the <mark>North Bank with my satchel and the brass cipher key</mark> safe inside.”',
            framingNote:
              'Firsthand wartime letter dated Oct 18 from the North Bank. Pin to Oct 18 on the Timeline.',
            spriteKey: 'sleeve_middle',
          },
        ],
      },
      {
        id: 'stack-d',
        code: 'FILE D-01',
        drawerIndex: 0,
        gridCol: 3,
        gridRow: 0,
        docs: [
          {
            id: 'doc-d-outer',
            stackId: 'stack-d',
            drawerIndex: 0,
            layer: 'middle',
            layerLabel: 'Middle Frame · Depot Receipt',
            title: 'South Depot Seizure Slip',
            narrator: 'Clerk O. Finch, South Depot',
            dateLabel: 'Oct 18, 1943',
            calendarDate: 'Oct 18',
            reliability: 'secondhand',
            excerptHtml:
              '“<mark>Oct 18, 09:00</mark>: Confiscated Thomas Wren’s soaked satchel at the <mark>South Depot</mark>. Inspected lining—<mark>no cipher key present</mark>.”',
            framingNote:
              'An official seizure slip dated Oct 18 claiming the satchel was on the South Bank. Pin to Oct 18 to compare with Thomas’s letter!',
            spriteKey: 'sleeve_middle',
          },
        ],
      },
    ],
    contradictions: [
      {
        id: 'c1-premature-report',
        drawerIndex: 0,
        title: 'Premature Collapse Report',
        docIds: ['doc-a-mid', 'doc-b-inner'],
        bleedDates: ['Oct 14', 'Oct 16'],
        explanation:
          'Correspondent Vance’s secondhand cable (Oct 14) claimed Lantern Bridge had already collapsed, yet Clara Bell’s firsthand diary (Oct 16) proves she crossed the intact bridge two days later.',
        literaryConcept: 'Temporal Gap & Secondhand Rumor vs. Firsthand Witness',
      },
      {
        id: 'c2-impossible-satchel',
        drawerIndex: 0,
        title: 'Impossible Satchel Location',
        docIds: ['doc-c-mid', 'doc-d-outer'],
        bleedDates: ['Oct 18'],
        explanation:
          'On Oct 18, Thomas Wren wrote firsthand from the North Bank holding his satchel and cipher key—directly contradicting the South Depot receipt claiming it was seized empty across the ruined river.',
        literaryConcept: 'Conflicting Epistolary Perspectives',
      },
    ],
  },

  {
    index: 1,
    roman: 'II',
    name: 'Drawer II: Censored Mail',
    subtitle: 'Redacted Alibis & Burned Pouches',
    calendarDates: ['Oct 15', 'Oct 17', 'Oct 19', 'Oct 21'],
    stacks: [
      {
        id: 'stack-e',
        code: 'FILE E-02',
        drawerIndex: 1,
        gridCol: 0,
        gridRow: 0,
        docs: [
          {
            id: 'doc-e-outer',
            stackId: 'stack-e',
            drawerIndex: 1,
            layer: 'outer',
            layerLabel: 'Outer Frame · Censor Slip',
            title: 'Postal Censor Cover',
            narrator: 'Office of Postal Review',
            dateLabel: 'Oct 19, 1943',
            calendarDate: 'Oct 19',
            reliability: 'thirdhand',
            excerptHtml:
              '“Routine hospital correspondence cleared on Oct 19 with minor weather redactions. Contains no tactical testimony.”',
            framingNote:
              'Institutional outer frame minimizing what lies underneath. Peel the sleeve to read the doctor’s letter.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-e-mid',
            stackId: 'stack-e',
            drawerIndex: 1,
            layer: 'middle',
            layerLabel: 'Middle Frame · Hospital Letter',
            title: 'Dr. Lindqvist’s Note',
            narrator: 'Dr. E. Lindqvist, Field Ward',
            dateLabel: 'Oct 17, 1943',
            calendarDate: 'Oct 17',
            reliability: 'secondhand',
            excerptHtml:
              '“<mark>Oct 17</mark>: Treated Courier Clara Bell for river hypothermia. She whispered that <mark>Lt. Bramwell wired the bridge charges</mark>.”',
            framingNote:
              'Secondhand medical report corroborating an active sabotage on Oct 17.',
            spriteKey: 'sleeve_middle',
          },
        ],
      },
      {
        id: 'stack-f',
        code: 'FILE F-02',
        drawerIndex: 1,
        gridCol: 1,
        gridRow: 0,
        docs: [
          {
            id: 'doc-f-outer',
            stackId: 'stack-f',
            drawerIndex: 1,
            layer: 'outer',
            layerLabel: 'Outer Frame · Command Inquiry',
            title: 'Bramwell’s Fever Alibi',
            narrator: 'Maj. Sterling, Inquiry Board',
            dateLabel: 'Oct 21, 1943',
            calendarDate: 'Oct 21',
            reliability: 'secondhand',
            excerptHtml:
              '“Inquiry Finding (<mark>Oct 21</mark>): <mark>Lt. Bramwell was confined to quarters with fever from Oct 15 to Oct 19</mark> and never set foot near Lantern Bridge.”',
            framingNote:
              'Secondhand institutional alibi! Pin to Oct 21 AND peel the sleeve to inspect the sentry’s torn logbook underneath.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-f-inner',
            stackId: 'stack-f',
            drawerIndex: 1,
            layer: 'inner',
            layerLabel: 'Inner Tale · Torn Sentry Log',
            title: 'Pvt. Solis’s Watch Log',
            narrator: 'Pvt. K. Solis, North Gate',
            dateLabel: 'Oct 17, 1943',
            calendarDate: 'Oct 17',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 17, 01:15</mark>: Admitted <mark>Lt. Bramwell onto Lantern Bridge</mark> carrying two brass detonator crates. Bridge exploded forty minutes later.”',
            framingNote:
              'Firsthand eyewitness log! Pin to Oct 17 alongside the Oct 21 Command Inquiry to shatter Bramwell’s alibi.',
            spriteKey: 'sleeve_inner',
          },
        ],
      },
      {
        id: 'stack-g',
        code: 'FILE G-02',
        drawerIndex: 1,
        gridCol: 2,
        gridRow: 0,
        docs: [
          {
            id: 'doc-g-outer',
            stackId: 'stack-g',
            drawerIndex: 1,
            layer: 'outer',
            layerLabel: 'Outer Frame · Margin Note',
            title: 'Archivist’s Gap Note',
            narrator: 'V. Mercer, Archivist',
            dateLabel: 'Oct 15 (Margin Note)',
            calendarDate: 'Oct 15',
            reliability: 'thirdhand',
            excerptHtml:
              '“Reader’s Note: The four-day silence in the correspondence merely reflects <mark>routine autumn rain delays</mark> on the postal train.”',
            framingNote:
              'Mercer tries to explain away an epistolary gap as mere weather. Peel the sleeve to uncover the telegrapher’s wire.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-g-mid',
            stackId: 'stack-g',
            drawerIndex: 1,
            layer: 'middle',
            layerLabel: 'Middle Frame · Unsent Telegram',
            title: 'Telegrapher Sato’s Wire',
            narrator: 'M. Sato, Rail Telegrapher',
            dateLabel: 'Oct 19, 1943',
            calendarDate: 'Oct 19',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 19, 04:00</mark>: Mail train arrived empty—<mark>pouches were burned at the depot</mark> by an officer wearing a <mark>brass signet ring</mark>.”',
            framingNote:
              'Firsthand witness to deliberate mail destruction on Oct 19. Pin to Oct 19 on the Timeline.',
            spriteKey: 'sleeve_middle',
          },
        ],
      },
      {
        id: 'stack-h',
        code: 'FILE H-02',
        drawerIndex: 1,
        gridCol: 3,
        gridRow: 0,
        docs: [
          {
            id: 'doc-h-inner',
            stackId: 'stack-h',
            drawerIndex: 1,
            layer: 'inner',
            layerLabel: 'Inner Tale · Cipher Scrap',
            title: 'Clara’s Cipher Margin',
            narrator: 'Clara Bell (Hidden Margin)',
            dateLabel: 'Oct 21, 1943',
            calendarDate: 'Oct 21',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 21</mark>: There was no rain delay—<mark>Oct 19’s burned pouch held Thomas’s true map</mark>, and the archivist who bound this box wore that exact <mark>brass signet</mark>.”',
            framingNote:
              'Firsthand cipher note linking the burned Oct 19 mail to the Outer Frame narrator! Pin to Oct 21 alongside Sato’s Oct 19 wire.',
            spriteKey: 'sleeve_inner',
          },
        ],
      },
    ],
    contradictions: [
      {
        id: 'c3-alibi-collapse',
        drawerIndex: 1,
        title: 'Bramwell’s Alibi Shattered',
        docIds: ['doc-f-outer', 'doc-f-inner'],
        bleedDates: ['Oct 17', 'Oct 21'],
        explanation:
          'The Command Inquiry (Oct 21) shielded Lt. Bramwell with a secondhand fever alibi, but Pvt. Solis’s firsthand sentry log (Oct 17) proves Bramwell carried detonator crates onto the bridge right before the blast.',
        literaryConcept: 'Official Framing Shield vs. Firsthand Primary Record',
      },
      {
        id: 'c4-burned-pouch',
        drawerIndex: 1,
        title: 'Manufactured Epistolary Silence',
        docIds: ['doc-g-mid', 'doc-h-inner'],
        bleedDates: ['Oct 19', 'Oct 21'],
        explanation:
          'Archivist Mercer blamed the missing letters on autumn rain, yet Sato’s wire (Oct 19) and Clara’s cipher note (Oct 21) prove the mail pouch was deliberately burned by the man with the brass signet—Mercer himself.',
        literaryConcept: 'Epistolary Gaps as Deliberate Suppression',
      },
    ],
  },

  {
    index: 2,
    roman: 'III',
    name: 'Drawer III: Innermost Vault',
    subtitle: 'Unmasking the Outer Frame Narrator',
    calendarDates: ['Oct 16', 'Oct 18', 'Oct 20', 'Oct 22'],
    stacks: [
      {
        id: 'stack-i',
        code: 'FILE I-03',
        drawerIndex: 2,
        gridCol: 1,
        gridRow: 0,
        docs: [
          {
            id: 'doc-i-outer',
            stackId: 'stack-i',
            drawerIndex: 2,
            layer: 'outer',
            layerLabel: 'Outer Frame · Dedication',
            title: 'Mercer’s Impartial Oath',
            narrator: 'V. Mercer, Senior Archivist',
            dateLabel: 'Oct 18 (Bound 1946)',
            calendarDate: 'Oct 18',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>As an impartial historian who first arrived in Sector 4 in 1945</mark>, I assemble these wartime fragments without personal stake or bias.”',
            framingNote:
              'The outermost narrator claims complete detachment. Pin to Oct 18 AND peel the vellum sleeve to inspect the signed order beneath!',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-i-inner',
            stackId: 'stack-i',
            drawerIndex: 2,
            layer: 'inner',
            layerLabel: 'Inner Tale · Signed Order',
            title: 'Demolition Requisition',
            narrator: 'Signed: Capt. V. Mercer',
            dateLabel: 'Oct 16, 1943',
            calendarDate: 'Oct 16',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 16, 22:00</mark>: Transfer brass signet and bridge demolition schedule to Lt. Bramwell. Leave no courier alive on the span. — <mark>Capt. V. Mercer, Sector 4</mark>.”',
            framingNote:
              'Damning firsthand signature! Pin to Oct 16 alongside Mercer’s Impartial Oath (Oct 18) to unmask the frame narrator.',
            spriteKey: 'sleeve_inner',
          },
        ],
      },
      {
        id: 'stack-j',
        code: 'FILE J-03',
        drawerIndex: 2,
        gridCol: 2,
        gridRow: 0,
        docs: [
          {
            id: 'doc-j-outer',
            stackId: 'stack-j',
            drawerIndex: 2,
            layer: 'outer',
            layerLabel: 'Outer Frame · Tribunal Verdict',
            title: 'Sealed Tribunal Closure',
            narrator: 'Sector 4 Tribunal Clerk',
            dateLabel: 'Oct 22, 1943',
            calendarDate: 'Oct 22',
            reliability: 'thirdhand',
            excerptHtml:
              '“<mark>Oct 22 Verdict</mark>: Case closed. Couriers Clara Bell and Thomas Wren perished in enemy sabotage; vault sealed in perpetuity.”',
            framingNote:
              'The final institutional cover-up. Pin to Oct 22 AND peel the sleeve to read the innermost hidden confession.',
            spriteKey: 'sleeve_outer',
          },
          {
            id: 'doc-j-inner',
            stackId: 'stack-j',
            drawerIndex: 2,
            layer: 'inner',
            layerLabel: 'Innermost Tale · Joint Confession',
            title: 'The Mill Cellar Testament',
            narrator: 'Clara Bell & Thomas Wren',
            dateLabel: 'Oct 20, 1943',
            calendarDate: 'Oct 20',
            reliability: 'firsthand',
            excerptHtml:
              '“<mark>Oct 20, Mill Cellar</mark>: <mark>Both couriers survived.</mark> Mercer blew Lantern Bridge to erase his stolen gold shipment—and built this nested archive to bury us.”',
            framingNote:
              'The innermost truth! Pin to Oct 20 alongside the Oct 22 Tribunal Closure to shatter the entire nested archive.',
            spriteKey: 'sleeve_inner',
          },
        ],
      },
    ],
    contradictions: [
      {
        id: 'c5-unreliable-archivist',
        drawerIndex: 2,
        title: 'The Unreliable Frame Narrator',
        docIds: ['doc-i-outer', 'doc-i-inner'],
        bleedDates: ['Oct 16', 'Oct 18'],
        explanation:
          'V. Mercer framed the entire archive as an impartial historian arriving in 1945, yet his own signed Oct 16 requisition proves he was Capt. V. Mercer in Sector 4 ordering the bridge’s demolition.',
        literaryConcept: 'Unreliable Outer Frame Narrator',
      },
      {
        id: 'c6-innermost-truth',
        drawerIndex: 2,
        title: 'The Buried Innermost Tale',
        docIds: ['doc-j-outer', 'doc-j-inner'],
        bleedDates: ['Oct 20', 'Oct 22'],
        explanation:
          'The Oct 22 Tribunal sealed the vault declaring both couriers dead, while their Oct 20 joint testament proves they survived—exposing how nested framing layers can weaponize history.',
        literaryConcept: 'Frame Narrative Inversion & Recovered Voice',
      },
    ],
  },
];

export const ALL_DOCS_MAP: Record<string, ArchiveDoc> = {};
for (const drawer of ARCHIVE_DRAWERS) {
  for (const stack of drawer.stacks) {
    for (const doc of stack.docs) {
      ALL_DOCS_MAP[doc.id] = doc;
    }
  }
}

export const TOTAL_CONTRADICTIONS = ARCHIVE_DRAWERS.reduce(
  (sum, d) => sum + d.contradictions.length,
  0
);
