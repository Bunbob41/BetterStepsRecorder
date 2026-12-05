const { app, BrowserWindow, ipcMain, dialog, protocol, net, shell, globalShortcut, screen,
        clipboard, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { Sidecar, isFatal } = require('./sidecar');
const { Session } = require('./session');
const { Settings } = require('./settings');
const log = require('./log');
const { buildHtml, buildMarkdown, copyImages, exportable,
        markerPosition } = require('./export');
const composite = require('./composite');
const photos = require('./photos');
const { buildLatex, gatherImages, writeImages } = require('./latex');
const texzip = require('./texzip');
const messages = require('./messages');
const i18n = require('../shared/i18n');
const { translator } = require('../shared/step-language');
const screenshots = require('./screenshots');
const { toJpeg, toJpegFrom } = require('./transcode');
const annotate = require('../renderer/annotate');
const sections = require('../renderer/sections');
const find = require('../renderer/find');
const crop = require('../renderer/crop');
const buildInfo = require('./build-info');
const templating = require('./template');
const docx = require('./docx');
const templatesLib = require('./templates-lib');
const shortcuts = require('./shortcuts');
const bounds = require('./bounds');
const paths = require('./paths');
const { History } = require('./history');
const library = require('./library');
const archive = require('./archive');
// Shared with the window, so a scope label reads the same in the strip as
// it does in the library: "Google Chrome", not chrome.exe.
const appName = require('../renderer/appname');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');

let win = null;
let sidecar = null;
let session = null;
let settings = null;

// Read the preference at the point of use so native dialogs and notices follow
// a language change without restarting the capture process or the window.
function t(key, params) {
  return i18n.createTranslator(settings ? settings.values.language : 'en')(key, params);
}

function fileProblem(err, action) {
  return messages.fileProblem(err, { action, language: settings ? settings.values.language : 'en' });
}

// Scope chosen for the next recording: [] means everything.
let scopePids = [];
let scopeLabel = 'Everything';
let recordingPaused = false;

// Native messages translate generic labels at display time. IPC and saved
// recordings keep canonical labels so the renderer can translate them again
// after a language change without interpreting translated text as protocol.
function displayedScope() {
  if (!scopePids.length) return t('main.scope.everything');
  return scopeLabel === 'One application' ? t('main.scope.oneApplication') : scopeLabel;
}

function screenshotSummary(prep) {
  if (prep.mode !== 'transcoded') return null;
  return t('main.screenshots.reencoded', {
    before: (prep.before / 1048576).toFixed(0),
    after: (prep.after / 1048576).toFixed(0),
  });
}

function replacementSummary(changes) {
  if (!changes.length) return t('main.replace.nothing');
  return t('main.replace.summary', {
    occurrences: t('main.replace.occurrences', { count: changes.reduce((n, c) => n + c.count, 0) }),
    steps: t('main.replace.steps', { count: changes.length }),
  });
}

function photoFailures(failed) {
  if (!failed || !failed.length) return [];
  // The image converter's native diagnostics remain available for support.
  for (const problem of failed) log.warn(problem);
  return [t('main.photos.failed', { count: failed.length })];
}

// Undo and redo. Session-scoped: it exists to cover a slip during editing, not
// to be a document revision system. The shape of it lives in history.js -
// applying an entry returns the entry that puts it back, which is what makes
// redo the same code as undo pointed the other way.
const history = new History({
  // Once an entry can no longer be reached, its stashed original is just a
  // copy of redacted pixels sitting on disk.
  discard: (token) => { if (session) session.discard(token); },
});

function sendDepth() { send('undo:depth', history.depth); }

function pushUndo(entry) {
  history.push(entry);
  sendDepth();
}

/** Closes the current session: history goes, and so do the stashed originals. */
function closeSession() {
  history.clear();
  if (session) session.purgeTrash();
  sendDepth();
}

// The bound accelerators, kept so they can be released before rebinding.
let boundHotkeys = { pause: null, stop: null };

// Screenshots live outside the app directory, so a custom protocol serves them
// instead of loosening webSecurity for the whole renderer.
protocol.registerSchemesAsPrivileged([
  { scheme: 'bsr', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

/**
 * A sensible size for THIS display. The previous hardcoded 1280x860 is in
 * logical pixels, so at 125% scaling it asked for 1600x1075 physical against a
 * 1920x1020 work area - taller than the screen allows, which Windows clamps,
 * and the app appeared to start maximised.
 */
function defaultBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  const width = Math.min(1280, Math.round(workArea.width * 0.82));
  const height = Math.min(860, Math.round(workArea.height * 0.86));
  return {
    width,
    height,
    x: workArea.x + Math.round((workArea.width - width) / 2),
    y: workArea.y + Math.round((workArea.height - height) / 2),
  };
}

/** The smallest the editor is usable at - relaxed on displays too small for it. */
const MIN_SIZE = { width: 940, height: 600 };

/**
 * Keeps a window inside the work area of the display it is actually on.
 *
 * defaultBounds() sizes from the primary display, but Windows may open the
 * window on another one - and a second monitor can be shorter, or have its
 * taskbar somewhere else. The window then runs past the work area and the
 * bottom of the interface, the status bar, sits behind the taskbar where it
 * cannot be read or clicked.
 */
function fitToDisplay(target) {
  if (!target || target.isDestroyed()) return;

  const current = target.getBounds();
  const { workArea } = screen.getDisplayMatching(current);
  const compact = target === win && Boolean(fullBounds);
  const fitted = bounds.fit(current, workArea, compact ? COMPACT : MIN_SIZE);

  // Relax the minimum first: setBounds cannot go below it, so a window on a
  // display shorter than MIN_SIZE would be clamped straight back to too tall.
  target.setMinimumSize(fitted.minWidth, fitted.minHeight);
  if (compact) target.setMaximumSize(fitted.width, fitted.height);
  if (bounds.differs(current, fitted)) {
    target.setBounds({ x: fitted.x, y: fitted.y,
                       width: fitted.width, height: fitted.height });
  }
}

function createWindow() {
  win = new BrowserWindow({
    ...defaultBounds(),
    minWidth: MIN_SIZE.width,
    minHeight: MIN_SIZE.height,
    frame: false,
    backgroundColor: '#16171b',
    title: 'Steps Recorder',
    icon: path.join(__dirname, '..', '..', 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.removeMenu();
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  // The display it opens on is not necessarily the one it was sized for.
  win.once('ready-to-show', () => fitToDisplay(win));

  // The compositor keeps a hidden window alive between exports. Electron counts
  // it, so leaving it open would stop 'window-all-closed' ever firing and the
  // application would keep running with nothing on screen. It goes when this
  // window does.
  win.once('closed', () => composite.dispose());

  // A monitor unplugged mid-session can leave the window off-screen entirely.
  screen.on('display-removed', () => fitToDisplay(win));
  screen.on('display-metrics-changed', () => fitToDisplay(win));
}

/** What somebody is told, afterwards, about a problem a recording survived. */
function engineNotice(m) {
  if (m.code === 'STEP_FAILED') {
    return t('main.engine.stepFailed', { message: m.message });
  }
  return t('main.engine.recovered', { code: m.code, message: m.message });
}

function wireSidecar() {
  sidecar = new Sidecar();

  sidecar.on('ready', (m) => {
    // Kept so Settings can show what the engine actually is, not what the
    // interface assumes it is.
    engineBuild = m && m.built ? m.built : null;
    send('sidecar:ready', m);
  });
  sidecar.on('log', (m) => send('sidecar:log', m));
  sidecar.on('error', (m) => {
    // Written down, whatever it is. Nothing the engine reported used to reach
    // the log, so a recording that ended in the middle of a game left no trace.
    log.error(`capture engine ${m.code}: ${m.message}`);

    // Only an error the recording cannot survive ends it in the window. The rest
    // - one step that failed, one picture that could not be taken - are told to
    // the person afterwards, in the notice bar, which stays out of sight while
    // the strip is up. The engine was still recording through all of them.
    if (isFatal(m.code)) {
      logRecordingEnd(`the engine reported ${m.code}`);
      leaveCompact();
      send('sidecar:error', m);
      return;
    }
    send('notice', { kind: 'engine', message: engineNotice(m) });
  });
  sidecar.on('warning', (m) => log.warn(`capture engine ${m.code}: ${m.message}`));

  // The program in front is one the engine cannot see - started with Run as
  // administrator - so nothing in it is being recorded. The window says so on
  // the strip while it lasts, and in the notice bar afterwards; this writes it
  // down, because it used to leave no trace anywhere.
  sidecar.on('blocked', (m) => {
    if (m.blocked) {
      log.warn(`capture: cannot see ${m.process || 'the program in front'}: it is running with higher rights`);
    }
    send('capture:blocked', m);
  });

  sidecar.on('step', (step) => {
    if (!session) return;

    if (step.replaces) {
      // Undoable now. Re-recording deleted the old picture and could not be
      // taken back, so re-recording the wrong step lost that step's screenshot
      // and everything drawn on it.
      const old = session.steps.find((s) => s.id === step.replaces);
      const before = old ? JSON.parse(JSON.stringify(old)) : null;
      const token = old && old.screenshot ? session.stash(old.screenshot) : null;
      const swapped = session.replaceStep(step.replaces, step);
      if (swapped) {
        if (before) pushUndo({ type: 'restep', id: before.id, step: before, token });
        send('session:replaced', { ...swapped, notice: replacedNotice('Step re-recorded.', swapped) });
        send('session:saved', { dir: session.dir, count: session.steps.length });
      } else if (token) {
        session.discard(token);
      }
      return;
    }

    const result = session.addStep(step);
    send('session:step', result);
    send('session:saved', { dir: session.dir, count: session.steps.length });
  });

  sidecar.on('exit', (code) => {
    // Decided before logRecordingEnd clears it: whether a recording was live is
    // the one thing the window needs, to tell a crash from an ordinary stop.
    const duringRecording = Boolean(recordingSince);
    const recorded = session ? sections.countSteps(session.steps) : 0;

    // The engine going away underneath a live recording IS the recording
    // cutting out, and it is the case that left no trace at all: no stop, no
    // error, nothing. Said at error level because nobody asked for it to end.
    if (recordingSince) {
      log.error(`capture engine exited (code ${code}) while recording - `
                + 'the recording ends here, and nothing after this was captured');
    }
    logRecordingEnd(`the capture engine exited (code ${code})`);

    // Without this, an engine killed by antivirus or a crash leaves the window
    // as a floating strip with every other control hidden and no way back.
    leaveCompact();
    // The window used to be told only the exit code, which an ordinary Stop also
    // produces - so an engine killed by antivirus mid-recording looked exactly
    // like nothing had happened.
    send('sidecar:exit', { code, duringRecording, steps: recorded });
  });
}

process.on('uncaughtException', (err) => log.error(err));
process.on('unhandledRejection', (err) => log.error(err));

app.whenReady().then(() => {
  // bsr://step/<encoded absolute path> -> that file, and nothing outside the
  // active session directory.
  protocol.handle('bsr', (request) => {
    const url = new URL(request.url);
    const target = path.normalize(decodeURIComponent(url.pathname.replace(/^\//, '')));

    // Not startsWith: `C:\Recordings\session-10` starts with
    // `C:\Recordings\session-1`, so every sibling recording passed the check
    // this was written to make.
    if (!session || !paths.insideDir(session.dir, target)) {
      return new Response('forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(target).href);
  });

  log.init(app.getPath('userData'));
  settings = new Settings(app.getPath('userData'),
                          { documentsDir: app.getPath('documents') });
  log.info(`settings: ${JSON.stringify(settings.values)}`);
  // After settings: the chords come from them.
  registerHotkeys();
  wireSidecar();
  log.info(buildInfo.summarise(currentBuild()));
  createWindow();
});

/**
 * Pause and stop have to work while another application is in front, because
 * that is where the user is during a recording. Making them hunt for this
 * window mid-flow puts the hunt into the guide they are recording.
 */
function registerHotkeys() {
  // Release whatever is currently held, or a rebind leaves the old chord live.
  globalShortcut.unregisterAll();
  const wanted = shortcuts.resolve(settings ? settings.values : {});

  // One key for all three states of a recording. It used to do nothing at all
  // when none was running, which is indistinguishable from a hotkey that is
  // not working - and starting is what somebody reaches for it to do.
  const paused = globalShortcut.register(wanted.pause, () => {
    if (!sidecar || !sidecar.running) { startFromHotkey(); return; }
    if (!recordingSince) return;
    recordingPaused = !recordingPaused;
    if (recordingPaused) sidecar.pause(); else sidecar.resume();
    log.info(`hotkey: ${recordingPaused ? 'paused' : 'resumed'}`);
    send('hotkey', { action: recordingPaused ? 'paused' : 'resumed' });
  });

  const stopped = globalShortcut.register(wanted.stop, () => {
    // Restore first and unconditionally. Gating this on the engine still
    // running is how the window got stranded as a strip with no way back.
    leaveCompact();
    if (!sidecar || !sidecar.running) {
      // Silence is what makes a working hotkey look broken.
      send('hotkey', { action: 'idle' });
      return;
    }
    finishRecording('the stop hotkey');
    send('hotkey', { action: 'stopped' });
  });

  boundHotkeys = { pause: paused ? wanted.pause : null,
                   stop: stopped ? wanted.stop : null };

  if (!paused || !stopped) {
    // Another application already owns the combination; the buttons still work.
    log.warn(`hotkey registration failed (pause=${paused}, stop=${stopped})`);
  }
  send('hotkeys', hotkeyState());
  return { paused, stopped, wanted };
}

/** What the interface should show: what was asked for, and what actually took. */
function hotkeyState() {
  const wanted = shortcuts.resolve(settings ? settings.values : {});
  return {
    pause: wanted.pause,
    stop: wanted.stop,
    pauseActive: boundHotkeys.pause === wanted.pause,
    stopActive: boundHotkeys.stop === wanted.stop,
  };
}

app.on('will-quit', () => globalShortcut.unregisterAll());

app.on('window-all-closed', () => {
  if (sidecar) sidecar.stop();
  app.quit();
});

// A global mouse hook must never outlive the UI.
app.on('before-quit', () => {
  logRecordingEnd('the application quit');
  if (sidecar) sidecar.stop();
  closeSession();
});
process.on('exit', () => { if (sidecar) sidecar.kill(); });

// ---- recording mode ---------------------------------------------------------
// While recording, the user is inside the application they are documenting.
// A full editor window is the one thing that should not be on screen, so the
// window shrinks to a floating strip and returns afterwards. PSR did this and
// it is the reason it felt usable despite everything else about it.

const COMPACT = { width: 280, height: 64 };
let fullBounds = null;
let fullMaximized = false;
let engineBuild = null;

// The name this application chose when a recording started, kept only in memory.
// If the recording still has it when it stops, nobody typed one, and it can be
// named after what it recorded. Not stored: a name in session.json is a name
// somebody may have chosen, and this is the one fact that says otherwise.
let autoNamedAs = null;

// When the current recording began, or null when nothing is being recorded.
// This is also the answer to "was a recording under way", which `session`
// cannot give: a session outlives its recording, because stopping leaves it
// open in the editor.
let recordingSince = null;

// The file the last export wrote. Open and Show in folder act on this and
// nothing else - the window never names a path for them to open.
let lastExported = null;

// Set while a re-record is waiting for its click, so Cancel can end the wait.
let cancelRerecord = null;

// What a person is told when the capture component is not where it should be.
// The old text was a build command - "dotnet build capture" - which means
// something in a checkout of this repository and nothing to anyone who
// installed the app.
const engineMissing = () => t('main.engine.missing');

/**
 * Write down that a recording ended, and what ended it.
 *
 * Only the start was ever logged, so every recording in the log trails off and
 * a person asking "why did it cut out?" could not be answered - not even with
 * "it did not, you stopped it". The count and the duration are here because the
 * first thing worth knowing is whether the recording that ended is the one the
 * person thinks ended.
 *
 * Silent when nothing was being recorded: quitting the application with a
 * recording open in the editor has not ended anything.
 */
function logRecordingEnd(reason) {
  if (!recordingSince) return;
  const secs = Math.round((Date.now() - recordingSince) / 1000);
  recordingSince = null;
  const steps = session ? sections.countSteps(session.steps) : 0;
  const shots = session ? shotFiles(session).length : 0;
  log.info(`recording ended (${reason}): ${steps} steps, ${shots} screenshots, `
           + `after ${Math.floor(secs / 60)}m ${secs % 60}s`);
}

function enterCompact() {
  if (!win || fullBounds) return;
  const currentBounds = win.getBounds();
  fullBounds = win.getNormalBounds();
  fullMaximized = win.isMaximized();
  if (fullMaximized) win.unmaximize();
  if (win.isMinimized()) win.restore();

  // The display the window is on, not the primary one: otherwise the strip
  // teleports across and lands on top of the application being recorded.
  const { workArea } = screen.getDisplayMatching(currentBounds);
  win.setMinimumSize(COMPACT.width, COMPACT.height);
  win.setMaximumSize(COMPACT.width, COMPACT.height);
  win.setResizable(false);
  win.setMaximizable(false);
  win.setBounds({
    ...COMPACT,
    x: workArea.x + workArea.width - COMPACT.width - 24,
    y: workArea.y + 24,
  });
  fitToDisplay(win);
  win.setAlwaysOnTop(true, 'floating');
  // Left out of every screen copy while it floats there. The capture engine
  // copies the screen at the moment of each click, and this strip is always on
  // top - without this it would sit in the corner of every picture of the
  // procedure being documented. Measured on Windows 11: the window is omitted
  // and what is behind it is copied, rather than a black rectangle.
  win.setContentProtection(true);
  send('mode', { compact: true });
  win.webContents.invalidate();
  win.showInactive();
}

function leaveCompact() {
  if (!win || !fullBounds) return;
  win.setAlwaysOnTop(false);
  // And put back in, or the editor would vanish from somebody's screen share.
  win.setContentProtection(false);
  win.setResizable(true);
  win.setMaximizable(true);
  win.setMinimumSize(MIN_SIZE.width, MIN_SIZE.height);
  // On Windows, re-enabling resizing restores its cached compact constraints.
  win.setMaximumSize(0, 0);
  win.setBounds(fullBounds);
  fullBounds = null;
  // A recording can outlast a monitor: the bounds saved on the way in may now
  // be on a display that is no longer there.
  fitToDisplay(win);
  if (fullMaximized) win.maximize();
  fullMaximized = false;
  win.show();
  send('mode', { compact: false });

  // The layout is correct after this resize but the compositor is not: the
  // screenshot's layer keeps painting at its pre-resize offset, over the
  // toolbar, swallowing clicks meant for the buttons underneath. Verified by
  // reading getBoundingClientRect, which reported the right position while the
  // screen showed the wrong one. invalidate() forces a full repaint.
  win.webContents.invalidate();

}

// ---- renderer API -----------------------------------------------------------

/**
 * The executables behind a set of pids, for remembering a scope.
 *
 * A pid says nothing once the program has closed, and Windows reuses them - so
 * a recording that stored pids and was carried on tomorrow would either record
 * nothing or record whatever inherited the number. The name survives both.
 */
async function processesFor(pids) {
  if (!pids || !pids.length) return [];
  try {
    const windows = await sidecar.listWindows([process.pid]);
    const wanted = new Set(pids);
    return [...new Set(windows.filter((w) => wanted.has(w.pid))
                              .map((w) => w.process)
                              .filter(Boolean))];
  } catch (err) {
    log.warn(`could not read which programs the scope names: ${err.message}`);
    return [];
  }
}

/** The live pids of those executables, for carrying a recording on. */
async function pidsFor(processes) {
  if (!processes || !processes.length) return [];
  try {
    const windows = await sidecar.listWindows([process.pid]);
    const wanted = new Set(processes.map((p) => p.toLowerCase()));
    return [...new Set(windows.filter((w) => w.process
                                          && wanted.has(w.process.toLowerCase()))
                              .map((w) => w.pid))];
  } catch (err) {
    log.warn(`could not find the programs this recording is scoped to: ${err.message}`);
    return [];
  }
}

async function ensureSidecar() {
  // An engine told to stop is not usable and is not gone yet: stop() closes
  // stdin, and the process object lives until its exit event arrives. Starting
  // in that window wrote to a closed pipe, and the write silently failed - so
  // the recording was refused with "The capture engine did not accept the
  // recording." Stop and then Continue is the most natural sequence there is,
  // which made this easy to hit and impossible to understand.
  if (sidecar.stopping) {
    await new Promise((resolve) => {
      sidecar.once('exit', resolve);
      setTimeout(resolve, 4000);
    });
    // It has overstayed its welcome; it is holding a global hook, so it goes.
    if (sidecar.stopping) {
      log.warn('the capture engine did not exit when asked; stopping it the hard way');
      sidecar.kill();
      await new Promise((resolve) => {
        sidecar.once('exit', resolve);
        setTimeout(resolve, 1000);
      });
    }
  }

  if (sidecar.running) return { ok: true };

  const exe = Sidecar.resolveExe(PROJECT_ROOT);
  if (!exe) {
    return { ok: false, error: engineMissing() };
  }

  sidecar.start(exe);
  await new Promise((resolve) => {
    sidecar.once('ready', resolve);
    setTimeout(resolve, 4000);   // don't hang the UI if the engine is wedged
  });
  return { ok: true };
}

ipcMain.handle('templates:effective', () => ({
  path: templatesLib.forLanguage(PROJECT_ROOT, settings.values.templatePath, settings.values.language)
    || templatesLib.defaultFor(PROJECT_ROOT, app.getPath('userData'), '', settings.values.language),
  chosen: Boolean(settings.values.templatePath),
}));

ipcMain.handle('templates:list', () =>
  templatesLib.list(PROJECT_ROOT, app.getPath('userData'), settings.values.language));

ipcMain.handle('templates:duplicate', async (_e, { path: source } = {}) => {
  const from = templatesLib.forLanguage(PROJECT_ROOT, source || settings.values.templatePath,
    settings.values.language)
    || templatesLib.defaultFor(PROJECT_ROOT, app.getPath('userData'), '', settings.values.language);
  const r = templatesLib.duplicate(from, app.getPath('userData'));
  if (!r.ok) {
    log.warn(r.error);
    return { ...r, error: t('main.template.copyFailed') };
  }

  // Select the copy immediately: the point of making it is to use it.
  settings.set({ templatePath: r.path });
  log.info(`template copied to ${r.path}`);

  // And open it, because the next thing anyone wants to do is edit it.
  const problem = await shell.openPath(r.path);
  return { ok: true, path: r.path, values: settings.values,
           opened: !problem, openError: problem || null };
});

ipcMain.handle('templates:reveal', () => {
  shell.openPath(templatesLib.userDir(app.getPath('userData')));
  return { ok: true };
});

/**
 * Begins a recording.
 *
 * A function rather than only an IPC handler, because the start hotkey has to
 * do exactly this without a window involved - and a second implementation of
 * "start a recording" is how the two come to disagree about scope, intent or
 * which pids are excluded.
 *
 * `intent.resume` carries on the recording already open instead of making a new
 * one. Same path deliberately: resuming differs from starting in three
 * particulars - the folder, the numbering and what is kept - and everything
 * else about getting a recording under way must not be able to drift between
 * them.
 */
async function beginRecording(intent = {}) {
  const resuming = Boolean(intent.resume);
  log.info(resuming ? 'recording:continue invoked' : 'recording:start invoked');

  // A second start on a live engine re-seeds its numbering and its scope
  // underneath the recording already running, and overwrites the clock so the
  // first recording's ending is never written down.
  if (recordingSince) {
    return { ok: false, error: t('main.recording.alreadyRunning') };
  }
  if (resuming && !session) {
    return { ok: false, error: t('main.recording.nothingToContinue') };
  }
  const exe = Sidecar.resolveExe(PROJECT_ROOT);
  log.info(`capture engine: ${exe}`);
  if (!exe) {
    return { ok: false, error: engineMissing() };
  }

  const writable = settings.probe();
  if (!writable.ok) {
    leaveCompact();
    return { ok: false, error: t('main.recording.cannotWrite', {
      folder: settings.values.saveRoot, message: writable.error,
    }) };
  }

  let dir;
  if (resuming) {
    dir = session.dir;
    log.info(`continuing the recording at ${dir} `
             + `(${sections.countSteps(session.steps)} steps already)`);
    // Its purpose and template were chosen when it was first started, and its
    // history and trash belong to it: nothing is closed or reset here.
    //
    // The name, though, may have been this application's own summary of what
    // was recorded - and there is about to be more of it. If the name is still
    // exactly what would be generated for the steps it has, nobody typed it,
    // so let it be generated again when this leg stops.
    autoNamedAs = session.name
      && session.name === appName.label(session.steps,
                                        sections.countSteps(session.steps))
      ? session.name
      : null;
  } else {
    dir = path.join(settings.values.saveRoot,
      `session-${new Date().toISOString().replace(/[:.]/g, '-')}`);
    log.info(`creating session at ${dir}`);
    closeSession();
    session = new Session(dir);
    // Named by when it started for now, so the strip and the library have
    // something to show. Remembered, so stopping can tell whether it was ever
    // named by a person.
    autoNamedAs = intent.name ? null : new Date().toLocaleString();
    session.rename(intent.name || autoNamedAs);

    // Decided before recording, not at export: it changes how the steps are
    // worded on the way out, and the person starting knows what they are making.
    session.setIntent({
      purpose: intent.purpose || 'sop',
      templatePath: intent.purpose === 'sop'
        ? templatesLib.defaultFor(PROJECT_ROOT, app.getPath('userData'),
                                  intent.templatePath || settings.values.templatePath, settings.values.language)
        : '',
    });
  }

  if (resuming) {
    // NOT whatever the last start left in these variables. After a restart that
    // is an empty list, which means "record everything" - so a recording of one
    // application would quietly start capturing mail and chat into a document
    // its owner believes is scoped. The scope comes from the recording itself.
    const remembered = session.scope;
    if (!remembered) {
      // Made before this was written down. Say so rather than guess: widening
      // silently is the failure worth avoiding, and refusing outright would
      // strand every recording made until now.
      scopePids = [];
      scopeLabel = 'Everything';
      log.warn('this recording predates remembered scopes; continuing records everything');
      send('notice', { kind: 'scope', message:
        t('main.scope.legacyRecording') });
    } else if (!remembered.processes.length) {
      scopePids = [];
      scopeLabel = remembered.label || 'Everything';
    } else {
      scopePids = await pidsFor(remembered.processes);
      scopeLabel = remembered.label || 'One application';
      if (!scopePids.length) {
        // Every click would be dropped and the recording would end with nothing
        // in it, which looks exactly like the recorder being broken.
        const named = remembered.processes.join(', ');
        log.warn(`cannot carry on: ${named} is not running`);
        return { ok: false, error: t('main.scope.applicationNotRunning', {
          scope: displayedScope(), applications: named,
        }) };
      }
      log.info(`continuing, scoped to ${scopeLabel} (${scopePids.join(',')})`);
    }
  } else if (Array.isArray(intent.scopePids)) {
    scopePids = intent.scopePids;
    scopeLabel = intent.scopePids.length ? (intent.scopeLabel || 'One application') : 'Everything';
    // Written into the recording while the programs are still running and can
    // be asked their names.
    session.setScope({ label: scopeLabel, processes: await processesFor(scopePids) });
  }

  const booted = await ensureSidecar();
  if (!booted.ok) return booted;

  // Our own process, so clicking Stop does not become the last recorded step.
  const started = sidecar.startSession(dir, [process.pid], {
    imageFormat: settings.values.imageFormat,
    imageQuality: settings.values.imageQuality,
    imageScale: settings.values.imageScale,
    imageFrame: settings.values.imageFrame,
    recordKeyboard: settings.values.recordKeyboard,
    allowPids: scopePids,
    // Carry on past the pictures already in the folder. Starting fresh, this is
    // 0 and the engine numbers from 0001 as it always has.
    seqFrom: resuming ? session.lastShotSeq() : 0,
    // So pressing the stop hotkey is not itself the final recorded step.
    hotkeys: shortcuts.engineChords(settings.values),
  });

  if (!started) {
    return { ok: false, error: t('main.recording.startFailed') };
  }

  // Only once recording is genuinely under way: shrinking for a start that
  // failed leaves the user in a strip with nothing recording. The clock starts
  // here for the same reason - a start that failed ended nothing.
  recordingSince = Date.now();
  // Belongs to a recording, not to the application: a stray pause left this set
  // and the next recording began believing it was already paused.
  recordingPaused = false;

  enterCompact();
  send('session:saved', { dir, count: session.steps.length });
  return {
    ok: true, dir, scope: scopeLabel, name: session.name,
    purpose: session.purpose, templatePath: session.templatePath,
    resumed: resuming, steps: session.steps.length,
  };
}

ipcMain.handle('recording:start', (_e, intent = {}) => beginRecording(intent));
ipcMain.handle('recording:continue', (_e, intent = {}) =>
  beginRecording({ ...intent, resume: true }));

/**
 * Starts a recording of whatever application is in front, from the hotkey.
 *
 * The moment a global hotkey is most useful is the moment you are already in
 * the application you want to document - which is exactly the moment the
 * window is not in front of you and a setup dialog would drag you out of it.
 *
 * So nothing is asked. Scope comes from the window that had focus when the key
 * was pressed, which is both the likeliest answer and a narrower one than the
 * dialog's default of everything on screen: pressing a key by accident cannot
 * quietly start recording your mail.
 */
async function startFromHotkey() {
  const booted = await ensureSidecar();
  if (!booted.ok) {
    send('hotkey', { action: 'failed', error: booted.error });
    return;
  }

  let front = null;
  try {
    const windows = await sidecar.listWindows([process.pid]);
    front = windows.find((w) => w.foreground) || null;
  } catch (err) {
    log.warn(`hotkey start: could not read the foreground window: ${err.message}`);
  }

  // No foreground window means the desktop, or a window we are not allowed to
  // see. Recording everything is the honest fallback - and it is said out loud
  // in the strip, rather than assumed.
  const label = front ? appName.friendly(front.process) : 'Everything';
  const r = await beginRecording({
    name: '',
    purpose: 'sop',
    scopePids: front ? [front.pid] : [],
    scopeLabel: label,
  });

  if (!r.ok) {
    send('hotkey', { action: 'failed', error: r.error });
    return;
  }
  log.info(`hotkey: started, scoped to ${label}`);
  send('hotkey', { action: 'started', session: r });
}

// The renderer calls this whenever it believes recording has ended. Compact
// mode is a property of the UI, so it must not be exitable only through paths
// that happen to know about the capture engine.
ipcMain.handle('ui:restore', () => { leaveCompact(); return { ok: true }; });

ipcMain.handle('ui:window', (_e, action) => {
  if (!win || win.isDestroyed() || fullBounds) return { ok: false };
  if (action === 'minimize') win.minimize();
  else if (action === 'maximize') {
    if (win.isMaximized()) win.unmaximize(); else win.maximize();
  } else if (action === 'close') win.close();
  else return { ok: false };
  return { ok: true };
});

ipcMain.handle('recording:pause', () => {
  // The window is not the only way in, and a pause with nothing recording
  // leaves `recordingPaused` set for the NEXT recording - where the first press
  // of the pause hotkey then reads as a resume and silently does nothing.
  if (!recordingSince) return { ok: false, error: t('main.recording.notRunning') };
  recordingPaused = true;
  sidecar.pause();
  // A recording that was paused and a recording that stopped by itself look
  // the same afterwards: no new steps. The pause hotkey is easy to hit by
  // accident, so the log has to be able to tell the two apart.
  log.info('recording paused');
  return { ok: true };
});
ipcMain.handle('recording:resume', () => {
  if (!recordingSince) return { ok: false, error: t('main.recording.notRunning') };
  recordingPaused = false;
  sidecar.resume();
  log.info('recording resumed');
  return { ok: true };
});

/**
 * Ends a recording. Both the Stop button and the global hotkey come here, so
 * that anything which should happen at the end of a recording happens once and
 * in one place rather than twice, slightly differently.
 */
function finishRecording(reason = 'stopped') {
  recordingPaused = false;
  leaveCompact();
  sidecar.stop();

  // Only now can a recording be named after what it recorded: at the start there
  // are no steps to look at. Only when the name is still the one this
  // application chose - anything else was somebody's decision.
  if (session && autoNamedAs && session.name === autoNamedAs) {
    const named = appName.label(session.steps, sections.countSteps(session.steps));
    if (named) {
      autoNamedAs = null;
      session.rename(named);
      send('session:renamed', { name: session.name });
      log.info(`named the recording "${session.name}"`);
    }
  }

  // Said after the recording rather than during it: mid-recording the user is
  // inside the application they are documenting, and the window is a strip.
  if (session) {
    const advice = screenshots.advise({
      files: shotFiles(session),
      format: settings.values.imageFormat,
    });
    if (advice) {
      log.info(`size notice: ${(advice.total / 1048576).toFixed(0)}MB, `
               + `${(advice.average / 1048576).toFixed(1)}MB per shot`);
      send('notice', { kind: 'size', message: t('main.screenshots.sizeAdvice', {
        total: (advice.total / 1048576).toFixed(0),
        average: (advice.average / 1048576).toFixed(1),
      }) });
    }
  }

  // Last, so the count and the name are the ones the recording ended with.
  logRecordingEnd(reason);
}

/**
 * Puts the open recording away, leaving nothing open.
 *
 * Nothing on disk changes: every step was written as it was taken. This is the
 * window's "done with this one", and it has to be real here rather than only in
 * the window - otherwise Continue, which carries on whatever is open, would
 * still carry on a recording the person had closed.
 */
ipcMain.handle('session:close', () => {
  if (recordingSince) return { ok: false, error: t('main.recording.stopFirst') };
  if (session) log.info(`closed the recording at ${session.dir}`);
  closeSession();
  session = null;
  autoNamedAs = null;
  return { ok: true };
});

/**
 * Throws away the open recording, only if nothing was recorded in it.
 *
 * To the Recycle Bin, never deleted outright, and only a folder that sits
 * directly in the recordings folder: the window can ask for this, but cannot
 * say which folder, and a recording opened from somewhere else is left where
 * it is.
 */
ipcMain.handle('session:discard', async () => {
  if (recordingSince) return { ok: false, error: t('main.recording.stopFirst') };
  if (!session) return { ok: true };
  if (session.steps.length) {
    return { ok: false, error: t('main.recording.keptNonempty') };
  }

  const dir = session.dir;
  const root = settings.values.saveRoot;
  const inRecordings = Boolean(root)
    && path.dirname(path.resolve(dir)).toLowerCase() === path.resolve(root).toLowerCase();

  closeSession();
  session = null;
  autoNamedAs = null;

  if (!inRecordings) {
    log.warn(`kept the empty recording at ${dir}: it is not in the recordings folder`);
    return { ok: true, kept: true };
  }
  try {
    await shell.trashItem(dir);
    log.info(`moved the empty recording at ${dir} to the Recycle Bin`);
    return { ok: true };
  } catch (err) {
    log.error(err);
    return { ok: false,
             error: fileProblem(err, 'move the empty recording to the Recycle Bin') };
  }
});

ipcMain.handle('recording:stop', () => {
  finishRecording('the Stop button');
  return { ok: true, steps: session ? session.steps.length : 0 };
});

/**
 * Which build is running. Reported in Settings and in the log, because the
 * version number alone does not distinguish two builds of the same version -
 * and that is the usual question when something is or is not fixed.
 */
function currentBuild() {
  return buildInfo.describe({
    version: app.getVersion(),
    projectRoot: PROJECT_ROOT,
    engineExe: Sidecar.resolveExe(PROJECT_ROOT),
  });
}

ipcMain.handle('app:build', () => {
  const info = currentBuild();
  return { ...info, engineReported: engineBuild };
});

ipcMain.handle('session:get', () => ({
  dir: session ? session.dir : null,
  steps: session ? session.steps : [],
  purpose: session ? session.purpose : 'sop',
  templatePath: session ? session.templatePath : '',
}));

ipcMain.handle('photo:add', async (_e, { files, afterId }) => {
  if (!session) return { ok: false, error: t('main.recording.openOrStartFirst') };

  // No files named means "ask me": the button and a drag both end up here, and
  // only one of them arrives with paths.
  let chosen = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!chosen.length) {
    const r = await dialog.showOpenDialog(win, {
      title: t('main.dialog.addPhotos'),
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: t('main.filter.photos'), extensions: ['jpg', 'jpeg', 'png', 'bmp', 'gif', 'webp'] }],
    });
    if (r.canceled || !r.filePaths.length) return { ok: false, cancelled: true };
    chosen = r.filePaths;
  }

  // Chosen from elsewhere on the disk: those files are not the recording's to
  // move, so they are copied in and left where they were.
  const imported = photos.importInto(session, chosen,
                                    { afterId, keepOriginal: true, onWarn: log.warn });
  return { ...imported, failed: photoFailures(imported.failed) };
});

// Adding a note or a heading is undone by taking it out again, which is a
// deletion's opposite already - so it is recorded as exactly that.
ipcMain.handle('step:addNote', (_e, { text, afterId }) => {
  if (!session) return null;
  const r = session.addNote(text, afterId);
  if (r && r.step) pushUndo({ type: 'removeSteps', ids: [r.step.id] });
  return r;
});

ipcMain.handle('step:addSection', (_e, { text, afterId }) => {
  if (!session) return null;
  const r = session.addSection(text, afterId);
  if (r && r.step) pushUndo({ type: 'removeSteps', ids: [r.step.id] });
  return r;
});

/**
 * A change to fields on a step - its wording, whether it is left out of the
 * guide, a dismissed suggestion - and the undo that takes it back.
 *
 * None of these used to be undoable. Ctrl+Z after rewording a step skipped the
 * rewording and undid whatever deletion came before it, which is worse than no
 * undo: it changes something the person was not looking at.
 */
ipcMain.handle('step:update', (_e, { id, patch }) => {
  if (!session) return null;
  const step = session.steps.find((s) => s.id === id);
  if (step && patch && typeof patch === 'object') {
    const keys = Object.keys(patch);
    // Wording carries whether it was authored, so undo restores both.
    if (keys.includes('text') && !keys.includes('textEdited')) keys.push('textEdited');
    const was = {};
    for (const k of keys) was[k] = k === 'textEdited' ? Boolean(step[k]) : step[k];
    history.pushPatch(id, was);
    sendDepth();
  }
  return session.updateStep(id, patch);
});

ipcMain.handle('step:remove', (_e, { id }) => {
  if (!session) return false;
  const removed = session.removeStep(id);
  if (!removed) return false;
  pushUndo({ type: 'restoreSteps', removals: [removed] });
  return true;
});

/**
 * Removes several steps as a single undoable action. Deleting twenty steps and
 * pressing Ctrl+Z twenty times to get them back is not undo, and a selection
 * larger than UNDO_LIMIT would have been partly unrecoverable.
 */
ipcMain.handle('step:removeMany', (_e, { ids }) => {
  if (!session || !Array.isArray(ids) || !ids.length) return { ok: false };

  const removals = [];
  for (const id of ids) {
    const removed = session.removeStep(id);
    if (removed) removals.push(removed);
  }
  if (!removals.length) return { ok: false };

  pushUndo({ type: 'restoreSteps', removals });
  return { ok: true, removed: removals.length, steps: session.steps };
});

/**
 * One implementation, pointed either way.
 *
 * There is no separate redo path to drift out of step with the undo path: both
 * pop from one stack, apply, and push what comes back onto the other.
 */
function step_back(direction) {
  if (!session) return { ok: false, empty: true };
  const r = direction === 'redo' ? history.redo(session) : history.undo(session);
  sendDepth();
  if (!r.ok) return r;
  return { ok: true, action: r.type, steps: session.steps };
}

ipcMain.handle('edit:undo', () => step_back('undo'));
ipcMain.handle('edit:redo', () => step_back('redo'));

ipcMain.handle('edit:undoDepth', () => history.depth);

/**
 * Replaces a word everywhere it appears, as ONE undoable action.
 *
 * One entry, not one per step: replacing a term across forty steps and
 * pressing Ctrl+Z forty times is not undo. This is the same bargain
 * `step:removeMany` makes.
 *
 * Until this existed nothing in the undo history covered text at all - only
 * deletions and redactions - so a bulk edit was the one irreversible thing in
 * the application.
 */
ipcMain.handle('steps:replaceAll', (_e, { query, replacement, options }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };

  const changes = find.plan(session.steps, query, replacement, options || {});
  if (!changes.length) return { ok: true, changes: 0, message: replacementSummary([]) };

  // Read the prior state before writing any of it. Gathering it afterwards
  // would report whatever the write left behind, which is only the right
  // answer while the write happens to preserve it.
  const before = changes.map((c) => {
    const step = session.steps.find((s) => s.id === c.id);
    return { id: c.id, was: c.was, wasEdited: Boolean(step && step.textEdited) };
  });

  for (const b of before) {
    const c = changes.find((x) => x.id === b.id);
    // Whether this row's wording was already the author's own is preserved
    // rather than set: see the note in Session.updateStep.
    session.updateStep(c.id, { text: c.text, textEdited: b.wasEdited });
  }

  pushUndo({ type: 'retext', changes: before });

  return { ok: true, changes: changes.length, message: replacementSummary(changes),
           steps: session.steps };
});

ipcMain.handle('step:reorder', (_e, { from, to }) => {
  if (!session) return false;
  const moved = session.reorder(from, to);
  // Recorded as the move that puts it back.
  if (moved) pushUndo({ type: 'reorder', from: to, to: from });
  return moved;
});

ipcMain.handle('session:open', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: t('main.dialog.openRecording'), properties: ['openDirectory'],
  });
  if (r.canceled || !r.filePaths[0]) return { ok: false };

  // The same three things the library route does, because it is the same act.
  // This path had none of them: it adopted a recording this version must not
  // write to, and photographs dropped in the folder of a recording opened from
  // here were never taken in - which looks exactly like the feature not
  // working, and only on this one route.
  const opened = Session.load(r.filePaths[0]);
  if (opened.unreadable) {
    log.warn(`refused ${opened.dir}: ${opened.unreadable}`);
    return { ok: false, error: t('main.recording.unreadable') };
  }

  closeSession();
  session = opened;

  const found = photos.waiting(session.dir);
  const taken = found.length
    ? photos.importInto(session, found, { onWarn: log.warn })
    : null;
  if (taken && taken.added.length) log.info(`took in ${taken.added.length} photo(s)`);

  return { ok: true, dir: session.dir, name: session.name, steps: session.steps,
           photos: taken && taken.added.length ? taken.added.length : 0,
           photoErrors: photoFailures(taken && taken.failed) };
});

/**
 * Overwrites a step's screenshot with a redacted version produced by the
 * renderer. Deliberately destructive: an overlay that merely hides the pixels
 * would leave the customer's name sitting in the session folder, and a
 * "redacted" guide whose source images still contain the data is a lie.
 */
// The renderer edits pixels on a canvas. Reading back from a canvas painted
// with a bsr:// image would taint it and make toDataURL throw, so editing
// loads the bytes as a data URL instead.
ipcMain.handle('shot:data', (_e, { screenshot }) => {
  if (!session) return null;
  // Inside the recording or nowhere: this reads a file and hands its bytes to
  // the window, and the name comes from a session.json that may not be ours.
  const abs = paths.safeJoin(session.dir, screenshot);
  if (!abs || !fs.existsSync(abs)) return null;
  const mime = /\.jpe?g$/i.test(abs) ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
});

/**
 * Writes new pixels over a step's screenshot, keeping the old ones for undo.
 *
 * Beside the original and renamed over it, so an interrupted write cannot leave
 * a truncated screenshot where a real one used to be. A locked or read-only
 * file must come back as an error, not as a rejected promise the renderer
 * swallows in a mouse handler.
 */
function rewriteScreenshot(step, dataUrl) {
  const match = /^data:image\/png;base64,(.+)$/.exec(dataUrl || '');
  if (!match) return { ok: false, error: t('main.screenshot.expectedPng') };

  // A screenshot can be shared: the engine writes one file when two
  // consecutive captures are identical. Editing in place would edit the other
  // step's picture too, so the step gets a copy of its own first - and every
  // destructive pixel write in the application comes through here, which is
  // why this is the only place that has to remember.
  if (!session.forkScreenshot(step)) {
    return { ok: false, error: t('main.screenshot.forkFailed') };
  }

  // The write. A crafted recording naming a path outside itself would have
  // this replace that file with a blurred screenshot, and stash() would move
  // the original into the recording's trash on the way - so the check belongs
  // here most of all.
  const file = paths.safeJoin(session.dir, step.screenshot);
  if (!file) {
    return { ok: false, error: t('main.screenshot.outsideRecording') };
  }

  const bytes = Buffer.from(match[1], 'base64');
  const token = session.stash(step.screenshot);
  const temp = file + '.tmp';

  try {
    fs.writeFileSync(temp, bytes);
    fs.renameSync(temp, file);
  } catch (err) {
    session.discard(token);
    try { fs.unlinkSync(temp); } catch { /* may not exist */ }
    log.error(err);
    return { ok: false, error: t('main.screenshot.updateFailed', { message: err.message }) };
  }

  return { ok: true, token };
}

/**
 * Trims a screenshot, and trims the step's frame by the same proportion.
 *
 * Both, always. The click marker is stored as a percentage of `frame`, so an
 * image cut without its frame puts the marker somewhere else on every export
 * with nothing on screen to show it happened - and a screenshot that is no
 * longer the size of its frame breaks the one thing every exporter assumes.
 */
ipcMain.handle('step:crop', (_e, { id, dataUrl, rect, image }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };

  const step = session.steps.find((s) => s.id === id);
  if (!step || !step.screenshot) return { ok: false, error: t('main.step.notFound') };
  if (!rect || !image) return { ok: false, error: t('main.screenshot.noCropRegion') };
  if (!crop.isDeliberate(rect, image)) {
    return { ok: false, error: t('main.screenshot.cropTooSmall') };
  }

  const written = rewriteScreenshot(step, dataUrl);
  if (!written.ok) return written;

  const nextFrame = crop.frameAfter(step.frame, rect, image);

  pushUndo({
    type: 'pixels', id: step.id, screenshot: step.screenshot,
    token: written.token,
    state: {
      redacted: step.redacted === true,
      annotated: step.annotated === true,
      highlights: [...(step.highlights || [])],
      cropped: step.cropped === true,
      // The frame goes back with the pixels. One without the other is what a
      // crop must never leave behind.
      frame: step.frame ? { ...step.frame } : null,
      // And everything else a crop moves.
      //
      // A crop rewrites the hand-placed marker and every mark into the new
      // picture's percentages. Undo put the old pixels back and left those
      // rewritten - so a marker and a set of boxes that were correct before the
      // crop came back pointing at the wrong things, on a picture that had been
      // restored around them. Whatever a change touches, its undo entry has to
      // carry.
      markerAt: step.markerAt ? { ...step.markerAt } : null,
      marks: Array.isArray(step.marks) ? step.marks.map((m) => ({ ...m })) : null,
      size: step.size ? { ...step.size } : null,
    },
  });

  // A dragged marker is a percentage of the picture, so cutting the picture
  // moves the content out from under it. The frame is cut to match for a
  // recorded marker; this is the same correction for one placed by hand.
  const nextMarker = step.markerAt
    ? crop.markerAtAfter(step.markerAt, rect, image)
    : null;

  // The marks move with the picture for the same reason the marker does: they
  // are percentages of it, and a crop changes what a percentage means. One that
  // has left the picture entirely is dropped.
  const nextMarks = Array.isArray(step.marks) && step.marks.length
    ? crop.marksAfter(step.marks, rect, image)
    : null;

  // A photograph has no frame, so `size` is the only record of how big it is -
  // and a crop makes the old one a lie. Marks are drawn against it outside the
  // window, so a stale size distorts every one of them in an export.
  const nextSize = step.size
    ? { w: Math.max(1, Math.round(rect.w)), h: Math.max(1, Math.round(rect.h)) }
    : null;

  const updated = session.updateStep(id, {
    ...(nextFrame ? { frame: nextFrame } : {}),
    ...(nextSize ? { size: nextSize } : {}),
    ...(nextMarks ? { marks: nextMarks.length ? nextMarks : undefined } : {}),
    // Cropped away entirely: the field goes, rather than pointing at nothing.
    ...(step.markerAt ? { markerAt: nextMarker || undefined } : {}),
    // Cropped away entirely: the field goes, rather than pointing at nothing.
    // Cropped away entirely: the field goes, rather than pointing at nothing.
    cropped: true,
    editedAt: new Date().toISOString(),
  });

  log.info(`cropped step ${id} to ${Math.round(rect.w)}x${Math.round(rect.h)}`);
  return { ok: true, step: updated };
});

/**
 * Moves the click indicator, or puts it back where it was recorded.
 *
 * A typed step is anchored at the CENTRE of the focused control, because the
 * engine has no way to know where the caret is - so on a large text area or a
 * wide search box the marker lands in the middle of the box rather than where
 * the words went. That is not a defect to be fixed in the engine; it is a
 * limitation an author needs to be able to correct.
 *
 * Stored as a percentage of the frame, exactly like the computed position, so
 * every export and the crop arithmetic follow without knowing this exists.
 */
ipcMain.handle('step:marker', (_e, { id, at, hidden, angle }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };

  const step = session.steps.find((s) => s.id === id);
  if (!step) return { ok: false, error: t('main.step.notFound') };

  const wanted = at && Number.isFinite(at.x) && Number.isFinite(at.y)
    ? { x: Math.max(0, Math.min(100, at.x)), y: Math.max(0, Math.min(100, at.y)) }
    : null;

  // Both fields, whichever changed: one undo entry puts the step back exactly
  // as it was rather than half of it.
  pushUndo({ type: 'marker', id,
             at: step.markerAt ? { ...step.markerAt } : null,
             hidden: step.markerHidden === true,
             angle: Number.isFinite(step.markerAngle) ? step.markerAngle : null });

  const patch = {};
  // `undefined` rather than null, so putting it back removes the field
  // entirely and the step reads as one that was never moved.
  if (at !== undefined) patch.markerAt = wanted || undefined;
  if (hidden !== undefined) patch.markerHidden = hidden ? true : undefined;
  // Null puts it back to the automatic direction, which is not the same as
  // zero degrees - one is "work it out", the other is "point right".
  if (angle !== undefined) {
    patch.markerAngle = Number.isFinite(angle)
      ? ((Math.round(angle) % 360) + 360) % 360
      : undefined;
  }

  const updated = session.updateStep(id, patch);
  return { ok: true, step: updated };
});

/**
 * Replaces the marks on a step.
 *
 * One handler for drawing, deleting, recolouring and retyping, because from
 * here they are all the same operation: the window says what the step's marks
 * are now. That is also what makes each of them exactly one Ctrl+Z.
 */
ipcMain.handle('step:marks', (_e, { id, marks }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };

  const step = session.steps.find((s) => s.id === id);
  if (!step) return { ok: false, error: t('main.step.notFound') };

  pushUndo({ type: 'marks', id, marks: [...(step.marks || [])] });

  const updated = session.setMarks(id, marks);
  return { ok: true, step: updated };
});

ipcMain.handle('step:redact', (_e, { id, dataUrl, kind = 'blur', colour = '' }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };

  const step = session.steps.find((s) => s.id === id);
  if (!step || !step.screenshot) return { ok: false, error: t('main.step.notFound') };

  // The pre-blur image is kept so the edit can be undone. Blur destroys pixels
  // by design; that is only defensible if a slip is recoverable while the
  // session is open.
  const written = rewriteScreenshot(step, dataUrl);
  if (!written.ok) return written;

  // Recorded only now: a redaction that failed must not occupy an undo slot.
  pushUndo({
    type: 'pixels', id: step.id, screenshot: step.screenshot,
    token: written.token,
    state: {
      redacted: step.redacted === true,
      annotated: step.annotated === true,
      highlights: [...(step.highlights || [])],
      cropped: step.cropped === true,
      frame: step.frame ? { ...step.frame } : null,
    },
  });

  // An arrow is not a redaction. `redacted` feeds the compliance summary -
  // "N screenshot(s) had regions blurred by the author" - and marking an
  // annotation as one would claim a redaction that never happened, which is
  // the overclaiming 79f85b5 exists to prevent. Both destroy pixels and both
  // are undoable; only one is a privacy act.
  const isRedaction = kind === 'blur';

  // Which highlighter colours this step carries, so the legend can list the
  // ones a guide actually uses rather than all of them.
  const highlights = kind === 'highlight' && colour
    ? [...new Set([...(step.highlights || []), colour])]
    : step.highlights;

  const updated = session.updateStep(id, {
    ...(isRedaction ? { redacted: true } : { annotated: true }),
    ...(highlights ? { highlights } : {}),
    editedAt: new Date().toISOString(),
  });

  log.info(`${isRedaction ? 'redacted' : `annotated (${kind})`} step ${id}`);

  return { ok: true, step: updated };
});

ipcMain.handle('export:run', async (_e, args) => {
  try {
    const r = await runExport(args);
    if (r && r.ok && r.file) lastExported = r.file;
    return r;
  } catch (err) {
    // A handler that throws rejects the invoke, and the renderer awaits it in a
    // click handler where nothing catches: the dialog closes and the export
    // silently does not happen.
    log.error(err);
    return { ok: false, error: fileProblem(err, 'export the guide') };
  }
});

/**
 * Opens the file the last export wrote, or shows it in its folder.
 *
 * Only that file. The window asks for "open" or "folder" and never supplies a
 * path, so nothing it sends can make this open anything else on the disk.
 */
ipcMain.handle('export:show', (_e, { how } = {}) => {
  if (!lastExported || !fs.existsSync(lastExported)) {
    return { ok: false, error: t('main.export.missing') };
  }
  if (how === 'folder') shell.showItemInFolder(lastExported);
  else shell.openPath(lastExported);
  return { ok: true };
});

/** The screenshot files a document for this session would carry. */
function shotFiles(s) {
  return exportable(s)
    .filter((step) => step.screenshot)
    .map((step) => path.join(s.dir, step.screenshot))
    .filter((f) => fs.existsSync(f));
}

/**
 * Every screenshot that has anything to draw on it: a click to mark, marks
 * somebody added, or both.
 *
 * The same `markerPosition` the HTML export uses, so Word puts the marker in
 * the place the guide beside it does. A step whose click landed outside the
 * captured frame has no position and is skipped, exactly as it is in HTML.
 */
/** Burns the marks into the pictures an export just copied beside itself. */
async function burnMarksInto(targetDir) {
  const r = await composite.burnCopies(markableShots(session), targetDir, {
    markerOpts: markerOptions(),
    onError: (file, err) => log.warn(`could not mark ${path.basename(file)}: ${err.message}`),
  });
  if (r.failed) log.warn(`${r.failed} screenshot(s) went into the export unmarked`);
  return r.burned;
}

function markableShots(s) {
  const out = [];
  for (const step of exportable(s)) {
    // Not "has a click": a step can have one and show no marker, or show one
    // and have no click. The position is the only thing that decides.
    if (!step.screenshot) continue;
    const file = path.join(s.dir, step.screenshot);
    if (!fs.existsSync(file)) continue;
    const pos = markerPosition(step, markerOptions());
    const marks = Array.isArray(step.marks) && step.marks.length ? step.marks : null;
    // A step with marks but no placeable click still needs this pass, or a
    // photograph somebody drew on would reach Word with nothing on it.
    if (pos || marks) {
      out.push({
        file,
        ...(pos ? { pos } : {}),
        ...(marks ? { marks } : {}),
        ...(pos && Number.isFinite(step.markerAngle)
              ? { opts: { angle: step.markerAngle } } : {}),
      });
    }
  }
  return out;
}

function dataUriFor(file, encoded) {
  if (encoded) {
    return `data:${encoded.mime};base64,${encoded.data.toString('base64')}`;
  }
  const ext = path.extname(file).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
}

/**
 * Prepares this session's screenshots and returns the `imageSrc` hook that
 * buildHtml needs, embedding them when they fit and writing them beside the
 * document when even re-encoded they do not.
 */
function htmlImages(s, { assetDir, assetHref }) {
  const files = shotFiles(s);
  const prep = screenshots.prepare(files, { transcode: toJpeg });

  if (screenshots.canEmbed(prep.after)) {
    return {
      imageSrc: (abs) => dataUriFor(abs, prep.images && prep.images.get(abs)),
      warning: screenshotSummary(prep),
    };
  }

  // Past this point a single file is not physically possible: the base64 would
  // exceed the longest string JavaScript can hold. Say so plainly rather than
  // producing nothing, which is what used to happen.
  fs.mkdirSync(assetDir, { recursive: true });
  const names = new Map();
  for (const file of files) {
    const encoded = prep.images && prep.images.get(file);
    const name = path.basename(file, path.extname(file))
               + (encoded ? encoded.ext : path.extname(file));
    fs.writeFileSync(path.join(assetDir, name),
                     encoded ? encoded.data : fs.readFileSync(file));
    names.set(file, name);
  }

  return {
    imageSrc: (abs) => (names.has(abs) ? `${assetHref}/${names.get(abs)}` : null),
    warning: t('main.export.externalImages', { folder: path.basename(assetDir) }),
  };
}

/**
 * The highlighter key for this recording, if one was asked for.
 *
 * Off unless enabled: most guides use one colour and need no key, and a
 * one-entry legend is clutter.
 */
function legendFor(s, language = settings.values.language) {
  if (!settings.values.showHighlightLegend) return [];
  const tr = translator(language);
  return annotate.legendFor(exportable(s), settings.values.highlightMeanings || {})
    .map((entry) => ({ ...entry, name: tr(`export.color.${entry.id}`) }));
}

/** How the click should be marked, as chosen in Settings. */
function markerOptions() {
  return {
    style: settings.values.markerStyle || 'circle',
    bold: Boolean(settings.values.markerBold),
    // Off means no marker anywhere, for somebody who draws their own.
    show: settings.values.showClickMarker !== false,
  };
}

async function runExport({ format, title }) {
  if (!session || !session.steps.length) {
    return { ok: false, error: t('main.export.nothing') };
  }

  // Snapshot the selected language before the save dialog or image work awaits.
  const language = i18n.resolveLocale(settings.values.language);
  const fallbackTitle = translator(language)('export.recordedSteps');
  const safeTitle = (title || session.name || fallbackTitle).trim() || fallbackTitle;
  const brand = {
    name: settings.values.brandName,
    logo: settings.values.brandLogo,
    footer: settings.values.brandFooter,
  };
  const slug = safeTitle.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

  // The recording's own template wins: it was chosen for this recording, before
  // it was made. Declared before `filters`, which reads it.
  // Fall back to the SOP template that ships with the app. Refusing here was a
  // dead end for anyone who had never set one up - which is everybody on their
  // first run - even though a perfectly good Word template was sitting in the
  // installation the whole time. defaultFor() was already doing this when a
  // recording starts; export simply never asked.
  const templateForSession = templatesLib.forLanguage(PROJECT_ROOT,
    session.templatePath || settings.values.templatePath, language)
    || templatesLib.defaultFor(PROJECT_ROOT, app.getPath('userData'), '', language);
  if (format === 'template' && !templateForSession) {
    return { ok: false, error: t('main.export.noTemplate') };
  }

  const filters = {
    html: [{ name: t('main.filter.webPage'), extensions: ['html'] }],
    md: [{ name: 'Markdown', extensions: ['md'] }],
    tex: [{ name: t('main.filter.latexFragment'), extensions: ['tex'] }],
    texdoc: [{ name: t('main.filter.latexDocument'), extensions: ['tex'] }],
    texzip: [{ name: t('main.filter.overleafZip'), extensions: ['zip'] }],
    pdf: [{ name: 'PDF', extensions: ['pdf'] }],
    template: templateForSession.toLowerCase().endsWith('.docx')
      ? [{ name: t('main.filter.wordDocument'), extensions: ['docx'] }]
      : [{ name: t('main.filter.document'), extensions: ['md', 'html', 'txt'] }],
  }[format];

  const chosen = await dialog.showSaveDialog(win, {
    title: t('main.dialog.exportSteps'),
    // The LaTeX exports are .tex files whatever they are called; the zip is a
    // .zip, and `format` is the name of neither.
    defaultPath: path.join(settings.values.saveRoot,
                           `${slug}.${{ texdoc: 'tex', texzip: 'zip' }[format] || format}`),
    filters,
  });
  if (chosen.canceled || !chosen.filePath) return { ok: false, cancelled: true };

  const out = chosen.filePath;

  try {
    if (format === 'html') {
      // Images are embedded, so the export is a single portable file rather
      // than a document that breaks the moment it is emailed on its own -
      // unless they are too large to embed at all, which htmlImages handles.
      const base = path.basename(out, '.html');
      const { imageSrc, warning } = htmlImages(session, {
        assetDir: path.join(path.dirname(out), `${base}-images`),
        assetHref: `${base}-images`,
      });
      fs.writeFileSync(out, buildHtml(session, {
        title: safeTitle, language, brand, voice: voiceFor(session), imageSrc,
        markerOpts: markerOptions(), legend: legendFor(session, language),
      }), 'utf8');
      log.info(`exported html to ${out}`);
      return { ok: true, file: out, warning };

    } else if (format === 'md') {
      const imageDir = `${path.basename(out, '.md')}-images`;
      const copied = copyImages(session, path.join(path.dirname(out), imageDir));
      // With the marks, as Word and the web export have always had them.
      const burned = await burnMarksInto(path.join(path.dirname(out), imageDir));
      log.info(`markdown export drew marks into ${burned} images`);
      fs.writeFileSync(out, buildMarkdown(session, {
        title: safeTitle, language, imageDir, brand, voice: voiceFor(session),
        legend: legendFor(session, language),
      }), 'utf8');
      log.info(`markdown export copied ${copied} images`);

    } else if (format === 'tex' || format === 'texdoc' || format === 'texzip') {
      // The same procedure every way. The differences: whether it brings a class
      // and a preamble with it, and whether it lands as a file beside a folder
      // or as one zip to upload.
      const zipped = format === 'texzip';
      // A zip is for uploading and compiling, so what goes in it is the document
      // that compiles. Nothing to paste it into inside a zip.
      const standalone = format === 'texdoc' || zipped;
      // The marker has to be IN the pixels, for the same reason it does in
      // Word: \includegraphics embeds a picture and LaTeX has nothing to lay
      // over it. So this takes the composite path, not the CSS one.
      const base = path.basename(out, zipped ? '.zip' : '.tex');
      const imageDir = `${base}-images`;
      const prep = screenshots.prepare(shotFiles(session), { transcode: toJpeg });
      const marks = await composite.markAll(markableShots(session), {
        images: prep.images,
        markerOpts: markerOptions(),
        onError: (file, err) =>
          log.warn(`could not mark ${path.basename(file)}: ${err.message}`),
      });

      // Written beside the .tex rather than embedded: there is no such thing as
      // an embedded image in LaTeX, and Overleaf takes a folder. A zip carries
      // the same folder inside itself, so the pictures are gathered rather than
      // written, and nothing is left on disk beside the zip.
      // Sized for the page they are going on rather than for the screen they
      // came off. Measured in Overleaf: 37 full-size PNGs came to 14MB and took
      // a free project to the edge of its compile timeout, and 1600px is wider
      // than 0.85 of a text line can show at any sensible print resolution. The
      // recording keeps its full-size screenshots; this is the copy going into
      // the document.
      //
      // After the marker is drawn, so the marker is shrunk with the picture it
      // is on rather than drawn at a size the picture no longer is.
      const PAGE_WIDTH = 1600;
      const forPage = new Map();
      for (const file of shotFiles(session)) {
        const marked = marks.images && marks.images.get(file);
        const sized = marked
          ? toJpegFrom(marked.data, { maxWidth: PAGE_WIDTH, quality: 85 })
          : toJpeg(file, { maxWidth: PAGE_WIDTH, quality: 85 });
        // A picture that will not re-encode keeps whatever it had: a big figure
        // beats a missing one.
        if (sized) forPage.set(file, sized);
        else if (marked) forPage.set(file, marked);
      }

      const imagesDir = path.join(path.dirname(out), imageDir);
      const gathered = gatherImages({ files: shotFiles(session), images: forPage });
      const names = gathered.names;

      // The same answer either way: written into a folder beside the document,
      // or carried inside the zip.
      if (!zipped) writeImages({ dir: imagesDir, gathered });

      // How big the pictures came out, for the advice below. A name appears once
      // however many steps share it, and it is one file.
      let imageBytes = 0;
      for (const data of gathered.bytes.values()) imageBytes += data.length;

      const tex = buildLatex(session, {
        title: safeTitle, language,
        voice: voiceFor(session),
        legend: legendFor(session, language),
        imageDir,
        standalone,
        // What the file ended up being called, so the header can say the line
        // that includes it. A complete document is not included in anything.
        inputName: standalone ? null : base,
        // Forward slashes whatever this platform uses: a Windows separator
        // inside \includegraphics is an escape character to TeX, and these are
        // pasted into a document that is compiled on Overleaf.
        imageRef: (step) => {
          if (!step.screenshot) return null;
          const abs = path.join(session.dir, step.screenshot);
          return names.has(abs) ? `${imageDir}/${names.get(abs)}` : null;
        },
      });

      // Every picture the document asks for has to be in what is handed over.
      // A path that names nothing compiles to an empty box: no error, and a
      // reader sees a guide with holes in it.
      const missing = texzip.missingFrom(tex, imageDir, gathered.bytes.keys());
      if (missing.length) {
        log.warn(`latex export is missing ${missing.length} picture(s): `
                 + missing.slice(0, 3).join(', '));
      }

      if (zipped) {
        fs.writeFileSync(out, await texzip.buildZip({
          tex, texName: `${base}.tex`, imageDir, images: gathered.bytes,
        }));
      } else {
        fs.writeFileSync(out, tex, 'utf8');
      }

      log.info(`exported latex to ${out} with ${gathered.bytes.size} screenshots`);
      return {
        ok: true,
        file: out,
        warning: [
          zipped
            ? t('main.export.overleafZip')
            : standalone
              ? t('main.export.overleafDocument', { folder: imageDir })
              : t('main.export.overleafFragment', { folder: imageDir, base }),
          marks.shared
            ? t('main.export.sharedScreenshots', { count: marks.shared })
            : null,
          // Measured in Overleaf: 37 full-size PNGs came to 14MB and took a free
          // project to the edge of its compile timeout. Better said here than
          // discovered as a build that never finishes.
          missing.length
            ? t('main.export.emptyFigures', { count: missing.length })
            : null,
          imageBytes > 8 * 1024 * 1024
            ? t('main.export.overleafSize', { size: Math.round(imageBytes / 1048576) })
            : null,
          screenshotSummary(prep),
        ].filter(Boolean).join(' '),
      };

    } else if (format === 'pdf') {
      const warning = await exportPdf(safeTitle, out, brand, language);
      log.info(`exported pdf to ${out}`);
      return { ok: true, file: out, warning };

    } else if (format === 'template') {
      const tpl = templateForSession;
      if (!fs.existsSync(tpl)) {
        return { ok: false, error: t('main.export.templateMissing', { path: tpl }) };
      }

      // Word templates go through their own renderer: a .docx is a zip of XML
      // parts, and Word splits a typed placeholder across runs, so it cannot be
      // filled by string replacement the way a Markdown file can.
      if (tpl.toLowerCase().endsWith('.docx')) {
        // The same screenshots, prepared the same way: every byte of them
        // would otherwise go into the zip.
        const prep = screenshots.prepare(shotFiles(session), { transcode: toJpeg });

        // Then the click marker, drawn INTO the pixels. Word embeds a picture
        // and cannot lay anything over it, so a marker that HTML and PDF add in
        // CSS has to be part of the image here or it is not in the document at
        // all. Shrinking first and marking second, so the marker is drawn at
        // the size the reader will see rather than being resampled away.
        const marks = await composite.markAll(markableShots(session), {
          images: prep.images,
          markerOpts: markerOptions(),
          onError: (file, err) =>
            log.warn(`could not mark ${path.basename(file)}: ${err.message}`),
        });
        if (marks.failed) {
          log.warn(`${marks.failed} screenshot(s) went into the document unmarked`);
        }
        if (marks.shared) {
          log.warn(`${marks.shared} step(s) share a screenshot with an earlier one; `
                   + `it carries the first step's marker`);
        }

        const { buffer, missing } = await docx.render(tpl, session, {
          title: safeTitle, language,
          brand,
          voice: voiceFor(session),
          legend: legendFor(session, language),
          images: marks.images,
          redactionSummary: templating.redactionSummary(session.steps, language),
        });
        fs.writeFileSync(out, buffer);
        log.info(`docx export: ${(buffer.length / 1024).toFixed(0)}KB, `
                 + `${missing.length} missing images`);
        return {
          ok: true,
          file: out,
          warning: [
            missing.length
              ? t('main.export.missingImages', { count: missing.length })
              : null,
            screenshotSummary(prep),
          ].filter(Boolean).join(' ') || null,
        };
      }

      // Read, never written: the organisation's format is the one thing this
      // feature must not alter.
      const source = fs.readFileSync(tpl, 'utf8');
      const imageDir = `${path.basename(out, path.extname(out))}-images`;
      const { text, report } = templating.render(source, session, {
        title: safeTitle, language, imageDir, brand, voice: voiceFor(session),
        legend: legendFor(session, language),
      });

      const copied = templating.copyImages(session, path.join(path.dirname(out), imageDir));
      await burnMarksInto(path.join(path.dirname(out), imageDir));
      fs.writeFileSync(out, text, 'utf8');
      log.info(`template export: ${report.filled.length} hooks filled, `
               + `${report.unknown.length} unrecognised, ${copied} images`);

      return {
        ok: true,
        file: out,
        // Surfaced rather than swallowed: a mistyped hook silently produces a
        // document with a gap in it, which nobody notices until an auditor does.
        warning: report.unknown.length
          ? t('main.export.unknownHooks', { hooks: report.unknown.join(', ') })
          : null,
      };

    } else {
      // Without this, an unrecognised format wrote nothing and still reported
      // success, pointing the user at a file that was never created.
      throw new Error(`Unsupported export format: ${format}`);
    }

    log.info(`exported ${format} to ${out}`);
    return { ok: true, file: out };

  } catch (err) {
    log.error(err);
    return { ok: false, error: fileProblem(err, 'export the guide') };
  }
}

/**
 * Renders the same HTML in an offscreen window and prints it. Reusing the HTML
 * exporter keeps one layout to maintain rather than a separate PDF renderer.
 */
/**
 * A procedure tells the reader what to do; an evidence record states what was
 * done, and rewriting it into instructions would misrepresent it.
 */
function voiceFor(s) {
  return s && s.purpose === 'evidence' ? 'past' : 'imperative';
}

async function exportPdf(title, outFile, brand, language = settings.values.language) {
  // The printer loads this from a temp directory, so images that cannot be
  // embedded go beside the temp page rather than beside the finished PDF.
  const stem = `bsr-export-${Date.now()}`;
  const tempDir = app.getPath('temp');
  const { imageSrc, warning } = htmlImages(session, {
    assetDir: path.join(tempDir, `${stem}-images`),
    assetHref: `${stem}-images`,
  });

  const html = buildHtml(session, {
    title, language, brand, voice: voiceFor(session), imageSrc,
    markerOpts: markerOptions(), legend: legendFor(session, language),
  });
  const temp = path.join(tempDir, `${stem}.html`);
  fs.writeFileSync(temp, html, 'utf8');

  const printer = new BrowserWindow({
    show: false,
    webPreferences: { offscreen: true, javascript: false },
  });

  try {
    await printer.loadFile(temp);
    // Images are data URIs, so layout is settled once load resolves; this
    // small delay covers font substitution before the page is measured.
    await new Promise((r) => setTimeout(r, 300));

    const pdf = await printer.webContents.printToPDF({
      printBackground: true,
      margins: { marginType: 'custom', top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
      pageSize: 'A4',
    });
    fs.writeFileSync(outFile, pdf);
  } finally {
    printer.destroy();
    try { fs.unlinkSync(temp); } catch { /* temp file, not worth failing over */ }
    try {
      fs.rmSync(path.join(tempDir, `${stem}-images`), { recursive: true, force: true });
    } catch { /* likewise */ }
  }

  return warning;
}

ipcMain.handle('step:rerecord', async (_e, { id }) => {
  if (!session) return { ok: false, error: t('main.recording.notOpen') };
  if (!session.steps.some((s) => s.id === id)) return { ok: false, error: t('main.step.notFound') };

  const booted = await ensureSidecar();
  if (!booted.ok) return booted;

  // The engine needs the session directory and image settings even when we are
  // only replacing one step, since it writes the screenshot itself.
  sidecar.startSession(session.dir, [process.pid], {
    imageFormat: settings.values.imageFormat,
    imageQuality: settings.values.imageQuality,
    imageScale: settings.values.imageScale,
    imageFrame: settings.values.imageFrame,
    recordKeyboard: settings.values.recordKeyboard,
    // The scope applies here too. Without it, re-recording one step of a
    // recording deliberately scoped to a single application would capture a
    // click in any application at all.
    allowPids: scopePids,
    hotkeys: shortcuts.engineChords(settings.values),
  });
  sidecar.pause();
  sidecar.armOnce(id);

  // Get out of the user's way: they are about to click the real application.
  win.minimize();

  const captured = await new Promise((resolve) => {
    // Both paths must detach the listener. Leaving it attached on timeout
    // accumulated a dead closure per abandoned re-record.
    const finish = (value) => {
      clearTimeout(timer);
      sidecar.off('step', onStep);
      cancelRerecord = null;
      resolve(value);
    };
    // Cancel from the window: stop the engine waiting and stop listening.
    cancelRerecord = () => { sidecar.pause(); finish('cancelled'); };

    const timer = setTimeout(() => {
      sidecar.pause();
      finish(null);
    }, 120000);

    const onStep = (step) => {
      if (step.replaces !== id) return;
      finish(step);
    };

    sidecar.on('step', onStep);
  });

  win.restore();
  win.focus();

  if (captured === 'cancelled') return { ok: false, cancelled: true };
  return captured
    ? { ok: true, step: session.steps.find((s) => s.id === id) }
    : { ok: false, error: t('main.rerecord.timeout') };
});

ipcMain.handle('step:rerecordCancel', () => {
  if (cancelRerecord) cancelRerecord();
  return { ok: true };
});

/**
 * What a re-record or a replaced picture kept and could not keep, in words.
 *
 * Marks come across as percentages and may not line up on a different
 * picture; blur and crop were edits to the old pixels and are gone. Said,
 * because a blur quietly missing from a guide is a privacy problem.
 */
function replacedNotice(what, { kept = {}, lost = {}, markerHidden = false } = {}) {
  const parts = [what];
  if (kept.marks) {
    parts.push(`${kept.marks === 1 ? 'Its mark was' : `Its ${kept.marks} marks were`} kept: `
               + `check ${kept.marks === 1 ? 'it lines' : 'they line'} up with the new picture.`);
  }
  if (markerHidden) {
    parts.push('The click marker is hidden, since the new picture may not match where the click was.');
  }
  if (lost.blur) parts.push('The old picture was blurred and the new one is not: blur it again before exporting.');
  if (lost.crop) parts.push('The old picture was cropped; the new one is whole.');
  return parts.join(' ');
}

/**
 * Replaces a step's picture with a file or with what is on the clipboard.
 *
 * The window says which step and which source, and nothing else: the file is
 * chosen here, in a dialog, so the window cannot name a path on the disk.
 */
ipcMain.handle('step:replaceImage', async (_e, { id, from } = {}) => {
  if (!session) return { ok: false, error: 'No recording is open.' };
  if (recordingSince) return { ok: false, error: 'Stop the recording first.' };
  const step = session.steps.find((s) => s.id === id);
  if (!step || !step.screenshot) {
    return { ok: false, error: 'Only a step with a picture can have its picture replaced.' };
  }

  let img;
  if (from === 'clipboard') {
    img = clipboard.readImage();
    if (!img || img.isEmpty()) {
      return { ok: false, error: 'There is no picture on the clipboard. Copy one first, '
                               + 'for example with Windows+Shift+S.' };
    }
  } else {
    const pick = await dialog.showOpenDialog(win, {
      title: 'Replace the picture',
      properties: ['openFile'],
      filters: [{ name: 'Pictures', extensions: ['png', 'jpg', 'jpeg', 'bmp', 'gif', 'webp'] }],
    });
    if (pick.canceled || !pick.filePaths.length) return { ok: false, cancelled: true };
    img = nativeImage.createFromPath(pick.filePaths[0]);
    if (!img || img.isEmpty()) {
      return { ok: false, error: 'That file is not a picture Steps Recorder can read.' };
    }
  }

  // Stored in the recording's own format, as a capture would have been.
  const jpeg = settings.values.imageFormat === 'jpeg';
  const data = jpeg ? img.toJPEG(settings.values.imageQuality || 85) : img.toPNG();
  const r = session.replacePicture(id, data, { ext: jpeg ? '.jpg' : '.png', size: img.getSize() });
  if (!r) return { ok: false, error: 'The new picture could not be saved.' };

  pushUndo({ type: 'restep', id, step: r.before, token: r.token });
  log.info(`replaced the picture of step ${id} from ${from === 'clipboard' ? 'the clipboard' : 'a file'}`);
  return { ok: true, step: r.step, notice: replacedNotice('Picture replaced.', r) };
});

/**
 * Recent recordings, newest first. Read straight from disk so the list is
 * correct even for sessions this process never opened.
 */
ipcMain.handle('library:list', () => library.list(settings.values.saveRoot).map((row) => {
  if (!row.unreadable) return row;
  log.warn(`${row.dir}: ${row.unreadable}`);
  return { ...row, unreadable: t('main.recording.unreadable'),
           unreadableLabel: t('main.recording.unreadableLabel') };
}));

/**
 * Searches every recording, not the open one.
 *
 * Reads from disk on each search rather than keeping an index: a few hundred
 * small JSON files is milliseconds, and an index would be wrong the moment a
 * recording is edited outside the application.
 */
/** What the recordings folder holds, so its cost is never a surprise. */
ipcMain.handle('library:usage', () => {
  const root = settings.values.saveRoot;
  try {
    const rows = library.list(root);
    return {
      ok: true, root,
      recordings: rows.length,
      bytes: rows.reduce((n, r) => n + (r.bytes || 0), 0),
    };
  } catch (err) {
    log.error(err);
    return { ok: false, root, recordings: 0, bytes: 0 };
  }
});

ipcMain.handle('library:search', (_e, { query, options } = {}) => {
  const root = settings.values.saveRoot;
  try {
    return { ok: true, results: archive.search(root, query, options || {}) };
  } catch (err) {
    log.error(err);
    return { ok: false, error: t('main.library.searchFailed', { message: err.message }) };
  }
});

ipcMain.handle('library:open', (_e, { dir }) => {
  if (!dir || !fs.existsSync(path.join(dir, 'session.json'))) {
    return { ok: false, error: t('main.recording.missing') };
  }

  const opened = Session.load(dir);
  if (opened.unreadable) {
    // Deliberately not adopted as the current session: a recording this
    // version must not write to is one it must not hold open either.
    log.warn(`refused ${dir}: ${opened.unreadable}`);
    return { ok: false, error: t('main.recording.unreadable') };
  }

  closeSession();
  session = opened;

  // Photos dropped into the folder since it was last open. This is the route
  // that matters after a job: thirty pictures come off a camera in one lump,
  // and nobody is going to add them one at a time through a dialog.
  const found = photos.waiting(session.dir);
  const taken = found.length
    ? photos.importInto(session, found, { onWarn: log.warn })
    : null;
  if (taken && taken.added.length) log.info(`took in ${taken.added.length} photo(s)`);

  return { ok: true, dir: session.dir, name: session.name, steps: session.steps,
           photos: taken && taken.added.length ? taken.added.length : 0,
           photoErrors: photoFailures(taken && taken.failed) };
});

ipcMain.handle('session:rename', (_e, { name }) =>
  session ? { ok: true, name: session.rename(name) } : { ok: false });

/**
 * Checks an open recording against the applications running right now.
 *
 * Creating a guide is a one-off; keeping it true is the work. Every step
 * already carries the automation id and name of what was clicked, so the
 * current application can be asked whether those controls are still there.
 */
ipcMain.handle('session:verify', async () => {
  if (!session || !session.steps.length) {
    return { ok: false, error: t('main.recording.openFirst') };
  }

  const booted = await ensureSidecar();
  if (!booted.ok) return booted;

  const checkable = session.steps.filter((s) => sections.isStep(s));
  const items = checkable.map((s) => ({
    id: s.id,
    process: (s.window && s.window.process) || '',
    windowTitle: (s.window && s.window.title) || '',
    automationId: (s.target && s.target.automationId) || '',
    name: (s.target && s.target.name) || '',
    controlType: (s.target && s.target.controlType) || '',
  }));

  const results = await sidecar.verify(items);
  if (!results) return { ok: false, error: t('main.engine.noAnswer') };

  const at = new Date().toISOString();
  const byId = new Map(results.map((r) => [r.id, r]));
  for (const step of session.steps) {
    const r = byId.get(step.id);
    if (!r) continue;
    // A point-in-time claim, so it is stamped: "checked, and at that moment
    // this control was gone" is a different statement from "this step is bad".
    step.verify = { status: r.status, matchedBy: r.matchedBy || null, at };
  }
  session.flush();

  const tally = results.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  log.info(`verify: ${JSON.stringify(tally)}`);

  return { ok: true, checked: results.length, tally, steps: session.steps, at };
});

ipcMain.handle('windows:list', async () => {
  const booted = await ensureSidecar();
  if (!booted.ok) return { ok: false, error: booted.error };
  return { ok: true, windows: await sidecar.listWindows([process.pid]) };
});

ipcMain.handle('scope:set', (_e, { pids, label }) => {
  scopePids = Array.isArray(pids) ? pids : [];
  scopeLabel = scopePids.length ? (label || 'One application') : 'Everything';
  log.info(`capture scope: ${scopeLabel} (${scopePids.join(',') || 'all'})`);
  return { ok: true, label: scopeLabel };
});

ipcMain.handle('scope:get', () => ({ pids: scopePids, label: scopeLabel }));

ipcMain.handle('shortcuts:get', () => ({
  ...hotkeyState(),
  defaults: shortcuts.DEFAULTS,
}));

/**
 * Lets go of the global hotkeys while the user is choosing a new one.
 *
 * A registered global shortcut is taken at the operating system, ahead of every
 * window - including ours. So while this application held Ctrl+Shift+F9, a user
 * pressing Ctrl+Shift+F9 in the rebinding dialog had it swallowed by the very
 * hotkey they were trying to replace: the key press never reached the page, the
 * row sat there saying "Press keys...", and nothing changed. Trying to give
 * pause the chord that stop had was worse - it stopped the recording.
 *
 * Released for as long as the dialog is listening, and put back on every exit:
 * chosen, refused, cancelled, or the dialog simply closed.
 */
ipcMain.handle('shortcuts:capture', (_e, { on }) => {
  if (on) {
    globalShortcut.unregisterAll();
    // The interface must not go on claiming they are live while they are not.
    boundHotkeys = { pause: null, stop: null };
    send('hotkeys', hotkeyState());
    return { ok: true, listening: true };
  }
  // Idempotent on purpose: the renderer calls this on every way out of
  // listening, and some of those paths have already re-registered.
  registerHotkeys();
  return { ok: true, listening: false };
});

ipcMain.handle('shortcuts:set', (_e, { which, accelerator }) => {
  const key = which === 'stop' ? 'hotkeyStop' : 'hotkeyPause';

  // Blank restores the default rather than leaving the action unreachable.
  if (!accelerator) {
    settings.update({ [key]: '' });
    return { ok: true, ...registerHotkeys(), state: hotkeyState() };
  }

  if (!shortcuts.isValid(accelerator)) {
    // registerHotkeys, not a bare return: capture released them, and refusing
    // a chord must not be the same as turning both hotkeys off.
    registerHotkeys();
    return { ok: false, error: t('main.shortcuts.modifierRequired') };
  }

  const other = which === 'stop' ? 'hotkeyPause' : 'hotkeyStop';
  const resolved = shortcuts.resolve(settings.values);
  if (accelerator === (which === 'stop' ? resolved.pause : resolved.stop)) {
    registerHotkeys();
    return { ok: false, error: t('main.shortcuts.same') };
  }

  const previous = settings.values[key];
  settings.update({ [key]: accelerator });
  const result = registerHotkeys();

  const took = which === 'stop' ? result.stopped : result.paused;
  if (!took) {
    // Another application already owns it. Put the old one back rather than
    // leaving the user with a shortcut that silently does nothing.
    settings.update({ [key]: previous });
    registerHotkeys();
    return { ok: false, error: t('main.shortcuts.inUse') };
  }

  log.info(`hotkey ${which} rebound to ${accelerator}`);
  return { ok: true, state: hotkeyState() };
});

ipcMain.handle('settings:get', () => settings.values);

ipcMain.handle('settings:set', (_e, patch) => settings.update(patch));

ipcMain.handle('settings:chooseTemplate', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: t('main.dialog.chooseTemplate'),
    filters: [{ name: t('main.filter.templates'), extensions: ['docx', 'md', 'html', 'txt'] }],
    properties: ['openFile'],
  });
  if (r.canceled || !r.filePaths[0]) return { ok: false };

  // Report what the template declares, so a broken one is caught when it is
  // chosen rather than at export time.
  let inspection = null;
  try {
    inspection = r.filePaths[0].toLowerCase().endsWith('.docx')
      ? await docx.inspect(r.filePaths[0])
      : templating.inspect(fs.readFileSync(r.filePaths[0], 'utf8'));
  } catch (err) {
    return { ok: false, error: t('main.template.readFailed', { message: err.message }) };
  }

  return {
    ok: true,
    values: settings.update({ templatePath: r.filePaths[0] }),
    inspection,
  };
});

ipcMain.handle('settings:chooseLogo', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: t('main.dialog.chooseLogo'),
    filters: [{ name: t('main.filter.images'), extensions: ['png', 'jpg', 'jpeg', 'gif', 'svg'] }],
    properties: ['openFile'],
  });
  if (r.canceled || !r.filePaths[0]) return { ok: false };
  return { ok: true, values: settings.update({ brandLogo: r.filePaths[0] }) };
});

ipcMain.handle('settings:chooseFolder', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: t('main.dialog.chooseFolder'),
    defaultPath: settings.values.saveRoot,
    properties: ['openDirectory', 'createDirectory'],
  });
  if (r.canceled || !r.filePaths[0]) return { ok: false };
  return { ok: true, values: settings.update({ saveRoot: r.filePaths[0] }) };
});

ipcMain.handle('session:reveal', () => {
  if (!session) return { ok: false };
  shell.openPath(session.dir);
  return { ok: true };
});

ipcMain.handle('shot:url', (_e, { screenshot }) => {
  if (!session) return null;
  const abs = paths.safeJoin(session.dir, screenshot);
  return abs && fs.existsSync(abs) ? 'bsr://step/' + encodeURIComponent(abs) : null;
});
