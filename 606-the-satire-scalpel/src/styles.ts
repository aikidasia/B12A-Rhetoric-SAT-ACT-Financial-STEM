export function injectStyles(): void {
  if (document.getElementById('satire-scalpel-styles')) return;
  const style = document.createElement('style');
  style.id = 'satire-scalpel-styles';
  style.textContent = `
    :root {
      --paper-cream: #f5ecdc;
      --paper-warm: #efe2ca;
      --ink-dark: #1f1914;
      --ink-muted: #5a4c3e;
      --crimson: #b51d24;
      --crimson-dark: #871118;
      --crimson-soft: rgba(181, 29, 36, 0.12);
      --brass: #c99b3b;
      --brass-bright: #e3b95c;
      --forest: #1e4d37;
      --forest-soft: rgba(30, 77, 55, 0.14);
      --amber: #a85513;
      --amber-soft: rgba(168, 85, 19, 0.14);
    }

    * {
      box-sizing: border-box;
    }

    /* Top editorial HUD bar */
    .hud-bar {
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: max(12px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 8px max(72px, env(safe-area-inset-left));
      width: 100%;
      flex-shrink: 0;
    }

    .hud-group {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .hud-pill {
      background: rgba(24, 17, 12, 0.88);
      border: 1.5px solid rgba(201, 155, 59, 0.65);
      color: #f7efe0;
      padding: 6px 13px;
      border-radius: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 13px;
      letter-spacing: 0.04em;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42);
    }

    .hud-pill .accent {
      color: var(--brass-bright);
    }

    .hud-btn {
      pointer-events: auto;
      background: rgba(24, 17, 12, 0.9);
      border: 1.5px solid rgba(201, 155, 59, 0.72);
      color: #f7efe0;
      padding: 7px 14px;
      min-height: 38px;
      border-radius: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      letter-spacing: 0.05em;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
      transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
    }

    .hud-btn:hover {
      background: #2f2117;
      border-color: var(--brass-bright);
    }

    .hud-btn:active {
      transform: scale(0.96);
    }

    .hud-btn.xray-toggle {
      background: linear-gradient(180deg, #3c1614 0%, #260d0c 100%);
      border-color: #d94c4c;
      color: #ffe8e6;
    }

    .hud-btn.xray-toggle.active {
      background: linear-gradient(180deg, #c6232a 0%, #8f1319 100%);
      border-color: #ffd57e;
      color: #fffaf0;
      box-shadow: 0 0 18px rgba(198, 35, 42, 0.55), 0 4px 12px rgba(0, 0, 0, 0.45);
    }

    /* Main desk workspace */
    .desk-workspace {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: stretch;
      justify-content: center;
      gap: 20px;
      padding: 6px max(22px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(22px, env(safe-area-inset-left));
      max-width: 1260px;
      width: 100%;
      margin: 0 auto;
      pointer-events: none;
    }

    /* Left column: Memo stack + active dual-layer manuscript card */
    .memo-stage {
      flex: 1.35;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      pointer-events: none;
    }

    .memo-stack-shell {
      position: relative;
      width: 100%;
      max-height: 100%;
      display: flex;
      flex-direction: column;
      pointer-events: auto;
    }

    /* Peeking paper sheets beneath the active memo */
    .stack-underlayer {
      position: absolute;
      inset: 0;
      border-radius: 3px;
      background: #e3d5bc url('assets/paper_texture.png') repeat;
      background-size: 360px 360px;
      border: 1px solid rgba(72, 54, 38, 0.35);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
      pointer-events: none;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }

    .stack-underlayer.sheet-1 {
      transform: translate(-8px, 7px) rotate(-1.3deg);
      z-index: 1;
    }

    .stack-underlayer.sheet-2 {
      transform: translate(-15px, 14px) rotate(-2.4deg);
      z-index: 0;
      filter: brightness(0.93);
    }

    .memo-card {
      position: relative;
      z-index: 3;
      background: var(--paper-cream) url('assets/paper_texture.png') repeat;
      background-size: 420px 420px;
      border: 1.5px solid #bda889;
      border-radius: 3px;
      box-shadow:
        0 18px 40px rgba(0, 0, 0, 0.55),
        inset 0 0 0 1px rgba(255, 252, 245, 0.55);
      padding: 18px 24px 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      transition: box-shadow 0.25s ease, border-color 0.25s ease;
    }

    .memo-card.xray-on {
      border-color: var(--crimson);
      box-shadow:
        0 0 0 2px rgba(181, 29, 36, 0.32),
        0 18px 42px rgba(0, 0, 0, 0.62),
        inset 0 0 38px rgba(181, 29, 36, 0.11);
      background-image:
        linear-gradient(rgba(181, 29, 36, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(181, 29, 36, 0.045) 1px, transparent 1px),
        url('assets/paper_texture.png');
      background-size: 24px 24px, 24px 24px, 420px 420px;
    }

    .memo-masthead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-top: 2.5px solid #241c16;
      border-bottom: 1px solid #241c16;
      padding: 5px 0;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      letter-spacing: 0.09em;
      color: #3a2f25;
      text-transform: uppercase;
    }

    .memo-pub {
      color: var(--crimson);
      font-weight: 700;
    }

    .memo-mode-badge {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 3px;
      background: #2b221a;
      color: #f5ecdc;
      letter-spacing: 0.05em;
    }

    .memo-card.xray-on .memo-mode-badge {
      background: var(--crimson);
      color: #fff9f2;
    }

    .memo-headline {
      margin: 2px 0 0 0;
      font-size: clamp(19px, 2.2vw, 26px);
      line-height: 1.18;
      font-weight: 700;
      color: #19130f;
      transition: color 0.2s ease;
    }

    .memo-card.xray-on .memo-headline {
      color: var(--crimson-dark);
    }

    .memo-byline {
      font-size: 13px;
      font-style: italic;
      color: var(--ink-muted);
      border-bottom: 1px dashed rgba(90, 76, 62, 0.45);
      padding-bottom: 7px;
    }

    .memo-body {
      display: flex;
      flex-direction: column;
      gap: 11px;
      font-size: clamp(15px, 1.45vw, 17.5px);
      line-height: 1.62;
      color: var(--ink-dark);
      position: relative;
    }

    .memo-body p {
      margin: 0;
    }

    /* Interactive Evidence Cue Spans */
    .cue-span {
      position: relative;
      display: inline;
      padding: 1px 4px;
      border-radius: 3px;
      cursor: pointer;
      background: rgba(201, 155, 59, 0.17);
      border-bottom: 2px dotted rgba(168, 85, 19, 0.72);
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }

    .cue-span:hover,
    .cue-span.selected {
      background: rgba(181, 29, 36, 0.16);
      border-bottom: 2.5px solid var(--crimson);
      outline: 2px solid rgba(181, 29, 36, 0.28);
    }

    .cue-span.tag-hyperbole {
      background: rgba(181, 29, 36, 0.15);
      border-bottom: 3px double var(--crimson);
    }

    .cue-span.tag-understatement {
      background: var(--amber-soft);
      border-bottom: 2.5px dashed var(--amber);
    }

    .cue-span.tag-literal {
      background: var(--forest-soft);
      border-bottom: 2.5px solid var(--forest);
    }

    .cue-literal-strike {
      text-decoration: line-through;
      text-decoration-color: var(--crimson);
      text-decoration-thickness: 2px;
      opacity: 0.52;
      font-size: 0.92em;
    }

    .cue-xray-subtext {
      color: var(--crimson-dark);
      font-weight: 700;
      background: rgba(255, 245, 238, 0.85);
      padding: 0 4px;
      border-radius: 2px;
      margin-left: 4px;
    }

    .cue-badge {
      display: inline-block;
      margin-left: 5px;
      padding: 0 5px;
      border-radius: 2px;
      font-family: 'SpaceMono', monospace;
      font-size: 10px;
      line-height: 1.55;
      vertical-align: middle;
      letter-spacing: 0.04em;
      color: #fffaf2;
      text-transform: uppercase;
    }

    .cue-badge.hyperbole { background: var(--crimson); }
    .cue-badge.understatement { background: var(--amber); }
    .cue-badge.literal { background: var(--forest); }
    .cue-badge.untagged { background: #6b5a4a; }

    .cue-result-mark {
      display: inline-block;
      margin-left: 4px;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      font-weight: 700;
    }
    .cue-result-mark.ok { color: var(--forest); }
    .cue-result-mark.miss { color: var(--crimson); }

    /* Inline Red-Ink Cue Tagger Bar at bottom of manuscript */
    .cue-tagger-bar {
      margin-top: 4px;
      padding: 9px 12px;
      border-radius: 4px;
      background: rgba(34, 24, 17, 0.07);
      border: 1px solid rgba(110, 84, 58, 0.35);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cue-tagger-prompt {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      color: #3a2d22;
      flex: 1;
      min-width: 150px;
    }

    .cue-tagger-actions {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }

    .tag-btn {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      padding: 6px 11px;
      min-height: 36px;
      border-radius: 3px;
      border: 1.5px solid #4a3b2e;
      background: #fbf6ec;
      color: #241b15;
      cursor: pointer;
      transition: all 0.12s ease;
    }

    .tag-btn:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .tag-btn:disabled {
      opacity: 0.42;
      cursor: not-allowed;
    }

    .tag-btn.hyperbole.active,
    .tag-btn.hyperbole:hover:not(:disabled) {
      background: var(--crimson);
      border-color: var(--crimson-dark);
      color: #fffaf2;
    }

    .tag-btn.understatement.active,
    .tag-btn.understatement:hover:not(:disabled) {
      background: var(--amber);
      border-color: #7c3b09;
      color: #fffaf2;
    }

    .tag-btn.literal.active,
    .tag-btn.literal:hover:not(:disabled) {
      background: var(--forest);
      border-color: #133525;
      color: #fffaf2;
    }

    /* Rubber Ink Verdict Stamp overlaid on manuscript */
    .verdict-stamp-overlay {
      position: absolute;
      top: 18px;
      right: 22px;
      z-index: 8;
      pointer-events: none;
      padding: 8px 16px;
      border: 4px solid var(--crimson);
      border-radius: 5px;
      color: var(--crimson);
      font-family: 'SpaceMono', monospace;
      font-size: clamp(16px, 2vw, 22px);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: rgba(245, 236, 220, 0.86);
      transform: rotate(-10deg);
      box-shadow: inset 0 0 0 2px rgba(181, 29, 36, 0.25), 0 4px 14px rgba(0, 0, 0, 0.22);
      opacity: 0;
    }

    .verdict-stamp-overlay.genuine {
      border-color: var(--forest);
      color: var(--forest);
      box-shadow: inset 0 0 0 2px rgba(30, 77, 55, 0.25), 0 4px 14px rgba(0, 0, 0, 0.22);
    }

    /* X-Ray Loupe Peek floating tooltip on hover in Literal mode */
    .loupe-peek {
      position: fixed;
      z-index: 30;
      pointer-events: none;
      max-width: 260px;
      padding: 8px 12px;
      border-radius: 6px;
      background: rgba(26, 12, 12, 0.94);
      border: 2px solid var(--brass);
      color: #ffece9;
      font-size: 13px;
      line-height: 1.35;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55);
      display: none;
    }

    .loupe-peek-label {
      font-family: 'SpaceMono', monospace;
      font-size: 10px;
      color: var(--brass-bright);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 3px;
    }

    /* Right column: Diagnosis & Verdict Dossier Panel */
    .verdict-panel {
      flex: 0.92;
      min-width: 295px;
      max-width: 410px;
      pointer-events: auto;
      background: rgba(27, 20, 15, 0.93);
      border: 1.5px solid rgba(201, 155, 59, 0.6);
      border-radius: 5px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.58);
      color: #f4ebd8;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
      align-self: center;
      max-height: 100%;
    }

    .panel-title {
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      letter-spacing: 0.1em;
      color: var(--brass-bright);
      text-transform: uppercase;
      border-bottom: 1px solid rgba(201, 155, 59, 0.35);
      padding-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .diag-section {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .diag-label {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      letter-spacing: 0.06em;
      color: #d6c5ab;
      text-transform: uppercase;
    }

    .choice-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .choice-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .choice-btn {
      text-align: left;
      padding: 7px 10px;
      min-height: 36px;
      border-radius: 3px;
      border: 1.5px solid rgba(214, 197, 171, 0.28);
      background: rgba(255, 248, 235, 0.06);
      color: #f3ead9;
      font-family: 'Spectral', Georgia, serif;
      font-size: 13.5px;
      line-height: 1.25;
      cursor: pointer;
      transition: all 0.12s ease;
    }

    .choice-btn.centered {
      text-align: center;
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      letter-spacing: 0.03em;
    }

    .choice-btn:hover:not(:disabled) {
      background: rgba(201, 155, 59, 0.16);
      border-color: var(--brass-bright);
    }

    .choice-btn.selected {
      background: rgba(181, 29, 36, 0.85);
      border-color: #ffd57e;
      color: #fffaf2;
      font-weight: 700;
    }

    .choice-btn.correct-reveal {
      background: rgba(30, 77, 55, 0.9);
      border-color: #7ee2b0;
      color: #fff;
    }

    .choice-btn.wrong-reveal {
      background: rgba(135, 17, 24, 0.72);
      border-color: #ff8e8e;
      text-decoration: line-through;
    }

    .choice-btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    .muted-note {
      font-size: 12.5px;
      font-style: italic;
      color: #b5a48d;
      padding: 6px 8px;
      border: 1px dashed rgba(201, 155, 59, 0.35);
      border-radius: 3px;
    }

    .primary-cta {
      width: 100%;
      padding: 11px 16px;
      min-height: 44px;
      border-radius: 4px;
      border: 2px solid #f0c975;
      background: linear-gradient(180deg, #c6232a 0%, #8e1319 100%);
      color: #fff9f0;
      font-family: 'SpaceMono', monospace;
      font-size: 13px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
      transition: transform 0.12s ease, filter 0.15s ease;
    }

    .primary-cta:hover:not(:disabled) {
      filter: brightness(1.1);
    }

    .primary-cta:active:not(:disabled) {
      transform: scale(0.98);
    }

    .primary-cta:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      filter: grayscale(0.4);
    }

    .primary-cta.next-btn {
      background: linear-gradient(180deg, #276347 0%, #18412d 100%);
      border-color: #a9e5c6;
    }

    .critic-feedback {
      background: rgba(245, 236, 220, 0.1);
      border-left: 3px solid var(--brass-bright);
      padding: 8px 10px;
      border-radius: 0 3px 3px 0;
      font-size: 13px;
      line-height: 1.42;
      color: #f6ede0;
    }

    .critic-feedback-head {
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      color: var(--brass-bright);
      margin-bottom: 4px;
      display: flex;
      justify-content: space-between;
    }

    /* Fullscreen Overlays (Title & Summary) */
    .overlay-backdrop {
      position: fixed;
      inset: 0;
      z-index: 40;
      pointer-events: auto;
      background: rgba(16, 11, 8, 0.62);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .editorial-modal {
      width: min(620px, 94vw);
      max-height: 90dvh;
      overflow-y: auto;
      background: var(--paper-cream) url('assets/paper_texture.png') repeat;
      background-size: 400px 400px;
      border: 2px solid #9e8462;
      border-radius: 4px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.72), inset 0 0 0 6px var(--paper-cream), inset 0 0 0 8px #261e17;
      padding: 28px 32px;
      text-align: center;
      color: var(--ink-dark);
      display: flex;
      flex-direction: column;
      gap: 14px;
      align-items: center;
    }

    .modal-kicker {
      font-family: 'SpaceMono', monospace;
      font-size: 11.5px;
      letter-spacing: 0.14em;
      color: var(--crimson);
      text-transform: uppercase;
    }

    .modal-title {
      margin: 0;
      font-size: clamp(30px, 4.6vw, 46px);
      line-height: 1.05;
      color: #1a140f;
      letter-spacing: -0.01em;
    }

    .modal-rule {
      width: 100%;
      height: 3px;
      border-top: 2px solid #241c16;
      border-bottom: 1px solid #241c16;
    }

    .modal-subtitle {
      margin: 0;
      font-size: clamp(15px, 1.8vw, 18px);
      line-height: 1.48;
      color: #3b2f24;
      max-width: 500px;
    }

    .modal-steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      width: 100%;
      text-align: left;
    }

    .step-chip {
      background: rgba(34, 24, 17, 0.06);
      border: 1px solid rgba(110, 84, 58, 0.35);
      border-radius: 3px;
      padding: 9px 10px;
      font-size: 13px;
      line-height: 1.32;
    }

    .step-chip strong {
      display: block;
      font-family: 'SpaceMono', monospace;
      font-size: 11px;
      color: var(--crimson);
      margin-bottom: 3px;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      width: 100%;
    }

    .stat-box {
      background: rgba(34, 24, 17, 0.07);
      border: 1.5px solid #bda889;
      border-radius: 3px;
      padding: 10px 8px;
    }

    .stat-val {
      font-family: 'SpaceMono', monospace;
      font-size: 22px;
      color: var(--crimson);
    }

    .stat-lbl {
      font-family: 'SpaceMono', monospace;
      font-size: 10.5px;
      color: #534436;
      text-transform: uppercase;
      margin-top: 2px;
    }

    .ledger-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 5px;
      text-align: left;
    }

    .ledger-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      border-bottom: 1px dashed rgba(90, 76, 62, 0.35);
      font-size: 13.5px;
    }

    .ledger-pts {
      font-family: 'SpaceMono', monospace;
      font-size: 12px;
      color: var(--forest);
      flex-shrink: 0;
    }

    .ledger-pts.mid { color: var(--amber); }

    /* Compact responsive adjustments for editor pane (~820px) & phone landscape (844x390) */
    @media (max-width: 920px), (max-height: 520px) {
      .hud-bar {
        padding: 5px 12px 3px 64px;
        gap: 6px;
      }
      .hud-pill, .hud-btn {
        font-size: 11px;
        padding: 4px 8px;
        min-height: 30px;
      }
      .desk-workspace {
        gap: 10px;
        padding: 3px 12px 8px 12px;
      }
      .memo-card {
        padding: 9px 13px;
        gap: 5px;
      }
      .memo-masthead {
        font-size: 9.5px;
        padding: 3px 0;
      }
      .memo-mode-badge {
        font-size: 9.5px;
        padding: 1px 6px;
      }
      .memo-headline {
        font-size: 15px;
        line-height: 1.15;
      }
      .memo-byline {
        font-size: 11px;
        padding-bottom: 3px;
      }
      .memo-body {
        font-size: 12.5px;
        line-height: 1.38;
        gap: 5px;
      }
      .cue-tagger-bar {
        margin-top: 2px;
        padding: 5px 8px;
        gap: 6px;
      }
      .cue-tagger-prompt {
        font-size: 10px;
        min-width: 110px;
      }
      .tag-btn {
        font-size: 10.5px;
        padding: 4px 8px;
        min-height: 30px;
      }
      .verdict-panel {
        min-width: 265px;
        max-width: 340px;
        padding: 8px 10px;
        gap: 5px;
      }
      .panel-title {
        font-size: 10.5px;
        padding-bottom: 4px;
      }
      .diag-section {
        gap: 3px;
      }
      .diag-label {
        font-size: 9.5px;
      }
      .choice-list {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
      }
      .choice-btn {
        padding: 4px 6px;
        min-height: 28px;
        font-size: 11px;
        line-height: 1.18;
      }
      .choice-btn.centered {
        font-size: 10.5px;
      }
      .primary-cta {
        padding: 7px 12px;
        min-height: 34px;
        font-size: 11.5px;
      }
      .critic-feedback {
        padding: 5px 8px;
        font-size: 11px;
        line-height: 1.3;
      }
      .editorial-modal {
        padding: 14px 20px;
        gap: 8px;
        width: min(640px, 94vw);
      }
      .modal-title {
        font-size: 28px;
      }
      .modal-subtitle {
        font-size: 13.5px;
        line-height: 1.35;
      }
      .modal-steps {
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .step-chip {
        padding: 6px 8px;
        font-size: 11.5px;
        line-height: 1.25;
      }
    }

    /* Portrait phone fallback */
    @media (max-width: 640px) and (orientation: portrait) {
      .desk-workspace {
        flex-direction: column;
        overflow-y: auto;
        pointer-events: auto;
      }
      .memo-stage {
        flex: none;
      }
      .verdict-panel {
        max-width: 100%;
        min-width: 0;
        width: 100%;
        overflow-y: visible;
      }
      .modal-steps {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}
