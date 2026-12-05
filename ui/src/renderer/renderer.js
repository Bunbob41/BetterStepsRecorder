const tr = (key, params) => BsrI18n.t(`renderer.${key}`, params);

// Translate generated wording at presentation time; authored wording stays as written.
const stepText = (step) => step.text
  ? BsrStepLanguage.localizeStep(step, 'past', BsrI18n.getLocale()) ?? step.text : '';
const actionWord = (action) => ['leftClick', 'rightClick', 'doubleClick', 'drag', 'keyPress', 'photo'].includes(action)
  ? tr(`action.${action}`) : BsrAppName.actionWord(action);
const colourName = (colour) => {
  const key = `renderer.colour.${colour.id}`;
  const label = BsrI18n.t(key);
  return label === key ? colour.name : label;
};
const scopeLabel = (label) => label === 'Everything' ? tr('scope.everything')
  : label === 'One application' ? tr('scope.oneApplication') : (label || '');

// Keep the shared size/rounding rules; let the UI locale choose the decimal
// separator without changing stored sizes or document output.
function formatBytes(bytes) {
  const [amount, unit] = BsrBytes.human(bytes).split(' ');
  const digits = (amount.split('.')[1] || '').length;
  return new Intl.NumberFormat(BsrI18n.getLocale(), {
    useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(Number(amount)) + ' ' + unit;
}

const $ = (id) => document.getElementById(id);

const el = {
  record: $('btn-record'),
  recordings: $('btn-recordings'),
  dot: $('dot'), status: $('status-text'), list: $('step-list'), count: $('count'),
  empty: $('empty'), detailEmpty: $('detail-empty'), detailBody: $('detail-body'),
  text: $('detail-text'), meta: $('detail-meta'),
  arming: $('arming'), armingN: $('arming-n'),
  armingCancel: $('arming-cancel'),
  shot: $('shot'), indicator: $('indicator'),
  saveState: $('save-state'), reveal: $('btn-reveal'),
  settingsBtn: $('btn-settings'), dialog: $('settings'),
  language: $('set-language'),
  root: $('set-root'), browse: $('set-browse'), format: $('set-format'),
  quality: $('set-quality'), qualityVal: $('set-quality-val'),
  qualityField: $('quality-field'),
  scale: $('set-scale'), scaleVal: $('set-scale-val'), setClose: $('set-close'),
  keyboard: $('set-keyboard'),
  brand: $('set-brand'), logo: $('set-logo'), logoPick: $('set-logo-pick'),
  logoClear: $('set-logo-clear'), footer: $('set-footer'),
  optTemplate: $('opt-template'),
  templateList: $('set-template-list'),
  template: $('set-template'), templatePick: $('set-template-pick'),
  templateClear: $('set-template-clear'), templateInfo: $('template-info'),
  templateCopy: $('set-template-copy'), templateFolder: $('set-template-folder'),
  blur: $('btn-blur'), crop: $('btn-crop'),
  wrap: $('shot-wrap'), selection: $('selection'),
  box: $('btn-box'), ellipse: $('btn-ellipse'), arrow: $('btn-arrow'),
  highlight: $('btn-highlight'), dragPreview: $('drag-preview'),
  hueMenu: $('huemenu'),
  marks: $('marks'),
  textTool: $('btn-text'), labelInput: $('label-input'),
  markBar: $('mark-bar'), markKind: $('mark-kind'), markColours: $('mark-colours'),
  markSizeWrap: $('mark-size-wrap'), markSize: $('mark-size'),
  markHint: $('mark-hint'), markHandles: $('mark-handles'),
  markCustom: $('mark-custom'), markColourCustom: $('mark-colour-custom'),
  markColourPick: $('mark-colour-pick'), markCard: $('mark-card'),
  markCardFill: $('mark-card-fill'), markCardPick: $('mark-card-pick'),
  markCardOpacity: $('mark-card-opacity'),
  markDelete: $('mark-delete'), markDone: $('mark-done'),
  exportBtn: $('btn-export'), exportDlg: $('exportdlg'),
  expTitle: $('exp-title'), expFormat: $('exp-format'),
  expGo: $('exp-go'), expCancel: $('exp-cancel'), expNote: $('exp-note'),
  setupDlg: $('setupdlg'), suName: $('su-name'), suTemplate: $('su-template'),
  suTemplateField: $('su-template-field'), suScope: $('su-scope'),
  suGo: $('su-go'), suCancel: $('su-cancel'), suOpenTemplates: $('su-templates-open'),
  scopeBtn: $('btn-scope'), scopeDlg: $('scopedlg'), scopeList: $('scope-list'),
  scopeRefresh: $('scope-refresh'), scopeCancel: $('scope-cancel'), scopeGo: $('scope-go'),
  add: $('btn-add'),
  continueBtn: $('btn-continue'),
  closeBtn: $('btn-close'),
  finished: $('finished'), finishedText: $('finished-text'),
  finishedExport: $('finished-export'), finishedEdit: $('finished-edit'),
  finishedNew: $('finished-new'),
  stepsCollapse: $('btn-steps-collapse'), stepsExpand: $('btn-steps-expand'),
  stepsResize: $('steps-resize'),
  railCount: $('rail-count'),
  libraryQuery: $('library-query'), libraryFound: $('library-found'),
  context: $('context'), contextSub: $('context-sub'),
  libraryHeading: $('library-heading'), libraryUsage: $('library-usage'),
  rootUsage: $('set-root-usage'),
  findBar: $('findbar'), findQuery: $('find-query'),
  findReplacement: $('find-replacement'), findCase: $('find-case'),
  findWord: $('find-word'), findCount: $('find-count'),
  findGo: $('find-go'), findClose: $('find-close'),
  exclude: $('chk-exclude'), frame: $('set-frame'),
  sessionName: $('session-name'), libraryList: $('library-list'),
  libraryEmpty: $('library-empty'),
  compactBar: $('compactbar'), cDot: $('c-dot'), cState: $('c-state'),
  cCount: $('c-count'), cPause: $('c-pause'), cStop: $('c-stop'),
  cElapsed: $('c-elapsed'), cBlocked: $('c-blocked'),
  build: $('build'),
  marker: $('set-marker'), markerBold: $('set-marker-bold'),
  showMarker: $('set-show-marker'),
  legend: $('set-legend'), legendMeanings: $('legend-meanings'),
  notice: $('notice'), noticeText: $('notice-text'),
  noticeSettings: $('notice-settings'), noticeClose: $('notice-close'),
  noticeActions: $('notice-actions'),
  keysDlg: $('keysdlg'), kPause: $('k-pause'), kStop: $('k-stop'),
  kError: $('k-error'), kReset: $('k-reset'), kClose: $('k-close'),
  kDelete: $('k-delete'),
  shortcutsBtn: $('btn-shortcuts'), hotkeyHint: $('hotkey-hint'),
};

let steps = [];
let selectedId = null;
let marked = new Set();      // multi-selection for trimming
let state = 'idle';   // idle | recording | paused

// ---- rendering --------------------------------------------------------------

for (const button of document.querySelectorAll('[data-window-action]')) {
  button.addEventListener('click', () => window.bsr.windowAction(button.dataset.windowAction));
}

function paintPauseButton() {
  const label = state === 'paused' ? tr('state.resume') : tr('state.pause');
  el.cPause.textContent = label;
  el.cPause.title = label;
  el.cPause.setAttribute('aria-label', label);
  el.cPause.classList.toggle('resume', state === 'paused');
}

function setState(next) {
  state = next;
  el.cDot.className = 'dot ' + (next === 'recording' ? 'rec' : next === 'paused' ? 'paused' : 'idle');
  el.cState.textContent = next === 'paused' ? tr('state.paused') : tr('state.recording');
  paintPauseButton();
  el.dot.className = 'dot ' + (next === 'recording' ? 'rec' : next === 'paused' ? 'paused' : 'idle');
  paintStatus();

  el.record.disabled = next !== 'idle';
  if (next === 'idle') stopElapsed();
  else if (next === 'paused') freezeElapsed();
  else if (next === 'recording') thawElapsed();
  // A warning about the program in front means nothing once nothing is recording.
  if (next === 'idle') paintBlocked(null);
  // Safety net: idle and compact is a dead end, so never allow the pair.
  if (next === 'idle' && document.body.classList.contains('compact')) {
    window.bsr.restoreWindow();
  }
  paintContinue();
  // Opening one while recording is not on; the menu says so item by item.
  el.recordings.disabled = next !== 'idle';
  el.scopeBtn.disabled = next !== 'idle';
}

/**
 * Folds the steps column away, or brings it back.
 *
 * The picture is the thing being worked on; the list is how you got to it. On a
 * laptop it takes a third of the window to show rows nobody is reading while
 * they are drawing on a screenshot. Arrow Up and Down still move between steps
 * with the column folded, so it is a view, not a mode you can get stuck in.
 */
let stepsCollapsed = false;

function paintCollapsed() {
  document.body.classList.toggle('steps-collapsed', stepsCollapsed);
  el.railCount.textContent = String(steps.length);
}

async function collapseSteps(next) {
  stepsCollapsed = Boolean(next);
  paintCollapsed();
  await window.bsr.setSettings({ stepsCollapsed });
}

el.stepsCollapse.addEventListener('click', () => collapseSteps(true));
el.stepsExpand.addEventListener('click', () => collapseSteps(false));

/**
 * How wide the column is when it is not folded.
 *
 * Folding is all-or-nothing, and 320px was a compromise that suited neither a
 * laptop nor a wide monitor. The seam between the column and the picture is
 * draggable, and the width is remembered like the folded state is.
 *
 * The bounds are the point: narrower than 200 and a step title is unreadable,
 * wider than 480 and the screenshot - the thing actually being worked on - stops
 * being the subject of the window.
 */
const WIDTH_DEFAULT = 320;
const WIDTH_MIN = 200;
const WIDTH_MAX = 480;
let stepsWidth = WIDTH_DEFAULT;

function clampWidth(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return WIDTH_DEFAULT;
  return Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, v));
}

/**
 * Paint a width, and optionally keep it.
 *
 * `persist` is false while the pointer is still down: the grid follows the
 * pointer every frame, and writing the settings file at that rate would be a
 * few hundred writes to save one number. It is written once, when the drag ends.
 */
function setStepsWidth(next, { persist = true } = {}) {
  stepsWidth = clampWidth(next);
  // CSSOM, not an inline style attribute: the CSP here forbids the latter.
  document.documentElement.style.setProperty('--steps-width', `${stepsWidth}px`);
  if (persist) window.bsr.setSettings({ stepsWidth });
}

el.stepsResize.addEventListener('pointerdown', (e) => {
  // Folded, there is nothing to size; the seam is hidden but a stray synthetic
  // event should not resize an invisible column either.
  if (e.button !== 0 || stepsCollapsed) return;
  e.preventDefault();
  const startX = e.clientX;
  const startWidth = stepsWidth;

  // On the window rather than the seam: the pointer routinely outruns a 6px
  // target mid-drag, and losing the move events would strand the column
  // half-resized.
  const onMove = (ev) => setStepsWidth(startWidth + (ev.clientX - startX), { persist: false });
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    document.body.classList.remove('steps-resizing');
    setStepsWidth(stepsWidth);
  };
  document.body.classList.add('steps-resizing');
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
});

// A dragged-away column is fiddly to put back by hand.
el.stepsResize.addEventListener('dblclick', () => setStepsWidth(WIDTH_DEFAULT));

/**
 * What the status line says.
 *
 * The dot beside it carries the one thing that must never be ambiguous - grey
 * is not recording - so the words are free to say something useful. They used
 * to say "Idle", which was true, permanent, and therefore unread: the only
 * states that make it say anything else also hide this toolbar behind the
 * recording strip.
 *
 * Open a recording and it names it instead. The count is the one the strip
 * shows, not the number of rows: a heading is not a step, and two numbers for
 * the same recording would be worse than one uninteresting word.
 */
function paintStatus() {
  if (state === 'recording') { el.status.textContent = tr('state.recording'); return; }
  if (state === 'paused') { el.status.textContent = tr('state.paused'); return; }

  const recorded = BsrSections.countSteps(steps);
  if (!openDir || !recorded) { el.status.textContent = tr('state.idle'); return; }

  const count = tr('count.steps', { count: recorded });
  const name = (el.sessionName.value || '').trim();
  el.status.textContent = name ? `${count} · ${name}` : count;
}

/**
 * Whether there is a recording to carry on.
 *
 * Only when one is open, has something in it, and nothing is recording. An
 * empty recording is a Start, not a Continue, and offering both would be two
 * buttons for one act.
 */
function paintContinue() {
  // Nothing open and nothing recording: the home screen. The steps column has
  // nothing to list there, and used to spend a third of the window saying so.
  // The rail is not left behind either - a fold with "0" beside it is the same
  // nothing, smaller.
  const nothingOpen = state === 'idle' && !openDir && steps.length === 0;
  document.body.classList.toggle('nothing-open', nothingOpen);
  // "Untitled recording" over an empty window read as being inside one.
  el.sessionName.placeholder = nothingOpen ? tr('recording.noneOpen') : tr('recording.untitled');
  el.sessionName.disabled = nothingOpen;

  el.continueBtn.hidden = !(state === 'idle' && openDir && steps.length > 0);
  // Something open, and nothing recording: the only time there is a recording
  // to put away. Mid-recording the window is the strip, and closing would pull
  // the recording out from under the engine.
  el.closeBtn.hidden = !(state === 'idle' && openDir);
}

/**
 * The recorded step before row i - skipping notes and headings, which name no
 * window - for deciding what a row can leave unsaid.
 */
function recordedBefore(i) {
  for (let j = i - 1; j >= 0; j--) {
    const p = steps[j];
    if (BsrSections.isStep(p)) return p;
  }
  return null;
}

/** Whether row i is in a different application from the recorded step before it. */
function appChangedAt(i) {
  const s = steps[i];
  const prev = recordedBefore(i);
  if (!prev) return true;
  return BsrAppName.friendly(s.window?.process, s.window?.product)
      !== BsrAppName.friendly(prev.window?.process, prev.window?.product);
}

function renderList() {
  paintContinue();
  paintStatus();
  // The number the circles count up to, so the header and the last row agree.
  // Notes and headings are rows, not steps.
  el.count.textContent = String(BsrSections.countSteps(steps));
  // Adding a note to nothing, or checking nothing, are not actions.
  // + Add stays live on an empty recording: the first thing in one can be a
  // photograph or a written step, and there is nothing to add them after.

  const recorded = BsrSections.countSteps(steps);
  el.cCount.textContent = tr('count.steps', { count: recorded });
  el.empty.hidden = steps.length > 0;
  el.railCount.textContent = String(steps.length);
  el.list.replaceChildren();

  const matching = matchingIds();

  // Offered where the recording changed application, which is usually - not
  // always - where the work changed phase.
  const suggested = new Map(
    BsrSections.suggestions(steps).map((x) => [x.index, x]));

  let number = 0;
  steps.forEach((s, i) => {
    if (suggested.has(i)) el.list.append(suggestionRow(suggested.get(i), i));

    const isSection = BsrSections.isSection(s);
    const isNote = s.action === 'note' || isSection;

    const li = document.createElement('li');
    li.className = 'step'
      + (matching.has(s.id) ? ' matched' : '')
      + (s.id === selectedId ? ' selected' : '')
      + (marked.has(s.id) ? ' marked' : '')
      + (s.excluded ? ' excluded' : '')
      + (isSection ? ' section' : isNote ? ' note' : '')
      + (isSection && !(s.text || '').trim() ? ' untitled' : '');
    li.dataset.id = s.id;
    li.dataset.index = String(i);
    li.draggable = true;

    const n = document.createElement('div');
    n.className = 'n';
    // Notes carry no number: they are asides, not steps the reader counts.
    n.textContent = isSection ? '§' : isNote ? '•' : String(++number);

    const label = document.createElement('div');
    label.className = 'label';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = isSection
      ? (s.text || '').trim() || tr('section.untitled')
      // A photograph with no caption yet shows the name its camera gave it,
      // which is the only thing distinguishing thirty of them in a list.
      : BsrAppName.rowTitle(s, recordedBefore(i), BsrI18n.getLocale())
        || (s.action === 'photo' ? s.source || tr('action.photo') : actionWord(s.action));

    const v = s.verify;
    const stale = v && (v.status === 'missing');
    if (stale) li.classList.add('stale');

    const sub = document.createElement('div');
    sub.className = 'sub';
    // A heading says nothing useful underneath itself - the marker and the
    // styling already say what it is, and the word only crowds a short name.
    // A note keeps its label, which distinguishes it from a recorded step.
    sub.textContent = isSection
      ? (s.excluded ? tr('step.excluded')
         : !(s.text || '').trim() ? tr('section.unnamed')
         : '')
      : isNote
      ? (s.excluded ? tr('note.excluded') : tr('note.label'))
      // The application only where it changes - a recording in one program
      // printed that program's name under every single row - and what was
      // done in a person's words rather than the engine's.
      : [appChangedAt(i) ? BsrAppName.friendly(s.window?.process, s.window?.product) : null,
         actionWord(s.action), s.excluded ? tr('step.excluded') : null]
          .filter(Boolean).join(' · ');

    if (v && !isNote) {
      const flag = document.createElement('span');
      flag.className = 'flag' + (v.status === 'match' ? ' ok' : '');
      flag.textContent = {
        missing: tr('verify.flagMissing'),
        match: '',
        appNotRunning: tr('verify.flagAppNotRunning'),
        inconclusive: tr('verify.flagInconclusive'),
        noTarget: '',
      }[v.status] || '';
      if (flag.textContent) sub.append(flag);
    }

    label.append(title, sub);
    li.append(n, label);
    li.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey) {
        // Toggle one step into the trimming selection.
        marked.has(s.id) ? marked.delete(s.id) : marked.add(s.id);
        renderList();
        return;
      }
      if (e.shiftKey && selectedId) {
        // Extend from the anchor, which is how every list in Windows behaves.
        const from = steps.findIndex((x) => x.id === selectedId);
        const to = i;
        marked = new Set(steps.slice(Math.min(from, to), Math.max(from, to) + 1)
                              .map((x) => x.id));
        renderList();
        return;
      }
      marked = new Set([s.id]);
      select(s.id);
    });
    attachDrag(li);
    el.list.append(li);
  });
}

async function select(id) {
  // Whatever was typed into the step being left is saved as that step's, before
  // the box is given to the next one.
  if (pendingText && pendingText.id !== id) flushText();
  selectedId = id;
  // A mark belongs to the step it is on; carrying a selection across to the
  // next step would leave the bar describing something not on screen.
  selectedMarkId = null;
  if (el.markBar) el.markBar.hidden = true;
  renderList();

  const step = steps.find((s) => s.id === id);
  if (!step) return;

  showPane('step');
  el.text.value = stepText(step);
  el.exclude.checked = !!step.excluded;

  const isSection = BsrSections.isSection(step);
  const isNote = step.action === 'note' || isSection;
  // A written step has no screenshot, so the tools that act on one are moot.
  for (const t of ['blur', 'crop', 'box', 'ellipse', 'arrow', 'highlight']) {
    el[t].hidden = isNote;
  }
  if (isNote && armedTool) armTool(armedTool);   // disarm: nothing to draw on

  paintStepLabels(step);
  el.indicator.style.display = 'none';
  el.indicator.replaceChildren();

  // Notes are handled before anything reads step geometry. A note has no
  // `point`, and reading it threw part-way through this function, which left
  // the PREVIOUS step's screenshot and details on screen.
  if (isNote) {
    el.shot.removeAttribute('src');
    return;
  }

  const url = await window.bsr.shotUrl(step.screenshot);
  // Cache-bust: a re-recorded step swaps the file behind the same <img>.
  // Query, not fragment: a fragment is not part of the cache key, so blurring
  // in place (same filename) would keep showing the unredacted image.
  const version = encodeURIComponent(`${step.rerecordedAt || ''}-${step.editedAt || ''}`);
  el.shot.src = url ? `${url}?v=${version}` : '';
  el.shot.onload = () => placeIndicator(step);
}

/** Updates interface labels without replacing the selected step or its edits. */
function paintStepLabels(step) {
  const isSection = BsrSections.isSection(step);
  const isNote = step.action === 'note' || isSection;
  el.text.placeholder = isSection ? tr('section.placeholder')
                      : isNote ? tr('note.placeholder') : '';
  if (isNote) {
    el.meta.textContent = isSection ? tr('section.meta') : tr('note.meta');
    return;
  }

  // Numbered as the list numbers it - notes and headings are rows, not steps,
  // so the row index put "Step 5" over the step the list calls 3 - and the
  // action in a person's words, not the engine's.
  const rowIndex = steps.indexOf(step);
  const stepNumber = steps.slice(0, rowIndex + 1).filter((s) => BsrSections.isStep(s)).length;
  el.meta.textContent = [
    tr('step.number', { number: stepNumber }),
    actionWord(step.action),
    step.window?.title ? `"${step.window.title}"` : null,
    step.point ? `${step.point.x}, ${step.point.y}` : null,
    step.monitor ? tr('step.scaling', { scale: Math.round(step.monitor.scale * 100) }) : null,
    step.rerecordedAt ? tr('step.rerecorded') : null,
    step.redacted ? tr('step.redacted') : null,
    step.verify ? verifyLabel(step.verify) : null,
  ].filter(Boolean).join('   ·   ');

}

/**
 * The screenshot covers the window rect in physical pixels; the click point is
 * in physical virtual-desktop pixels. Subtract the window origin to get the
 * offset inside the image, then scale by however much the <img> is displayed at.
 * Doing this in CSS pixels instead is what makes indicators drift on scaled displays.
 */
function verifyLabel(v) {
  const when = v.at ? new Date(v.at).toLocaleString(BsrI18n.getLocale()) : '';
  return {
    missing: tr('verify.missing', { when }),
    match: tr('verify.match', { when }),
    appNotRunning: tr('verify.appNotRunning'),
    inconclusive: tr('verify.inconclusive'),
    noTarget: null,
  }[v.status] || null;
}

/** How the click should be marked, as chosen in Settings. */
let markerOpts = { style: 'circle', bold: false, show: true };

/**
 * Where the marker belongs, as a percentage of the picture.
 *
 * A position the author dragged wins over the recorded one. The engine anchors
 * a typed step at the CENTRE of the focused control, because it has no way to
 * know where the caret is - so on a wide search box the marker lands in the
 * middle of the box rather than where the words went. That is a limitation to
 * be corrected by hand, not a defect in the engine.
 *
 * The same order as `markerPosition` in the exporter, so what is dragged here
 * is what the document shows.
 */
function markerPos(step) {
  // The same function the exporters use, so what is previewed is what is
  // produced - including the decision not to draw one at all.
  return BsrMarker.positionFor(step, markerOpts);
}


/**
 * Draws the marks a person has added to this step.
 *
 * The same SVG the exports use, at the picture's own size and scaled by CSS -
 * so what is on screen is what goes into the document, from one piece of code.
 * The alternative, drawing them here and again in each export, is how a preview
 * starts lying.
 */
function placeMarks(step) {
  const marks = (step && step.marks) || [];
  if (!marks.length || !el.shot.naturalWidth) {
    el.marks.replaceChildren();
    placeMarkHandles(null);
    return;
  }

  const svg = BsrAnnotate.svgAll(marks, el.shot.naturalWidth, el.shot.naturalHeight,
                                 { selected: selectedMarkId });
  // Parsed rather than assigned: innerHTML with text that came off somebody's
  // screen is how a window title gets to write elements. This produces nodes
  // and nothing else - scripts do not run, and an attribute that looked like a
  // handler would sit inertly on an element in a document that is never
  // executed.
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (root && root.nodeName !== 'parsererror') {
    el.marks.replaceChildren(document.importNode(root, true));
  } else {
    el.marks.replaceChildren();
  }

  placeMarkHandles(step);
}

/**
 * The ends of the selected mark, as dots to drag.
 *
 * Divs on their own layer rather than shapes in the SVG: the marks layer takes
 * no pointer events at all - that is what lets a drag which starts over a mark
 * still draw a new one - and making an exception for handles would mean
 * unpicking that. Positioned in percentages, like the marks themselves and like
 * the click indicator, so they land in the same place at any window size.
 */
function placeMarkHandles(step) {
  el.markHandles.replaceChildren();
  if (!step || !selectedMarkId || armedTool) return;

  const mark = (step.marks || []).find((m) => m.id === selectedMarkId);
  if (!mark) return;

  const SAYS = { from: tr('mark.dragTail'), to: tr('mark.dragPoint') };
  for (const handle of BsrAnnotate.handlesOf(mark)) {
    const dot = document.createElement('div');
    dot.className = `mark-handle h-${handle.key}`;
    dot.dataset.handle = handle.key;
    dot.title = SAYS[handle.key] || tr('mark.dragResize');
    dot.dataset.i18nTitle = 'renderer.' + ({ from: 'mark.dragTail', to: 'mark.dragPoint' }[handle.key] || 'mark.dragResize');
    dot.style.left = `${handle.x}%`;
    dot.style.top = `${handle.y}%`;
    el.markHandles.append(dot);
  }
}

function placeIndicator(step) {
  placeMarks(step);
  if (!el.shot.naturalWidth) return;
  const pos = markerPos(step);
  if (!pos) {
    // No marker for this step: hidden, turned off everywhere, or a picture
    // with none placed on it. The overlay has to be EMPTIED, not left showing
    // the last one drawn - selecting a step clears it first, so returning
    // early was harmless until something could take a marker away in place.
    el.indicator.replaceChildren();
    el.indicator.style.display = 'none';
    el.indicator.classList.remove('moved', 'movable');
    return;
  }

  // render(), not html(): a style attribute would be refused by the content
  // policy this window runs under, and the marker would sit at 0,0 unstyled.
  // The step's own angle over the shared options, so a turned arrow is drawn
  // turned - here and in every export, which read the same field.
  const opts = Number.isFinite(step.markerAngle)
    ? { ...markerOpts, angle: step.markerAngle }
    : markerOpts;
  el.indicator.replaceChildren(
    BsrMarker.render({ x: pos.x, y: pos.y }, opts, '#e5484d'));

  // An arrow gets a handle at its tail. The tip stays on what is being pointed
  // at, so turning it means swinging the other end - which is what a handle
  // there says without a word of explanation.
  if (opts.style === 'arrow') {
    const p = BsrMarker.plan({ x: pos.x, y: pos.y }, opts);
    const handle = document.createElement('div');
    handle.className = 'rotate-handle';
    handle.title = tr('mark.dragTurn');
    handle.dataset.i18nTitle = 'renderer.mark.dragTurn';
    // Percent for the tip, pixels for the offset out to the tail.
    handle.style.left = `calc(${pos.x}% + ${Math.round(p.tailX - p.tipX)}px)`;
    handle.style.top = `calc(${pos.y}% + ${Math.round(p.tailY - p.tipY)}px)`;
    el.indicator.append(handle);
  }
  el.indicator.classList.toggle('moved', pos.moved);
  // Grabbable only when no drawing tool is armed, so one drag cannot mean two
  // things depending on where it started.
  el.indicator.classList.toggle('movable', !armedTool);
  el.indicator.style.display = 'block';
}

// ---- actions ----------------------------------------------------------------


// ---- shortcuts -----------------------------------------------------------------
// The two global ones are rebindable, because a chord that is perfect on one
// machine is already taken on another. A rebind has to reach three places: the
// registration, the stored setting, and the capture engine, which suppresses
// them so pressing stop is not recorded as the final step.

function keycaps(accelerator) {
  const frag = document.createDocumentFragment();
  for (const part of String(accelerator || '').split('+').filter(Boolean)) {
    const k = document.createElement('kbd');
    k.textContent = { Control: 'Ctrl', Super: 'Win' }[part] || part;
    frag.append(k);
  }
  return frag;
}

function paintShortcuts(state) {
  el.kPause.replaceChildren(keycaps(state.pause));
  el.kStop.replaceChildren(keycaps(state.stop));

  // A chord that failed to register is one another application owns. Saying so
  // beats leaving the user with a shortcut that silently does nothing.
  for (const [node, active] of [[el.kPause, state.pauseActive],
                                [el.kStop, state.stopActive]]) {
    if (!active) {
      const warn = document.createElement('span');
      warn.textContent = tr('shortcut.inUse');
      warn.style.color = 'var(--rec)';
      node.append(warn);
    }
  }

  el.hotkeyHint.replaceChildren(keycaps(state.pause));
  // "start/pause", because the same key does both depending on whether
  // anything is recording - and the start half is the one nobody knew about.
  el.hotkeyHint.append(tr('shortcut.startPause'));
  const sep = document.createElement('span');
  sep.className = 'sep';
  sep.textContent = '\u00b7';
  el.hotkeyHint.append(sep, keycaps(state.stop), tr('shortcut.stop'));
}

async function refreshShortcuts() {
  paintShortcuts(await window.bsr.getShortcuts());
}

// Which key deletes the selected steps: 'either', 'delete' or 'backspace'.
// Either by default, because many keyboards have no Delete key within reach.
let deleteKey = 'either';

function paintDeleteKey(v) {
  deleteKey = ['either', 'delete', 'backspace'].includes(v && v.deleteKey) ? v.deleteKey : 'either';
  el.kDelete.value = deleteKey;
}

/**
 * Whether this key press means "delete the selection".
 *
 * Never with a modifier held: Ctrl+Backspace and friends mean something else
 * everywhere, and are not somebody reaching for Delete.
 */
function isDeleteKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (e.key === 'Delete') return deleteKey !== 'backspace';
  if (e.key === 'Backspace') return deleteKey !== 'delete';
  return false;
}

/** What the right-click menu shows beside Delete. */
function deleteKeyLabel() {
  return deleteKey === 'backspace' ? 'Backspace' : 'Del';
}

// Read at start-up, not only when a dialog opens: the key has to work from the
// first press.
window.bsr.getSettings().then(paintDeleteKey).catch(() => {});

el.kDelete.addEventListener('change', async () => {
  paintDeleteKey(await window.bsr.setSettings({ deleteKey: el.kDelete.value }));
});

el.shortcutsBtn.addEventListener('click', async () => {
  await refreshShortcuts();
  paintDeleteKey(await window.bsr.getSettings());
  el.kError.hidden = true;
  el.keysDlg.showModal();
});

el.kClose.addEventListener('click', () => el.keysDlg.close());

el.kReset.addEventListener('click', async () => {
  await window.bsr.setShortcut('pause', '');
  const r = await window.bsr.setShortcut('stop', '');
  if (r.state) paintShortcuts(r.state);
  paintDeleteKey(await window.bsr.setSettings({ deleteKey: 'either' }));
  el.kError.hidden = true;
});

let listeningFor = null;

/** Stops listening, whatever the reason, and puts the global hotkeys back. */
async function stopListening() {
  if (!listeningFor) return;
  const { row, btn } = listeningFor;
  row.classList.remove('listening');
  btn.textContent = BsrI18n.t('ui.common.change');
  listeningFor = null;
  await window.bsr.captureKeys(false);
  await refreshShortcuts();
}

for (const btn of document.querySelectorAll('.k-set')) {
  btn.addEventListener('click', async () => {
    const row = btn.closest('.keyrow');
    listeningFor = { which: btn.dataset.which, row, btn, label: btn.textContent };
    row.classList.add('listening');
    btn.textContent = tr('shortcut.pressKeys');
    row.querySelector('.k-keys').textContent = tr('shortcut.combination');
    el.kError.hidden = true;
    // The application's own hotkeys are taken at the operating system, ahead
    // of this window - so until they are released, the chord being replaced
    // cannot be typed into the box that replaces it.
    await window.bsr.captureKeys(true);
  });
}

// However the dialog is dismissed - Done, Escape, or the window - the hotkeys
// have to come back. Listening is the only state in this application that is
// unsafe to leave behind.
el.keysDlg.addEventListener('close', () => { stopListening(); });

// Captured at the window, ahead of the app's own key handling, so binding to
// something like Ctrl+Z does not also undo an edit on the way past.
window.addEventListener('keydown', async (e) => {
  if (!listeningFor) return;
  e.preventDefault();
  e.stopPropagation();

  if (e.key === 'Escape') { await stopListening(); return; }

  const chosen = acceleratorFrom(e);
  if (chosen === null) return;       // a lone modifier: keep waiting

  // A key that cannot be part of a global hotkey used to be indistinguishable
  // from one that never arrived: the row went on saying "Press keys..." with
  // no reason given, which reads as the dialog being broken.
  if (chosen.error) {
    el.kError.textContent = chosen.error;
    el.kError.hidden = false;
    return;                          // still listening: try another one
  }

  const { which } = listeningFor;
  const accelerator = chosen.accelerator;
  await stopListening();

  const r = await window.bsr.setShortcut(which, accelerator);
  if (!r.ok) {
    el.kError.textContent = r.error;
    el.kError.hidden = false;
    await refreshShortcuts();
    return;
  }
  el.kError.hidden = true;
  paintShortcuts(r.state);
}, true);

/** Arrow and navigation keys, as the operating system names them. */
const NAMED_KEYS = {
  ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown',
  Insert: 'Insert', Delete: 'Delete', Backspace: 'Backspace',
  Tab: 'Tab', Enter: 'Enter',
};

/**
 * Mirrors the rule in the main process: a bare letter would swallow that key
 * across the whole machine, so a modifier is required unless it is a function key.
 */
function acceleratorFrom(e) {
  // Null means "keep waiting"; an { error } means "that one cannot be used,
  // and here is why". The two used to be the same answer.
  if (['Control', 'Alt', 'Shift', 'Meta', 'OS'].includes(e.key)) return null;

  const mods = [];
  if (e.ctrlKey) mods.push('Control');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');

  let main = '';
  if (/^F\d{1,2}$/.test(e.key)) main = e.key;
  else if (e.key === ' ' || e.code === 'Space') main = 'Space';
  else if (NAMED_KEYS[e.key]) main = NAMED_KEYS[e.key];
  else if (e.key.length === 1) main = e.key.toUpperCase();
  else return { error: tr('shortcut.unsupported', { key: e.key }) };

  if (!mods.length && !/^F\d{1,2}$/.test(main)) {
    return { error: tr('shortcut.modifierRequired') };
  }
  return { accelerator: [...mods, main].join('+') };
}

window.bsr.onHotkeys(paintShortcuts);

// ---- advisory notices ----------------------------------------------------------
// Shown after a recording ends, dismissed by the user, and never modal.

/**
 * The strip under the toolbar.
 *
 * `settings` decides whether the link to Settings comes with it. The strip was
 * written for one message - the one about screenshot size, which is only
 * actionable in Settings - and offering that link beside "Replaced 3
 * occurrences" points the reader at a page that has nothing to do with what
 * just happened.
 */
let currentNotice = null;

function showNotice(message, { settings = false, actions = [] } = {}) {
  // Keep translated messages as functions so the visible notice can follow a
  // language change while retaining its actions and captured paths/counts.
  currentNotice = { message, settings, actions };
  paintNotice();
  el.notice.hidden = false;
}

function paintNotice() {
  if (!currentNotice) return;
  const { message, settings, actions } = currentNotice;
  el.noticeText.textContent = typeof message === 'function' ? message() : message;
  el.noticeSettings.hidden = !settings;
  // Buttons for the obvious next move - Undo, Open, Show in folder - so a notice
  // that reports something can also offer what to do about it. Replaced on
  // every call, so an old notice's buttons never sit under a new message.
  el.noticeActions.replaceChildren();
  for (const a of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = typeof a.label === 'function' ? a.label() : a.label;
    b.addEventListener('click', () => { el.notice.hidden = true; a.run(); });
    el.noticeActions.append(b);
  }
}

// The engine's notices are about capture settings, which is where the link
// earns its place.
window.bsr.onNotice(({ message }) => showNotice(() => message, { settings: true }));

el.noticeClose.addEventListener('click', () => { el.notice.hidden = true; });

el.noticeSettings.addEventListener('click', () => {
  el.notice.hidden = true;
  // The notice this link belongs to is about screenshot size, so it opens on
  // the tab that can do something about it rather than wherever you were last.
  openSettings('screenshots');
});

// ---- elapsed time --------------------------------------------------------------
// In the strip rather than the header: while recording, the strip is the only
// part of this window on screen.

let recordingStarted = null;
let elapsedTimer = null;
// When the recording was paused, or null. The strip's clock went on counting
// through a pause, so a recording paused for a coffee said it had been running
// for twenty minutes.
let pausedAt = null;
// What the recording is limited to, as the setup dialog named it.
let recordingScope = '';

function stopElapsed() {
  clearInterval(elapsedTimer);
  elapsedTimer = null;
  recordingStarted = null;
  pausedAt = null;
  el.cElapsed.textContent = '';
}

function freezeElapsed() {
  if (recordingStarted && !pausedAt) pausedAt = Date.now();
}

function thawElapsed() {
  if (!recordingStarted || !pausedAt) return;
  // The start moves later by as long as the pause lasted.
  recordingStarted += Date.now() - pausedAt;
  pausedAt = null;
}

function startElapsed() {
  recordingStarted = Date.now();
  clearInterval(elapsedTimer);
  const tick = () => {
    if (!recordingStarted) return;
    const secs = Math.floor(((pausedAt || Date.now()) - recordingStarted) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    el.cElapsed.textContent = mm + ':' + ss;
  };
  tick();
  elapsedTimer = setInterval(tick, 1000);
}

// ---- setting out ---------------------------------------------------------------
// What a recording is FOR is decided before it starts, not at export. It changes
// how the steps are worded on the way out, and which template they land in — and
// the person pressing record already knows which of those they are making.

function purposeChosen() {
  const picked = document.querySelector('input[name=purpose]:checked');
  return picked ? picked.value : 'sop';
}

function syncPurpose() {
  // A template only means something for a procedure.
  el.suTemplateField.hidden = purposeChosen() !== 'sop';
}

for (const radio of document.querySelectorAll('input[name=purpose]')) {
  radio.addEventListener('change', syncPurpose);
}

el.suOpenTemplates.addEventListener('click', () => window.bsr.revealTemplates());

async function openSetup() {
  el.suName.value = '';

  const { templates } = await window.bsr.listTemplates();
  el.suTemplate.replaceChildren();
  for (const t of templates) {
    const opt = document.createElement('option');
    opt.value = t.path;
    opt.textContent = t.origin === 'user' ? `${t.name} (${t.kind})` : t.name;
    el.suTemplate.append(opt);
  }
  if (!templates.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = tr('template.none');
    opt.dataset.i18n = 'renderer.template.none';
    el.suTemplate.append(opt);
  }

  // Scope, chosen here rather than in a separate dialog beforehand.
  el.suScope.replaceChildren();
  const everything = document.createElement('option');
  everything.value = '';
  everything.textContent = tr('scope.screen');
  everything.dataset.i18n = 'renderer.scope.screen';
  el.suScope.append(everything);

  const r = await window.bsr.listWindows();
  const seen = new Set();
  for (const w of (r.ok ? r.windows : [])) {
    if (seen.has(w.pid)) continue;
    seen.add(w.pid);
    const opt = document.createElement('option');
    opt.value = String(w.pid);
    opt.dataset.scopeLabel = `${w.process} — ${w.title}`;
    opt.dataset.process = w.process;
    opt.dataset.windowTitle = w.title;
    opt.textContent = tr('scope.only', { process: w.process, title: w.title });
    el.suScope.append(opt);
  }

  // Start from the Capture choice already made in the toolbar. The dialog used
  // to start on "Everything on screen" whatever the toolbar said, and send that
  // - so choosing one program and pressing New recording recorded every program,
  // mail and chat included, under a button still reading "Capture: <that one>".
  const chosen = scopeChoice.pids.length ? String(scopeChoice.pids[0]) : '';
  const available = [...el.suScope.options].some((o) => o.value === chosen);
  el.suScope.value = available ? chosen : '';
  if (chosen && !available) {
    // Not widened silently: the program is gone, so say what that means here.
    const name = scopeChoice.label;
    showNotice(() => tr('scope.unavailable', { name: scopeLabel(name) }));
  }

  syncPurpose();
  el.setupDlg.showModal();
  el.suName.focus();
}

el.record.addEventListener('click', openSetup);
el.suCancel.addEventListener('click', () => el.setupDlg.close());

el.suGo.addEventListener('click', async () => {
  const purpose = purposeChosen();
  const pid = el.suScope.value;
  const intent = {
    name: el.suName.value.trim(),
    purpose,
    templatePath: purpose === 'sop' ? el.suTemplate.value : '',
    scopePids: pid ? [Number(pid)] : [],
    scopeLabel: pid
      ? el.suScope.selectedOptions[0].dataset.scopeLabel
      : 'Everything',
  };
  el.setupDlg.close();

  const r = await window.bsr.startRecording(intent);
  if (!r.ok) { showNotice(() => r.error); return; }
  recordingBegan(r);
});

/**
 * What the window shows once a recording is under way.
 *
 * Shared with the hotkey, which starts one without this dialog ever opening.
 * Two copies of this would drift, and the half that drifted would leave the
 * window claiming to be idle while the engine was recording.
 */
function recordingBegan(r) {
  // Carrying on keeps what is already recorded; starting clears it. This is the
  // whole difference in the window, and getting it the wrong way round would
  // empty the list in front of somebody who asked to add to it.
  if (!r.resumed) {
    steps = [];
    selectedId = null;
    marked.clear();
  }
  el.sessionName.value = r.name || '';
  el.scopeBtn.textContent = tr('scope.capture', { scope: scopeLabel(r.scope) });
  recordingScope = r.scope || '';
  el.notice.hidden = true;
  el.finished.hidden = true;
  if (!r.resumed) el.expTitle.value = '';
  // Starting a recording while a step was open left the PREVIOUS recording's
  // screenshot and details sitting in the pane, under a step list that had
  // just been emptied.
  showPane('library');
  renderList();
  setState('recording');
  startElapsed();
}

/**
 * Adds to the recording that is open instead of starting another.
 *
 * No setup dialog: its purpose, template and name were settled when it was
 * first started, and asking again would invite answers that contradict what is
 * already in the folder.
 */
el.continueBtn.addEventListener('click', async () => {
  const r = await window.bsr.continueRecording();
  if (!r.ok) { showNotice(() => r.error); return; }
  recordingBegan(r);
});

/**
 * Pause, or resume. Plain functions rather than buttons, because the only
 * controls for either are on the recording strip and a button is a poor place
 * to keep behaviour: the strip's Pause used to work by clicking a hidden
 * toolbar button, which was disabled whenever the window thought it was idle.
 * That is exactly how the strip's Stop came to do nothing at all.
 */
async function pauseOrResume() {
  // Nothing to pause. The guard used to be implicit and is now missing: the
  // strip's Pause worked by clicking the toolbar's, which was disabled while
  // idle, and removing that button removed the check with it. Without this, a
  // press while idle paints a Paused window with nothing recording - and Start,
  // Recordings and Capture are all disabled in that state, so there is no way
  // out of it but Stop.
  if (state === 'idle') return;

  if (state === 'paused') { await window.bsr.resumeRecording(); setState('recording'); }
  else { await window.bsr.pauseRecording(); setState('paused'); }
}

async function stopRecording() {
  await window.bsr.stopRecording();
  recordingFinished();
}

/**
 * What the window does once a recording has stopped, however it was stopped.
 *
 * One function because there are two ways to stop - the strip and the hotkey -
 * and the hotkey used to skip half of this: it went idle without refreshing the
 * library, so the recording just made was missing from the list.
 */
function recordingFinished() {
  setState('idle');
  renderLibrary();
  showFinished();
  if (!steps.length) offerDiscard();
}

/**
 * Stopping with nothing recorded.
 *
 * The strip used to go quiet: no Saved bar, because there was nothing to count,
 * and an empty recording left behind in the list. The usual cause is the scope -
 * clicking in a different program from the one the recording was limited to -
 * so it is named.
 */
function offerDiscard() {
  const only = recordingScope && recordingScope !== 'Everything' ? recordingScope : '';
  showNotice(() => only
    ? tr('recording.nothingInScope', { scope: only })
    : tr('recording.nothing'), {
    actions: [{ label: () => tr('recording.discard'), run: discardEmpty }],
  });
}

async function discardEmpty() {
  const r = await window.bsr.discardRecording();
  if (!r || !r.ok) { showNotice(() => (r && r.error) || tr('recording.keptEmpty')); return; }
  forgetOpen();
  await showLibrary();
}

/**
 * Says the recording is kept, and offers the next move.
 *
 * Everything was on disk before this appears - it is not a save. It is the
 * confirmation that stopping kept the work, which a line in the footer never
 * managed to be.
 */
function showFinished() {
  const n = BsrSections.countSteps(steps);
  if (!n) { el.finished.hidden = true; return; }
  const name = (el.sessionName.value || '').trim();
  const count = tr('count.steps', { count: n });
  el.finishedText.textContent = name ? tr('saved.named', { name, count }) : tr('saved.unnamed', { count });
  // The notice bar is left as it is. It is where everything meant for after a
  // recording goes - a program that could not be seen, a step that failed, the
  // size of the screenshots - because the strip has no room for it. Hiding it
  // here hid all of that at the one moment it was meant to be read.
  el.finished.hidden = false;
}

/**
 * Puts the open recording away and goes back to the list.
 *
 * Nothing is deleted and nothing is written: this ends the window's hold on the
 * recording, which is what "I can't start a new recording" was really about.
 */
async function closeRecording() {
  if (state !== 'idle') return;
  const r = await window.bsr.closeSession();
  if (r && r.ok === false) { if (r.error) showNotice(() => r.error); return; }
  forgetOpen();
  await showLibrary();
}

/** The window's side of having nothing open. */
function forgetOpen() {
  steps = [];
  selectedId = null;
  marked.clear();
  openDir = null;
  el.sessionName.value = '';
  // The export title is only filled in when it is empty, so the last
  // recording's title would otherwise be offered for the next one.
  el.expTitle.value = '';
  el.finished.hidden = true;
  renderList();
}

el.closeBtn.addEventListener('click', closeRecording);
el.finishedEdit.addEventListener('click', () => { el.finished.hidden = true; });
el.finishedExport.addEventListener('click', () => { el.finished.hidden = true; openExport(); });
el.finishedNew.addEventListener('click', () => { el.finished.hidden = true; openSetup(); });

async function openFromDisk() {
  const r = await window.bsr.openSession();
  if (!r.ok) { if (r.error) showNotice(() => r.error); return; }
  // The same as opening it from the list. This had its own copy, which had
  // fallen behind: the name box kept the previous recording's name, ticked
  // steps from that one stayed counted, and nothing was selected, so the
  // recording opened onto the library rather than its first step.
  await showOpened(r);
  renderLibrary();
}

async function deleteSelection() {
  const ids = marked.size ? [...marked] : (selectedId ? [selectedId] : []);
  if (!ids.length) return;
  // Where the first of them was, so the row that takes its place is selected.
  const at = Math.min(...ids.map((id) => steps.findIndex((s) => s.id === id)).filter((i) => i >= 0));

  // One call, so the whole selection is a single undoable action.
  const r = await window.bsr.removeSteps(ids);
  if (!r.ok) return;

  steps = r.steps;
  marked.clear();
  renderList();
  renderLibrary();

  // Stay where the work is. Deleting used to clear the selection and switch to
  // the library, so the next arrow key started again from the top, and nothing
  // said what had gone or that Ctrl+Z would bring it back.
  const next = steps.length
    ? steps[Math.min(Number.isFinite(at) ? at : 0, steps.length - 1)]
    : null;
  if (next) {
    await select(next.id);
  } else {
    selectedId = null;
    showPane('library');
  }

  const n = r.removed || ids.length;
  showNotice(() => tr('step.deleted', { count: n }), {
    actions: [{ label: () => tr('history.undo'), run: () => undoOnce() }],
  });
}



// ---- keyboard ------------------------------------------------------------------
// Editing forty steps with the mouse alone is the difference between a tool
// people use and one they abandon halfway through a recording.

document.addEventListener('keydown', async (e) => {
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

  // A modal is a modal: undoing behind Settings or Export changes the recording
  // where the user cannot see it happen.
  if (document.querySelector('dialog[open]')) return;

  // Ctrl+F wherever you are, including inside the find fields themselves, so
  // pressing it twice re-selects the query rather than doing nothing.
  // Ctrl+B, which is what every editor uses for the side panel.
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    collapseSteps(!stepsCollapsed);
    return;
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    openFind();
    return;
  }

  if (e.key === 'Escape' && !el.findBar.hidden) {
    e.preventDefault();
    closeFind();
    return;
  }

  // Ctrl+Shift+Z as well as Ctrl+Y: both are redo depending on where somebody
  // learned the habit, and there is no reason to have an opinion about it.
  const isUndo = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z';
  const isRedo = (e.ctrlKey || e.metaKey)
    && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'));

  if ((isUndo || isRedo) && !typing) {
    e.preventDefault();
    await (isRedo ? redoOnce() : undoOnce());
    return;
  }

  if (typing) return;

  // A selected mark takes Delete first. Without this the key would delete the
  // STEP while the window is showing a bar about one arrow on it, which is a
  // long way from what was meant and expensive to be wrong about.
  if (isDeleteKey(e) && selectedMarkId && selectedMark()) {
    e.preventDefault();
    deleteMark(selectedMarkId);
    return;
  }
  if (isDeleteKey(e)) { e.preventDefault(); deleteSelection(); return; }
  if (e.key === 'Escape' && selectedMarkId) { selectMark(null); return; }

  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!steps.length) return;
    const at = steps.findIndex((s) => s.id === selectedId);
    const next = e.key === 'ArrowDown'
      ? Math.min(steps.length - 1, at + 1)
      : Math.max(0, at <= 0 ? 0 : at - 1);
    marked = new Set([steps[next].id]);
    select(steps[next].id);
    document.querySelector('.step.selected')?.scrollIntoView({ block: 'nearest' });
  }
});

let saveTimer = null;
// The wording typed and not yet saved, with the step it was typed INTO.
//
// The save used to remember the step at the keystroke but read the box when the
// timer fired, 300ms later. Click another row inside that window and select()
// had already put the other step's wording in the box - so the step that was
// edited was saved with the words of the step that was clicked. Quietly, and to
// disk. Both halves are captured together now, at the keystroke.
let pendingText = null;

async function flushText() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const pending = pendingText;
  pendingText = null;            // taken before any await, so it is saved once
  if (!pending) return;
  const step = steps.find((s) => s.id === pending.id);
  if (!step) return;
  step.text = pending.text;
  step.textEdited = true;
  await window.bsr.updateStep(pending.id, { text: pending.text });
  renderList();
}

el.text.addEventListener('input', () => {
  if (!selectedId) return;
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  clearTimeout(saveTimer);
  if (el.text.value === stepText(step)) {
    pendingText = null;
    saveTimer = null;
    return;
  }
  pendingText = { id: selectedId, text: el.text.value };
  // Debounced: every keystroke would otherwise rewrite session.json.
  saveTimer = setTimeout(flushText, 300);
});
// Leaving the box is the end of the edit: nothing waits on a timer after that.
el.text.addEventListener('blur', () => { flushText(); });

// ---- events from the capture engine ----------------------------------------

window.bsr.onStep(({ replaced, index, step }) => {
  if (replaced) steps[index] = step; else steps.push(step);
  renderList();

  // Follow the newest step unless the user is reading an older one.
  if (!selectedId || replaced) select(step.id);
  else el.list.lastElementChild?.scrollIntoView({ block: 'nearest' });
});

// There is no Save button by design: every step is flushed to disk as it is
// recorded. This bar exists so that is visible rather than merely true.
function savedState(count, dir) {
  openDir = dir;
  el.reveal.disabled = false;
  repaintSaveState = () => paintSavedState(count, dir);
  paintSavedState(count, dir);
}

/** Draw a saved footer without changing which recording is open. */
function paintSavedState(count, dir) {
  el.saveState.replaceChildren();
  const tick = document.createElement('span');
  tick.className = 'ok';
  tick.textContent = tr('saved.label');
  const rest = document.createElement('span');
  rest.textContent = ` · ${tr('count.steps', { count })} · `;
  const path = document.createElement('span');
  path.className = 'path';
  path.textContent = dir;
  el.saveState.append(tick, rest, path);
}

// Preserve the current footer's meaning when translating the page. A saved
// path stays a saved path; an in-progress export remains an export.
let repaintSaveState = null;
function showSaveMessage(message) {
  repaintSaveState = () => { el.saveState.textContent = message(); };
  repaintSaveState();
}

window.bsr.onSaved(({ dir, count }) => savedState(count, dir));

el.reveal.addEventListener('click', () => window.bsr.revealSession());

window.bsr.onError((m) => {
  // The code and the engine's own words go to the console here and to the log in
  // main. The window used to show them in a blocking box - "Capture engine error
  // (HOOK_FAILED): ..." - which named nothing a person could do anything about.
  console.error('[capture]', m);
  if (state !== 'idle') recordingFinished();
  else setState('idle');
  showNotice(() => tr('error.capture'));
});

/**
 * The capture engine has gone.
 *
 * After an ordinary Stop that is expected, and nothing needs saying. Under a
 * live recording it is the recording cutting out - antivirus, a crash - and the
 * window used to go quietly idle, indistinguishable from a Stop nobody pressed,
 * with no word on whether anything was kept.
 */
window.bsr.onExit((m = {}) => {
  if (!m.duringRecording) { setState('idle'); return; }
  recordingFinished();
  const n = m.steps || 0;
  showNotice(() => tr('recording.unexpectedStop', { after: n ? tr('recording.stoppedAfter', { count: n }) : '' }));
});

/**
 * The program in front is one the recorder cannot see, because it is running as
 * administrator and the recorder is not. Its clicks are not arriving at all.
 *
 * Said on the strip while it lasts - the only thing on screen during a recording
 * - and in the notice bar, which is hidden while the strip is up and so is there
 * to read afterwards, when somebody opens the recording and wonders where the
 * steps went.
 */
let blockedState = null;
function paintBlocked(m, { notice = true } = {}) {
  blockedState = m;
  const shut = Boolean(m && m.blocked);
  el.compactBar.classList.toggle('blocked', shut);
  el.cBlocked.hidden = !shut;
  if (!shut) {
    el.cBlocked.textContent = '';
    el.cBlocked.title = '';
    return;
  }

  // The filename, because a program running as administrator will not tell a
  // lesser one its product name.
  const program = BsrAppName.friendly(m.process, '');
  const name = program || tr('blocked.program');
  el.cBlocked.textContent = tr('blocked.label', { name });
  el.cBlocked.title = tr('blocked.tooltip', { name });
  if (notice) showNotice(() => tr('blocked.notice', { name: program || tr('blocked.program') }));
}

window.bsr.onBlocked(paintBlocked);

// A recording that nobody named has just named itself, on stopping. Shown in
// the box it would have been typed into, so it is a name the person can see and
// change rather than one that only exists on disk.
window.bsr.onRenamed(({ name }) => { el.sessionName.value = name || ''; paintStatus(); });
window.bsr.onLog((m) => console.log('[capture]', m.level, m.message));

// ---- re-record ----------------------------------------------------------------
// Guides rot: one dialog changes and a forty-step SOP is quietly wrong. This
// refreshes a single step in place, keeping every other step and the user's
// own wording.

/** Re-records the selected step in place. Reached from a step's menu. */
async function rerecordSelected() {
  if (!selectedId) return;
  const step = steps.find((s) => s.id === selectedId);
  // The number the list shows it by, not its row: notes and headings are rows.
  const rowIndex = steps.indexOf(step);
  el.armingN.textContent = String(
    steps.slice(0, rowIndex + 1).filter((s) => BsrSections.isStep(s)).length);
  el.arming.hidden = false;

  const r = await window.bsr.rerecordStep(selectedId);
  el.arming.hidden = true;

  if (r && r.cancelled) return;
  if (!r || !r.ok) { showNotice(() => (r && r.error) || tr('error.rerecord')); return; }
}

// Cancel used to hide the overlay and nothing else: the window stayed
// minimised, the recorder went on waiting for up to two minutes, and the next
// click anywhere quietly replaced the step. It ends the wait now.
el.armingCancel.addEventListener('click', () => {
  el.arming.hidden = true;
  window.bsr.cancelRerecord();
});

window.bsr.onReplaced(({ index, step, notice }) => {
  steps[index] = step;
  renderList();
  if (selectedId === step.id) select(step.id);
  // What came across and what did not, with the way back.
  if (notice) showNotice(notice, { actions: [{ label: 'Undo', run: () => undoOnce() }] });
});

/**
 * Gives a step a new picture, from a file or the clipboard. For a screenshot
 * that has gone out of date when the program is not here to re-record.
 */
async function replacePicture(id, from) {
  const r = await window.bsr.replaceImage(id, from);
  if (!r || r.cancelled) return;
  if (!r.ok) { showNotice(r.error || 'The picture could not be replaced.'); return; }
  const i = steps.findIndex((s) => s.id === id);
  if (i !== -1 && r.step) steps[i] = r.step;
  renderList();
  await select(id);
  showNotice(r.notice || 'Picture replaced.', { actions: [{ label: 'Undo', run: () => undoOnce() }] });
}




// ---- staleness ----------------------------------------------------------------
// Creating a guide is a one-off; keeping it true is the work. Every step already
// carries the automation id of what was clicked, so the running application can
// be asked whether those controls are still there.

/**
 * Checks the open recording against the applications running right now.
 *
 * Reached from the Recordings menu. It had a permanent button for something
 * done once in a blue moon, which also needed the application it describes to
 * be running at that moment - so most of the time the button was there to be
 * unusable.
 */
async function checkRecording() {
  if (!steps.length) { showNotice(() => tr('error.openFirst')); return; }

  showSaveMessage(() => tr('verify.checking'));
  try {
    const r = await window.bsr.verifySession();
    if (!r.ok) {
      // Or the status line reads "Checking..." for the rest of the session.
      showSaveMessage(() => '');
      showNotice(() => r.error);
      return;
    }

    steps = r.steps;
    renderList();

    showSaveMessage(() => {
      const tally = r.tally || {};
      const stale = tally.missing || 0;
      const notRunning = tally.appNotRunning || 0;
      const parts = [stale
        ? tr('verify.staleCount', { count: stale, checked: r.checked })
        : tr('verify.matchCount', { count: r.checked })];
      if (notRunning) parts.push(tr('verify.uncheckedCount', { count: notRunning }));
      return parts.join(' · ') + (stale ? tr('verify.rerecordHint') : '');
    });
  } finally {
    // The status line carries the answer, so there is nothing to put back.
  }
}

// ---- library ------------------------------------------------------------------
// The empty state used to say "select a step" over nothing at all. Opening onto
// your own recordings is the difference between an app and a blank window.

/** The recording currently open, so the library can point at it. */
let openDir = null;

/**
 * Which of the two things the right-hand pane is showing.
 *
 * It has always had two states and, until now, no way out of one of them.
 * Opening a recording replaced the library with a step, and after a search
 * that meant the results were gone as well - the one case where getting back
 * matters most, because the query is the work.
 *
 * The single owner of both flags, so the two cannot end up both hidden, and
 * of the button, which greys out when it would do nothing.
 */
// Which half of the right-hand pane is showing. It used to be written into two
// elements and read back from neither, so anything that needed to know had to
// ask an element whether it was hidden.
let showingLibrary = true;
const atHome = () => showingLibrary;

function showPane(which) {
  const home = which === 'library';
  showingLibrary = home;
  el.detailEmpty.hidden = !home;
  el.detailBody.hidden = home;
}

/**
 * Back to the recordings.
 *
 * The recording stays open and the selected step stays selected - this shows
 * the library, it does not close anything. So the step list is the way back
 * in: the row you were on is still highlighted, and clicking it returns you.
 *
 * The query is deliberately left in the box and re-run, because arriving back
 * at "Recent recordings" after searching for something is the same dead end
 * from the other direction.
 */
async function showLibrary() {
  showPane('library');
  await renderLibrary();
}

el.recordings.addEventListener('click', (e) => {
  e.stopPropagation();
  const r = el.recordings.getBoundingClientRect();
  showContext(r.left, r.bottom + 4, [
    { label: tr('library.menuHome'),
      enabled: !atHome(),
      run: () => showLibrary() },
    { label: tr('library.menuOpen'), run: () => openFromDisk() },
    { label: tr('library.menuClose'),
      enabled: Boolean(openDir) && state === 'idle',
      run: () => closeRecording() },
    null,
    // Rare, and it needs the application it describes to be running - which is
    // exactly why it stopped being a button that sat in the window all day.
    { label: tr('library.menuCheck'),
      enabled: steps.length > 0,
      run: () => checkRecording() },
  ]);
});

/**
 * Opens a recording, and lands on a particular step when one is named.
 *
 * `at` is what makes a search result a way in rather than a filter: finding the
 * recording is half the job, and the other half is not then scrolling forty
 * steps looking for the line you searched for.
 */
async function openRecording(dir, at = null) {
  const res = await window.bsr.openLibrary(dir);
  if (!res.ok) { showNotice(() => res.error); renderLibrary(); return false; }
  return showOpened(res, at);
}

/**
 * Puts a recording main has just opened in front of the person.
 *
 * Every way of opening one comes here - the list, a search result, the Open
 * dialog - so they cannot drift apart again.
 */
async function showOpened(res, at = null) {
  // Photographs that were sitting in the folder are now steps. Said out loud,
  // because a recording that quietly grew four steps between one opening and
  // the next would be alarming rather than convenient.
  if (res.photos) {
    showNotice(() => tr('photos.discovered', { count: res.photos }));
  }
  if (res.photoErrors && res.photoErrors.length) showNotice(() => res.photoErrors.join(' '));

  steps = res.steps;
  selectedId = null;
  // Ids are GUIDs, so a leftover selection cannot match a step in the recording
  // being opened - but it is still counted, and the button would offer to
  // "Delete 3 steps" that are not there and then delete nothing.
  marked.clear();
  el.sessionName.value = res.name || '';
  openDir = res.dir;
  // Only filled in when empty, so the last recording's title would otherwise be
  // offered as this one's.
  el.expTitle.value = '';
  el.finished.hidden = true;
  // Saying it here too. The tick only appeared while recording, so editing an
  // existing recording gave no sign that every change was already on disk -
  // which is the moment somebody is most likely to look for a Save button and
  // worry when there is not one.
  savedState(res.steps.length, res.dir);
  el.reveal.disabled = false;
  renderList();

  const wanted = at && steps.some((s) => s.id === at) ? at
               : steps.length ? steps[0].id : null;
  if (wanted) {
    await select(wanted);
    const row = el.list.querySelector(`li[data-id="${CSS.escape(wanted)}"]`);
    if (row) row.scrollIntoView({ block: 'center' });
  }
  return true;
}

/**
 * The matched words picked out of a line.
 *
 * Built as nodes rather than markup: the text is whatever was recorded from
 * somebody's screen, and putting that through innerHTML would be handing a
 * window title the ability to write elements.
 */
function highlighted(text, query) {
  const frag = document.createDocumentFragment();
  const source = String(text == null ? '' : text);
  const re = BsrFind.pattern(query, findOptionsFor(query));
  if (!re) { frag.append(source); return frag; }

  let last = 0;
  for (const m of source.matchAll(re)) {
    if (m.index > last) frag.append(source.slice(last, m.index));
    const mark = document.createElement('mark');
    mark.textContent = m[0];
    frag.append(mark);
    last = m.index + m[0].length;
  }
  frag.append(source.slice(last));
  return frag;
}

/** The archive search is always plain and case-insensitive; the find bar owns
 *  the options, and borrowing them here would make one box change the other. */
const findOptionsFor = () => ({ caseSensitive: false, wholeWord: false });

/** One row on the library screen, for a recent recording or a search result. */
function libraryRow(r, query) {
  const row = document.createElement('div');
  // Marked when it is the one already open, so coming back from a recording
  // lands somewhere recognisable rather than in a list of similar cards.
  row.className = 'lib-row' + (r.inName ? ' hit-name' : '')
                            + (r.unreadable ? ' unreadable' : '')
                            + (openDir && r.dir === openDir ? ' current' : '');
  // Listed, but marked. Hiding a recording this version cannot open would look
  // exactly like having lost it.
  if (r.unreadable) row.title = r.unreadable;

  const name = document.createElement('div');
  name.className = 'lib-name';
  name.dataset.openLabel = BsrI18n.t('ui.library.openNow');
  const label = r.name || tr('recording.untitled');
  if (query) name.append(highlighted(label, query));
  else name.textContent = label;

  // The application, not the date: a recording named by default already
  // carries its timestamp, and printing it twice reads as a mistake.
  const meta = document.createElement('div');
  meta.className = 'lib-meta';
  // The reason comes with the row. Hard-coding one here said "made by a newer
  // version" over a recording that was simply damaged - the listing was right,
  // the refusal was right, and the words under it were wrong.
  meta.textContent = r.unreadable
    ? (r.unreadableLabel || tr('library.unreadable'))
    : (r.app || tr('library.noApp'));

  const count = document.createElement('div');
  count.className = 'lib-count';
  const n = document.createElement('div');
  n.textContent = tr('count.steps', { count: r.steps });
  const when = document.createElement('div');
  when.className = 'lib-when';
  when.textContent = r.savedAt ? new Date(r.savedAt).toLocaleString(BsrI18n.getLocale()) : '';

  // What this one costs. A single recording of anything animated can be most
  // of a folder, and without this the only way to find it is Explorer.
  const size = document.createElement('div');
  size.className = 'lib-size';
  size.textContent = r.bytes ? formatBytes(r.bytes) : '';

  count.append(n, size, when);

  row.append(name, meta, count);
  row.addEventListener('click', () => openRecording(r.dir));

  // The lines that matched, so a recording can be recognised without opening
  // it, and each one opens the recording at that step.
  if (query && r.hits && r.hits.length) {
    const list = document.createElement('ul');
    list.className = 'lib-hits';
    for (const hit of r.hits) {
      const li = document.createElement('li');
      li.className = 'lib-hit';
      const num = document.createElement('span');
      num.className = 'n';
      num.textContent = String(hit.index + 1);
      const text = document.createElement('span');
      text.append(highlighted(hit.text, query));
      li.append(num, text);
      li.addEventListener('click', (e) => {
        e.stopPropagation();
        openRecording(r.dir, hit.id);
      });
      list.append(li);
    }
    if (r.more) {
      const more = document.createElement('li');
      more.className = 'lib-more';
      more.textContent = tr('library.moreHits', { count: r.more });
      list.append(more);
    }
    row.append(list);
  }

  return row;
}

/**
 * What the recordings folder holds, and the fact that it fills itself.
 *
 * Both halves are transparency. There is no Save button, which is only
 * reassuring if somebody can see that saving is happening; and screenshots
 * stack up faster than anybody expects, which is only actionable if somebody
 * can see the total before a disk fills rather than after.
 */
async function paintUsage() {
  const u = await window.bsr.libraryUsage();
  if (!u || !u.ok) { el.libraryUsage.textContent = ''; return; }

  el.libraryUsage.replaceChildren();
  el.libraryUsage.append(tr('library.saveTo'));

  const path = document.createElement('span');
  path.className = 'path';
  path.textContent = u.root;
  el.libraryUsage.append(path);

  const size = document.createElement('span');
  // Amber past a gigabyte. Not a warning - just the point at which somebody
  // would want to know without having gone looking.
  if (u.bytes >= 1024 * 1024 * 1024) size.className = 'heavy';
  size.textContent = ` — ${tr('count.recordings', { count: u.recordings })}, ${formatBytes(u.bytes)}`;
  el.libraryUsage.append(size);

  // Settings says the same thing beside the folder it is about.
  if (el.rootUsage) {
    const held = u.recordings
      ? tr('library.currentUsage', { count: u.recordings, size: formatBytes(u.bytes) })
      : tr('library.noRecordings');
    el.rootUsage.textContent = held
      + tr('library.autoSave');
  }
}

let librarySearchAt = 0;
// The list shows the newest twelve until asked for the rest. Before, the
// thirteenth recording could only be found by searching for it.
const LIBRARY_RECENT = 12;
let libraryShowAll = false;

async function renderLibrary() {
  const query = el.libraryQuery.value.trim();

  // Each search is stamped, and a reply that is not the newest is dropped:
  // typing quickly starts several reads of the folder and they can finish in
  // any order, which without this leaves the results of an earlier, shorter
  // query on screen.
  const stamp = ++librarySearchAt;

  if (!query) {
    const rows = await window.bsr.listLibrary();
    if (stamp !== librarySearchAt) return;
    paintUsage();
    el.libraryHeading.textContent = tr('library.recent');
    el.libraryFound.textContent = '';
    el.libraryList.replaceChildren();
    el.libraryEmpty.hidden = rows.length > 0;
    const shown = libraryShowAll ? rows : rows.slice(0, LIBRARY_RECENT);
    for (const r of shown) el.libraryList.append(libraryRow(r, ''));
    if (rows.length > shown.length) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'library-more';
      more.textContent = tr('library.showAll', { count: rows.length });
      more.addEventListener('click', () => { libraryShowAll = true; renderLibrary(); });
      el.libraryList.append(more);
    }
    return;
  }

  const res = await window.bsr.searchLibrary(query);
  if (stamp !== librarySearchAt) return;
  if (!res || !res.ok) { showNotice(() => (res && res.error) || tr('error.search')); return; }

  const results = res.results || [];
  // The heading was still saying "Recent recordings" over a list of search
  // results, which is a small lie the eye notices before the mind does.
  el.libraryHeading.textContent = tr('library.searchHeading');
  el.libraryFound.textContent = results.length
    ? tr('count.recordings', { count: results.length })
    : tr('library.notFound');
  el.libraryEmpty.hidden = true;
  el.libraryList.replaceChildren();
  for (const r of results) el.libraryList.append(libraryRow(r, query));
}

let librarySearchTimer = null;
el.libraryQuery.addEventListener('input', () => {
  // A search reads every recording on disk; doing that per keystroke is
  // wasteful for an answer nobody has finished asking for.
  clearTimeout(librarySearchTimer);
  librarySearchTimer = setTimeout(renderLibrary, 150);
});

el.libraryQuery.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && el.libraryQuery.value) {
    e.stopPropagation();
    el.libraryQuery.value = '';
    renderLibrary();
  }
});

let renameTimer = null;
el.sessionName.addEventListener('input', () => {
  clearTimeout(renameTimer);
  renameTimer = setTimeout(() => window.bsr.renameSession(el.sessionName.value), 400);
});

// ---- reorder ------------------------------------------------------------------
// A recording comes out in the order things happened, which is not always the
// order a reader needs. session.reorder() has existed and been tested since the
// first version; this finally connects it.

let dragId = null;

function attachDrag(li) {
  li.addEventListener('dragstart', (e) => {
    dragId = li.dataset.id;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    // Firefox refuses to start a drag without payload.
    e.dataTransfer.setData('text/plain', dragId);
  });

  li.addEventListener('dragend', () => {
    dragId = null;
    li.classList.remove('dragging');
    clearDropHints();
  });

  li.addEventListener('dragover', (e) => {
    if (!dragId || li.dataset.id === dragId) return;
    e.preventDefault();
    const box = li.getBoundingClientRect();
    const after = e.clientY > box.top + box.height / 2;
    clearDropHints();
    li.classList.add(after ? 'dropafter' : 'dropbefore');
  });

  li.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (!dragId || li.dataset.id === dragId) return;

    const from = steps.findIndex((s) => s.id === dragId);
    const box = li.getBoundingClientRect();
    const after = e.clientY > box.top + box.height / 2;
    let to = Number(li.dataset.index) + (after ? 1 : 0);

    // Removing the dragged item first shifts every later index down by one.
    if (from < to) to -= 1;
    clearDropHints();
    if (from === -1 || from === to) return;

    const [moved] = steps.splice(from, 1);
    steps.splice(to, 0, moved);
    renderList();
    await window.bsr.reorderStep(from, to);
  });
}

function clearDropHints() {
  for (const node of document.querySelectorAll('.dropbefore, .dropafter')) {
    node.classList.remove('dropbefore', 'dropafter');
  }
}

// ---- written steps ------------------------------------------------------------

/**
 * A written step, below the one selected.
 *
 * A function rather than a button handler because the button has gone: this is
 * reached from the + Add menu and from a step's right-click menu, and a menu
 * item that works by clicking an invisible button is a thing that breaks the
 * day somebody deletes the button.
 */
async function addNoteBelow(afterId = selectedId) {
  const r = await window.bsr.addNote('', afterId);
  if (!r) { showNotice(() => tr('error.openOrStart')); return; }

  steps.splice(r.index, 0, r.step);
  renderList();
  select(r.step.id);
  el.text.focus();     // it is empty on purpose: the user types the instruction
}

// ---- photographs ---------------------------------------------------------------
// Not everything in a procedure happens on a screen. These come from a camera,
// so there is no click, no window and no frame - just a picture and whatever
// the author writes under it.

async function addPhotos(files) {
  const r = await window.bsr.addPhotos(files || null, selectedId);
  if (!r || r.ok === false) {
    if (r && r.cancelled) return;
    showNotice(() => (r && r.error) || tr('error.photos'));
    return;
  }

  for (const { index, step } of r.added) steps.splice(index, 0, step);
  renderList();

  if (r.added.length) {
    // The last one, so a set added at once leaves the newest in front of you.
    await select(r.added[r.added.length - 1].step.id);
    el.text.focus();
  }
  if (r.failed.length) showNotice(() => r.failed.join(' '));
}

// Not disabled on an empty recording, unlike + Note: a recording that is all
// photographs is a legitimate thing to make, and the first one has to be able
// to go into nothing. The main process says so if none is open.


// Dragging photographs onto the window.
//
// The counter is not decoration: dragover and dragleave both fire as the
// pointer crosses every child element, so a single boolean flickers the hint
// on and off all the way across the window.
let dragDepth = 0;
const carriesFiles = (e) => Boolean(e.dataTransfer)
  && [...(e.dataTransfer.types || [])].includes('Files');

window.addEventListener('dragenter', (e) => {
  if (!carriesFiles(e)) return;
  e.preventDefault();
  dragDepth += 1;
  document.body.classList.add('dropping');
});

window.addEventListener('dragover', (e) => {
  if (!carriesFiles(e)) return;
  // Without this the window navigates to the file, replacing the application
  // with a picture and losing whatever was not yet saved.
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});

window.addEventListener('dragleave', (e) => {
  if (!carriesFiles(e)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) document.body.classList.remove('dropping');
});

window.addEventListener('drop', async (e) => {
  if (!carriesFiles(e)) return;
  e.preventDefault();
  dragDepth = 0;
  document.body.classList.remove('dropping');

  // A dropped File no longer carries a path of its own; only the preload can
  // say where it came from.
  const paths = [...(e.dataTransfer.files || [])]
    .map((f) => window.bsr.pathForFile(f))
    .filter(Boolean);
  if (!paths.length) return;
  await addPhotos(paths);
});

// ---- sections ----------------------------------------------------------------
// A heading groups the steps below it into a phase. It is inserted as a row of
// its own rather than set as a property of the step it precedes, so it survives
// that step being re-recorded or deleted.

/** An application's name as a person would write it: "chrome.exe" -> "Chrome". */
function phaseName(app) {
  const base = String(app || '').replace(/\.exe$/i, '').replace(/[_-]+/g, ' ').trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : '';
}

async function addSection(text, afterId) {
  const r = await window.bsr.addSection(text, afterId);
  if (!r) { showNotice(() => tr('error.openOrStart')); return null; }

  steps.splice(r.index, 0, r.step);
  renderList();
  await select(r.step.id);
  // Empty on purpose, like a note: the name of a phase is what the reader is
  // being told, and no default we could invent is that. Selected as well as
  // focused so a heading created with a name can be typed straight over.
  el.text.focus();
  el.text.select();
  return r.step;
}

/** What + Add offers, and what a step's own menu offers below itself. */
function addMenuItems(afterId = selectedId) {
  return [
    { label: tr('add.note'),
      run: () => addNoteBelow(afterId) },
    { label: tr('add.section'),
      run: () => addSection('', afterId) },
    { label: tr('add.photos'),
      run: () => addPhotos(null) },
  ];
}

el.add.addEventListener('click', (e) => {
  e.stopPropagation();
  const r = el.add.getBoundingClientRect();
  showContext(r.left, r.bottom + 4, addMenuItems());
});

/**
 * The offer itself. Accepting inserts the heading above the step whose
 * application changed; declining marks that step so the offer stops being made.
 */
function suggestionRow(hint, index) {
  const row = document.createElement('li');
  row.className = 'suggest';

  const why = document.createElement('span');
  why.className = 'why';
  why.textContent = tr('section.suggestion', { app: phaseName(hint.app) });

  const add = document.createElement('button');
  add.className = 'tiny';
  add.textContent = tr('section.add');
  add.title = tr('section.addAbove');
  add.addEventListener('click', (e) => {
    e.stopPropagation();
    // Anchored to the row before, because insertion is "after" - which puts the
    // heading immediately above the step that changed application.
    //
    // Unnamed. The suggestion knows where a phase probably starts; it does not
    // know what that phase is called, and "Excel" is the name of a program
    // rather than of a piece of work.
    const before = steps[index - 1];
    addSection('', before && before.id);
  });

  const no = document.createElement('button');
  no.className = 'no';
  no.textContent = '\u00d7';
  no.title = tr('section.notBoundary');
  no.addEventListener('click', async (e) => {
    e.stopPropagation();
    const step = steps.find((x) => x.id === hint.id);
    if (!step) return;
    step.noSection = true;
    await window.bsr.updateStep(step.id, { noSection: true });
    renderList();
  });

  row.append(why, add, no);
  return row;
}

/**
 * One step back, or one forward.
 *
 * Shared by the keyboard and the menu so the two cannot come to disagree, and
 * because a redo that only worked from one of them would be a strange thing to
 * discover.
 */
async function stepHistory(direction) {
  // Wording still waiting on its timer is saved first. Otherwise Ctrl+Z undoes
  // the change before it, and the typing lands a moment later on top.
  await flushText();
  const r = direction === 'redo' ? await window.bsr.redo() : await window.bsr.undo();
  if (!r || r.empty) return;
  if (!r.ok) {
    // The strip, not a dialog: an undo that cannot be applied is worth saying
    // and not worth a click to dismiss.
    showNotice(() => r.error || tr(direction === 'undo' ? 'history.nothingUndo' : 'history.nothingRedo'));
    return;
  }
  steps = r.steps;
  renderList();
  if (selectedId && steps.some((s) => s.id === selectedId)) select(selectedId);
}

const undoOnce = () => stepHistory('undo');
const redoOnce = () => stepHistory('redo');

// ---- moving the click marker --------------------------------------------------
// Dragged on the picture rather than typed as numbers: the whole question is
// "not there, there", and the answer is a place on a screenshot.

let markerDrag = null;

/**
 * Sends a new position, or `null` to put it back where it was recorded.
 *
 * `angle` settles the direction an arrow was already pointing, in the same
 * change, so the two cannot come apart and one Ctrl+Z takes back one drag.
 */
async function commitMarker(id, at, angle) {
  const step = steps.find((s) => s.id === id);
  const r = await window.bsr.moveMarker(id, at, angle);

  if (!r || !r.ok) {
    showNotice(() => (r && r.error) || tr('error.moveMarker'));
    if (step) placeIndicator(step);        // undo the live preview
    return;
  }
  if (step) {
    Object.assign(step, r.step);
    // The field is dropped rather than set to null when it is reset, and
    // Object.assign cannot remove a key, so it is removed by hand.
    if (!r.step.markerAt) delete step.markerAt;
    placeIndicator(step);
  }
}

/** Hides or shows the marker on one step. */
async function hideMarker(id, hidden) {
  const step = steps.find((s) => s.id === id);
  const r = await window.bsr.hideMarker(id, hidden);
  if (!r || !r.ok) {
    showNotice(() => (r && r.error) || tr('error.changeMarker'));
    return;
  }
  if (step) {
    Object.assign(step, r.step);
    if (!r.step.markerHidden) delete step.markerHidden;
    placeIndicator(step);
  }
}

/**
 * Turning an arrow.
 *
 * The angle is measured from the tail to the tip, so dragging the handle to a
 * point puts the tail there: the direction is from the pointer back to the
 * marker, not the other way round.
 */
let markerTurn = null;

el.indicator.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || armedTool || !selectedId) return;
  if (!e.target.closest('.rotate-handle')) return;

  e.preventDefault();
  e.stopPropagation();
  const step = steps.find((s) => s.id === selectedId);
  const at = step && BsrMarker.positionFor(step, markerOpts);
  if (!at) return;

  const r = el.shot.getBoundingClientRect();
  markerTurn = {
    id: selectedId,
    // The tip, in the window's own coordinates.
    tipX: r.left + (at.x / 100) * r.width,
    tipY: r.top + (at.y / 100) * r.height,
    angle: null,
  };
});

window.addEventListener('mousemove', (e) => {
  if (!markerTurn) return;
  const deg = Math.atan2(markerTurn.tipY - e.clientY, markerTurn.tipX - e.clientX)
              * 180 / Math.PI;
  markerTurn.angle = ((Math.round(deg) % 360) + 360) % 360;

  const step = steps.find((s) => s.id === markerTurn.id);
  if (step) placeIndicator({ ...step, markerAngle: markerTurn.angle });
});

window.addEventListener('mouseup', async () => {
  const turn = markerTurn;
  markerTurn = null;
  if (!turn || turn.angle === null) return;

  const step = steps.find((s) => s.id === turn.id);
  const r = await window.bsr.turnMarker(turn.id, turn.angle);
  if (!r || !r.ok) {
    showNotice(() => (r && r.error) || tr('error.turnMarker'));
    if (step) placeIndicator(step);
    return;
  }
  if (step) {
    Object.assign(step, r.step);
    placeIndicator(step);
  }
});

el.indicator.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || armedTool || !selectedId) return;
  if (!e.target.closest('.bsr-marker')) return;

  // No stopPropagation: the menus close on a window-level mousedown, and
  // swallowing it here would leave one open behind the drag.
  e.preventDefault();
  const rect = el.shot.getBoundingClientRect();

  // The direction the arrow is pointing RIGHT NOW, held for the whole drag.
  //
  // An arrow nobody has turned works its direction out from where it sits, and
  // that answer changes as it crosses a line 28% in from the top or the left -
  // so dragging one used to swing it to a different diagonal partway across
  // the picture, for no reason the author could see. Moving a marker is not
  // asking for it to be re-aimed. Held here and settled on release, so what is
  // let go of is what stays.
  const step = steps.find((s) => s.id === selectedId);
  const pos = step && markerPos(step);
  const hold = (pos && markerOpts.style === 'arrow'
                && !Number.isFinite(step.markerAngle))
    ? BsrMarker.angleOf({ x: pos.x, y: pos.y }, markerOpts)
    : null;

  markerDrag = { id: selectedId, rect, from: { x: e.clientX, y: e.clientY },
                 at: null, moved: false, angle: hold };
});

window.addEventListener('mousemove', (e) => {
  if (!markerDrag) return;
  const r = markerDrag.rect;
  const x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
  const y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
  markerDrag.at = { x, y };

  // A few pixels of slip while clicking is not a move. Without this every
  // click on the marker would write a step and fill the undo history.
  if (Math.abs(e.clientX - markerDrag.from.x) > 2
   || Math.abs(e.clientY - markerDrag.from.y) > 2) markerDrag.moved = true;

  // Through the one drawing path, with the step's own angle and its handle.
  // Rendering directly here dropped markerAngle, so a turned arrow snapped
  // back to the automatic diagonal for as long as you held the mouse down -
  // which looked exactly like being unable to turn it at all.
  const step = steps.find((s) => s.id === markerDrag.id);
  if (step) {
    placeIndicator(Number.isFinite(markerDrag.angle)
      ? { ...step, markerAt: { x, y }, markerAngle: markerDrag.angle }
      : { ...step, markerAt: { x, y } });
  }
});

window.addEventListener('mouseup', async () => {
  const drag = markerDrag;
  markerDrag = null;
  if (!drag) return;

  if (!drag.moved || !drag.at) {
    // Put it back: the live redraw may have nudged it by a pixel.
    const step = steps.find((s) => s.id === drag.id);
    if (step) placeIndicator(step);
    return;
  }
  await commitMarker(drag.id, drag.at,
                     Number.isFinite(drag.angle) ? drag.angle : undefined);
});

// ---- the right-click menu -----------------------------------------------------
// One element, filled differently depending on what was right-clicked. Two
// menus would be two things to keep in step, and the highlighter menu already
// showed the shape.

function closeContext() {
  closeSub();
  el.context.hidden = true;
  el.context.replaceChildren();
}

function closeSub() {
  el.contextSub.hidden = true;
  el.contextSub.replaceChildren();
  for (const open of el.context.querySelectorAll('button.open')) {
    open.classList.remove('open');
  }
}

/**
 * Puts a menu on screen at a point, then nudges it back if it fell off.
 *
 * `flipFrom` is a submenu's parent edge: a submenu that will not fit to the
 * right of its item belongs on the LEFT of it, not shoved along the bottom of
 * the screen on top of the menu it came from.
 */
function placeMenu(node, x, y, { flipFrom = null } = {}) {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;

  const box = node.getBoundingClientRect();
  if (box.right > window.innerWidth) {
    node.style.left = `${flipFrom === null
      ? Math.max(0, window.innerWidth - box.width - 4)
      : Math.max(0, flipFrom - box.width + 3)}px`;
  }
  if (box.bottom > window.innerHeight) {
    node.style.top = `${Math.max(0, window.innerHeight - box.height - 4)}px`;
  }
}

/**
 * Fills a menu element with items.
 *
 * `items` are `{ label, key, run, enabled }`, `{ label, items }` for a group
 * that opens beside itself, or `null` for a divider. `swatch` draws a colour
 * beside the words and `chosen` ticks the one already in force.
 *
 * Built as elements rather than markup: the labels include step wording, which
 * came off somebody's screen, and putting that through innerHTML would let a
 * window title write elements.
 */
function fillMenu(node, items, top = true) {
  node.replaceChildren();

  for (const item of items) {
    if (!item) {
      node.append(document.createElement('hr'));
      continue;
    }

    const button = document.createElement('button');
    const label = document.createElement('span');
    if (item.swatch) {
      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.style.background = item.swatch;
      label.append(swatch);
    }
    label.append(document.createTextNode(item.label));
    button.append(label);
    if (item.chosen) button.classList.add('chosen');

    if (item.key) {
      const key = document.createElement('span');
      key.className = 'key';
      key.textContent = item.key;
      button.append(key);
    }

    if (item.items) {
      const arrow = document.createElement('span');
      arrow.className = 'key';
      arrow.textContent = '\u203a';
      button.append(arrow);
      button.classList.add('hassub');
      // Nothing under it to choose means there is nothing to open. An item
      // that opens an empty menu is worse than one that is greyed out.
      button.disabled = item.enabled === false
        || item.items.every((child) => child && child.enabled === false);

      const open = () => { if (!button.disabled) openSub(button, item.items); };
      button.addEventListener('mouseenter', open);
      button.addEventListener('click', (e) => { e.stopPropagation(); open(); });
    } else {
      button.disabled = item.enabled === false;
      // Moving onto anything else in the parent menu closes whatever was open
      // beside it, which is what every menu on this operating system does.
      if (top) button.addEventListener('mouseenter', closeSub);
      button.addEventListener('click', () => { closeContext(); item.run(); });
    }

    node.append(button);
  }
}

/** Opens a group beside the item it belongs to. */
function openSub(button, items) {
  closeSub();
  button.classList.add('open');
  fillMenu(el.contextSub, items, false);

  el.contextSub.hidden = false;
  const b = button.getBoundingClientRect();
  placeMenu(el.contextSub, b.right - 3, b.top - 6, { flipFrom: b.left });
}

/** Shows a menu at a point. */
function showContext(x, y, items) {
  el.hueMenu.hidden = true;    // two menus open at once is one too many
  closeSub();
  fillMenu(el.context, items);
  el.context.hidden = false;
  placeMenu(el.context, x, y);
}

/** The two that belong on every menu, because they always apply. */
const historyItems = () => [
  { label: tr('history.undo'), key: 'Ctrl+Z', enabled: historyDepth.undo > 0,
    run: () => undoOnce() },
  { label: tr('history.redo'), key: 'Ctrl+Y', enabled: historyDepth.redo > 0,
    run: () => redoOnce() },
];

/**
 * Right-clicking a step.
 *
 * The row is selected first unless it is already part of the selection, which
 * is how every list in Windows behaves - otherwise "Delete step" on the menu
 * and "Delete step" on the toolbar would act on different steps.
 */
el.list.addEventListener('contextmenu', (e) => {
  const row = e.target.closest('li.step');
  if (!row) return;
  e.preventDefault();

  const id = row.dataset.id;
  if (!marked.has(id)) { marked = new Set([id]); select(id); }

  const step = steps.find((s) => s.id === id);
  if (!step) return;
  const many = marked.size > 1;

  showContext(e.clientX, e.clientY, [
    ...historyItems(),
    null,
    ...addMenuItems(id).map((item) => ({ ...item, label: tr('add.prefix', { label: item.label }) })),
    null,
    { label: tr('step.rerecord'),
      // Re-recording captures a window again, so it needs one: that rules out
      // headings, notes and photographs without naming any of them.
      enabled: BsrSections.isStep(step) && Boolean(step.window),
      run: () => { select(id); rerecordSelected(); } },
    // For when the program is not here to re-record: any picture will do.
    { label: 'Replace picture from a file\u2026',
      enabled: Boolean(step.screenshot),
      run: () => replacePicture(id, 'file') },
    { label: 'Replace picture from the clipboard',
      enabled: Boolean(step.screenshot),
      run: () => replacePicture(id, 'clipboard') },
    null,
    { label: step.excluded ? tr('step.include') : tr('step.exclude'),
      run: () => setExcluded([...marked], !step.excluded) },
    { label: many ? tr('step.deleteMany', { count: marked.size }) : tr('step.delete'), key: deleteKeyLabel(),
      run: () => deleteSelection() },
  ]);
});

/** Takes a set of steps in or out of the guide in one go. */
async function setExcluded(ids, excluded) {
  for (const id of ids) {
    const step = steps.find((s) => s.id === id);
    if (!step) continue;
    step.excluded = excluded;
    await window.bsr.updateStep(id, { excluded });
  }
  if (selectedId && ids.includes(selectedId)) el.exclude.checked = excluded;
  renderList();
}

/**
 * Right-clicking the screenshot.
 *
 * Undo and redo, and the one thing that is only reachable here: putting a
 * marker that has been dragged back where the recording put it.
 */
el.wrap.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const step = steps.find((s) => s.id === selectedId);
  const moved = Boolean(step && step.markerAt);

  const hidden = Boolean(step && step.markerHidden);

  // Where on the picture this menu was opened, as a percentage of it - the
  // same units a recorded click is stored in, so a marker placed by hand and
  // one recorded by the engine are the same thing from here on.
  //
  // A photograph has no click at all, so this is the ONLY way it can have a
  // marker. Without it the arrow could point at things this tool watched
  // happen and at nothing a person photographed.
  const shot = el.shot.getBoundingClientRect();
  const inside = e.clientX >= shot.left && e.clientX <= shot.right
              && e.clientY >= shot.top && e.clientY <= shot.bottom;
  const at = inside && shot.width && shot.height
    ? { x: ((e.clientX - shot.left) / shot.width) * 100,
        y: ((e.clientY - shot.top) / shot.height) * 100 }
    : null;

  // Which mark was right-clicked, if any. Found by where it is rather than by
  // hit-testing the SVG: the overlay takes no pointer events at all, so that a
  // drag starting over a mark still draws and the picture underneath is still
  // there to be dragged.
  const hitMark = at && step && step.marks
    ? BsrAnnotate.markAt(step.marks, at.x, at.y)
    : null;
  const NAMES = { box: 'mark.nameBox', ellipse: 'mark.nameRing', arrow: 'mark.nameArrow',
                  highlight: 'mark.nameHighlight', text: 'mark.nameLabel' };
  const hitName = hitMark ? tr(NAMES[hitMark.tool] || 'mark.nameDefault') : '';

  const withoutHit = () => (step.marks || []).filter((m) => m.id !== hitMark.id);
  const recoloured = (id) => (step.marks || [])
    .map((m) => (m.id === hitMark.id ? { ...m, colour: id } : m));

  // A highlight keeps the highlighter's own colours: they mean something in the
  // key at the front of the guide, and the shape palette here would quietly
  // break that. The strip has always offered them; the menu used to refuse
  // outright, so the same mark was recolourable in one place and not the other.
  const palette = () => (hitMark.tool === 'highlight'
    ? BsrAnnotate.HIGHLIGHTS.map((h) => ({ id: h.id, name: h.name, value: h.fill }))
    : BsrAnnotate.COLOURS);

  // Right-clicking a mark takes hold of it, the way right-clicking a row in any
  // list on this operating system selects it. Without it the menu talked about
  // one mark while the strip and the handles showed another - or showed
  // nothing, which is how somebody comes to right-click an arrow, read "delete
  // this arrow", and see no way to turn it.
  if (hitMark && hitMark.id !== selectedMarkId) selectMark(hitMark.id);

  showContext(e.clientX, e.clientY, [
    ...historyItems(),
    null,
    ...(hitMark ? [
      ...(hitMark.tool === 'text'
        ? [{ label: BsrAnnotate.isTextBox(hitMark) ? tr('mark.editText') : tr('mark.editLabel'),
             run: () => openLabel(0, 0, hitMark) }]
        : []),
      // One item instead of four. Four colours, a delete and four things about
      // the click marker made an eleven-line menu in which the two arrows -
      // the drawn one and the recorded one - were five lines apart and read
      // identically.
      { label: tr('mark.changeColour'),
        items: palette().map((c) => ({
          label: colourName(c),
          swatch: c.value,
          chosen: c.id === hitMark.colour,
          run: () => commitMarks(step, recoloured(c.id)),
        })) },
      { label: tr('mark.delete', { name: hitName }), key: 'Del',
        run: () => commitMarks(step, withoutHit()) },
      null,
    ] : []),
    { label: moved || !at ? tr('marker.moveHere') : tr('marker.putHere'),
      enabled: Boolean(step) && Boolean(at),
      run: () => {
        // Placing one on a step whose marker is hidden would put it somewhere
        // and show nothing, which reads as the menu item not working.
        if (step.markerHidden) hideMarker(step.id, false);
        commitMarker(step.id, at);
      } },
    // Everything else about the recorded marker, together and out of the way.
    // These are the three that are used once in a recording if at all, and
    // they were taking three of the eleven lines somebody read every time they
    // right-clicked to delete a box.
    { label: tr('marker.menu'), items: [
      { label: hidden ? tr('marker.show')
                      : tr('marker.hide'),
        enabled: Boolean(step),
        run: () => hideMarker(step.id, !hidden) },
      { label: tr('marker.autoAngle'),
        enabled: Boolean(step) && Number.isFinite(step.markerAngle),
        run: () => window.bsr.turnMarker(step.id, null).then((r) => {
          if (r && r.ok) {
            Object.assign(step, r.step);
            delete step.markerAngle;
            placeIndicator(step);
          }
        }) },
      { label: tr('marker.resetPosition'),
        enabled: moved,
        run: () => commitMarker(step.id, null) },
    ] },
  ]);
});

window.addEventListener('mousedown', (e) => {
  if (!el.context.hidden
      && !el.context.contains(e.target)
      && !el.contextSub.contains(e.target)) closeContext();
});
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeContext(); });
window.addEventListener('blur', closeContext);

// ---- find and replace ---------------------------------------------------------
// A guide is written once and read for years. A system gets renamed, a team
// changes, a button's label changes - and without this the choice is retyping
// forty steps or letting the guide go stale, which in practice means stale.

const findOptions = () =>
  ({ caseSensitive: el.findCase.checked, wholeWord: el.findWord.checked });

/** The rows the current query matches, for marking them in the list. */
function matchingIds() {
  if (el.findBar.hidden) return new Set();
  const q = el.findQuery.value;
  if (!q) return new Set();
  return new Set(BsrFind.matches(steps, q, findOptions()).map((m) => m.id));
}

/** The running count under the query, so Replace all is never a guess. */
function paintFindCount() {
  const q = el.findQuery.value;
  if (!q) { el.findCount.textContent = ''; el.findGo.disabled = true; return; }

  const hits = BsrFind.matches(steps, q, findOptions());
  const rows = hits.length;
  const total = hits.reduce((n, h) => n + h.count, 0);
  el.findCount.textContent = rows
    ? tr('find.matches', { total, count: rows })
    : tr('find.none');
  el.findGo.disabled = rows === 0;
}

function openFind() {
  el.findBar.hidden = false;
  el.findQuery.focus();
  el.findQuery.select();
  paintFindCount();
  renderList();
}

function closeFind() {
  el.findBar.hidden = true;
  renderList();          // clears the match marks
}

for (const node of [el.findQuery, el.findCase, el.findWord]) {
  node.addEventListener('input', () => { paintFindCount(); renderList(); });
  node.addEventListener('change', () => { paintFindCount(); renderList(); });
}

el.findClose.addEventListener('click', closeFind);

el.findGo.addEventListener('click', async () => {
  const q = el.findQuery.value;
  if (!q) return;

  const r = await window.bsr.replaceAll(q, el.findReplacement.value, findOptions());
  if (!r || !r.ok) { showNotice(() => (r && r.error) || tr('error.replace')); return; }

  if (r.steps) steps = r.steps;
  renderList();
  // The selected step's text may have changed under the detail pane.
  if (selectedId && steps.some((s) => s.id === selectedId)) select(selectedId);
  paintFindCount();
  // Only when there is something to say: an empty strip is a notice that the
  // user has to dismiss and learns nothing from.
  if (r.message) showNotice(() => r.message);
});

// ---- exclude from export ------------------------------------------------------

el.exclude.addEventListener('change', async () => {
  if (!selectedId) return;
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;

  step.excluded = el.exclude.checked;
  await window.bsr.updateStep(step.id, { excluded: step.excluded });
  renderList();
});

// ---- capture scope ------------------------------------------------------------
// Recording everything means documenting one system also captures whatever else
// is on screen. Scoping drops out-of-scope events in the engine, before any
// screenshot is taken - they are never captured, not captured then filtered.

let scopeChoice = { pids: [], label: 'Everything' };

function renderScopeList(windows) {
  el.scopeList.replaceChildren();

  const row = (value, title, sub, checked) => {
    const label = document.createElement('label');
    label.className = 'scope-row';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'scope';
    input.value = value;
    input.checked = checked;
    const box = document.createElement('span');
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = title;
    const p = document.createElement('div');
    p.className = 'p';
    p.textContent = sub;
    if (!value) {
      t.dataset.i18n = 'renderer.scope.everything';
      p.dataset.i18n = 'renderer.scope.everyApp';
    }
    box.append(t, p);
    label.append(input, box);
    el.scopeList.append(label);
  };

  row('', tr('scope.everything'), tr('scope.everyApp'), scopeChoice.pids.length === 0);

  if (!windows.length) {
    const empty = document.createElement('div');
    empty.className = 'scope-empty';
    empty.textContent = tr('scope.noWindows');
    empty.dataset.i18n = 'renderer.scope.noWindows';
    el.scopeList.append(empty);
    return;
  }

  // One row per process, not per window: dialogs and child windows of the same
  // application must stay in scope or half the recording silently vanishes.
  const byPid = new Map();
  for (const w of windows) {
    if (!byPid.has(w.pid)) byPid.set(w.pid, w);
  }
  for (const w of byPid.values()) {
    row(String(w.pid), w.title, `${w.process} · pid ${w.pid}`,
        scopeChoice.pids.includes(w.pid));
  }
}

async function openScope() {
  el.scopeList.replaceChildren();
  const loading = document.createElement('div');
  loading.className = 'scope-empty';
  loading.textContent = tr('scope.loading');
  loading.dataset.i18n = 'renderer.scope.loading';
  el.scopeList.append(loading);
  el.scopeDlg.showModal();

  const r = await window.bsr.listWindows();
  renderScopeList(r.ok ? r.windows : []);
}

el.scopeBtn.addEventListener('click', openScope);
el.scopeRefresh.addEventListener('click', openScope);
el.scopeCancel.addEventListener('click', () => el.scopeDlg.close());

el.scopeGo.addEventListener('click', async () => {
  const picked = el.scopeList.querySelector('input[name=scope]:checked');
  const value = picked ? picked.value : '';

  if (!value) {
    scopeChoice = { pids: [], label: 'Everything' };
  } else {
    const row = picked.parentElement.querySelector('.p').textContent;
    scopeChoice = { pids: [Number(value)], label: row.split(' · ')[0] };
  }

  await window.bsr.setScope(scopeChoice.pids, scopeChoice.label);
  el.scopeBtn.textContent = tr('scope.capture', { scope: scopeLabel(scopeChoice.label) });
  el.scopeDlg.close();
});

// ---- global hotkeys -----------------------------------------------------------

// The window shrinks to a floating strip while recording; the editor markup
// stays in the DOM so returning is instant and selection survives.
let historyDepth = { undo: 0, redo: 0 };

window.bsr.onUndoDepth((depth) => {
  historyDepth = { undo: depth.undo || 0, redo: depth.redo || 0 };
  // Nothing to repaint here any more: what Ctrl+Z would undo is said by the
  // Undo entry at the top of both right-click menus, which is where somebody
  // about to undo is already looking.
});

window.bsr.onMode(({ compact }) => {
  document.body.classList.toggle('compact', compact);
  el.compactBar.hidden = !compact;

  // The repaint after the resize is forced in the main process; the DOM here
  // was never wrong.
});

el.cPause.addEventListener('click', pauseOrResume);
el.cStop.addEventListener('click', stopRecording);

window.bsr.onHotkey(({ action, session, error }) => {
  if (action === 'paused') setState('paused');
  else if (action === 'resumed') setState('recording');
  else if (action === 'stopped') recordingFinished();
  else if (action === 'started' && session) {
    recordingBegan(session);
    showNotice(() => tr('recording.started', { scope: scopeLabel(session.scope) }));
  } else if (action === 'idle') {
    // The report that started this: a hotkey that does nothing is
    // indistinguishable from a hotkey that is not working.
    showNotice(() => tr('recording.hotkeyIdle'));
  } else if (action === 'failed') {
    showNotice(() => error || tr('error.start'));
  }
});

// ---- blur ---------------------------------------------------------------------
// Destructive by design: the pixels are replaced in the file on disk. An overlay
// that merely covered them would leave the real data in the session folder, and
// a redacted guide whose sources still contain the data is worse than none.

// Which marking tool is armed, if any: 'blur' | 'box' | 'arrow' | 'highlight'.
// A drag on the screenshot means something different for each, so exactly one
// is armed at a time and arming one disarms the rest.
let armedTool = null;

// Every tool, so every tool's button lights up while it is armed. Label and
// Crop were missing: they armed correctly and looked exactly like they had not,
// which as icons rather than words would be the only clue there is.
const TOOL_BUTTONS = () => ({
  blur: el.blur, box: el.box, ellipse: el.ellipse,
  arrow: el.arrow, highlight: el.highlight, text: el.textTool, crop: el.crop,
});

/** The highlighter colour in force, remembered between sessions. */
let highlightId = 'yellow';

// What colour a new box, ring, arrow or label is drawn in. Red is what every
// mark used to be, so nothing changes for anybody who never opens the menu.
let markColour = 'red';

function armTool(tool) {
  armedTool = armedTool === tool ? null : tool;
  for (const [name, button] of Object.entries(TOOL_BUTTONS())) {
    button.classList.toggle('active', armedTool === name);
  }
  el.wrap.classList.toggle('selecting', Boolean(armedTool));
  el.indicator.classList.toggle('movable', !armedTool);
  el.selection.hidden = true;
  showPreview(false);
  // The ends of the selected mark go away while a tool is armed: a drag that
  // starts on one has to draw a new mark, not resize the old one.
  placeMarkHandles(steps.find((s) => s.id === selectedId));
}

/**
 * Shows or hides the preview overlay.
 *
 * By attribute, not by `.hidden`. That property belongs to HTMLElement, and the
 * overlay is an <svg> - so `el.dragPreview.hidden = false` quietly defined a
 * plain JavaScript property, left the `hidden` attribute the stylesheet matches
 * on exactly where it was, and then read back as `false` as though it had
 * worked. The preview was correct, present in the DOM, and invisible.
 */
function showPreview(on) {
  el.dragPreview.toggleAttribute('hidden', !on);
}

/**
 * Shows the mark that will be made, rather than the region dragged.
 *
 * A rectangle is right for a box, a highlight and a blur, and wrong for the
 * other two: dragging an arrow showed a box, which says nothing about which way
 * the arrow will point, and dragging a circle showed its bounding rectangle.
 */
function previewDrag(from, to) {
  const rectTools = armedTool === 'box' || armedTool === 'highlight'
                 || armedTool === 'blur' || armedTool === 'crop' || armedTool === 'text';
  // The single owner of which of the two is on screen. Nothing else may set
  // these: the version that shipped had the mousedown handler re-showing the
  // rectangle straight afterwards, so a circle drag previewed a box.
  el.selection.hidden = !rectTools;
  // Crop keeps what is inside the rectangle; every other rectangle tool acts
  // on it. The selection is drawn inverted so the two cannot be confused.
  el.selection.classList.toggle('cropping', armedTool === 'crop');
  showPreview(!rectTools);
  if (rectTools) return;

  const svg = 'http://www.w3.org/2000/svg';
  el.dragPreview.replaceChildren();

  if (armedTool === 'ellipse') {
    const e = document.createElementNS(svg, 'ellipse');
    e.setAttribute('cx', (from.x + to.x) / 2);
    e.setAttribute('cy', (from.y + to.y) / 2);
    e.setAttribute('rx', Math.abs(to.x - from.x) / 2);
    e.setAttribute('ry', Math.abs(to.y - from.y) / 2);
    e.setAttribute('fill', 'none');
    e.setAttribute('stroke', '#e5484d');
    e.setAttribute('stroke-width', '2');
    e.setAttribute('stroke-dasharray', '5 4');
    el.dragPreview.append(e);
    return;
  }

  // The arrow, drawn with the same geometry that will be burned in, so what is
  // previewed is what is produced.
  const g = BsrAnnotate.arrowGeometry(from, to, 3);
  const line = document.createElementNS(svg, 'line');
  line.setAttribute('x1', from.x); line.setAttribute('y1', from.y);
  line.setAttribute('x2', g.shaft.x); line.setAttribute('y2', g.shaft.y);
  line.setAttribute('stroke', '#e5484d');
  line.setAttribute('stroke-width', '3');
  line.setAttribute('stroke-linecap', 'round');

  const head = document.createElementNS(svg, 'polygon');
  head.setAttribute('points',
    `${to.x},${to.y} ${g.barbs[0].x},${g.barbs[0].y} ${g.barbs[1].x},${g.barbs[1].y}`);
  head.setAttribute('fill', '#e5484d');

  el.dragPreview.append(line, head);
}
let dragStart = null;

// ---- a mark you have hold of ---------------------------------------------------
// Controls for one mark appear when that mark is selected and vanish when it is
// not, rather than living in the window permanently describing something that
// may not exist. It is also the only way to move a label after placing it: the
// alternative was deleting it and typing it again.

const MARK_NAMES = { box: 'mark.box', ellipse: 'mark.circle', arrow: 'mark.arrow',
                     highlight: 'mark.highlight', text: 'mark.label' };

let selectedMarkId = null;
let markMove = null;

function selectedMark() {
  const step = steps.find((s) => s.id === selectedId);
  if (!step || !selectedMarkId) return null;
  return (step.marks || []).find((m) => m.id === selectedMarkId) || null;
}

function paintMarkBar() {
  const mark = selectedMark();
  if (!mark) {
    el.markBar.hidden = true;
    el.markColours.replaceChildren();
    return;
  }

  paintMarkLabels(mark);

  // A highlight keeps the highlighter's own colours: they mean something in
  // the key at the front of the guide, and offering the shape palette here
  // would quietly break that.
  const palette = mark.tool === 'highlight'
    ? BsrAnnotate.HIGHLIGHTS.map((h) => ({ id: h.id, name: h.name, value: h.fill }))
    : BsrAnnotate.COLOURS;

  el.markColours.replaceChildren();
  for (const colour of palette) {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = colourName(colour);
    b.dataset.i18nTitle = `renderer.colour.${colour.id}`;
    b.style.background = colour.value;
    if (colour.id === mark.colour) b.className = 'chosen';
    b.addEventListener('click', () => changeMark(mark.id, { colour: colour.id }));
    el.markColours.append(b);
  }

  el.markSizeWrap.hidden = mark.tool !== 'text';
  if (mark.tool === 'text') el.markSize.value = mark.size || 'medium';

  // Any colour, for everything but a highlight - whose colours mean something
  // in the key at the front of the guide.
  el.markCustom.hidden = mark.tool === 'highlight';
  el.markColourCustom.value = BsrAnnotate.colourValue(mark.colour);
  el.markColourCustom.classList.toggle('chosen', BsrAnnotate.isHex(mark.colour));
  const box = BsrAnnotate.isTextBox(mark);
  el.markCard.hidden = !box;
  if (box) {
    const card = BsrAnnotate.cardOf(mark);
    el.markCardFill.value = card.fill;
    el.markCardOpacity.value = String(Math.round(card.opacity * 100));
  }
  // The eyedropper is Chromium's own. Hidden rather than broken where there is
  // none.
  const canPick = typeof window.EyeDropper === 'function';
  el.markColourPick.hidden = !canPick;
  el.markCardPick.hidden = !canPick;

  el.markBar.hidden = false;

  // The strip floats over the top-left of the picture (D-64), which is exactly
  // where a mark near the top of a screenshot keeps its handles - and the top
  // of a screenshot, where the title bar and the menus are, is the most marked
  // up part of any picture there is. Seen in a window screenshot: a circle with
  // its two upper corners underneath the strip.
  //
  // Measured rather than guessed at a percentage, because the strip's width
  // depends on what is in it: a label carries a size control and a highlight
  // does not.
  el.markBar.classList.remove('low');
  const shot = el.shot.getBoundingClientRect();
  const bar = el.markBar.getBoundingClientRect();
  if (shot.width && shot.height && bar.width) {
    const b = BsrAnnotate.boundsOf(mark, 2);
    const box = { top: shot.top + (b.y / 100) * shot.height,
                  bottom: shot.top + ((b.y + b.h) / 100) * shot.height,
                  left: shot.left + (b.x / 100) * shot.width,
                  right: shot.left + ((b.x + b.w) / 100) * shot.width };
    const over = box.top < bar.bottom + 6 && box.bottom > bar.top - 6
              && box.left < bar.right + 6 && box.right > bar.left - 6;
    // Not for a mark that runs the height of the picture: it would be covered
    // at either end, and moving the strip would be motion for nothing.
    const wholeHeight = box.bottom - box.top > shot.height - bar.height * 2 - 24;
    el.markBar.classList.toggle('low', over && !wholeHeight);
  }
}

/** Translate the selected mark without resetting an open colour/card editor. */
function paintMarkLabels(mark) {
  el.markKind.textContent = BsrAnnotate.isTextBox(mark) ? tr('mark.textBox')
    : (MARK_NAMES[mark.tool] ? tr(MARK_NAMES[mark.tool]) : tr('mark.default'));
  const hints = { arrow: 'mark.hintArrow', text: 'mark.hintText' };
  el.markHint.textContent = BsrAnnotate.isTextBox(mark) ? tr('mark.hintTextBox')
    : tr(hints[mark.tool] || 'mark.hintResize');
}

function selectMark(id) {
  selectedMarkId = id;
  const step = steps.find((s) => s.id === selectedId);
  placeMarks(step);
  paintMarkBar();
}

/**
 * A text box made tall enough for its words, measured against the picture on
 * screen. Anything else comes back as it was.
 */
function fitText(mark) {
  return BsrAnnotate.isTextBox(mark) && el.shot.naturalWidth
    ? BsrAnnotate.fitTextBox(mark, el.shot.naturalWidth, el.shot.naturalHeight)
    : mark;
}

/** A text box's lettering at one of the three sizes, for the picture on screen. */
function fontPctNow(size) {
  return BsrAnnotate.fontPctFor(el.shot.naturalWidth || 1000, el.shot.naturalHeight || 1000, size);
}

/** Changes one field of one mark, as one undoable step. */
async function changeMark(id, patch) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  await commitMarks(step, (step.marks || [])
    .map((m) => (m.id === id ? fitText({ ...m, ...patch }) : m)));
  paintMarkBar();
}

/**
 * Draws a change without saving it, while a colour or the slider is still
 * being moved. Saved once, when it is let go - one undo, not forty.
 */
function previewMark(id, patch) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  placeMarks({ ...step, marks: (step.marks || [])
    .map((m) => (m.id === id ? fitText({ ...m, ...patch }) : m)) });
}

/** Chromium reports #rrggbb; anything else is turned into that or refused. */
function asHex(value) {
  if (BsrAnnotate.isHex(value)) return value.toLowerCase();
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(String(value || ''));
  if (!m) return null;
  return '#' + m.slice(1, 4).map((n) => Math.min(255, Number(n)).toString(16).padStart(2, '0')).join('');
}

/**
 * Takes a colour from anywhere on the screen - the screenshot included - so a
 * text box can be made in the exact colours around it.
 */
async function pickFromScreen(apply) {
  if (typeof window.EyeDropper !== 'function') return;
  try {
    const { sRGBHex } = await new window.EyeDropper().open();
    const hex = asHex(sRGBHex);
    if (hex) await apply(hex);
  } catch {
    // Escape, or a click that picked nothing. Nothing changes.
  }
}

el.markColourCustom.addEventListener('input', () => {
  const m = selectedMark();
  if (m) previewMark(m.id, { colour: el.markColourCustom.value });
});
el.markColourCustom.addEventListener('change', () => {
  const m = selectedMark();
  if (m) changeMark(m.id, { colour: el.markColourCustom.value });
});
el.markColourPick.addEventListener('click', () => pickFromScreen(async (hex) => {
  const m = selectedMark();
  if (m) await changeMark(m.id, { colour: hex });
}));

const cardPatch = (m, change) => ({ card: { ...BsrAnnotate.cardOf(m), ...change } });

el.markCardFill.addEventListener('input', () => {
  const m = selectedMark();
  if (m) previewMark(m.id, cardPatch(m, { fill: el.markCardFill.value }));
});
el.markCardFill.addEventListener('change', () => {
  const m = selectedMark();
  if (m) changeMark(m.id, cardPatch(m, { fill: el.markCardFill.value }));
});
el.markCardPick.addEventListener('click', () => pickFromScreen(async (hex) => {
  const m = selectedMark();
  // Taking a colour for the card is asking to see it: a see-through card
  // would show nothing of what was just picked.
  if (m) {
    const card = BsrAnnotate.cardOf(m);
    await changeMark(m.id, cardPatch(m, { fill: hex, opacity: card.opacity || 1 }));
  }
}));
el.markCardOpacity.addEventListener('input', () => {
  const m = selectedMark();
  if (m) previewMark(m.id, cardPatch(m, { opacity: Number(el.markCardOpacity.value) / 100 }));
});
el.markCardOpacity.addEventListener('change', () => {
  const m = selectedMark();
  if (m) changeMark(m.id, cardPatch(m, { opacity: Number(el.markCardOpacity.value) / 100 }));
});

async function deleteMark(id) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  await commitMarks(step, (step.marks || []).filter((m) => m.id !== id));
  selectMark(null);
}

el.markSize.addEventListener('change', () => {
  const mark = selectedMark();
  if (!mark) return;
  const size = el.markSize.value;
  changeMark(mark.id, BsrAnnotate.isTextBox(mark) ? { size, fontPct: fontPctNow(size) } : { size });
});
el.markDelete.addEventListener('click', () => {
  const mark = selectedMark();
  if (mark) deleteMark(mark.id);
});
el.markDone.addEventListener('click', () => selectMark(null));

/** Where a pointer is on the picture, in percentages, or null if it is off it. */
function pictureAt(clientX, clientY) {
  const r = el.shot.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) {
    return null;
  }
  return { x: ((clientX - r.left) / r.width) * 100,
           y: ((clientY - r.top) / r.height) * 100 };
}

/** The mark under a pointer, when there is one and nothing else wants the click. */
function markUnder(clientX, clientY) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step || !step.marks || !step.marks.length) return null;
  const at = pictureAt(clientX, clientY);
  return at ? BsrAnnotate.markAt(step.marks, at.x, at.y) : null;
}

/** Anything belonging to the controls, rather than to the picture. */
const onTheControls = (target) =>
  Boolean(target && target.closest
          && target.closest('#mark-bar, #label-input'));

// Picking one up. Not on the marks layer itself: it takes no pointer events, so
// that a drag which starts over a mark can still draw a new one when a tool is
// armed, and the picture underneath stays draggable for the click marker.
el.wrap.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || armedTool || !selectedId) return;
  // The click marker and its handle are on a layer above this and speak first.
  if (e.target.closest
      && e.target.closest('.bsr-marker, .rotate-handle, .mark-handle')) return;
  // The strip and the label box float over the picture, so a click on either
  // is also a mousedown on the picture's wrapper. Reported as "I cannot
  // interact with its options": the handler found no mark under the strip,
  // deselected, and took the button out of the document before the click
  // arrived on it. A select never opened at all, because preventDefault on a
  // mousedown is what stops a dropdown.
  if (onTheControls(e.target)) return;

  const mark = markUnder(e.clientX, e.clientY);
  if (!mark) { if (selectedMarkId) selectMark(null); return; }

  e.preventDefault();
  selectMark(mark.id);
  const at = pictureAt(e.clientX, e.clientY);
  markMove = { id: mark.id, from: at, origin: mark, moved: false };
});

window.addEventListener('mousemove', (e) => {
  if (!markMove) return;
  const at = pictureAt(e.clientX, e.clientY);
  if (!at) return;

  const dx = at.x - markMove.from.x;
  const dy = at.y - markMove.from.y;
  if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) markMove.moved = true;
  if (!markMove.moved) return;

  // Drawn from the step as it would be, not written down until the mouse is
  // let go: a drag is one change, not sixty.
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  const preview = (step.marks || [])
    .map((m) => (m.id === markMove.id ? BsrAnnotate.movedBy(markMove.origin, dx, dy) : m));
  placeMarks({ ...step, marks: preview });
});

window.addEventListener('mouseup', async (e) => {
  const move = markMove;
  markMove = null;
  if (!move || !move.moved) return;

  const at = pictureAt(e.clientX, e.clientY);
  const step = steps.find((s) => s.id === selectedId);
  if (!at || !step) { placeMarks(step); return; }

  const dx = at.x - move.from.x;
  const dy = at.y - move.from.y;
  await commitMarks(step, (step.marks || [])
    .map((m) => (m.id === move.id ? BsrAnnotate.movedBy(move.origin, dx, dy) : m)));
  paintMarkBar();
});

// ---- taking an end of a mark ---------------------------------------------------
// Rotation, without a rotate tool. An arrow is two points: drag either and the
// other stays where it is, which turns the arrow about the end that is pointing
// at something and sets its length in the same gesture. Reported as "there is
// no simple rotation of the drawn arrows" - there was none at all, and a badly
// aimed arrow had to be deleted and drawn again.
//
// The same handles resize a box, a ring and a highlight, which had exactly the
// same problem and nobody had said so yet.

let handleDrag = null;

/**
 * Where a pointer is on the picture, clamped to it. `pictureAt` returns null
 * off the edge, which is right for deciding what was clicked and wrong in the
 * middle of a drag: an arrow being swung past the edge of the screenshot would
 * stop dead rather than stop at the edge.
 */
function pictureNear(clientX, clientY) {
  const r = el.shot.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const pc = (v, lo, span) => Math.max(0, Math.min(100, ((v - lo) / span) * 100));
  return { x: pc(clientX, r.left, r.width), y: pc(clientY, r.top, r.height) };
}

/** The shape of the picture as it is displayed, so a snapped angle is the angle
    somebody sees rather than one in a coordinate space nothing is drawn in. */
function pictureAspect() {
  const r = el.shot.getBoundingClientRect();
  return r.height ? r.width / r.height : 1;
}

el.markHandles.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || armedTool || !selectedId) return;
  const dot = e.target.closest && e.target.closest('.mark-handle');
  if (!dot) return;
  const mark = selectedMark();
  if (!mark) return;

  e.preventDefault();
  // Kept from the wrapper underneath, which would otherwise take this as
  // picking the mark up and move the whole of it. The window-level mousedown
  // that closes menus does not see it either, so the menu is closed by hand.
  e.stopPropagation();
  closeContext();
  handleDrag = { id: mark.id, key: dot.dataset.handle, origin: mark, next: null };
});

window.addEventListener('mousemove', (e) => {
  if (!handleDrag) return;
  const at = pictureNear(e.clientX, e.clientY);
  const step = steps.find((s) => s.id === selectedId);
  if (!at || !step) return;

  // Drawn as it would be, written down only when the mouse is let go: a drag
  // is one change to undo, not sixty.
  handleDrag.next = BsrAnnotate.withHandle(
    handleDrag.origin, handleDrag.key, at.x, at.y,
    { snap: e.shiftKey, aspect: pictureAspect() });
  placeMarks({ ...step,
               marks: (step.marks || [])
                 .map((m) => (m.id === handleDrag.id ? handleDrag.next : m)) });
});

window.addEventListener('mouseup', async () => {
  const drag = handleDrag;
  handleDrag = null;
  if (!drag || !drag.next) return;

  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;
  // A text box dragged narrower needs more lines, so more height.
  await commitMarks(step, (step.marks || [])
    .map((m) => (m.id === drag.id ? fitText(drag.next) : m)));
  paintMarkBar();
});

// The pointer says when there is something to pick up.
el.wrap.addEventListener('mousemove', (e) => {
  if (armedTool || markMove) return;
  if (onTheControls(e.target)) { el.wrap.classList.remove('pickable'); return; }
  el.wrap.classList.toggle('pickable', Boolean(markUnder(e.clientX, e.clientY)));
});

// Double-clicking a label is the obvious way to retype it.
el.wrap.addEventListener('dblclick', (e) => {
  if (armedTool || onTheControls(e.target)) return;
  const mark = markUnder(e.clientX, e.clientY);
  if (mark && mark.tool === 'text') openLabel(0, 0, mark);
});

/**
 * Writing a label on the picture.
 *
 * Typed where it will appear rather than in a dialog: a caption is a thing
 * about a particular spot on a screenshot, and typing it three inches away
 * from that spot is how labels end up pointing at nothing.
 *
 * `editing` is the mark being changed, or null for a new one.
 */
let labelAt = null;
let labelEditing = null;
// The box being typed into, in percentages, or null for a label at a point.
let labelBox = null;

/** Keeps a text box's editor as tall as what is typed in it. */
function growLabel() {
  if (!labelBox) return;
  el.labelInput.style.height = 'auto';
  el.labelInput.style.height = `${el.labelInput.scrollHeight}px`;
}

function openLabel(clientX, clientY, editing = null, drawn = null) {
  const shot = el.shot.getBoundingClientRect();
  if (!shot.width || !shot.height) return;

  labelEditing = editing;
  labelBox = editing ? (editing.rect ? { ...editing.rect } : null) : drawn;
  labelAt = labelBox ? { x: labelBox.x, y: labelBox.y }
    : editing ? { x: editing.at.x, y: editing.at.y }
    : { x: ((clientX - shot.left) / shot.width) * 100,
        y: ((clientY - shot.top) / shot.height) * 100 };

  const wrap = el.wrap.getBoundingClientRect();
  const left = shot.left - wrap.left + (labelAt.x / 100) * shot.width;
  const top = shot.top - wrap.top + (labelAt.y / 100) * shot.height;
  const colour = BsrAnnotate.colourValue(editing ? editing.colour : markColour);
  const box = el.labelInput;

  // The words being changed are hidden while they are retyped. Otherwise the
  // old ones sit underneath the new, and nobody can read either.
  const step = steps.find((s) => s.id === selectedId);
  if (editing && step) {
    placeMarks({ ...step, marks: (step.marks || []).filter((m) => m.id !== editing.id) });
  }

  box.value = editing ? (editing.text || '') : '';
  box.style.left = `${Math.round(left)}px`;
  box.style.color = colour;

  if (labelBox) {
    // Typed where it will appear and at the size it will appear: the editor
    // is the card, with the same padding and the same lettering.
    const size = (editing && editing.size) || 'medium';
    const pct = Number(editing && editing.fontPct) > 0 ? editing.fontPct : fontPctNow(size);
    const font = (pct / 100) * shot.height;
    const card = editing ? BsrAnnotate.cardOf(editing) : { fill: '#ffffff', opacity: 0.9 };
    const hex = card.fill.slice(1);
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
    box.classList.add('as-box');
    box.wrap = 'soft';
    box.maxLength = 2000;
    box.style.top = `${Math.round(top)}px`;
    box.style.width = `${Math.max(40, Math.round((labelBox.w / 100) * shot.width))}px`;
    box.style.minHeight = `${Math.round((labelBox.h / 100) * shot.height)}px`;
    box.style.fontSize = `${Math.max(9, font)}px`;
    box.style.padding = `${Math.round(font * 0.4)}px`;
    box.style.background = `rgba(${rgb}, ${Math.max(card.opacity, 0.35)})`;
    box.setAttribute('aria-label', tr('mark.textBox'));
    box.dataset.i18nAriaLabel = 'renderer.mark.textBox';
  } else {
    // Roughly the size it will end up, so what is typed looks like what appears.
    const scale = el.shot.naturalWidth ? shot.width / el.shot.naturalWidth : 1;
    const size = BsrAnnotate.fontFor(el.shot.naturalWidth || 1000, el.shot.naturalHeight || 1000,
                                     BsrAnnotate.sizeScale(editing && editing.size)) * scale;
    box.classList.remove('as-box');
    box.wrap = 'off';
    box.maxLength = 120;
    // The anchor is the baseline of the lettering, so the box sits above it.
    box.style.top = `${Math.round(top - size)}px`;
    box.style.width = `${Math.max(160, Math.round(size * 12))}px`;
    box.style.minHeight = '';
    box.style.fontSize = `${Math.max(11, Math.round(size))}px`;
    box.style.padding = '';
    box.style.background = '';
    box.setAttribute('aria-label', tr('mark.labelText'));
    box.dataset.i18nAriaLabel = 'renderer.mark.labelText';
  }
  box.style.height = '';
  box.hidden = false;
  growLabel();
  box.focus();
  box.select();
}

function closeLabel() {
  const editing = labelEditing;
  el.labelInput.hidden = true;
  el.labelInput.value = '';
  labelAt = null;
  labelEditing = null;
  labelBox = null;
  // Put back what was hidden while it was being retyped.
  if (editing) placeMarks(steps.find((s) => s.id === selectedId));
}

async function commitLabel() {
  const raw = el.labelInput.value;
  const box = labelBox;
  // A box keeps the lines it was given. A label is one line, so a stray line
  // break becomes a space rather than vanishing into the word beside it.
  const text = box ? raw.trim() : raw.replace(/\s*\n\s*/g, ' ').trim();
  const step = steps.find((s) => s.id === selectedId);
  const at = labelAt;
  const editing = labelEditing;
  closeLabel();
  if (!step || !at) return;

  // Empty words are not a label. Emptying an existing one deletes it, which is
  // what somebody who selects all and presses Delete means by it.
  if (!text) {
    if (editing) {
      await commitMarks(step, (step.marks || []).filter((m) => m.id !== editing.id));
    }
    return;
  }

  if (editing) {
    await commitMarks(step, (step.marks || [])
      .map((m) => (m.id === editing.id ? fitText({ ...m, text }) : m)));
    return;
  }

  const id = `mk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  // A drawn box starts on a white card, nearly solid: readable over anything,
  // and the colour and the slider on the strip change it from there.
  const mark = box
    ? fitText({ id, tool: 'text', colour: markColour, size: 'medium',
                fontPct: fontPctNow('medium'), rect: box,
                card: { fill: '#ffffff', opacity: 0.9 }, text })
    : { id, tool: 'text', colour: markColour, at, text };
  await commitMarks(step, [...(step.marks || []), mark]);
}

el.labelInput.addEventListener('input', growLabel);

el.labelInput.addEventListener('keydown', (e) => {
  // Enter saves, as it always has. Shift+Enter is a new line, in a box only:
  // a label is one line.
  if (e.key === 'Enter' && !(e.shiftKey && labelBox)) { e.preventDefault(); commitLabel(); }
  else if (e.key === 'Escape') { e.preventDefault(); closeLabel(); }
  // Typing a label is not typing at the window: without this a letter or a
  // space would also reach the shortcuts.
  e.stopPropagation();
});
el.labelInput.addEventListener('blur', () => {
  if (!el.labelInput.hidden) commitLabel();
});

/**
 * Right-clicking the highlighter offers its colours. A guide that uses more
 * than one colour needs them chosen deliberately, and a menu on the tool is
 * where a person looks for that rather than in Settings.
 */
/**
 * Right-clicking a shape tool offers the colours a mark can be drawn in.
 *
 * The same gesture as the highlighter's, on the tools it applies to, because
 * one place to look for "what colour" is better than a menu on the tool and a
 * setting in a dialog that disagree.
 */
for (const name of ['box', 'ellipse', 'arrow', 'text']) {
  TOOL_BUTTONS()[name].addEventListener('contextmenu', (e) => {
    e.preventDefault();
    el.hueMenu.replaceChildren();

    for (const colour of BsrAnnotate.COLOURS) {
      const b = document.createElement('button');
      b.type = 'button';
      if (colour.id === markColour) b.className = 'chosen';

      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.style.background = colour.value;

      const label = document.createElement('span');
      label.textContent = colourName(colour);

      b.append(swatch, label);
      b.addEventListener('click', async () => {
        markColour = colour.id;
        el.hueMenu.hidden = true;
        await window.bsr.setSettings({ markColour: colour.id });
        // Choosing a colour is choosing to draw with it.
        if (armedTool !== name) armTool(name);
      });
      el.hueMenu.append(b);
    }

    el.hueMenu.style.left = `${e.clientX}px`;
    el.hueMenu.style.top = `${e.clientY}px`;
    el.hueMenu.hidden = false;
  });
}

el.highlight.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  el.hueMenu.replaceChildren();

  for (const hue of BsrAnnotate.HIGHLIGHTS) {
    const b = document.createElement('button');
    b.type = 'button';
    if (hue.id === highlightId) b.className = 'chosen';

    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = hue.fill;

    const label = document.createElement('span');
    label.textContent = colourName(hue);

    b.append(swatch, label);
    b.addEventListener('click', async () => {
      highlightId = hue.id;
      el.hueMenu.hidden = true;
      await window.bsr.setSettings({ highlightColour: hue.id });
      // Choosing a colour is choosing to use it.
      if (armedTool !== 'highlight') armTool('highlight');
    });
    el.hueMenu.append(b);
  }

  el.hueMenu.style.left = `${e.clientX}px`;
  el.hueMenu.style.top = `${e.clientY}px`;
  el.hueMenu.hidden = false;
});

window.addEventListener('mousedown', (e) => {
  if (!el.hueMenu.hidden && !el.hueMenu.contains(e.target)) el.hueMenu.hidden = true;
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') el.hueMenu.hidden = true;
});

// Through TOOL_BUTTONS, not el[name]. A tool's name and the key its button
// happens to have in `el` are two different things, and the day they stopped
// matching - the Label tool is `el.textTool`, because `el.text` is the step's
// description box - `el[name]` quietly wired the Label tool to the textarea.
for (const [name, button] of Object.entries(TOOL_BUTTONS())) {
  button.addEventListener('click', () => armTool(name));
}

el.wrap.addEventListener('mousedown', (e) => {
  if (!armedTool || !selectedId) return;
  // The left button only. Every other mousedown here starts a drag that means
  // something - moving the marker, turning it - and each of those checks the
  // button; this one never did, so with a tool armed a RIGHT-click drew a mark
  // as well as opening the menu. Reported as "I tried to right click and it
  // actually placed an arrow", which is exactly what it did.
  if (e.button !== 0) return;
  e.preventDefault();

  // The Text tool is dragged like a box: a click places a label, and a drag
  // draws a box for the words to wrap inside. Which of the two is decided when
  // the mouse is let go.
  const r = el.shot.getBoundingClientRect();
  dragStart = { x: e.clientX - r.left, y: e.clientY - r.top };
  Object.assign(el.selection.style, { left: `${dragStart.x}px`, top: `${dragStart.y}px`,
                                      width: '0px', height: '0px' });
  // From the start point to itself: nothing to see yet, but it puts the right
  // one of the two on screen before the pointer moves.
  previewDrag(dragStart, dragStart);
});

window.addEventListener('mousemove', (e) => {
  if (!dragStart) return;
  const r = el.shot.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - r.left, r.width));
  const y = Math.max(0, Math.min(e.clientY - r.top, r.height));
  Object.assign(el.selection.style, {
    left: `${Math.min(x, dragStart.x)}px`,
    top: `${Math.min(y, dragStart.y)}px`,
    width: `${Math.abs(x - dragStart.x)}px`,
    height: `${Math.abs(y - dragStart.y)}px`,
  });

  // The whole point of the preview: redrawn as the pointer moves. Without this
  // the circle and the arrow were drawn once, at zero size, and never again.
  previewDrag(dragStart, { x, y });
});

window.addEventListener('mouseup', async (e) => {
  if (!dragStart) return;

  const r = el.shot.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - r.left, r.width));
  const y = Math.max(0, Math.min(e.clientY - r.top, r.height));
  const sel = {
    left: Math.min(x, dragStart.x), top: Math.min(y, dragStart.y),
    width: Math.abs(x - dragStart.x), height: Math.abs(y - dragStart.y),
  };
  const from = { x: dragStart.x, y: dragStart.y };
  const to = { x, y };
  dragStart = null;
  el.selection.hidden = true;
  showPreview(false);

  // A box only needs the region; an arrow needs to know which end the reader
  // should be looking at, so the raw drag is kept as well.
  const rect = { x: sel.left, y: sel.top, w: sel.width, h: sel.height };

  if (armedTool === 'text') {
    // Big enough to have been meant as a box, or it was a click.
    if (sel.width >= 16 && sel.height >= 12) {
      openLabel(0, 0, null, { x: (sel.left / r.width) * 100, y: (sel.top / r.height) * 100,
                              w: (sel.width / r.width) * 100, h: (sel.height / r.height) * 100 });
    } else {
      openLabel(r.left + from.x, r.top + from.y);
    }
    return;
  }
  // `sel`, not `rect`: applyCrop works in the displayed box's own terms. And
  // `r.width` from up there, measured with the drag - not re-measured later,
  // which is a different number if anything reflowed in between.
  if (armedTool === 'crop') { await applyCrop(sel, r.width); return; }

  if (!BsrAnnotate.isDeliberate(armedTool, rect, from, to)) return;

  await applyMark(armedTool, { sel, from, to }, r.width, r.height);
});

/**
 * Burns a mark into the screenshot.
 *
 * Blur and the annotation tools share everything except what is painted: read
 * the file, map the drag from displayed pixels to image pixels, draw, write
 * back with the original stashed for undo.
 */
/**
 * Trims the screenshot to the dragged region.
 *
 * Separate from applyMark because it is not a mark: it changes the size of the
 * picture, which is the one edit the click marker's position depends on. The
 * main process cuts the step's `frame` by the same proportion, and the marker
 * - a percentage of that frame - goes on pointing at the same thing.
 */
async function applyCrop(sel, displayedWidth) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;

  const dataUrl = await window.bsr.shotData(step.screenshot);
  if (!dataUrl) { showNotice(() => tr('error.screenshot')); return; }

  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve; img.onerror = reject; img.src = dataUrl;
  });

  // Measured when the drag ended, not now. Reading it here would ask the
  // element how wide it is AFTER two awaits, and a window resized or a notice
  // strip appearing in between changes the answer - scaling a selection taken
  // at the old width by the new one, and cropping to the wrong region.
  const ratio = img.naturalWidth / displayedWidth;
  const image = { width: img.naturalWidth, height: img.naturalHeight };
  const rect = BsrCrop.clamp({
    x: sel.left * ratio, y: sel.top * ratio,
    w: sel.width * ratio, h: sel.height * ratio,
  }, image);

  if (!BsrCrop.isDeliberate(rect, image)) return;

  // Said before it happens, not discovered in the finished document. Cropping
  // the click out is a legitimate thing to want - trimming to a panel the
  // click was not in - but it should never be a surprise.
  // The marker the step actually shows, which is the dragged one where there
  // is one. Asking about the recorded click would warn about the wrong thing.
  if (BsrCrop.losesAnyMarker(step, rect, image)) {
    const ok = confirm(tr('crop.confirm'));
    if (!ok) return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = rect.w;
  canvas.height = rect.h;
  canvas.getContext('2d')
    .drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);

  const r = await window.bsr.cropStep(step.id, canvas.toDataURL('image/png'),
                                      rect, image);
  if (!r || !r.ok) { showNotice(() => (r && r.error) || tr('error.crop')); return; }

  steps[steps.indexOf(step)] = r.step;
  armTool('crop');       // one crop at a time, so the next drag is deliberate
  select(step.id);
}

/** A new mark, in percentages of the picture, from a drag in CSS pixels. */
function markFromDrag(tool, { sel, from, to }, displayedWidth, displayedHeight) {
  const pc = (v, span) => (v / span) * 100;
  const base = {
    id: `mk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    tool,
    colour: tool === 'highlight' ? highlightId : markColour,
  };

  if (tool === 'arrow') {
    return { ...base,
             from: { x: pc(from.x, displayedWidth), y: pc(from.y, displayedHeight) },
             to: { x: pc(to.x, displayedWidth), y: pc(to.y, displayedHeight) } };
  }
  return { ...base,
           rect: { x: pc(sel.left, displayedWidth), y: pc(sel.top, displayedHeight),
                   w: pc(sel.width, displayedWidth), h: pc(sel.height, displayedHeight) } };
}

/** Sends a step's marks, and puts them on screen. */
async function commitMarks(step, marks) {
  const r = await window.bsr.setMarks(step.id, marks);
  if (!r || !r.ok) {
    showNotice(() => (r && r.error) || tr('error.marks'));
    placeMarks(step);
    return false;
  }
  // A reply that says ok without handing back the step would otherwise write
  // `undefined` into the list, and the next thing to read `.id` off it dies -
  // a page-wide failure a long way from the cause.
  if (r.step) steps[steps.indexOf(step)] = r.step;
  placeMarks(steps.find((s) => s && s.id === step.id) || step);
  renderList();
  return true;
}

async function applyMark(tool, drag, displayedWidth, displayedHeight) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;

  // A box, a ring, an arrow or a highlight is DATA now: it can be deleted,
  // recoloured or moved afterwards, and it is burned into the pixels only on
  // the way into a document that cannot layer anything over a picture.
  if (tool !== 'blur') {
    const mark = markFromDrag(tool, drag, displayedWidth, displayedHeight);
    await commitMarks(step, [...(step.marks || []), mark]);
    return;
  }

  // Blur is the exception, and always will be. It destroys the pixels on
  // purpose: a redacted guide whose screenshot still holds the data is a lie.
  await applyPixels(tool, drag, displayedWidth);
}

async function applyPixels(tool, { sel, from, to }, displayedWidth) {
  const step = steps.find((s) => s.id === selectedId);
  if (!step) return;

  const dataUrl = await window.bsr.shotData(step.screenshot);
  if (!dataUrl) { showNotice(() => tr('error.screenshot')); return; }

  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve; img.onerror = reject; img.src = dataUrl;
  });

  // The selection is in displayed CSS pixels; the file is in physical pixels.
  const ratio = img.naturalWidth / displayedWidth;
  const x = Math.round(sel.left * ratio);
  const y = Math.round(sel.top * ratio);
  const w = Math.round(sel.width * ratio);
  const h = Math.round(sel.height * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  if (tool === 'blur') {
    // Pixelate first, then blur the pixelated block. Blur alone can leave
    // enough structure to read short text back; downsampling actually
    // discards it.
    const sw = Math.max(1, Math.round(w / 16));
    const sh = Math.max(1, Math.round(h / 16));
    const small = document.createElement('canvas');
    small.width = sw; small.height = sh;
    small.getContext('2d').drawImage(img, x, y, w, h, 0, 0, sw, sh);

    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.drawImage(small, 0, 0, sw, sh, x, y, w, h);
    ctx.restore();
  } else {
    BsrAnnotate.draw(ctx, tool, {
      rect: { x, y, w, h },
      from: { x: Math.round(from.x * ratio), y: Math.round(from.y * ratio) },
      to: { x: Math.round(to.x * ratio), y: Math.round(to.y * ratio) },
      width: img.naturalWidth,
      height: img.naturalHeight,
      highlight: BsrAnnotate.highlightFill(highlightId),
    });
  }

  const out = canvas.toDataURL('image/png');

  let r;
  try {
    r = await window.bsr.redactStep(step.id, out, tool,
                                    tool === 'highlight' ? highlightId : '');
  } catch (err) {
    showNotice(() => tr('error.markArea', { error: err.message }));
    return;
  }
  if (!r.ok) { showNotice(() => r.error); return; }

  steps[steps.indexOf(step)] = r.step;
  select(step.id);
}

// ---- export -------------------------------------------------------------------

let exportPurpose = null;
function paintExportNote() {
  if (exportPurpose === null) return;
  el.expNote.textContent = exportPurpose === 'evidence'
    ? tr('export.evidenceNote') : tr('export.instructionsNote');
}

/** Opens the export dialog. A function, so the finished bar calls it directly. */
async function openExport() {
  if (!steps.length) {
    showNotice(() => tr('export.nothing'));
    return;
  }
  if (!el.expTitle.value) el.expTitle.value = el.sessionName.value || tr('export.defaultTitle');

  // Say what will happen to THIS recording, not what usually happens: an
  // evidence record is deliberately not rewritten into instructions.
  const s = await window.bsr.getSession();
  exportPurpose = s.purpose;
  paintExportNote();

  el.exportDlg.showModal();
}

el.exportBtn.addEventListener('click', openExport);

el.expCancel.addEventListener('click', () => el.exportDlg.close());

el.expGo.addEventListener('click', async () => {
  el.exportDlg.close();
  // A large recording spends several seconds re-encoding screenshots before the
  // save dialog appears. Without this the window simply looks frozen.
  showSaveMessage(() => tr('export.exporting'));
  // One at a time: a second click during a slow export started a second one.
  el.exportBtn.disabled = true;
  el.finishedExport.disabled = true;
  let r;
  try {
    r = await window.bsr.exportSteps(el.expFormat.value, el.expTitle.value);
  } finally {
    el.exportBtn.disabled = false;
    el.finishedExport.disabled = false;
  }
  if (!r || r.cancelled) { showSaveMessage(() => ''); return; }
  if (!r.ok) {
    // Cleared: "Exporting…" used to stay in the footer after the export failed,
    // behind a blocking box carrying the operating system's own error text.
    showSaveMessage(() => '');
    showNotice(() => r.error || tr('error.export'));
    return;
  }
  showSaveMessage(() => tr('export.path', { file: r.file }));
  // Where it went, and the two things anyone does next with a file they just
  // made. The footer's path was plain text, and its Show in Explorer opened the
  // recording's folder rather than the export's. No Settings link: most export
  // warnings - the LaTeX upload instructions among them - are nothing to do with
  // Settings, and a link beside them sent people looking for a setting that is
  // not there.
  const name = String(r.file).split(/[\\/]/).pop();
  showNotice(() => r.warning ? tr('export.warning', { name, warning: r.warning }) : tr('export.success', { name }), {
    actions: [
      { label: () => tr('export.open'), run: () => window.bsr.showExport('open') },
      { label: () => tr('export.showFolder'), run: () => window.bsr.showExport('folder') },
    ],
  });
});

// ---- settings ----------------------------------------------------------------

function paintSettings(v) {
  el.language.value = BsrI18n.resolveLocale(v.language);
  el.root.value = v.saveRoot;
  el.keyboard.checked = v.recordKeyboard !== false;
  el.brand.value = v.brandName || '';
  el.logo.value = v.brandLogo || '';
  el.footer.value = v.brandFooter || '';
  el.template.value = v.templatePath || '';
  paintTemplates(v.templatePath || '');
  highlightId = v.highlightColour || 'yellow';
  markColour = v.markColour || 'red';
  stepsCollapsed = v.stepsCollapsed === true;
  paintCollapsed();
  // Already on the settings we were handed - painting it back would be a write
  // of the value we just read.
  setStepsWidth(v.stepsWidth, { persist: false });
  paintLegendMeanings(v);
  el.marker.value = v.markerStyle || 'circle';
  el.markerBold.checked = Boolean(v.markerBold);
  // Absent means shown, matching the settings file: somebody upgrading expects
  // the marker they have always had.
  el.showMarker.checked = v.showClickMarker !== false;
  markerOpts = { style: el.marker.value, bold: el.markerBold.checked,
                 show: el.showMarker.checked };
  el.format.value = v.imageFormat;
  el.quality.value = v.imageQuality;
  el.qualityVal.textContent = String(v.imageQuality);
  el.frame.value = v.imageFrame || 'window';
  el.scale.value = Math.round(v.imageScale * 100);
  el.scaleVal.textContent = `${Math.round(v.imageScale * 100)}%`;
  // Quality only means anything for a lossy format.
  el.qualityField.style.display = v.imageFormat === 'jpeg' ? 'flex' : 'none';
}

/**
 * Which build this is. The version number is not enough on its own - it stayed
 * at 0.1.0 across a day of changes - so the commit and the build time are shown
 * with it, and the capture engine separately, since the two halves are built
 * independently and a stale engine looks exactly like a fix that did not work.
 */
/** Base name of a path, on either separator. */
const baseName = (p) => (p || '').split(/[\\/]/).pop();

/**
 * Fills the template picker and names, in the export dropdown, the template
 * that would actually be used.
 *
 * The dropdown used to say "choose one in Settings" whenever nothing had been
 * chosen, which was untrue: a Word template ships with the app and is used when
 * nothing else is set. Saying otherwise sent people looking for a file they did
 * not need.
 */
async function paintTemplates(chosenPath) {
  let templates = [];
  let effective = { path: chosenPath, chosen: Boolean(chosenPath) };
  try {
    const r = await window.bsr.listTemplates();
    templates = (r && r.templates) || [];
    effective = await window.bsr.effectiveTemplate();
  } catch { /* leave the picker as it is rather than blanking it */ }

  if (el.templateList) {
    el.templateList.replaceChildren();
    for (const t of templates) {
      const o = document.createElement('option');
      o.value = t.path;
      o.textContent = t.origin === 'builtin' ? tr('template.builtin', { name: t.name }) : t.name;
      el.templateList.append(o);
    }
    // A file chosen with the browser may sit outside both folders.
    if (chosenPath && !templates.some((t) => t.path === chosenPath)) {
      const o = document.createElement('option');
      o.value = chosenPath;
      o.textContent = tr('template.ownFile', { name: baseName(chosenPath) });
      el.templateList.append(o);
    }
    el.templateList.value = effective.path || '';
  }

  const name = baseName(effective.path);
  const mine = effective.chosen;
  el.optTemplate.textContent = !name
    ? tr('template.noneAvailable')
    : /\.docx$/i.test(name)
      ? tr(mine ? 'template.wordOwn' : 'template.wordBuiltin', { name })
      : tr(mine ? 'template.own' : 'template.stock', { name });
}

/**
 * A row per highlighter colour, for saying what it means in your guides.
 *
 * The meanings live in Settings rather than on a recording because they are an
 * organisation's convention - green means the same thing in every procedure it
 * writes, or it means nothing at all.
 */
function paintLegendMeanings(values) {
  el.legend.checked = Boolean(values.showHighlightLegend);
  el.legendMeanings.hidden = !el.legend.checked;
  el.legendMeanings.replaceChildren();

  const meanings = values.highlightMeanings || {};
  for (const hue of BsrAnnotate.HIGHLIGHTS) {
    const row = document.createElement('div');
    row.className = 'row';

    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = hue.fill;

    const label = document.createElement('label');
    label.textContent = colourName(hue);
    label.dataset.i18n = `renderer.colour.${hue.id}`;
    label.htmlFor = `mean-${hue.id}`;

    const input = document.createElement('input');
    input.type = 'text';
    input.id = `mean-${hue.id}`;
    input.value = meanings[hue.id] || '';
    input.placeholder = tr('legend.placeholder');
    input.dataset.i18nPlaceholder = 'renderer.legend.placeholder';
    input.addEventListener('change', async () => {
      const next = { ...(values.highlightMeanings || {}), [hue.id]: input.value.trim() };
      await window.bsr.setSettings({ highlightMeanings: next });
      values.highlightMeanings = next;
    });

    row.append(swatch, label, input);
    el.legendMeanings.append(row);
  }
}

el.legend.addEventListener('change', async () => {
  const v = await window.bsr.setSettings({ showHighlightLegend: el.legend.checked });
  paintLegendMeanings(v);
});

async function paintBuild() {
  let b;
  try { b = await window.bsr.getBuild(); } catch { return; }
  if (!b) return;

  // The commit identifies the build on its own; the build time and the engine's
  // were noise beside it. In a package the engine ships inside the installer and
  // cannot be out of step, so there is nothing to say about it - and when there
  // IS, it is said below rather than left for the reader to work out by
  // comparing two timestamps.
  el.build.textContent = tr('build.label', { build: b.build, version: b.version, commit: b.commit });

  if (b.source !== 'packaged') el.build.append(tr('build.development'));

  if (b.engineStale) {
    const warn = document.createElement('span');
    warn.className = 'stale';
    // Says what to do, not what was compared. The check is the engine against
    // its own source, so the app being newer is not the point.
    warn.textContent = tr('build.engineStale');
    el.build.append(warn);
  }
}

/**
 * The tab last looked at.
 *
 * Kept for the session rather than written to the settings file: somebody who
 * is in Exports is usually in Exports several times in a row, and reopening on
 * Recording each time is the scrolling this replaced, one dialog later.
 */
let settingsTab = 'recording';

function showTab(name) {
  settingsTab = name;
  for (const b of document.querySelectorAll('#settings-tabs .tab')) {
    b.setAttribute('aria-selected', String(b.dataset.tab === name));
  }
  for (const p of document.querySelectorAll('#settings .tabpanel')) {
    p.toggleAttribute('hidden', p.id !== `tab-${name}`);
  }
}

for (const b of document.querySelectorAll('#settings-tabs .tab')) {
  b.addEventListener('click', () => showTab(b.dataset.tab));
}

// Left and right along the strip, which is how a tab list is expected to
// behave and costs almost nothing.
document.getElementById('settings-tabs').addEventListener('keydown', (e) => {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  e.preventDefault();
  const tabs = [...document.querySelectorAll('#settings-tabs .tab')];
  const at = tabs.findIndex((b) => b.dataset.tab === settingsTab);
  const next = tabs[(at + step + tabs.length) % tabs.length];
  showTab(next.dataset.tab);
  next.focus();
});

/** One way in, so the two things that open Settings cannot drift apart. */
async function openSettings(tab = settingsTab) {
  paintSettings(await window.bsr.getSettings());
  paintBuild();
  showTab(tab);
  el.dialog.showModal();
}

el.settingsBtn.addEventListener('click', () => openSettings());

el.setClose.addEventListener('click', () => el.dialog.close());

el.browse.addEventListener('click', async () => {
  const r = await window.bsr.chooseFolder();
  if (r.ok) paintSettings(r.values);
});

el.frame.addEventListener('change', async () => {
  await window.bsr.setSettings({ imageFrame: el.frame.value });
});

el.format.addEventListener('change', async () => {
  paintSettings(await window.bsr.setSettings({ imageFormat: el.format.value }));
});

for (const control of ['marker', 'markerBold', 'showMarker']) {
  el[control].addEventListener('change', async () => {
    markerOpts = { style: el.marker.value, bold: el.markerBold.checked,
                   show: el.showMarker.checked };
    await window.bsr.setSettings({
      markerStyle: el.marker.value, markerBold: el.markerBold.checked,
      showClickMarker: el.showMarker.checked,
    });
    // Redraw the step on screen, so the choice can be seen rather than imagined.
    const step = steps.find((x) => x.id === selectedId);
    if (step) placeIndicator(step);
  });
}

el.keyboard.addEventListener('change', async () => {
  await window.bsr.setSettings({ recordKeyboard: el.keyboard.checked });
});

el.brand.addEventListener('change', async () => {
  await window.bsr.setSettings({ brandName: el.brand.value });
});

el.footer.addEventListener('change', async () => {
  await window.bsr.setSettings({ brandFooter: el.footer.value });
});

el.logoPick.addEventListener('click', async () => {
  const r = await window.bsr.chooseLogo();
  if (r.ok) paintSettings(r.values);
});

el.templatePick.addEventListener('click', async () => {
  const r = await window.bsr.chooseTemplate();
  if (!r.ok) { if (r.error) showNotice(() => r.error); return; }
  paintSettings(r.values);

  // Say what the template declares, so a typo in a hook name is visible now
  // rather than as a gap in a finished document.
  templateInspection = r.inspection || {};
  paintTemplateInspection();
});

let templateInspection = null;
function paintTemplateInspection() {
  if (!templateInspection) return;
  const i = templateInspection;
  const bits = [tr('template.hooks', { count: (i.hooks || []).length })];
  if ((i.loops || []).length) bits.push(tr('template.loops', { count: i.loops.length }));
  if ((i.unpaired || []).length) bits.push(tr('template.unpaired', { names: i.unpaired.join(', ') }));
  el.templateInfo.textContent = bits.join(' · ');
}

// Taking a stock template and making it yours, in one step: the app copies it
// somewhere you own, starts using it, and opens it so you can start editing.
el.templateCopy.addEventListener('click', async () => {
  const r = await window.bsr.duplicateTemplate(el.templateList.value);
  if (!r.ok) { showNotice(() => r.error); return; }

  paintSettings(r.values);
  showNotice(() => r.opened
    ? tr('template.copiedOpened')
    : tr('template.copied', { path: r.path }));
});

el.templateFolder.addEventListener('click', () => window.bsr.revealTemplates());

el.templateList.addEventListener('change', async () => {
  paintSettings(await window.bsr.setSettings({ templatePath: el.templateList.value }));
});

el.templateClear.addEventListener('click', async () => {
  paintSettings(await window.bsr.setSettings({ templatePath: '' }));
});

el.logoClear.addEventListener('click', async () => {
  paintSettings(await window.bsr.setSettings({ brandLogo: '' }));
});

el.quality.addEventListener('input', () => { el.qualityVal.textContent = el.quality.value; });
el.quality.addEventListener('change', async () => {
  await window.bsr.setSettings({ imageQuality: Number(el.quality.value) });
});

el.scale.addEventListener('input', () => { el.scaleVal.textContent = `${el.scale.value}%`; });
el.scale.addEventListener('change', async () => {
  await window.bsr.setSettings({ imageScale: Number(el.scale.value) / 100 });
});

/** Repaint presentation only: all fields, selections and pending edits survive. */
function applyLanguage(language) {
  const step = steps.find((item) => item.id === selectedId);
  const refreshText = step && !pendingText && el.text.value === stepText(step);
  BsrI18n.setLocale(language);
  BsrI18n.translatePage(document);
  el.language.value = BsrI18n.getLocale();
  el.cState.textContent = state === 'paused' ? tr('state.paused') : tr('state.recording');
  paintPauseButton();
  el.scopeBtn.textContent = tr('scope.capture', {
    scope: scopeLabel(state !== 'idle' && recordingScope ? recordingScope : scopeChoice.label),
  });
  renderList();
  paintFindCount();
  if (step) {
    if (refreshText) el.text.value = stepText(step);
    paintStepLabels(step);
  }
  const mark = selectedMark();
  if (mark) paintMarkLabels(mark);
  paintBlocked(blockedState, { notice: false });
  if (!el.finished.hidden) showFinished();
  if (!el.notice.hidden) paintNotice();
  if (repaintSaveState) repaintSaveState();
  paintExportNote();
  paintTemplateInspection();
  for (const option of el.suScope.options) {
    if (option.value) option.textContent = tr('scope.only', {
      process: option.dataset.process, title: option.dataset.windowTitle,
    });
  }
  // A context menu is rebuilt in the new language the next time it is opened.
  closeContext();
  el.hueMenu.hidden = true;
  if (listeningFor) {
    listeningFor.btn.textContent = tr('shortcut.pressKeys');
    listeningFor.row.querySelector('.k-keys').textContent = tr('shortcut.combination');
  } else {
    refreshShortcuts();
  }
  paintTemplates(el.template.value);
  paintBuild();
  renderLibrary();
}

let languageChange = 0;
el.language.addEventListener('change', async () => {
  const revision = ++languageChange;
  const values = await window.bsr.setSettings({ language: el.language.value });
  if (revision === languageChange) applyLanguage(values.language);
});

// Language is loaded before the initial UI is painted, so a saved preference
// is used by the first status, library query and settings controls.
async function initialize() {
  el.language.replaceChildren();
  for (const locale of BsrI18n.locales) {
    const option = document.createElement('option');
    option.value = locale.code;
    option.textContent = locale.name;
    el.language.append(option);
  }
  const values = await window.bsr.getSettings();
  BsrI18n.setLocale(values.language);
  BsrI18n.translatePage(document);
  paintSettings(values);
  paintDeleteKey(values);
  setState('idle');
  renderList();
  refreshShortcuts();
  renderLibrary();
  const scope = await window.bsr.getScope();
  scopeChoice = scope;
  el.scopeBtn.textContent = tr('scope.capture', { scope: scopeLabel(scope.label) });
}

initialize();
