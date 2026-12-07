// ============================================================
// GIOCO — schermate, ciclo principale, HUD, partite offline e online
// modalità: 'menu' (partita dimostrativa), 'offline', 'host', 'client'
// ============================================================
const $ = id => document.getElementById(id);
const SCREENS = ['manager', 'pro', 'ranking', 'trophies', 'replays', 'rview', 'menu', 'update', 'training', 'setup', 'teams', 'online', 'lobby', 'settings', 'help', 'hud', 'pause', 'fulltime', 'account', 'fixtures', 'center', 'bets', 'shop', 'character', 'profile', 'comps', 'comp', 'comp-new'];
const CAMERA_NAMES = ['Televisiva', 'Larga', 'Dietro al giocatore'];

// meteo e ora del giorno da scegliere prima della partita (il motore conosce 'clear', 'rain', 'snow' e 'day', 'sunset', 'night')
const WEATHER_CHOICES = [['clear', 'Sereno'], ['rain', 'Pioggia'], ['snow', 'Neve'], ['random', 'A caso']];
const TIME_CHOICES = [['day', 'Giorno'], ['sunset', 'Tramonto'], ['night', 'Sera'], ['random', 'A caso']];
// partita rapida finita in parità: resta pari, supplementari e poi rigori, oppure subito i rigori
// stacco come in TV (tvWipe): a metà cambia l'inquadratura, alla fine la fascia è uscita (come l'animazione CSS)
const TV_WIPE_CUT = 0.27, TV_WIPE_END = 0.64;
const DRAW_CHOICES = [['draw', 'Resta pari'], ['extra', 'Supplementari e rigori'], ['pens', 'Subito i rigori']];
// "A caso": quasi sempre sereno, a volte pioggia, raramente neve
function pickWeather(v) {
  if (WEATHERS.includes(v)) return v;
  const r = Math.random();
  return r < 0.65 ? 'clear' : r < 0.88 ? 'rain' : 'snow';
}
// "Pioggia, tramonto" (per la lobby e le partite del server)
function weatherLine(weather, time) {
  const w = (WEATHER_CHOICES.find(x => x[0] === weather) || WEATHER_CHOICES[0])[1];
  const t = (TIME_CHOICES.find(x => x[0] === time) || TIME_CHOICES[2])[1];
  return trf('Meteo: {0}, ora: {1}.', tr(w), tr(t));
}
function pickTimeOfDay(v) { return TIMES_OF_DAY.includes(v) ? v : TIMES_OF_DAY[Math.floor(Math.random() * TIMES_OF_DAY.length)]; }

class Game {
  constructor() {
    this.settings = loadSettings();
    setLanguage(this.settings.lang);   // lingua scelta nelle impostazioni (src/i18n/00_i18n.js)
    this.commentary = new Commentary($('commentary'));   // telecronaca a scritte (src/game/21_commentary.js)
    if (!this.settings.name) { this.settings.name = 'Giocatore ' + (10 + Math.floor(Math.random() * 90)); saveSettings(this.settings); }
    // le 8 squadre del server (stesso seme) più le altre della carriera (sempre uguali, per tornei fino a 32)
    this.db = buildDatabase(2026).concat(buildExtraTeams());
    setSeed(Date.now() % 100000);
    this.renderer = new Renderer($('stage'), this.settings.quality);
    this.renderer.setResolutionScale(this.settings.resScale);
    this.renderer.setRenderResolution(this.settings.renderRes);
    // app desktop: la finestra riprende la dimensione scelta
    // la dimensione scelta vale solo se l'app non parte a schermo intero
    if (window.campoWindow && this.settings.windowSize && !this.settings.startFullscreen) { const [w, h] = this.settings.windowSize.split('x').map(Number); window.campoWindow.setSize(w, h).catch(() => {}); }
    this.renderer.camMode = this.settings.camera || 0;
    this.renderer.setBallDesign(this.settings.ballDesign || 'auto');   // pallone scelto nelle impostazioni
    this.audio = new GameAudio();
    this.audio.setVolumes({ master: this.settings.volMaster, sfx: this.settings.volSfx, crowd: this.settings.volCrowd, music: this.settings.volMusic, muted: this.settings.muted });
    this.input = new Input(this.settings.keys, this.settings.padKeys);
    this.input.mouseEnabled = this.settings.mouse;
    this.applyPadSettings();
    this.input.onAction = a => this.flashChip(a);
    this.setupDrawShot();   // punizioni disegnate col mouse (39_tiro_disegnato.js)
    this.input.onBlur = () => { if (this.mode === 'offline' && this.screen === 'match' && !this.paused) this.togglePause(true); };
    // tastiera nei menu: frecce per spostarsi, Esc per tornare indietro
    this.input.onUiKey = (code) => this.onUiKey(code);
    // cambio tastiera <-> controller: aggiorna i suggerimenti sullo schermo
    this.input.onDevice = d => {
      if (d !== 'pad') document.body.classList.remove('pad-nav');
      this.chipKey = null; this.updateChips();
      if (this.screen === 'help') this.renderHelp();
      this.updateReplayTag();
    };
    this.input.onPadConnect = (on, gp) => this.onPadConnect(on, gp);
    window.addEventListener('mousemove', () => document.body.classList.remove('pad-nav'));
    this.mode = 'menu'; this.screen = 'menu';
    this.match = null; this.demo = null; this.net = null;
    this.netLog = []; this.netLastError = ''; this.lanStatus = null;
    this.paused = false; this.replay = null; this.replayPending = null;
    this.setup = { home: 0, away: 4, side: 0, difficulty: 1, halfSeconds: 180, formation: null, mentality: 1, weather: 'clear', timeOfDay: 'night', onDraw: 'draw' };
    // le tue squadre (src/game/22_team_editor.js): solo nella partita rapida, dopo quelle del database
    this.teamEditor = new TeamEditor(this);
    this.myTeams = this.teamEditor.teams();
    this.restoreSetup();
    this.acc = 0; this.last = performance.now(); this.time = 0; this.lastFrameAt = performance.now();
    this.perf = { t: 0, frames: 0, good: 0 };
    this.settingsReturn = 'menu';
    this.bindUI();
    this.fxw = null;
    this.eco = new Economy(this);
    this.comps = new CompetitionsUI(this);
    // carriera da allenatore (src/game/24_manager.js): il suo campionato usa le rose della carriera
    this.manager = new Manager(this);
    // carriera da giocatore (src/game/30_pro_career.js): il tuo calciatore nella sua squadra
    this.pro = new ProCareer(this);
    this.ranking = new OnlineRanking(this);   // classifica online (src/game/31_online_ranking.js)
    this.trophies = new Trophies(this);       // trofei (src/game/33_trophies.js)
    this.quick = new QuickMatch(this);        // partita veloce online «Cerca avversario» (src/game/35_quick_match.js)
    this.xmas = new Christmas(this);          // tema di Natale (src/game/36_natale.js)
    this.xmas.apply();
    setTimeout(() => this.trophies.checkAll(), 1500);
    this.comps.career.rosterTeam = (comp, t) => comp.pro ? this.pro.teamFor(comp, t) : this.manager.teamFor(comp, t);
    this.social = new SocialUI(this);
    this.compMatch = null;      // partita di una competizione in corso: { compId, fid }
    this.startDemo();
    this.showScreen('menu');
    requestAnimationFrame(t => this.loop(t));
    // l'host continua a simulare anche se la finestra non disegna (es. ridotta a icona)
    this.bgTimer = setInterval(() => {
      if (this.mode === 'host' && performance.now() - this.lastFrameAt > 120) this.tickHost(Math.min(0.25, (performance.now() - this.lastFrameAt) / 1000), true);
    }, 50);
    window.addEventListener('beforeunload', () => { if (this.net) this.net.link.leave(); });
    $('netdiag').hidden = !this.settings.netDebug;
    setInterval(() => this.refreshNetDiag(), 1000);
  }

  // ---------- SCHERMATE ----------
  showScreen(name) {
    if (name !== 'fulltime' && this.hlPlay) this.stopHighlights();
    this.screen = name;
    if (name !== 'match' && this.commentary) this.commentary.stopVoice();   // fuori dalla partita la voce tace
    for (const id of SCREENS) $(id).hidden = true;
    const panel = { menu: 'menu', setup: 'setup', teams: 'teams', online: 'online', lobby: 'lobby', settings: 'settings', help: 'help', fulltime: 'fulltime', update: 'update', training: 'training', ranking: 'ranking', trophies: 'trophies', replays: 'replays', rview: 'rview', match: 'hud' }[name] || (ECO_SCREENS.includes(name) || COMP_SCREENS.includes(name) ? name : null);
    if (panel) {
      const el = $(panel);
      el.hidden = false;
      if (el.scrollTop) el.scrollTop = 0;   // ogni schermata si apre dall'inizio
      el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
    }
    if (name === 'setup') this.renderSetup();
    if (name === 'online') this.renderOnline();
    if (name === 'settings') this.renderSettings();
    if (name === 'help') this.renderHelp();
    if (name === 'update') this.renderUpdate();
    if (name === 'training') this.renderTraining();
    // in partita i tasti di gioco non devono far scorrere la pagina o spostare il focus
    this.input.gameKeysActive = name === 'match';
    if (name === 'match') { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
    const first = panel && name !== 'match' ? $(panel).querySelector('.primary') : null;
    // nel menu principale il primo pulsante si evidenzia solo se si usa controller o tastiera
    if (first && (name !== 'menu' || this.input.lastDevice === 'pad')) setTimeout(() => first.focus({ preventScroll: true }), 30);
    if (this.eco) this.eco.onShow(name);
    this.updateMusic();
    if (this.social && name === 'menu') this.social.onHome();
    if (this.trophies && name === 'menu') {
      $('tp-mini').textContent = this.trophies.done() + '/' + this.trophies.total();
      // prima volta: si suggerisce il tutorial (una volta sola)
      if (!tutorialDone() && !this.trophies.count('wins') && !this.tutHintShown && this.loaded) {
        this.tutHintShown = true;
        let seen = false; try { seen = localStorage.getItem('campoAperto.tutorialHint') === '1'; localStorage.setItem('campoAperto.tutorialHint', '1'); } catch (e) { seen = true; }
        if (!seen) setTimeout(() => { if (this.screen === 'menu') this.toast(tr('Prima volta? Prova il Tutorial in Allenamento')); }, 1200);
      }
    }
  }

  // musica di Natale (10_audio_music.js): nei menu Jingle Bells di sottofondo, in partita solo gli altoparlanti dello stadio
  updateMusic() {
    const a = this.audio;
    if (!a || !a.ctx || !a.playJingleBells) return;
    const inGame = this.screen === 'match' || this.screen === 'rview';
    if (this.xmas && this.xmas.on && !inGame) a.playJingleBells('menu');
    else if (a.song && (a.song.mode === 'menu' || !inGame)) a.stopJingleBells();
  }

  // ms (facoltativo): quanto resta visibile (di solito 3 s, 5 s per gli errori)
  toast(text, isErr, ms) {
    const t = $('toast');
    t.textContent = text; t.className = isErr ? 'err' : ''; t.hidden = false;
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { t.hidden = true; }, ms || (isErr ? 5000 : 3000));
  }
  busy(text, onCancel) {
    $('busy').hidden = !text;
    if (text) { $('busy-text').textContent = text; $('busy-cancel').onclick = () => { $('busy').hidden = true; if (onCancel) onCancel(); }; }
  }

  bindUI() {
    // il primo clic o tasto accende l'audio (regola del browser) e, a Natale, la musica dei menu
    const unlockAudio = () => { this.audio.init(); this.updateMusic(); };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    // suono di conferma per ogni pulsante
    // suono del pulsante appena lo si preme (non al rilascio); da tastiera o controller al clic
    const uiSound = e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) { this.audio.init(); this.audio.ui(); } };
    document.addEventListener('pointerdown', e => { if (e.button === 0) uiSound(e); });
    document.addEventListener('click', e => { if (e.detail === 0) uiSound(e); });
    $('btn-quick').onclick = () => { this.setup.side = this.setup.side === -1 ? 0 : this.setup.side; this.showScreen('setup'); };
    $('btn-watch').onclick = () => this.eco.open('fixtures');
    $('btn-online').onclick = () => this.showScreen('online');
    $('btn-xmas').onclick = () => this.xmas.start();
    $('btn-training').onclick = () => this.openTraining();
    $('tr-back').onclick = () => this.showScreen('menu');
    $('btn-settings').onclick = () => this.openSettings('generale', 'menu');
    $('btn-graphics').onclick = () => this.openSettings('grafica', 'menu');
    $('btn-audio').onclick = () => this.openSettings('audio', 'menu');
    $('btn-controls').onclick = () => this.openHelp('menu');
    $('help-back').onclick = () => this.closeHelp();
    $('help-keys').onclick = () => { const r = this.helpReturn; this.openSettings('controlli', r === 'pause' ? 'pause' : 'menu'); };
    $('version').textContent = 'Versione ' + GAME_VERSION + (IS_DESKTOP ? ', app desktop' : ', browser');
    if (IS_DESKTOP) { $('li-quit').hidden = false; $('btn-quit').onclick = () => window.close(); }
    this.initUpdates();   // aggiornamenti dell'app desktop (src/game/25_updates.js)
    $('setup-back').onclick = () => { if (this.setup.side === -1) this.setup.side = 0; this.showScreen('menu'); };
    $('setup-start').onclick = () => { this.startMatch(); this.startIntro(); };   // con la presentazione (38_intro.js)
    $('setup-teams').onclick = () => this.teamEditor.open('setup');
    this.teamEditor.bind();
    // nome della squadra: si scrive direttamente nella scheda; vuoto = nome originale. Resta salvato per quella squadra
    ['home', 'away'].forEach(which => {
      const inp = $(which + '-name');
      inp.addEventListener('input', () => this.setTeamName(this.setup[which], inp.value));
      inp.addEventListener('change', () => { inp.value = this.teamName(this.setup[which]); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); inp.blur(); } });
    });
    document.querySelectorAll('[data-cycle]').forEach(b => b.onclick = () => {
      const [which, delta] = b.dataset.cycle.split(':');
      this.cycleTeam(this.setup, which, Number(delta), this.db.length + this.myTeams.length);
      this.setup.formation = null;
      this.renderSetup();
    });
    $('pause-resume').onclick = () => this.togglePause(false);
    $('pause-camera').onclick = () => this.cycleCamera();
    $('pause-settings').onclick = () => { $('pause').hidden = true; this.openSettings('generale', 'pause'); };
    $('pause-help').onclick = () => { $('pause').hidden = true; this.openHelp('pause'); };
    // ricominciare o uscire fanno perdere la partita: serve una conferma (secondo clic)
    $('pause-restart').onclick = () => this.confirmClick($('pause-restart'), 'Sicuro? Ricomincia', () => { this.togglePause(false); this.startMatch(this.match && this.match.xmasMatch); });
    $('pause-quit').onclick = () => this.confirmClick($('pause-quit'), 'Sicuro? Esci', () => this.quitToMenu());
    $('ft-rematch').onclick = () => { if (this.mode === 'host') this.net.host.backToLobby(); else this.startMatch(this.match && this.match.xmasMatch); };
    $('ft-setup').onclick = () => { this.quitToMenu(); this.showScreen('setup'); };
    $('ft-menu').onclick = () => this.quitToMenu();
    $('ft-comp').onclick = () => {
      const fr = this.net && this.net.friend ? this.net.friend.code : this.compMatch && this.compMatch.friend, id = this.lastCompId;
      this.quitToMenu();
      if (fr) this.comps.openFriend(fr); else if (id) this.comps.open(id);
    };
    // online
    $('on-name').value = this.settings.name;
    $('on-name').onchange = () => { this.settings.name = $('on-name').value.trim().slice(0, 16) || this.settings.name; saveSettings(this.settings); };
    $('on-code').oninput = () => { const v = normalizeCode($('on-code').value); if ($('on-code').value !== v) $('on-code').value = v; };
    $('on-code').onkeydown = e => { if (e.key === 'Enter') this.joinOnline(); };
    $('on-create').onclick = () => this.createOnline(this.onlineServer() ? 'server' : 'lan');
    $('on-create-server').onclick = () => this.createOnline('lan');
    $('on-join').onclick = () => this.joinOnline();
    $('on-back').onclick = () => this.showScreen('menu');
    $('on-ranking').onclick = () => this.ranking.open('online');
    $('btn-trophies').onclick = () => this.trophies.open();
    $('btn-replays').onclick = () => this.openReplays();
    $('rp-back').onclick = () => this.showScreen('menu');
    $('tp-back').onclick = () => this.showScreen('menu');
    $('on-server-edit').onclick = () => this.openSettings('online', 'online');
    // diagnostica di rete: Ctrl+Maiusc+D o la casella nelle impostazioni
    window.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && e.code === 'KeyD') { e.preventDefault(); this.toggleNetDiag(); } });
    $('lb-copy').onclick = () => this.copyCode();
    $('lb-lan-copy').onclick = () => this.copyLanAddr();
    $('lb-leave').onclick = () => this.leaveOnline(true);
    $('lb-start').onclick = () => { if (this.net && this.net.host) { const m = this.net.host.start(); if (m) this.enterOnlineMatch(m); } };
    document.querySelectorAll('[data-side]').forEach(b => b.onclick = () => this.pickSide(Number(b.dataset.side)));
    document.querySelectorAll('[data-lcycle]').forEach(b => b.onclick = () => {
      if (!this.net || !this.net.host) return;
      const [which, delta] = b.dataset.lcycle.split(':');
      const s = Object.assign({}, this.net.host.settings);
      this.cycleTeam(s, which, Number(delta));
      s.names = [this.settings.teamNames[s.home] || '', this.settings.teamNames[s.away] || ''];
      this.net.host.setSettings(s);
    });
    ['home', 'away'].forEach((which, i) => {
      const inp = $('lb-' + which + '-name');
      let t = null;
      const send = () => {
        clearTimeout(t);
        const h = this.net && this.net.host; if (!h) return;
        const v = cleanTeamName(inp.value), idx = h.settings[which];
        this.setTeamName(idx, v);
        const names = cleanTeamNames(h.settings.names); names[i] = v;
        h.setSettings({ names: names });
      };
      inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(send, 300); });
      inp.addEventListener('change', send);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); inp.blur(); } });
    });
    // impostazioni
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { this.settingsTab = b.dataset.tab; this.renderSettings(); });
    $('st-back').onclick = () => this.closeSettings();
    $('st-full').onclick = () => this.toggleFullscreen();
    document.addEventListener('fullscreenchange', () => { this.renderer.resize(); if (this.screen === 'settings') this.renderSettings(); });
  }

  // n: quante squadre si possono scegliere (nella partita rapida anche le tue, online solo quelle del database)
  cycleTeam(s, which, delta, n) {
    n = n || this.db.length;
    let v = (s[which] + delta + n) % n;
    const other = which === 'home' ? s.away : s.home;
    if (v === other) v = (v + delta + n) % n;
    s[which] = v;
  }

  // telecronaca: spenta, solo scritte, scritte e voce (stessa scelta nella nuova partita, in pausa e nelle impostazioni)
  commentaryMode() { const s = this.settings; return !s.commentary ? 'off' : s.commentaryVoice ? 'voice' : 'text'; }
  renderCommentaryOpt(container) {
    if (!$(container)) return;
    const canVoice = this.commentary && this.commentary.canSpeak();
    const opts = [{ label: 'Spenta', value: 'off' }, { label: 'Solo scritte', value: 'text' }];
    if (canVoice) opts.push({ label: 'Scritte e voce', value: 'voice' });
    const cur = this.commentaryMode() === 'voice' && !canVoice ? 'text' : this.commentaryMode();
    this.segmented(container, opts, cur, v => {
      const s = this.settings;
      s.commentary = v !== 'off'; s.commentaryVoice = v === 'voice';
      saveSettings(s);
      if (this.commentary) { if (v === 'off') this.commentary.reset(); else if (v !== 'voice') this.commentary.stopVoice(); }
      this.renderCommentaryOpt(container);
    });
  }

  // pulsanti a scelta singola
  segmented(container, options, value, onPick) {
    const el = $(container);
    el.innerHTML = '';
    options.forEach(o => {
      const b = document.createElement('button');
      b.textContent = o.label;
      if (o.noTranslate) b.setAttribute('translate', 'no');   // es. i nomi delle lingue, sempre nella loro lingua
      b.className = 'seg' + (o.value === value ? ' on' : '');
      b.setAttribute('aria-pressed', o.value === value);
      b.onclick = () => onPick(o.value);
      el.appendChild(b);
    });
  }

  // nome scelto per una squadra (o quello originale)
  teamName(idx) { return idx >= this.db.length ? this.setupTeam(idx).name : this.settings.teamNames[idx] || this.db[idx].name; }
  // squadra della partita rapida: prima quelle del database, poi le tue
  setupTeam(idx) { return idx < this.db.length ? this.db[idx] : this.myTeams[idx - this.db.length] || this.db[0]; }
  // dopo l'editor: squadre aggiornate e scelte ancora valide
  refreshMyTeams() {
    this.myTeams = this.teamEditor.teams();
    const n = this.db.length + this.myTeams.length, s = this.setup;
    if (s.home >= n) s.home = 0;
    if (s.away >= n || s.away === s.home) s.away = s.home === 4 ? 0 : 4;
    s.formation = null;
  }
  setTeamName(idx, v) {
    if (idx >= this.db.length) return;   // le tue squadre si rinominano nell'editor
    const n = cleanTeamName(v);
    if (n && n !== this.db[idx].name) this.settings.teamNames[idx] = n; else delete this.settings.teamNames[idx];
    saveSettings(this.settings);
  }

  renderSetup() {
    const s = this.setup;
    const fill = (prefix, t, kitName) => {
      const inp = $(prefix + '-name');
      inp.placeholder = t.name;
      if (document.activeElement !== inp) inp.value = this.teamName(s[prefix]);
      inp.readOnly = s[prefix] >= this.db.length;   // le tue squadre si rinominano nell'editor
      $(prefix + '-meta').textContent = 'Forza ' + t.rating + ', allenatore ' + t.coach;
      const k = t.kits[kitName];
      $(prefix + '-kit').innerHTML = k.map(c => '<span style="background:' + c + '"></span>').join('');
      const best = t.players.slice(0, 11).slice().sort((a, b) => b.overall - a.overall).slice(0, 3);
      $(prefix + '-stars').textContent = 'Da tenere d\'occhio: ' + best.map(p => p.name + ' (' + p.overall + ')').join(', ');
    };
    fill('home', this.setupTeam(s.home), 'home');
    fill('away', this.setupTeam(s.away), 'away');
    const mine = s.side === 1 ? this.setupTeam(s.away) : this.setupTeam(s.home);
    if (!s.formation) s.formation = mine.formation;
    this.segmented('opt-side', [{ label: 'Casa', value: 0 }, { label: 'Ospiti', value: 1 }, { label: 'Nessuna (guardo)', value: -1 }], s.side, v => { s.side = v; s.formation = null; this.renderSetup(); });
    this.segmented('opt-diff', [{ label: 'Facile', value: 0 }, { label: 'Normale', value: 1 }, { label: 'Difficile', value: 2 }], s.difficulty, v => { s.difficulty = v; this.renderSetup(); });
    this.segmented('opt-len', [{ label: '2 min', value: 120 }, { label: '3 min', value: 180 }, { label: '5 min', value: 300 }], s.halfSeconds, v => { s.halfSeconds = v; this.renderSetup(); });
    this.segmented('opt-form', Object.keys(FORMATIONS).map(f => ({ label: f, value: f })), s.formation, v => { s.formation = v; this.renderSetup(); });
    this.segmented('opt-ment', MENTALITIES.map((m, i) => ({ label: m, value: i })), s.mentality, v => { s.mentality = v; this.renderSetup(); });
    this.renderCommentaryOpt('opt-comm');
    // meteo e ora del giorno ("A caso" si decide al fischio d'inizio)
    this.segmented('opt-weather', WEATHER_CHOICES.map(w => ({ label: w[1], value: w[0] })), s.weather, v => { s.weather = v; this.renderSetup(); });
    this.segmented('opt-time', TIME_CHOICES.map(w => ({ label: w[1], value: w[0] })), s.timeOfDay, v => { s.timeOfDay = v; this.renderSetup(); });
    this.segmented('opt-draw', DRAW_CHOICES.map(w => ({ label: w[1], value: w[0] })), s.onDraw, v => { s.onDraw = v; this.renderSetup(); });
    $('row-form').style.opacity = s.side === -1 ? 0.4 : 1;
  }

  teamForMatch(idx, isMine) {
    const t = this.setupTeam(idx);
    const copy = Object.assign({}, idx < this.db.length ? namedTeam(t, this.settings.teamNames[idx]) : t);
    copy.tactics = Object.assign({}, t.tactics);
    if (isMine) { copy.formation = this.setup.formation || t.formation; copy.tactics.mentality = this.setup.mentality; }
    return copy;
  }

  startDemo() {
    const a = randInt(0, 7); let b = randInt(0, 7); if (b === a) b = (a + 1) % 8;
    // a Natale il menu è una sera con la neve
    const xmas = this.xmas && this.xmas.on ? { weather: 'snow', timeOfDay: 'night' } : {};
    this.demo = new Match(this.db[a], this.db[b], Object.assign({ humanTeam: -1, halfSeconds: 900 }, xmas));
    this.renderer.localId = null; this.renderer.names = null;
    this.renderer.menuDemo = true;
    this.renderer.setupMatch(this.demo);
  }

  // prepara l'HUD per una partita (offline o online)
  prepareMatchView(m, localId, names) {
    this.match = m;
    this.renderer.localId = localId; this.renderer.names = names || null;
    this.renderer.menuDemo = false;
    this.renderer.setupMatch(m);
    this.replay = null; this.replayPending = null; this.paused = false; if (this.intro) this.endIntro();
    this.finishWipe(false); this.lastMatchState = null;
    this.demo = null; this.acc = 0;
    $('sb-home').textContent = m.teams[0].data.short;
    $('sb-away').textContent = m.teams[1].data.short;
    $('sb-home-kit').style.background = m.teams[0].kit[0];
    $('sb-away-kit').style.background = m.teams[1].kit[0];
    $('replay-tag').hidden = true;
    this.input.releaseAll(); this.pressBuf = null;
    this.renderChips(!!m.humanById(localId));
    this.showScreen('match');
    this.audio.whistle(1);
    this.eco.dressMatch(m, localId, names);
    if (this.trophies) this.trophies.startMatch(m, localId);   // trofei: chi gioca e come va la partita
  }

  // partita di una competizione: motore vero (con supplementari e rigori quando serve un vincitore).
  // extra.friend: codice della sfida tra amici (il risultato va al server, non nella carriera sul computer)
  startCompMatch(comp, f, extra) {
    const friend = extra && extra.friend;
    const cfg = comp.config, C = this.comps.career;
    const side = f.home === cfg.userTeam ? 0 : f.away === cfg.userTeam ? 1 : -1;
    const team = (idx, mine) => {
      // carriera da allenatore: rosa della carriera (giocatori comprati, cresciuti, ragazzi del vivaio)
      const t = namedTeam((comp.manager && this.manager.teamFor(comp, idx)) || (comp.pro && this.pro.teamFor(comp, idx)) || this.db[idx], this.settings.teamNames[idx]);
      const copy = Object.assign({}, t, { tactics: Object.assign({}, t.tactics) });
      if (mine) copy.tactics.mentality = this.setup.mentality;
      return copy;
    };
    const rules = C.matchRules(comp, f);
    // nelle competizioni il meteo e l'ora cambiano da partita a partita
    const opts = { humanTeam: side, difficulty: cfg.difficulty, halfSeconds: cfg.halfSeconds, subs: true, injuries: true, weather: pickWeather('random'), timeOfDay: pickTimeOfDay('random') };
    const home = team(f.home, side === 0), away = team(f.away, side === 1);
    // carriera da giocatore: guidi sempre e solo il tuo calciatore (lockIdx lo ha calcolato teamFor)
    if (comp.pro && side >= 0) opts.humans = [{ id: 'local', team: side, lock: this.pro.lockIdx }];
    const m = rules ? new KnockoutMatch(home, away, Object.assign(opts, { knockout: rules }))
      : new Match(home, away, opts);
    if (!friend) C.markInProgress(comp, f.id);
    this.compMatch = { compId: comp.id, fid: f.id, friend: friend || null };
    this.lastCompId = comp.id;
    this.mode = 'offline';
    this.prepareMatchView(m, 'local', null);
    $('netind').hidden = true;
    m.showBanner(comp.name + ' · ' + C.roundLabel(comp, C.currentRound(comp)), 3);
  }

  // xmas: Partita di Natale (src/game/36_natale.js), sempre di sera con la neve
  startMatch(xmas) {
    this.compMatch = null;
    const s = this.setup;
    if (xmas && s.side === -1) s.side = 0;   // la Partita di Natale si gioca, non si guarda
    const home = this.teamForMatch(s.home, s.side === 0), away = this.teamForMatch(s.away, s.side === 1);
    const opts = { humanTeam: s.side, difficulty: s.difficulty, halfSeconds: s.halfSeconds, subs: true, injuries: true,
      weather: xmas ? 'snow' : pickWeather(s.weather), timeOfDay: xmas ? 'night' : pickTimeOfDay(s.timeOfDay) };
    // con "Supplementari e rigori" o "Subito i rigori" la partita è a eliminazione diretta (08_shootout.js)
    const m = s.onDraw === 'extra' || s.onDraw === 'pens'
      ? new KnockoutMatch(home, away, Object.assign(opts, { knockout: { extraTime: s.onDraw === 'extra', penalties: true } }))
      : new Match(home, away, opts);
    // la prossima volta il menu propone la stessa partita
    this.settings.lastSetup = { home: s.home, away: s.away, side: s.side, difficulty: s.difficulty, halfSeconds: s.halfSeconds, formation: s.formation, mentality: s.mentality,
      weather: s.weather, timeOfDay: s.timeOfDay, onDraw: s.onDraw };
    saveSettings(this.settings);
    this.mode = 'offline';
    m.xmasMatch = !!xmas;
    this.prepareMatchView(m, 'local', null);
    $('netind').hidden = true;
    if (xmas) m.showBanner(tr('Partita di Natale'), 3);
  }

  // guarda una partita del server (vedi 17_fixture_watch.js)
  startFixtureWatch(fx) {
    if (this.net) this.leaveOnline(false);
    if (this.fxw) this.fxw.stop();
    this.fxw = new FixtureWatch(this, fx);
    this.mode = 'fixture';
    this.prepareMatchView(this.fxw.m, null, null);
    $('netind').hidden = true;
    $('fxside').hidden = false;
    this.fxw.begin();
  }
  stopFixtureWatch(toCenter) {
    const code = this.fxw && this.fxw.fx.code;
    if (this.fxw) this.fxw.stop();
    this.fxw = null;
    $('fxside').hidden = true;
    this.mode = 'menu';
    this.match = null; this.paused = false; this.replay = null;
    $('pause').hidden = true; $('replay-tag').hidden = true;
    this.startDemo();
    if (toCenter && code) this.eco.openCenter(code); else this.showScreen('menu');
  }

  quitToMenu() {
    if (this.intro) this.endIntro();
    if (this.mode === 'fixture') { this.stopFixtureWatch(true); return; }
    if (this.match && this.match.training) { this.endTraining(); return; }   // dall'allenamento si torna agli esercizi
    // partita di competizione lasciata a metà: il tempo che manca si simula dal punteggio attuale
    if (this.compMatch && this.compMatch.friend && this.match && this.match.state !== 'FULLTIME') this.comps.friendMatchAbandoned(this.compMatch, this.match);
    else if (this.compMatch && this.match && this.match.state !== 'FULLTIME') {
      const f = this.comps.matchAbandoned(this.compMatch, this.match);
      if (f) this.toast('Partita lasciata a metà: il resto è stato simulato (' + this.teamName(f.home) + ' ' + f.h + '-' + f.a + ' ' + this.teamName(f.away) + ')');
    }
    this.compMatch = null;
    if (this.net) this.leaveOnline(false);
    this.mode = 'menu';
    this.finishWipe(false);
    this.match = null; this.paused = false; this.replay = null;
    $('pause').hidden = true;
    this.startDemo();
    this.showScreen('menu');
  }

  togglePause(v) {
    if (!this.match) return;
    this.paused = v === undefined ? !this.paused : v;
    if (this.paused) this.finishWipe(true);   // in pausa niente stacco a metà
    $('pause').hidden = !this.paused;
    if (this.paused) {
      const online = this.mode !== 'offline';
      $('pause-online').hidden = !online;
      $('pause-online').textContent = this.mode === 'fixture' ? 'Partita del server: il tempo continua mentre sei in questo menu.' : 'Partita online: il gioco continua mentre sei in questo menu.';
      // in una competizione non si ricomincia: il risultato non si può rifare
      $('pause-restart').hidden = online || !!this.compMatch;
      $('pause-quit').textContent = this.mode === 'host' ? 'Chiudi la partita per tutti' : this.mode === 'fixture' ? 'Torna al centro partita' : online ? 'Esci dalla partita' : 'Esci al menu';
      $('pause-camera').textContent = 'Telecamera: ' + CAMERA_NAMES[this.renderer.camMode];
      $('pause-restart').textContent = 'Ricomincia';
      for (const id of ['pause-restart', 'pause-quit']) { $(id).classList.remove('confirm'); $(id)._armed = false; }
      $('pause-keys').textContent = this.pauseHint();
      this.input.gameKeysActive = false;
      this.renderPauseTactics();
      this.subSel = null; this.renderPauseSubs();
      this.renderCommentaryOpt('pause-comm');
      if (this.commentary) this.commentary.stopVoice();
      const el = $('pause'); el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
      setTimeout(() => $('pause-resume').focus({ preventScroll: true }), 30);
    } else {
      this.input.gameKeysActive = this.screen === 'match';
      this.input.releaseAll();
      this.pressBuf = null;
    }
  }

  // pulsante con conferma: il primo clic chiede conferma, il secondo (entro 3 secondi) esegue
  confirmClick(btn, askText, fn) {
    if (btn._armed) { btn._armed = false; btn.classList.remove('confirm'); fn(); return; }
    const orig = btn.textContent;
    btn._armed = true; btn.classList.add('confirm'); btn.textContent = askText;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn._armed = false; btn.classList.remove('confirm'); btn.textContent = orig; }, 3000);
  }
  pauseHint() {
    return this.btn('pause') + ' riprende, ' + this.btn('help') + ' mostra i comandi' + (this.input.lastDevice === 'pad' ? ', ' + padName(1, this.padLayout()) + ' torna indietro' : '');
  }

  renderPauseTactics() {
    const m = this.match;
    const h = m.humanById(this.renderer.localId);
    // la tattica si cambia solo offline (online la decide la simulazione dell'host)
    if (!h || this.mode !== 'offline') { $('pause-tactics').hidden = true; return; }
    $('pause-tactics').hidden = false;
    const team = m.teams[h.team];
    this.segmented('pt-ment', MENTALITIES.map((x, i) => ({ label: x, value: i })), team.tactics.mentality, v => { team.tactics.mentality = v; this.renderPauseTactics(); });
    this.segmented('pt-press', [{ label: 'Attesa', value: 0.3 }, { label: 'Normale', value: 0.6 }, { label: 'Alto', value: 0.9 }], team.tactics.pressing, v => { team.tactics.pressing = v; this.renderPauseTactics(); });
    this.segmented('pt-form', Object.keys(FORMATIONS).map(f => ({ label: f, value: f })), team.formation, v => {
      team.formation = v;
      // la rosa resta nell'ordine dei ruoli anche dopo un'espulsione; chi è in porta tiene il ruolo del portiere
      team.roster.forEach((p, i) => { if (!p.sentOff) p.slot = FORMATIONS[v][p.isGK ? 0 : i]; });
      this.renderPauseTactics();
    });
  }

  cycleCamera() {
    this.renderer.camMode = (this.renderer.camMode + 1) % 3;
    this.settings.camera = this.renderer.camMode; saveSettings(this.settings);
    $('pause-camera').textContent = 'Telecamera: ' + CAMERA_NAMES[this.renderer.camMode];
    this.flashNote('Telecamera ' + CAMERA_NAMES[this.renderer.camMode].toLowerCase());
  }

  flashNote(text) {
    const n = $('note');
    n.textContent = text; n.hidden = false;
    clearTimeout(this._noteT);
    this._noteT = setTimeout(() => { n.hidden = true; }, 1400);
  }

  toggleFullscreen() {
    const d = document;
    if (d.fullscreenElement) { d.exitFullscreen().catch(() => {}); return; }
    const el = d.documentElement;
    if (!el.requestFullscreen) { this.toast('Schermo intero non disponibile qui. Nell\'app usa F11.', true); return; }
    el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      // Esc resta il tasto della pausa: per uscire si tiene premuto Esc o si usa F11
      if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {});
    }).catch(() => this.toast('Il browser non ha permesso lo schermo intero', true));
  }

  // ---------- ULTIMA PARTITA ----------
  // ripristina squadre e opzioni dell'ultima partita giocata (controllando che siano ancora valide)
  restoreSetup() {
    const l = this.settings.lastSetup, s = this.setup, n = this.db.length + this.myTeams.length;
    if (!l) return;
    const okIdx = v => Number.isInteger(v) && v >= 0 && v < n;
    if (okIdx(l.home) && okIdx(l.away) && l.home !== l.away) { s.home = l.home; s.away = l.away; }
    if (l.side === 0 || l.side === 1) s.side = l.side;
    if ([0, 1, 2].includes(l.difficulty)) s.difficulty = l.difficulty;
    if ([120, 180, 300].includes(l.halfSeconds)) s.halfSeconds = l.halfSeconds;
    if (typeof l.formation === 'string' && FORMATIONS[l.formation]) s.formation = l.formation;
    if (Number.isInteger(l.mentality) && l.mentality >= 0 && l.mentality < MENTALITIES.length) s.mentality = l.mentality;
    if (WEATHER_CHOICES.some(w => w[0] === l.weather)) s.weather = l.weather;
    if (TIME_CHOICES.some(w => w[0] === l.timeOfDay)) s.timeOfDay = l.timeOfDay;
    if (DRAW_CHOICES.some(w => w[0] === l.onDraw)) s.onDraw = l.onDraw;
  }

  // ---------- CONTROLLER E NAVIGAZIONE ----------
  applyPadSettings() {
    const s = this.settings, I = this.input;
    I.padEnabled = s.padEnabled; I.deadzone = s.deadzone; I.vibration = s.vibration;
    this.chipKey = null;
  }
  // nome del comando per il dispositivo in uso (tastiera o controller)
  btn(action) {
    const I = this.input;
    if (I.lastDevice === 'pad' && I.pad[action] !== null && I.pad[action] !== undefined) return padName(I.pad[action], this.padLayout());
    const k = I.keys[action];
    return keyName(k[0] || k[1]);
  }
  // nomi dei pulsanti da mostrare: quelli scelti, oppure (automatico) quelli del controller collegato
  padLayout() {
    const L = this.settings.padLayout;
    return L === 'auto' ? (this.input.padKind || 'xbox') : L;
  }
  onPadConnect(on, gp) {
    const name = String(gp && gp.id || 'controller').replace(/\s*\(.*$/, '').slice(0, 40) || 'controller';
    if (on) {
      // il controller PlayStation si riconosce dal nome: i nomi dei pulsanti diventano subito ✕ ○ □ △
      if (isSonyPad(gp)) this.input.padKind = 'ps';
      let t = 'Controller collegato: ' + (isSonyPad(gp) ? 'PlayStation (' + name + ')' : name);
      if (!this.settings.padEnabled) t += ' (disattivato nelle impostazioni)';
      // il controller PlayStation "grezzo" lo rimettiamo in ordine noi (11_input.js); gli altri no
      else if (gp && gp.mapping !== 'standard' && !isSonyPad(gp)) t += '. Mappatura non standard: se i pulsanti non corrispondono, cambiali in Impostazioni, Controlli.';
      this.toast(t);
    } else {
      this.toast('Controller scollegato', true);
      // partita offline guidata col controller: pausa automatica
      if (this.mode === 'offline' && this.screen === 'match' && !this.paused && this.input.lastDevice === 'pad') this.togglePause(true);
      this.input.setDevice('kb');
    }
    if (this.screen === 'settings') this.renderSettings();
  }

  // elementi su cui ci si può spostare nella schermata visibile
  navRoot() {
    if (!$('busy').hidden) return $('busy');
    if (this.screen === 'match') return this.paused && !$('pause').hidden ? $('pause') : null;
    const id = { menu: 'menu', setup: 'setup', teams: 'teams', online: 'online', lobby: 'lobby', settings: 'settings', help: 'help', fulltime: 'fulltime', update: 'update', training: 'training' }[this.screen] || (ECO_SCREENS.includes(this.screen) || COMP_SCREENS.includes(this.screen) ? this.screen : null);
    return id ? $(id) : null;
  }
  navItems(root) {
    return [...root.querySelectorAll('button, input, select')].filter(el => !el.disabled && el.offsetParent !== null && !el.closest('[hidden]'));
  }
  focusEl(el) {
    el.focus({ preventScroll: true });
    if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  // sposta il focus sull'elemento più vicino nella direzione indicata
  navigate(dir) {
    const root = this.navRoot();
    if (!root) return false;
    const items = this.navItems(root);
    if (!items.length) return false;
    const cur = items.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) {
      // niente selezionato: si parte dal pulsante principale della schermata
      const main = items.find(el => el.classList.contains('primary') || el.classList.contains('mode'));
      this.focusEl(main || items[0]);
      return true;
    }
    if (cur.type === 'range' && (dir === 'left' || dir === 'right')) {
      const step = Number(cur.step) || 1;
      const v = clamp(Number(cur.value) + (dir === 'right' ? step : -step), Number(cur.min), Number(cur.max));
      if (v !== Number(cur.value)) { cur.value = v; cur.dispatchEvent(new Event('input')); cur.dispatchEvent(new Event('change')); }
      return true;
    }
    const r = cur.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const vx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, vy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    let best = null, bs = Infinity;
    for (const el of items) {
      if (el === cur) continue;
      const q = el.getBoundingClientRect();
      // distanza tra i bordi più vicini, così si salta bene tra righe di pulsanti di larghezza diversa
      const ex = q.left + q.width / 2, ey = q.top + q.height / 2;
      const along = vx ? (ex - cx) * vx : (ey - cy) * vy;
      if (along < 4) continue;
      const ortho = vx ? Math.max(0, Math.abs(ey - cy) - (q.height + r.height) / 2) : Math.max(0, Math.abs(ex - cx) - (q.width + r.width) / 2);
      const sc = along + ortho * 3;
      if (sc < bs) { bs = sc; best = el; }
    }
    if (best) this.focusEl(best);
    return true;
  }
  // un passo indietro (Esc o B): chiude la schermata attuale
  uiBack() {
    if (!$('busy').hidden) { $('busy-cancel').click(); return; }
    switch (this.screen) {
      case 'match': if (this.paused) this.togglePause(false); break;
      case 'setup': $('setup-back').click(); break;
      case 'teams': if (this.teamEditor.edit) { this.teamEditor.edit = null; this.teamEditor.render(); } else this.teamEditor.close(); break;
      case 'online': $('on-back').click(); break;
      case 'settings': this.closeSettings(); break;
      case 'help': this.closeHelp(); break;
      case 'update': case 'training': this.showScreen('menu'); break;
      case 'fulltime': if (this.hlPlay) this.stopHighlights(); break;
      case 'center': this.eco.open('fixtures'); break;
      case 'account': case 'fixtures': case 'bets': case 'shop': case 'character': case 'profile': case 'comps': this.showScreen('menu'); break;
      case 'comp': case 'comp-new': case 'manager': case 'pro': this.comps.openDashboard(); break;
      case 'ranking': this.showScreen(this.ranking.back || 'menu'); break;
      case 'trophies': case 'replays': this.showScreen('menu'); break;
      case 'rview': this.closeReplay(); break;
    }
  }
  // tasti nei menu (la partita non è in corso o è in pausa)
  onUiKey(code) {
    if (code === 'Escape') {
      // in partita Esc è il tasto della pausa (gestito dal ciclo); se è stato tolto, chiude comunque la pausa
      if (this.screen === 'match' && this.input.keys.pause.includes('Escape')) return false;
      this.uiBack();
      return true;
    }
    const dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (dirs[code]) {
      const a = document.activeElement;
      // sugli slider le frecce destra/sinistra cambiano il valore (comportamento normale)
      if (a && a.type === 'range' && (code === 'ArrowLeft' || code === 'ArrowRight')) return false;
      return this.navigate(dirs[code]);
    }
    return false;
  }
  // controller nei menu: croce/levetta per spostarsi, A conferma, B indietro, LB/RB cambiano scheda
  padMenuNav(dt) {
    const inMenu = this.screen !== 'match' || this.paused || !$('busy').hidden;
    if (!inMenu) { this.input.navHold.dir = null; return; }
    let cmd = this.input.navCommand(dt);
    if (!cmd) return;
    document.body.classList.add('pad-nav');
    if (this.input.capture && cmd === 'back') { const fn = this.input.capture; this.input.capture = null; fn(null); return; }
    if (cmd === 'back') { this.uiBack(); return; }
    if (cmd === 'start') { if (this.screen === 'match') return; cmd = 'accept'; }
    if (cmd === 'prev' || cmd === 'next') {
      if (this.screen === 'settings') {
        const tabs = [...document.querySelectorAll('[data-tab]')].map(b => b.dataset.tab);
        const i = tabs.indexOf(this.settingsTab || 'grafica');
        this.settingsTab = tabs[(i + (cmd === 'next' ? 1 : -1) + tabs.length) % tabs.length];
        this.renderSettings();
        const t = document.querySelector('[data-tab="' + this.settingsTab + '"]'); if (t) t.focus({ preventScroll: true });
      }
      return;
    }
    if (cmd === 'accept') {
      const root = this.navRoot();
      const a = document.activeElement;
      if (!root || !a || !root.contains(a) || a === document.body) { this.navigate('down'); return; }
      if (a.type === 'range') return;
      if (a.tagName === 'INPUT' && a.type === 'text') { a.select && a.select(); return; }
      a.click();
      return;
    }
    this.navigate(cmd);
  }

  // ---------- SCHERMATA COMANDI ----------
  openHelp(ret) {
    // in partita offline il gioco si ferma mentre si leggono i comandi
    if (ret === 'pause' && this.screen === 'match' && !this.paused) this.togglePause(true);
    $('pause').hidden = true;
    this.helpReturn = ret;
    this.showScreen('help');
  }
  closeHelp() {
    if (this.helpReturn === 'pause' && this.match) { this.showScreen('match'); this.togglePause(true); }
    else this.showScreen('menu');
  }
  renderHelp() {
    const I = this.input, L = this.padLayout();
    const k = a => { const ks = I.keys[a].filter(Boolean); return ks.length ? ks.map(keyName).join(' / ') : '—'; };
    const g = a => padName(I.pad[a], L);
    const mouse = this.settings.mouse;
    // movimento: prima i tasti principali (es. WASD), poi gli alternativi (es. frecce)
    const dirKeys = slot => ['up', 'left', 'down', 'right'].map(a => I.keys[a][slot] ? keyName(I.keys[a][slot]) : '').join('');
    const move = [dirKeys(0), dirKeys(1)].filter(Boolean).join(' / ') || '—';
    const sections = [
      ['Movimento', [
        ['Muovi il calciatore', move, 'Levetta sinistra o croce'],
        ['Scatto (tieni premuto, consuma energia)', k('sprint'), g('sprint')],
        ['Camminata lenta', '—', 'Levetta poco inclinata'],
      ]],
      ['Con la palla', [
        ['Passaggio rasoterra: verso la direzione; senza direzione al compagno più libero', k('pass') + (mouse ? ' / Clic sx' : ''), g('pass')],
        ['Lancio lungo o cross', k('long'), g('long')],
        ['Passaggio filtrante (nello spazio davanti al compagno)', k('through'), g('through')],
        ['Finta: scarto di lato per saltare l\'uomo; per un attimo il contrasto riesce meno', k('dribble'), g('dribble')],
        ['Tiro: tieni premuto per caricare, rilascia per calciare. Carica corta = piatto rasoterra, piena = tiro potente (rischia di andare alto). Su o giù scelgono il palo', k('shoot') + (mouse ? ' / Clic dx' : ''), g('shoot')],
        ['Tiro a giro: tieni premuto anche questo tasto mentre tiri', k('press') + ' + ' + k('shoot'), g('press') + ' + ' + g('shoot')],
        ['Passaggio teso (più veloce) e filtrante alto', k('press') + ' + ' + k('pass') + ' / ' + k('through'), g('press') + ' + ' + g('pass') + ' / ' + g('through')],
      ]],
      ['Senza palla', [
        ['Contrasto: regolare se prendi il pallone (di fronte o di lato); da dietro, attraverso le gambe, è fallo', k('pass'), g('pass')],
        ['Scivolata: se manchi il pallone travolgi l\'avversario (fallo, spesso cartellino)', k('shoot'), g('shoot')],
        ['Pressing: tieni premuto e il calciatore va da solo sul portatore o sulla palla', k('press'), g('press')],
        ['Cambio giocatore: il più vicino alla palla, o chi deve ricevere il tuo passaggio', k('switch'), g('switch')],
        ['Cambio verso una direzione', '—', 'Levetta destra (colpetto)'],
      ]],
      ['Calci piazzati', [
        ['Rimessa, corner, rinvio, calcio d\'inizio: passaggio corto o lancio, con o senza direzione', k('pass') + ' / ' + k('long'), g('pass') + ' / ' + g('long')],
        ['Punizione: passaggio, lancio, filtrante oppure tiro caricato', k('shoot'), g('shoot')],
        ['Punizione col mouse: tieni premuto il clic sinistro e disegna la strada del pallone fino alla porta. La curva dà l\'effetto, la velocità del disegno la forza; lasci e tira', 'Clic sx (trascina)', '—'],
        ['Rigore: carica il tiro, su o giù per il lato', k('shoot'), g('shoot')],
        ['Rigore contro: tieni su o giù per scegliere dove si tuffa il tuo portiere', move, 'Levetta sinistra'],
      ]],
      ['Partita', [
        ['Pausa (tattica, impostazioni, ricomincia)', k('pause'), g('pause')],
        ['Telecamera', k('camera'), g('camera')],
        ['Audio sì/no', k('mute'), g('mute')],
        ['Questa schermata', k('help'), g('help')],
        ['Salta il replay', 'Spazio / Invio / ' + k('pass'), g('pass')],
      ]],
      ['Menu', [
        ['Spostati tra i pulsanti', 'Frecce o Tab', 'Croce o levetta sinistra'],
        ['Conferma', 'Invio', padName(0, L)],
        ['Indietro', 'Esc', padName(1, L)],
        ['Schede delle impostazioni', 'Clic', padName(4, L) + ' / ' + padName(5, L)],
      ]],
    ];
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const dev = this.input.lastDevice;
    let html = '';
    for (const [title, rows] of sections) {
      html += '<h3>' + esc(title) + '</h3><table class="helptable"><tr><th></th><th' + (dev !== 'pad' ? ' class="cur"' : '') + '>Tastiera</th><th' + (dev === 'pad' ? ' class="cur"' : '') + '>Controller</th></tr>';
      for (const r of rows) html += '<tr><td>' + esc(r[0]) + '</td><td class="k">' + esc(r[1]) + '</td><td class="k">' + esc(r[2]) + '</td></tr>';
      html += '</table>';
    }
    $('help-body').innerHTML = html;
    const pc = this.input.padConnected();
    $('help-pad').textContent = pc ? 'Controller collegato' + (this.settings.padEnabled ? '' : ' ma disattivato nelle impostazioni') + '.' : 'Nessun controller collegato: collegalo e premi un pulsante.';
  }

  // ---------- IMPOSTAZIONI ----------
  openSettings(tab, ret) { this.settingsTab = tab; this.settingsReturn = ret; this.showScreen('settings'); }
  closeSettings() {
    saveSettings(this.settings);
    this.input.capture = null; this.input.padCapture = null;
    const r = this.settingsReturn;
    if (r === 'pause') { this.showScreen('match'); this.togglePause(true); }
    else this.showScreen(r === 'online' || ECO_SCREENS.includes(r) || COMP_SCREENS.includes(r) ? r : 'menu');
  }

  renderSettings() {
    const s = this.settings, tab = this.settingsTab || 'grafica';
    document.querySelectorAll('[data-tab]').forEach(b => { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab); });
    document.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    const save = () => saveSettings(s);
    // generale: lingua del gioco
    this.segmented('st-lang', LANGUAGES.map(l => ({ label: l.label, value: l.id, noTranslate: true })), s.lang, v => {
      s.lang = v; save();
      setLanguage(v);
      this.renderSettings();
    });
    // grafica
    this.segmented('st-quality', QUALITY_LEVELS.map(q => ({ label: q.label, value: q.id })), s.quality, v => { s.quality = v; this.renderer.setQuality(v); save(); this.renderSettings(); });
    // pallone: tanti modelli (09_render_ball.js) con l'anteprima (0.25.8), un bottone per pallone, quello scelto è
    // evidenziato; si vede subito nel campo dietro al menu
    const ballBtn = (id, img, name) => '<button type="button" data-ball="' + id + '"><img alt="" src="' + img + '"><span>' + esc(name) + '</span></button>';
    $('st-ball').innerHTML = ballBtn('auto', ballPreview(this.renderer.xmas ? 'natale' : 'premium', 92), tr('Automatico')) +
      Object.keys(BALL_DESIGNS).map(k => ballBtn(k, ballPreview(k, 92), tr(BALL_DESIGNS[k].name))).join('');
    const markBall = () => $('st-ball').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.ball === (s.ballDesign || 'auto')));
    markBall();
    $('st-ball').querySelectorAll('button').forEach(b => { b.onclick = () => { s.ballDesign = b.dataset.ball; this.renderer.setBallDesign(s.ballDesign); save(); markBall(); }; });
    $('st-ball').title = tr('Automatico (di Natale a Natale)');
    const res = $('st-res');
    res.value = Math.round(s.resScale * 100); $('st-res-out').textContent = res.value + '%';
    res.oninput = () => { s.resScale = res.value / 100; $('st-res-out').textContent = res.value + '%'; this.renderer.setResolutionScale(s.resScale); this.updateDrawInfo(); };
    res.onchange = save;
    $('st-dyn').checked = s.dynamicRes;
    $('st-dyn').onchange = () => { s.dynamicRes = $('st-dyn').checked; if (!s.dynamicRes) this.renderer.setDynamicScale(1); save(); this.updateDrawInfo(); };
    this.segmented('st-fps', [{ label: 'Schermo', value: 0 }, { label: '30', value: 30 }, { label: '60', value: 60 }, { label: '120', value: 120 }, { label: '144', value: 144 }], s.fpsLimit, v => { s.fpsLimit = v; save(); this.renderSettings(); });
    // risoluzione di disegno: nativa o fissa (sopra la finestra = più nitido, sotto = più leggero)
    this.segmented('st-renderres', [{ label: 'Nativa', value: 0 }, { label: '1280×720', value: 720 }, { label: '1600×900', value: 900 }, { label: '1920×1080', value: 1080 },
      { label: '2560×1440', value: 1440 }, { label: '3840×2160', value: 2160 }], s.renderRes, v => { s.renderRes = v; this.renderer.setRenderResolution(v); save(); this.renderSettings(); });
    // app desktop: dimensione della finestra
    $('st-winrow').hidden = !window.campoWindow; $('st-winlbl').hidden = !window.campoWindow;
    // app desktop: all'avvio a schermo intero oppure in finestra
    $('st-startrow').hidden = !window.campoWindow; $('st-startlbl').hidden = !window.campoWindow;
    if (window.campoWindow) {
      this.segmented('st-start', [{ label: 'Schermo intero', value: true }, { label: 'Finestra', value: false }], s.startFullscreen, v => {
        s.startFullscreen = v; save();
        if (window.campoWindow.setStartFullscreen) window.campoWindow.setStartFullscreen(v).catch(() => {});
        this.renderSettings();
      });
    }
    if (window.campoWindow) {
      this.segmented('st-winsize', ['1280x720', '1366x768', '1600x900', '1920x1080', '2560x1440'].map(v => ({ label: v.replace('x', '×'), value: v })), s.windowSize, async v => {
        s.windowSize = v; save();
        const [w, h] = v.split('x').map(Number);
        const r = await window.campoWindow.setSize(w, h);
        if (r && r.fitted) this.toast('Lo schermo è più piccolo: finestra ' + r.width + '×' + r.height);
        setTimeout(() => this.renderSettings(), 200);
      });
    }
    $('st-full').textContent = document.fullscreenElement ? 'Disattiva' : 'Attiva';
    this.renderCommentaryOpt('st-commentary');
    $('st-intro').checked = s.intro !== false;
    $('st-intro').onchange = () => { s.intro = $('st-intro').checked; save(); };
    this.renderUpdateOpt();
    $('st-showfps').checked = s.showFps;
    $('st-showfps').onchange = () => { s.showFps = $('st-showfps').checked; $('fps').hidden = !s.showFps; save(); };
    this.updateDrawInfo();
    // audio
    const vol = (id, key) => {
      const el = $(id);
      el.value = Math.round(s[key] * 100); $(id + '-out').textContent = el.value + '%';
      el.oninput = () => { s[key] = el.value / 100; $(id + '-out').textContent = el.value + '%'; this.applyAudio(); };
      el.onchange = save;
    };
    vol('st-vm', 'volMaster'); vol('st-vs', 'volSfx'); vol('st-vc', 'volCrowd'); vol('st-vmu', 'volMusic');
    $('st-mute').checked = s.muted;
    $('st-mute').onchange = () => { s.muted = $('st-mute').checked; this.applyAudio(); save(); };
    // controlli
    this.renderKeys();
    $('st-keys-reset').onclick = () => { s.keys = JSON.parse(JSON.stringify(DEFAULT_KEYS)); this.input.setKeys(s.keys); save(); this.chipKey = null; this.renderKeys(); this.toast('Tasti della tastiera predefiniti'); };
    $('st-pad-reset').onclick = () => { s.padKeys = JSON.parse(JSON.stringify(DEFAULT_PAD)); this.input.setPadKeys(s.padKeys); save(); this.chipKey = null; this.renderKeys(); this.toast('Pulsanti del controller predefiniti'); };
    $('st-mouse').checked = s.mouse;
    $('st-mouse').onchange = () => { s.mouse = $('st-mouse').checked; this.input.mouseEnabled = s.mouse; save(); };
    $('st-pad').checked = s.padEnabled;
    $('st-pad').onchange = () => { s.padEnabled = $('st-pad').checked; this.applyPadSettings(); save(); this.renderSettings(); };
    this.segmented('st-padlayout', [{ label: 'Automatico', value: 'auto' }, { label: 'Xbox', value: 'xbox' }, { label: 'PlayStation', value: 'ps' }], s.padLayout, v => { s.padLayout = v; s.padLayoutChosen = true; this.chipKey = null; save(); this.renderSettings(); });
    // prova dei pulsanti (0.25.9): premi un pulsante e qui si vede quale ha letto il gioco
    $('st-padtest').textContent = this.input.padConnected() ? tr('Premi un pulsante del controller…') : '—';
    this.input.onPadPress = i => {
      if (this.screen !== 'settings') return;
      const I = this.input;
      $('st-padtest').textContent = tr('Hai premuto:') + ' ' + padName(i, this.padLayout()) + (I.padRawKind ? '  (' + tr('controller PlayStation rimesso in ordine dal gioco') + ')' : '');
    };
    $('st-vib').checked = s.vibration;
    $('st-vib').onchange = () => { s.vibration = $('st-vib').checked; this.applyPadSettings(); save(); if (s.vibration) this.input.rumble(200, 0.6, 0.6); };
    const dz = $('st-dz');
    dz.value = Math.round(s.deadzone * 100); $('st-dz-out').textContent = dz.value + '%';
    dz.oninput = () => { s.deadzone = dz.value / 100; $('st-dz-out').textContent = dz.value + '%'; this.applyPadSettings(); };
    dz.onchange = save;
    $('st-assist').checked = s.assistReceive;
    $('st-assist').onchange = () => { s.assistReceive = $('st-assist').checked; save(); };
    const pc = this.input.padConnected();
    $('st-pad-status').className = 'small' + (pc ? ' ok' : '');
    $('st-pad-status').textContent = !s.padEnabled ? 'Controller disattivato.' : pc ? 'Controller collegato' + (this.input.padId ? ': ' + this.input.padId.replace(/\s*\(.*$/, '').slice(0, 48) : '') + '.' : 'Nessun controller collegato. Collegalo (USB o Bluetooth) e premi un pulsante.';
    // online
    $('st-server').value = s.server;
    $('st-server').onchange = () => { s.server = $('st-server').value.trim(); save(); $('st-server-status').textContent = ''; };
    $('st-server-test').onclick = () => this.testServer();
    $('st-api').value = s.apiUrl || '';
    $('st-api').placeholder = DEFAULT_API_URL || 'https://campo-aperto-api.tuonome.workers.dev';
    $('st-api').onchange = () => { s.apiUrl = $('st-api').value.trim(); save(); $('st-api-status').textContent = ''; this.eco.renderWallet(); };
    $('st-api-test').onclick = () => this.testApi();
    $('st-netdebug').checked = s.netDebug;
    $('st-netdebug').onchange = () => this.toggleNetDiag($('st-netdebug').checked);
  }

  updateDrawInfo() {
    const d = this.renderer.drawingSize();
    $('st-drawinfo').textContent = d.w + ' × ' + d.h + ' pixel (rapporto ' + d.ratio.toFixed(2) + ', schermo ' + (window.devicePixelRatio || 1).toFixed(2) + 'x' +
      (this.renderer.dynScale < 1 ? ', dinamica ' + Math.round(this.renderer.dynScale * 100) + '%' : '') + ')';
  }

  applyAudio() {
    const s = this.settings;
    this.audio.setVolumes({ master: s.volMaster, sfx: s.volSfx, crowd: s.volCrowd, music: s.volMusic, muted: s.muted });
  }

  renderKeys() {
    const box = $('st-keys');
    const L = this.padLayout();
    box.innerHTML = '<span class="kh">Azione</span><span class="kh">Tasto</span><span class="kh">Alternativo</span><span class="kh">Controller</span>';
    const saveKeys = () => {
      this.settings.keys = JSON.parse(JSON.stringify(this.input.keys));
      this.settings.padKeys = JSON.parse(JSON.stringify(this.input.pad));
      saveSettings(this.settings);
      this.chipKey = null;
    };
    for (const a of ACTIONS) {
      const lab = document.createElement('span'); lab.textContent = a.label; box.appendChild(lab);
      for (let slot = 0; slot < 2; slot++) {
        const b = document.createElement('button');
        b.className = 'keybtn';
        b.dataset.bind = a.id + ':' + slot;
        b.textContent = keyName(this.input.keys[a.id][slot]);
        b.setAttribute('aria-label', a.label + (slot ? ', tasto alternativo' : ', tasto principale'));
        b.onclick = () => {
          this.input.padCapture = null;
          b.classList.add('wait'); b.textContent = slot ? 'Premi… (⌫ toglie)' : 'Premi…';
          this.input.capture = code => {
            // il tasto alternativo si può togliere con Backspace o Canc
            if (slot === 1 && (code === 'Backspace' || code === 'Delete')) { this.input.keys[a.id][1] = null; this.input.setKeys(this.input.keys); saveKeys(); }
            else if (code) {
              const prev = this.input.codeToAction[code];
              this.input.bind(a.id, slot, code); saveKeys();
              if (prev && prev !== a.id) this.toast(keyName(code) + ' tolto da “' + ACTIONS.find(x => x.id === prev).label + '”');
            }
            this.renderKeys();
            setTimeout(() => { const el = document.querySelector('[data-bind="' + a.id + ':' + slot + '"]'); if (el) el.focus({ preventScroll: true }); }, 0);
          };
        };
        box.appendChild(b);
      }
      const pb = document.createElement('button');
      pb.className = 'keybtn pad';
      pb.dataset.bind = a.id + ':pad';
      pb.textContent = padName(this.input.pad[a.id], L);
      pb.setAttribute('aria-label', a.label + ', pulsante del controller');
      pb.onclick = () => {
        this.input.capture = null;
        if (!this.input.padConnected()) { this.toast('Collega un controller e premi un suo pulsante per assegnarlo', true); return; }
        pb.classList.add('wait'); pb.textContent = 'Premi un pulsante…';
        clearTimeout(this._padCapT);
        this._padCapT = setTimeout(() => { if (this.input.padCapture) { this.input.padCapture = null; this.renderKeys(); } }, 6000);
        this.input.padCapture = btnIdx => {
          clearTimeout(this._padCapT);
          if (btnIdx !== null && btnIdx !== undefined) {
            const prev = this.input.actionOfPad(btnIdx);
            this.input.bindPad(a.id, btnIdx); saveKeys();
            if (prev && prev !== a.id) this.toast(padName(btnIdx, L) + ' tolto da “' + ACTIONS.find(x => x.id === prev).label + '”');
          }
          this.renderKeys();
          setTimeout(() => { const el = document.querySelector('[data-bind="' + a.id + ':pad"]'); if (el) el.focus({ preventScroll: true }); }, 0);
        };
      };
      box.appendChild(pb);
    }
  }

  async testApi() {
    const st = $('st-api-status');
    this.settings.apiUrl = $('st-api').value.trim(); saveSettings(this.settings);
    if (!this.eco.api.configured()) { st.className = 'status err'; st.textContent = 'Scrivi un indirizzo che inizia con https://'; return; }
    st.className = 'status'; st.textContent = 'Provo…';
    try {
      const r = await this.eco.api.get('/api/status');
      st.className = 'status ok';
      st.textContent = r.engine === ENGINE_ID ? 'Server raggiungibile, stesso motore del gioco: le partite si guardano in 3D' : 'Server raggiungibile, ma con un altro motore (' + r.engine + '): aggiorna il gioco o il server per guardare le partite in 3D';
    } catch (e) { st.className = 'status err'; st.textContent = e.message; }
  }

  async testServer() {
    const st = $('st-server-status');
    const url = $('st-server').value.trim();
    this.settings.server = url; saveSettings(this.settings);
    if (!url) {
      const def = this.onlineServer();
      st.className = 'status'; st.textContent = def ? 'Vuoto: si usa il server predefinito ' + def : 'Nessun server: si gioca in rete locale';
      return;
    }
    if (!/^wss?:\/\/[^\s/]+/i.test(url)) { st.className = 'status err'; st.textContent = 'L\'indirizzo deve iniziare con ws:// oppure wss://'; return; }
    st.className = 'status'; st.textContent = 'Provo…';
    try {
      const ws = await new NetLink(url).open(4000, 'op=probe');
      ws.close();
      st.className = 'status ok';
      // un server su localhost risponde solo su questo computer: per gli altri giocatori "localhost" è il loro computer
      st.textContent = /^wss?:\/\/(localhost|127\.|\[::1\])/i.test(url) ? 'Server raggiungibile, ma è su questo computer: gli altri giocatori non lo vedono' : 'Server raggiungibile';
    } catch (e) { st.className = 'status err'; st.textContent = this.serverErrorText(e, url); }
  }

  // ---------- CICLO PRINCIPALE ----------
  loop(t) {
    requestAnimationFrame(tt => this.loop(tt));
    // limite fps: salta i fotogrammi in eccesso (la simulazione recupera il tempo al passo dopo)
    const lim = this.settings.fpsLimit;
    if (lim > 0 && t - this.last < 1000 / lim - 1.5) return;
    const real = Math.max(0, (t - this.last) / 1000), dt = Math.min(0.1, real);
    this.last = t;
    this.lastFrameAt = performance.now();
    this.time += dt;
    const R = this.renderer;
    // gli fps si misurano con il tempo vero (non con dt, che è limitato a 0,1 s): su un computer molto lento la
    // risoluzione dinamica deve scendere subito, non dopo dieci volte il tempo
    this.watchPerformance(Math.min(real, 2));
    // controller: lettura una volta per fotogramma, poi navigazione nei menu
    this.input.pollPads(dt);
    if (this.input.padJust.some(Boolean)) this.audio.init();
    this.padMenuNav(dt);
    if (this.screen === 'match' && this.match) {
      if (this.input.consumeAction('pause')) this.togglePause();
      if (this.input.consumeAction('help')) this.openHelp('pause');
      if (!this.paused) {
        if (this.input.consumeAction('camera')) this.cycleCamera();
        if (this.input.consumeAction('mute')) { this.settings.muted = !this.settings.muted; this.applyAudio(); saveSettings(this.settings); this.flashNote(this.settings.muted ? 'Audio disattivato' : 'Audio attivo'); }
      }
      if (this.mode === 'offline') this.updateOffline(dt);
      else if (this.mode === 'host') this.tickHost(dt, false);
      else if (this.mode === 'client') this.updateClient(dt);
      else if (this.mode === 'fixture' && this.fxw) this.fxw.update(dt);
      this.updateHeldChips(dt);
      // telecronaca: una partita nuova parte pulita, le frasi scadute spariscono
      if (this.commentary) {
        if (this.commentary.match !== this.match) { this.commentary.match = this.match; this.commentary.reset(); }
        this.commentary.update(this.time);
      }
    } else if (this.screen === 'fulltime' && this.match) {
      if (this.mode === 'host') this.tickHost(dt, false);
      else if (this.mode === 'client' && this.net) { const ev = this.net.client.update(dt); for (const e of ev) this.handleEvent(e); R.syncFromMatch(this.match, dt); }
      else R.syncFromMatch(this.match, dt);
      if (this.hlPlay) this.stepHighlights(dt);   // azioni migliori: sopra la scena della partita
    } else if (this.screen === 'rview' && this.rv) {
      this.stepReplayViewer(dt);   // replay salvati (34_replays.js)
    } else if (this.mode === 'host' && this.net && this.net.host && this.net.host.match) {
      // l'host è nelle impostazioni o nei comandi: la partita online non si deve fermare
      this.tickHost(dt, true);
    } else if (this.demo) {
      this.acc += dt;
      while (this.acc >= CONFIG.DT) { this.demo.update(CONFIG.DT, null); this.demo.events.length = 0; this.acc -= CONFIG.DT; }
      if (this.demo.state === 'FULLTIME') this.startDemo();
      R.syncFromMatch(this.demo, dt, this.acc / CONFIG.DT);
      R.menuCamera(this.time);
      this.audio.crowd(0.1);
    }
    R.render();
    // primo fotogramma: il gioco è pronto. La schermata di caricamento resta finché non finisce il controllo dei server
    if (!this.loaded) { this.loaded = true; this.startupCheck(); if (this.upd) this.onUpdateState(); }
    this.input.endFrame();
  }

  // fps e risoluzione dinamica (misura ogni secondo)
  watchPerformance(dt) {
    const pf = this.perf;
    pf.t += dt; pf.frames++;
    if (pf.t < 1) return;
    const fps = pf.frames / pf.t;
    pf.t = 0; pf.frames = 0;
    this.curFps = fps;   // anche per la diagnostica online (un host lento rallenta tutti)
    if (this.settings.showFps) { $('fps').hidden = false; $('fps').textContent = Math.round(fps) + ' fps, ' + Math.round(this.renderer.renderer.getPixelRatio() * 100) / 100 + 'x'; }
    if (!this.settings.dynamicRes) return;
    const target = this.settings.fpsLimit > 0 ? this.settings.fpsLimit : 60;
    const R = this.renderer;
    // ogni cambio di risoluzione costa un piccolo scatto: si cambia solo con misure stabili e non troppo spesso.
    // Si scende dopo 2 secondi lenti di fila, si risale dopo 6 secondi buoni, mai due cambi a meno di 4 secondi.
    pf.since = (pf.since === undefined ? 4 : pf.since) + 1;
    if (fps < target * 0.85) { pf.good = 0; pf.bad = (pf.bad || 0) + 1; }
    else if (fps > target * 0.97) { pf.bad = 0; pf.good++; }
    else { pf.good = 0; pf.bad = 0; }
    if (pf.since < 4) return;
    if (pf.bad >= 2 || (pf.bad >= 1 && fps < target * 0.5)) {
      if (R.setDynamicScale(R.dynScale - (fps < target * 0.6 ? 0.15 : 0.08))) pf.since = 0;
      pf.bad = 0;
    } else if (pf.good >= 6 && R.dynScale < 1) {
      if (R.setDynamicScale(R.dynScale + 0.05)) pf.since = 0;
      pf.good = 0;
    }
  }

  // ---------- COMANDI DI GIOCO ----------
  // legge i comandi e li porta sul campo: con la telecamera "dietro al giocatore" su = verso la porta avversaria.
  // Con buffer: un tasto premuto in un fotogramma senza passi di simulazione (schermi a 120-144 Hz)
  // resta in attesa del passo successivo invece di andare perso.
  gameInput(useBuffer) {
    const inp = this.input.read();
    const m = this.match, R = this.renderer;
    // comandi che seguono la telecamera: quando la telecamera sta dietro al calciatore (impostazione "Dietro al
    // giocatore", punizioni e rigori, allenamento: 09_render_setpiece.js) su = avanti, giù = indietro, sinistra e
    // destra come sullo schermo. Con la telecamera televisiva su resta "verso l'alto dello schermo".
    const spc = R._spc && R._spc.mode;
    let fx = 0, fz = 0;
    if (m && R.camMode === 2) {
      const h = m.humanById(R.localId);
      fx = h ? m.teams[h.team].dir : 1;
      // con questa visuale il calciatore comandato cambia da solo (08_match.js, autoSwitchTarget)
      inp.autoSwitch = true;
    } else if (m && (spc === 'set' || spc === 'after' || spc === 'train')) {
      const cf = R.camTarget.clone().sub(R.camera.position);
      // punizioni e rigori: avanti è dritto verso la porta (così il mirino va su e giù, a destra e a sinistra
      // senza scivolare di lato); in allenamento si segue la telecamera
      if (spc === 'train') { const l = Math.hypot(cf.x, cf.z) || 1; fx = cf.x / l; fz = cf.z / l; }
      else fx = Math.sign(cf.x) || 1;
    }
    if (fx || fz) {
      // schermo -> campo: (sx, sz) con sz = -1 per "su"; avanti = (fx, fz), destra = (-fz, fx)
      const rot = (sx, sz) => [sx * -fz - sz * fx, sx * fx - sz * fz];
      [inp.mx, inp.mz] = rot(inp.mx, inp.mz);
      if (inp.switchDir) inp.switchDir = rot(inp.switchDir[0], inp.switchDir[1]);
    }
    if (!useBuffer) return inp;
    // tiro disegnato col mouse: parte con questo comando (una volta sola)
    // se il calciatore non è ancora pronto il tiro aspetta (0.25.8: prima andava perso e la punizione "non andava");
    // finita la punizione un tiro rimasto in attesa si butta
    if (this.pendingDrawShot && (!m || m.state !== 'SETPIECE')) this.pendingDrawShot = null;
    if (this.pendingDrawShot && m.setPieceReady) { inp.drawShot = this.pendingDrawShot; this.pendingDrawShot = null; }
    const buf = this.pressBuf || (this.pressBuf = { pressed: {}, switchDir: null });
    for (const k in inp.pressed) if (inp.pressed[k]) buf.pressed[k] = true;
    if (inp.switchDir) buf.switchDir = inp.switchDir;
    inp.pressed = Object.assign({}, buf.pressed);
    inp.switchDir = buf.switchDir;
    return inp;
  }
  // il calciatore che controlla questo computer (o null)
  localPlayer() {
    const m = this.match, h = m && m.humanById ? m.humanById(this.renderer.localId) : null;
    return h ? h.player : null;
  }

  // ----- partita offline: simulazione a passo fisso, pausa e replay fermano il tempo
  updateOffline(dt) {
    const m = this.match, R = this.renderer;
    if (this.paused) { R.syncFromMatch(m, 0, this.acc / CONFIG.DT); return; }
    if (this.intro) { this.stepIntro(dt); return; }   // presentazione prima del calcio d'inizio (38_intro.js)
    // stacco come in TV in corso: finché la fascia non copre lo schermo la partita aspetta
    if (this.stepWipe(dt)) {
      if (this.replay) this.renderer.syncFromReplay(this.replay.frames[Math.floor(this.replay.i)], m, dt);
      else R.syncFromMatch(m, dt, this.acc / CONFIG.DT);
      return;
    }
    if (this.playReplay(dt)) return;
    this.acc += dt;
    let first = true;
    const lh = m.humanById('local');
    if (lh) lh.assist = this.settings.assistReceive;
    const frameInput = m.humans.length ? this.gameInput(true) : null;
    while (this.acc >= CONFIG.DT) {
      const input = frameInput && !first ? Object.assign({}, frameInput, { pressed: {}, switchDir: null }) : frameInput;
      if (first) this.pressBuf = null;
      first = false;
      m.update(CONFIG.DT, input);
      this.acc -= CONFIG.DT;
      for (const e of m.events) this.handleEvent(this.eventFromMatch(m, e));
      m.events.length = 0;
    }
    this.afterSim(m, dt, 0.55, false, this.acc / CONFIG.DT);
  }

  // ----- host: la simulazione continua sempre, anche in pausa e durante il replay
  tickHost(dt, background) {
    const h = this.net && this.net.host;
    if (!h || !h.match) return;
    let input = null;
    if (!background && !this.paused && this.screen === 'match') input = this.gameInput(true);
    const lh = h.match.humanById(this.net.link.id);
    if (lh) lh.assist = this.settings.assistReceive;
    const evs = h.update(dt, input);
    if (h.localUsed) this.pressBuf = null;
    if (background) return;
    for (const e of evs) this.handleEvent(this.eventFromMatch(h.match, e));
    if (this.screen === 'fulltime') { this.renderer.syncFromMatch(h.match, dt); return; }
    this.stepWipe(dt);   // online la partita non aspetta lo stacco
    if (this.playReplay(dt)) return;
    this.afterSim(h.match, dt, 0.7, true, h.acc / CONFIG.DT);
    this.updateNetIndicator();
  }

  // ----- client: manda i comandi e mostra lo stato interpolato
  updateClient(dt) {
    const c = this.net.client;
    if (!c.match) return;
    const input = !this.paused ? this.gameInput(false) : { mx: 0, mz: 0, sprint: false, shoot: false, press: false, pressed: {} };
    c.sendInput(input);
    const evs = c.update(dt);
    for (const e of evs) this.handleEvent(e);
    this.stepWipe(dt);
    if (this.playReplay(dt)) { this.updateNetIndicator(); return; }
    this.afterSim(c.match, dt, 0.7, true);
    this.updateNetIndicator();
  }

  afterSim(m, dt, replaySpeed, online, alpha) {
    const R = this.renderer;
    this.hlTick(m);
    if (m.tutorial) this.renderTutorialHud();   // tutorial (32_tutorial.js)
    else if (m.training) this.renderTrainingHud();   // allenamento (28_training.js)
    // calcio d'inizio dopo il gol: tutti al loro posto in un colpo, quindi stacco della telecamera e pose da zero
    if (this.lastMatchState === 'GOAL' && m.state === 'KICKOFF') { R.cutCamera(); R.resetPoses(); }
    this.lastMatchState = m.state;
    // replay del gol. Offline prima si vede tutta l'esultanza (3 s), online la partita non si ferma e il replay è
    // breve e parte prima. Il replay si apre con uno stacco come in TV.
    if (this.replayPending && m.state === 'GOAL' && m.stateTime > (online ? 1.6 : 3.0) && !this.wipe) {
      this.replayPending = false;
      let frames = m.replay.slice();
      // il buffer scorre: il gol è avvenuto stateTime secondi fa. Il replay finisce poco dopo il gol (dopo ci sono
      // solo giocatori fermi: l'esultanza vera l'hai già vista)
      const end = Math.max(0, Math.min(frames.length, frames.length - Math.round(m.stateTime * 60) + (online ? 24 : 54)));
      frames = frames.slice(Math.max(0, end - (online ? 120 : 270)), end);
      // copia: i fotogrammi del buffer vengono riusati mentre la partita va avanti
      frames = frames.map(f => f.slice());
      if (frames.length > 10) {
        this.tvWipe('Replay', () => {
          this.replay = { frames: frames, i: 0, speed: replaySpeed };
          this.updateReplayTag(); $('replay-tag').hidden = false;
          R.cutCamera();
        });
      }
    }
    R.syncFromMatch(m, dt, alpha);
    const excite = m.state === 'GOAL' ? 1 : Math.max(0, (Math.abs(m.ball.x) - 25) / 30);
    // rigori: durante la rincorsa lo stadio trattiene il fiato e si sente il battito del cuore
    const tense = !!(m.so && m.so.phase === 'kick' && m.state !== 'PLAY' && !this.replay);
    this.audio.crowd(tense ? 0 : m.so && m.so.phase !== 'done' ? Math.max(0.35, excite) : excite, this.modeFx().crowd);
    this.audio.heartbeat(dt, tense);
    // cori: solo a palla lontana dalle porte, mai in allenamento o ai rigori
    this.audio.chantTick(dt, m.state === 'PLAY' && !m.so && !m.training && !this.replay && !this.paused && Math.abs(m.ball.x) < 30);
    this.updateHUD();
    if (m.state === 'FULLTIME' && m.stateTime > 2.5 && this.screen === 'match') this.showFullTime();
  }

  playReplay(dt) {
    if (!this.replay) return false;
    const rp = this.replay, m = this.match;
    if (!rp.ending) {
      rp.i += dt * 60 * rp.speed;
      // si salta con l'azione Passaggio (tasto o pulsante scelti dal giocatore), non con un tasto fisso
      const skip = this.input.consumeAction('pass');
      const last = rp.frames.length - 1;
      if (rp.i >= last || skip || (this.mode !== 'offline' && m.state !== 'GOAL' && rp.i > 10 && m.state !== 'KICKOFF')) {
        // fine del replay: stacco come in TV, poi si torna in campo (endReplay)
        rp.i = Math.min(rp.i, last); rp.ending = true;
        this.tvWipe('', () => this.endReplay());
      }
    }
    this.renderer.syncFromReplay(rp.frames[Math.floor(rp.i)], m, dt);
    this.updateHUD();
    return true;
  }

  // dopo il replay: offline niente seconda esultanza, si va dritti al calcio d'inizio (com'è in TV). Le posizioni
  // cambiano tutte insieme mentre la fascia dello stacco copre lo schermo, e la telecamera salta al suo posto.
  endReplay() {
    this.replay = null; $('replay-tag').hidden = true;
    const m = this.match;
    if (this.mode === 'offline' && m && m.state === 'GOAL') m.stateTime = Math.max(m.stateTime, m.goalPause || 3.5);
    this.renderer.cutCamera(); this.renderer.resetPoses();
  }

  // ---------- stacco come in TV (fascia #tv-wipe) ----------
  // fn si esegue a metà, quando la fascia copre lo schermo. Il tempo è quello del gioco (dt), non un timer:
  // la partita offline aspetta lo stacco, così niente si muove sotto la fascia.
  tvWipe(label, fn) {
    if (this.wipe && !this.wipe.done) {   // ce n'è già uno: questa cosa si fa allo stesso stacco
      const f0 = this.wipe.fn;
      this.wipe.fn = () => { if (f0) f0(); if (fn) fn(); };
      return;
    }
    this.wipe = { t: 0, fn: fn, done: false };
    $('tw-label').textContent = label ? tr(label) : '';
    const el = $('tv-wipe');
    el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  // avanza lo stacco; true finché la fascia non copre lo schermo (la partita offline aspetta)
  stepWipe(dt) {
    const w = this.wipe;
    if (!w) return false;
    w.t += dt;
    if (!w.done && w.t >= TV_WIPE_CUT) { w.done = true; if (w.fn) w.fn(); }
    if (w.t >= TV_WIPE_END) { this.wipe = null; $('tv-wipe').hidden = true; }
    return !w.done;
  }
  // chiude subito lo stacco (pausa, uscita dalla partita), facendo comunque quello che doveva fare
  finishWipe(run) {
    const w = this.wipe;
    if (!w) return;
    this.wipe = null; $('tv-wipe').hidden = true;
    if (run && !w.done && w.fn) w.fn();
  }

  // evento della simulazione locale -> stesso formato degli eventi di rete
  eventFromMatch(m, e) { return matchEventForNet(m, e); }

  // vibrazione del controller (solo se lo si sta usando)
  rumble(ms, strong, weak) {
    if (this.input.lastDevice === 'pad' && this.settings.vibration) this.input.rumble(ms, strong, weak);
  }
  handleEvent(e) {
    const R = this.renderer, m = this.match, fx = this.modeFx();   // fx: cosa prevede la modalità (37_modes.js)
    if (this.trophies) this.trophies.onEvent(e, m);
    this.hlEvent(e);   // azioni migliori da rivedere a fine partita (27_highlights.js)
    // in allenamento e nel tutorial niente telecronaca (né scritte né voce, 0.24.5)
    if (this.commentary && !fx.commentary) { this.commentary.enabled = false; this.commentary.reset(); }
    else if (this.commentary) {
      const c = this.commentary, s = this.settings;
      c.enabled = s.commentary && !this.replay;
      c.voice = s.commentary && s.commentaryVoice && !this.paused;
      c.volume = s.muted ? 0 : s.volMaster;
      c.onEvent(e, m, this.time);
    }
    switch (e.type) {
      case 'kick': {
        this.audio.kick(e.power || 10, e.kind); R.onKick(e); if (e.kind === 'shot' && fx.flashes) R.cameraFlashes(0.35); R.burst('grass', e.x, e.z, { amount: Math.min(1.5, (e.power || 10) / 18) });
        // calcio del tuo calciatore: piccolo colpo nelle mani
        const me = this.localPlayer();
        if (me && dist2(me.x, me.z, e.x, e.z) < 1.6) {
          this.rumble(e.power > 20 ? 110 : 60, e.power > 20 ? 0.45 : 0.15, 0.5);
          // tiro potente del tuo calciatore: un piccolissimo colpo di telecamera
          if (e.power > 24 && fx.shake) R.shake = Math.max(R.shake, 0.12);
        }
        break;
      }
      case 'tackle': {
        // contrasto: polvere ed erba proporzionate alla durezza, una striscia d'erba per la scivolata
        R.burst('dust', e.x, e.z, { amount: 0.8 + (e.sev || 0) });
        if (e.slide) R.burst('grass', e.x, e.z, { amount: 1.4 });
        const me = this.localPlayer(); if (me && dist2(me.x, me.z, e.x, e.z) < 3) { this.rumble(140, 0.7, 0.3); if ((e.sev || 0) > 0.5) R.shake = Math.max(R.shake, 0.1); }
        break;
      }
      case 'ref':
        this.refereeFeedback(e.r);
        // cambio: il modello 3D del calciatore che entra (aspetto, numero) si ricostruisce
        if (e.r && e.r.type === 'SUB' && m && e.r.player) { const p = m.allSlots()[e.r.player.id]; if (p) R.refreshPlayer(p); }
        break;
      case 'whistle': this.audio.whistle(e.kind === 'END' ? 3 : e.kind === 'HALF' ? 2 : 1); break;
      case 'post': {
        // palo o traversa (e.kind 'bar'): colpo metallico sempre; "ooh" del pubblico e scritta solo in partita
        const bar = e.kind === 'bar', text = bar ? 'Traversa!' : 'Palo!';
        this.audio.post(fx.crowdReactions, bar); this.rumble(160, 0.3, 0.8); R.onPost(fx.shake, bar, e);
        if (fx.banners) { if (m && this.mode !== 'client') m.showBanner(text, 1.2); else if (m) m.banner = { text: text, t: 1.2 }; }
        break;
      }
      case 'net': this.audio.net(e.power); break;   // il pallone contro la rete (suono vero, anche in allenamento)
      case 'save':
        this.audio.save();   // il pallone sui guanti (sempre)
        if (fx.crowdReactions) { this.audio.roar(false); this.audio.ooh(0.1); }
        R.onSave();
        break;
      case 'goal': {
        R.netBulge(Math.sign(e.x || 1), e.y || 1, e.z || 0, e.power || 15);
        this.rumble(450, 1, 0.7);
        if (!fx.celebrations) break;   // allenamento: il pallone in rete e basta
        this.audio.roar(true);
        this.audio.chantWait = 5;   // dopo l'esultanza parte un coro
        // ai rigori niente replay: il prossimo tiro arriva subito
        if (!(m && m.so) && fx.replay) this.replayPending = true;
        const team = m && m.teams[e.team];
        R.burst('confetti', Math.sign(e.x || 1) * 46, 0, { colors: team ? [team.kit[0], team.kit[1]] : null });
        R.shake = 0.6;
        R.cameraFlashes(2.8);   // flash dei fotografi (09_render_stadium.js)
        // a Natale: fuochi d'artificio sopra lo stadio e campanelli della slitta (09_render_natale.js, 10_audio.js)
        if (R.xmasDeco) { this.audio.fireworks(R.christmasGoal(Math.sign(e.x || 1))); this.audio.sleighBells(0.3, 2.6); }
        break;
      }
    }
  }

  // decisioni dell'arbitro: suoni e piccoli effetti (le scritte arrivano dal banner della partita)
  refereeFeedback(r) {
    if (!r) return;
    const R = this.renderer, me = this.localPlayer();
    R.officialsEvent(r, this.match);   // arbitro, cartellini e infortuni in campo (09_render_referee.js)
    switch (r.type) {
      case 'FOUL':
        R.burst('dust', r.x, r.z, { amount: 1 + r.severity * 1.5 });
        if (r.severity > 0.35) this.audio.crowdWhistles(r.severity);
        if (me && dist2(me.x, me.z, r.x, r.z) < 3) this.rumble(220, 0.9, 0.4);
        break;
      case 'RED_CARD': this.audio.crowdWhistles(1); break;
      case 'PENALTY': this.audio.roar(false); break;
      case 'PENALTY_MISSED': this.audio.ooh(); break;
      case 'YELLOW_CARD': this.audio.whistle(1); this.audio.crowdWhistles(0.4); break;
    }
  }

  // ---------- HUD ----------
  // riquadri dei comandi in basso: cambiano con il dispositivo (tastiera o controller) e con la situazione
  renderChips(show) {
    this.chipsShown = show;
    this.chipKey = null;
    this.chipCtx = 'att'; this.chipCtxT = 0;
    this.updateChips();
  }
  chipContext() {
    const m = this.match, h = m && m.humanById(this.renderer.localId);
    if (!h) return 'att';
    const o = m.ball.owner;
    const theirs = o ? o.team.index !== h.team : (m.possessionTeam && m.possessionTeam.index !== h.team);
    return theirs ? 'def' : 'att';
  }
  updateChips(dt) {
    const box = $('chips');
    if (!this.chipsShown) { box.hidden = true; return; }
    box.hidden = false;
    // il cambio attacco/difesa si applica solo se dura un attimo (niente sfarfallio nelle palle contese)
    const want = this.chipContext();
    if (want !== this.chipCtx) { this.chipCtxT += dt || 0; if (this.chipCtxT > 0.3) { this.chipCtx = want; this.chipCtxT = 0; } }
    else this.chipCtxT = 0;
    const key = this.chipCtx + '|' + this.input.lastDevice + '|' + this.padLayout();
    if (key === this.chipKey) return;
    this.chipKey = key;
    const list = this.chipCtx === 'def'
      ? [['pass', 'Contrasto'], ['shoot', 'Scivolata'], ['press', 'Pressing'], ['switch', 'Cambio'], ['sprint', 'Scatto'], ['pause', 'Pausa']]
      : [['pass', 'Passaggio'], ['long', 'Lancio'], ['through', 'Filtrante'], ['shoot', 'Tiro'], ['dribble', 'Finta'], ['switch', 'Cambio'], ['sprint', 'Scatto'], ['pause', 'Pausa']];
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    box.innerHTML = list.map(c => '<span class="chip" data-chip="' + c[0] + '" title="' + c[1] + '"><b>' + esc(this.btn(c[0])) + '</b><span class="cl">' + c[1] + '</span></span>').join('');
  }
  updateReplayTag() {
    const sm = $('replay-tag').querySelector('small');
    if (sm) sm.textContent = this.btn('pass') + ' per saltare';
  }
  flashChip(action) {
    if (this.screen !== 'match') return;
    const el = document.querySelector('[data-chip="' + action + '"]');
    if (!el) return;
    el.classList.add('hit');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('hit'), 160);
  }
  updateHeldChips(dt) {
    this.updateChips(dt);
    for (const a of ['shoot', 'sprint', 'press']) {
      const el = document.querySelector('[data-chip="' + a + '"]');
      if (el) el.classList.toggle('held', !this.paused && this.input.held(a));
    }
  }

  // scrive nel DOM solo se il valore è cambiato: evita ricalcoli della pagina a ogni fotogramma
  setText(id, v) { const c = this._hudCache || (this._hudCache = {}); v = String(v); if (c[id] === v) return; c[id] = v; $(id).textContent = v; }
  setStyle(id, prop, v) { const c = this._hudCache || (this._hudCache = {}); const k = id + '.' + prop; if (c[k] === v) return; c[k] = v; $(id).style[prop] = v; }
  setHidden(id, v) { const c = this._hudCache || (this._hudCache = {}); const k = id + '.h'; if (c[k] === v) return; c[k] = v; $(id).hidden = v; }

  // riquadro dei rigori: per ogni squadra i tiri fatti (gol o sbagliato) e quelli che mancano ai primi 5
  renderShootoutPanel(m) {
    const so = m.so;
    this.setHidden('so-panel', !so || !!this.replay);
    if (!so) return;
    const key = so.log.length + so.phase + so.kicking;
    if (this._soKey === key) return;
    this._soKey = key;
    for (const side of [0, 1]) {
      $('so-n' + side).textContent = m.teams[side].data.short;
      const kicks = so.log.filter(l => l.team === side);
      let html = kicks.map(l => '<i class="' + (l.scored ? 'in' : 'out') + '"></i>').join('');
      // il prossimo tiro lampeggia; a oltranza si aggiunge un pallino alla volta
      const total = Math.max(5, kicks.length + (so.phase === 'kick' && so.kicking === side ? 1 : 0));
      for (let i = kicks.length; i < total; i++) html += '<i class="' + (i === kicks.length && so.phase === 'kick' && so.kicking === side ? 'now' : '') + '"></i>';
      $('so-d' + side).innerHTML = html;
    }
  }

  updateHUD() {
    const m = this.match;
    this.setText('sb-score', m.teams[0].score + ' – ' + m.teams[1].score);
    const min = m.minute();
    this.setText('sb-time', m.so ? 'Rigori' : m.state === 'HALFTIME' ? 'Int.' : m.state === 'FULLTIME' ? 'Fine' : (min + 1) + "'");
    // serie dei rigori: punteggio della serie accanto al risultato
    if (m.so) this.setText('sb-score', m.teams[0].score + ' – ' + m.teams[1].score + '  (' + m.so.score[0] + '-' + m.so.score[1] + ')');
    this.renderShootoutPanel(m);
    // espulsioni: un rettangolo rosso per ogni giocatore in meno
    for (const i of [0, 1]) { const n = m.teams[i].stats.red || 0; this.setHidden('sb-red-' + i, !n); this.setText('sb-red-' + i, '▮'.repeat(Math.min(n, 4))); }
    this.setHidden('sb-adv', !m.advantage);
    const bn = $('banner');
    if (m.banner && !this.replay) {
      const k = m.banner.kind || 'info';
      const cls = m.state === 'GOAL' || k === 'goal' ? 'banner goal' : k === 'info' ? 'banner' : 'banner ref ' + k;
      if (bn.hidden || bn.textContent !== tr(m.banner.text) || bn.className !== cls) { bn.textContent = m.banner.text; bn.className = cls; }
      bn.hidden = false;
    } else if (!bn.hidden) bn.hidden = true;
    if (m.state === 'GOAL' && m.lastGoal && !this.replay && m.stateTime > 0.6) {
      this.setHidden('scorer', false);
      this.setText('scorer', m.lastGoal.minute + "'  " + m.lastGoal.scorer + (m.lastGoal.own ? ' (autogol)' : ''));
    } else this.setHidden('scorer', true);
    const h = m.humanById(this.renderer.localId);
    const c = h && h.player;
    if (c) {
      this.setHidden('pc', false);
      this.setText('pc-num', c.data.number);
      this.setText('pc-name', c.data.name);
      this.setText('pc-role', c.data.pos + ', ' + c.data.overall);
      this.setStyle('pc-energy', 'width', Math.round(c.energy) + '%');
      this.setStyle('pc-energy', 'background', c.energy < 40 ? 'var(--signal)' : 'var(--turf-light)');
      this.setStyle('pc-power', 'width', Math.round(h.shootCharge * 100) + '%');
      this.setText('pc-tip', this.playerTip(m, h, c));
    } else this.setHidden('pc', true);
    // minimappa: 30 volte al secondo bastano
    const now = performance.now();
    if (!this._mmT || now - this._mmT > 32) { this._mmT = now; this.drawMinimap(m, c); }
  }

  // suggerimento contestuale sotto il nome del calciatore (con i tasti del dispositivo in uso)
  playerTip(m, h, c) {
    const B = a => this.btn(a);
    const sp = m.setPiece;
    if ((m.state === 'SETPIECE' || m.state === 'KICKOFF') && sp) {
      if (sp.taker === c && m.setPieceReady) {
        if (sp.type === 'PENALTY') return trf('Mira con la direzione (di lato e in alto), poi tieni premuto {0} e rilascia per tirare', tr(B('shoot')));
        if (sp.type === 'FREE_KICK') return trf('{0} passaggio, {1} lancio; per tirare mira con la direzione e tieni premuto {2}', tr(B('pass')), tr(B('long')), tr(B('shoot')));
        if (sp.type === 'CORNER') return B('long') + ' cross in area, ' + B('pass') + ' corto. Con una direzione scegli il compagno';
        return B('pass') + ' passaggio corto, ' + B('long') + ' lancio lungo';
      }
      if (sp.type === 'PENALTY' && sp.team && sp.team.index !== h.team) return 'Tieni su o giù quando parte il tiro: il portiere si tuffa da quella parte';
      return '';
    }
    if (m.state === 'PLAY' && m.ball.owner === c && c.isGK) return 'Rinvio: ' + B('pass') + ' corto, ' + B('long') + ' lungo';
    return '';
  }

  drawMinimap(m, mine) {
    const cv = $('minimap'), g = cv.getContext('2d');
    // canvas nitido anche su schermi HiDPI
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = 210, cssH = 136;
    if (cv.width !== Math.round(cssW * dpr)) { cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = cssW, H = cssH, sx = W / 105, sz = H / 68;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(20,60,34,0.8)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(243,245,238,0.45)'; g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, W - 1, H - 1);
    g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 9.15 * sx, 0, Math.PI * 2); g.stroke();
    g.strokeRect(0.5, (34 - 20.16) * sz, 16.5 * sx, 40.32 * sz);
    g.strokeRect(W - 16.5 * sx - 0.5, (34 - 20.16) * sz, 16.5 * sx, 40.32 * sz);
    for (const t of m.teams) for (const p of t.players) {
      if (p.sentOff) continue;
      const human = m.controllerOf(p);
      g.fillStyle = p.isGK ? '#dddddd' : t.kit[0];
      g.beginPath(); g.arc((p.x + 52.5) * sx, (p.z + 34) * sz, p === mine ? 4 : 3, 0, Math.PI * 2); g.fill();
      if (p === mine) { g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.stroke(); g.lineWidth = 1; }
      else if (human) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1; }
      else { g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke(); }
    }
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc((m.ball.x + 52.5) * sx, (m.ball.z + 34) * sz, 2.2, 0, Math.PI * 2); g.fill();
  }

  showFullTime() {
    const m = this.match;
    this.showScreen('fulltime');
    const [a, b] = m.teams;
    // dopo i rigori: punteggio della serie tra parentesi, e vince chi l'ha vinta
    const pens = m.so && m.so.phase === 'done' ? m.so.score : null;
    $('ft-score').textContent = a.data.name + '  ' + a.score + ' – ' + b.score + '  ' + b.data.name + (pens ? '  (' + trf('rigori {0}-{1}', pens[0], pens[1]) + ')' : '');
    const h = m.humanById(this.renderer.localId);
    const human = h ? m.teams[h.team] : null;
    if (pens && human) $('ft-verdict').textContent = m.decided === human.index ? tr('Vittoria ai rigori') : tr('Sconfitta ai rigori');
    else $('ft-verdict').textContent = !human ? 'Partita terminata' : human.score > human.opponent().score ? 'Vittoria' : human.score === human.opponent().score ? 'Pareggio' : 'Sconfitta';
    const goals = m.log.length ? m.log.map(g => g.minute + "' " + g.scorer + ' (' + g.team.data.short + (g.own ? ', autogol' : '') + ')').join(', ') : 'Nessun gol';
    const cards = (m.cardLog || cardList(m.timeline)).map(c => c.minute + "' " + c.name + ' (' + (c.type === 'red' ? 'rosso' : 'giallo') + ')');
    $('ft-goals').textContent = goals + (cards.length ? '. Cartellini: ' + cards.join(', ') : '');
    const tot = a.stats.possession + b.stats.possession || 1;
    // possesso di un tempo in percentuale (le partite vecchie non lo hanno: "—")
    const half = (k, t) => { const s = a.stats[k] + b.stats[k]; return s > 0 ? Math.round(t.stats[k] / s * 100) + '%' : '—'; };
    const acc = t => t.stats.passes ? Math.round(t.stats.passesOk / t.stats.passes * 100) + '%' : '—';
    const team = teamTotals(m);   // parate, contrasti e dribbling dai numeri dei giocatori (26_match_report.js)
    const rows = [
      ['Possesso', Math.round(a.stats.possession / tot * 100) + '%', Math.round(b.stats.possession / tot * 100) + '%'],
      ['Possesso 1º tempo', half('possH1', a), half('possH1', b)],
      ['Possesso 2º tempo', half('possH2', a), half('possH2', b)],
      ['Tiri', a.stats.shots, b.stats.shots],
      ['Tiri in porta', a.stats.onTarget, b.stats.onTarget],
      ['Parate', team[0].saves, team[1].saves],
      ['Passaggi riusciti', a.stats.passesOk + ' su ' + a.stats.passes, b.stats.passesOk + ' su ' + b.stats.passes],
      ['Precisione passaggi', acc(a), acc(b)],
      ['Contrasti vinti', team[0].tackles, team[1].tackles, true],
      ['Dribbling riusciti', team[0].dribbles, team[1].dribbles, true],
      ['Falli', a.stats.fouls, b.stats.fouls],
      ['Ammonizioni', a.stats.yellow || 0, b.stats.yellow || 0],
      ['Espulsioni', a.stats.red || 0, b.stats.red || 0],
      ['Calci d\'angolo', a.stats.corners, b.stats.corners],
      ['Fuorigioco', a.stats.offsides, b.stats.offsides],
    ];
    $('ft-stats').innerHTML = '<tr><th>' + a.data.short + '</th><th></th><th>' + b.data.short + '</th></tr>' +
      rows.filter(r => !r[3] || r[1] || r[2]).map(r => '<tr><td>' + r[1] + '</td><th>' + r[0] + '</th><td>' + r[2] + '</td></tr>').join('');   // righe a zero per tutti e due: nascoste
    this.renderMatchReport(m);   // migliore in campo, i migliori e le azioni da rivedere
    const cm = this.compMatch;
    const fo = this.net && this.net.friend;   // partita online di una sfida tra amici
    $('ft-rematch').hidden = this.mode === 'client' || this.mode === 'fixture' || !!cm || !!fo;
    $('ft-setup').hidden = this.mode !== 'offline' || !!cm;
    $('ft-comp').hidden = !cm && !fo;
    $('ft-comp-note').hidden = !cm && !fo;
    if (fo && !fo.reported) {
      fo.reported = true;
      $('ft-comp-note').textContent = 'Mando il risultato al server…';
      this.comps.friendOnlineFinished(fo, m).then(t => { $('ft-comp-note').textContent = t; });
    }
    if (cm && cm.friend) {
      const r = m.result ? m.result() : null;
      if (r && (r.et || r.pens)) $('ft-score').textContent += (r.et ? '  ' + tr('d.t.s.') : '') + (r.pens ? '  ·  ' + trf('rigori {0}-{1}', r.pens.h, r.pens.a) : '');
      if (!cm.recorded) {
        cm.recorded = true;
        $('ft-comp-note').textContent = 'Mando il risultato al server…';
        this.comps.friendMatchFinished(cm, m).then(t => { $('ft-comp-note').textContent = t; });
      }
    } else if (cm) {
      // il risultato del motore va nella competizione (una volta sola), poi si simula il resto della giornata
      const r = m.result ? m.result() : null;
      if (r && (r.et || r.pens)) $('ft-score').textContent += (r.et ? '  ' + tr('d.t.s.') : '') + (r.pens ? '  ·  ' + trf('rigori {0}-{1}', r.pens.h, r.pens.a) : '');
      if (r && human && (r.winner === 0 || r.winner === 1)) $('ft-verdict').textContent = r.winner === human.index ? (r.pens ? 'Vittoria ai rigori' : 'Qualificati') : (r.pens ? 'Sconfitta ai rigori' : 'Eliminati');
      if (!cm.recorded) {
        cm.recorded = true;
        const c = this.comps.matchFinished(cm, m);
        if (c) {
          const o = this.comps.career.overview(c);
          $('ft-comp-note').textContent = c.status === 'finished' ? '🏆 ' + c.name + ': vince ' + this.teamName(c.champion) + '!' :
            c.name + ' · ' + tr('risultato registrato') + (o.position ? ' · ' + trf('{0}º posto', o.position) : '') + (o.userOut ? ' · ' + tr('la tua squadra è eliminata') : '') + (o.round ? ' · ' + trf('prossimo turno: {0}', tr(o.round)) : '');
          // carriera da giocatore: voto ed esperienza del tuo calciatore
          const pr = c.pro && this.comps.lastPro;
          if (pr) $('ft-comp-note').textContent += ' · ' + trf('Il tuo voto {0}, +{1} esperienza', pr.rating === null ? '—' : pr.rating.toLocaleString(uiLocale(), { minimumFractionDigits: 1 }), pr.xp) + (pr.ups ? ' · ' + trf('Livello {0}!', this.pro.data.level) : '');
        }
      }
    }
    // partita online: il risultato va alla classifica online (31_online_ranking.js)
    if (this.mode === 'host' || this.mode === 'client') this.reportOnlineResult(m); else $('ft-online-note').hidden = true;
    if (this.mode !== 'fixture') this.trophies.endMatch(m, this.mode === 'host' || this.mode === 'client');
    $('ft-wait').hidden = this.mode !== 'client';
    $('ft-rematch').textContent = this.mode === 'host' ? 'Torna alla lobby' : 'Rivincita';
    $('ft-menu').textContent = this.mode === 'host' ? 'Chiudi la partita' : this.mode === 'client' ? 'Esci' : this.mode === 'fixture' ? 'Torna al centro partita' : 'Menu principale';
  }

  // ---------- ONLINE ----------
  // Rete locale (app desktop, window.campoLan): chi crea avvia il server sul proprio computer, il codice inizia con L
  // e chi entra trova l'host con una ricerca UDP. Server online (facoltativo, Impostazioni): codici senza L, sul server impostato.
  // server delle partite online: quello delle impostazioni, altrimenti il relay del server dell'economia
  // (stesso Worker, wss://…/relay): un solo indirizzo per tutti, il codice sceglie la partita
  onlineServer() {
    if (this.settings.server) return this.settings.server;
    const api = String(this.settings.apiUrl || DEFAULT_API_URL || '').trim().replace(/\/+$/, '');
    return /^https?:\/\/[^\s/]+$/i.test(api) ? api.replace(/^http/i, 'ws') + '/relay' : '';
  }
  renderOnline() {
    const lan = !!window.campoLan, server = this.onlineServer();
    const blocked = BUILD_TARGET === 'web';
    const acct = this.eco.api.loggedIn() && this.eco.api.username;
    $('on-name').value = acct || this.settings.name;
    $('on-name').disabled = !!acct;
    $('on-name').title = acct ? 'Con l\'account il nome è quello dell\'account' : '';
    $('online-webonly').hidden = !blocked;
    $('on-create').disabled = blocked || (!lan && !server);
    $('on-join').disabled = blocked;
    // partita veloce: serve il server online e l'account
    $('on-quick-card').hidden = blocked;
    $('on-quick').disabled = !server;
    $('on-quick-info').textContent = !server ? tr('Per la partita veloce serve il server online: impostalo in Impostazioni → Online.')
      : !acct ? tr('Per la partita veloce serve l\'account: accedi dalla Home.')
      : tr('Il gioco cerca un altro giocatore che vuole giocare adesso: niente codici, si comincia appena vi trovate. La partita vale per la classifica online.');
    // con un server: "Crea partita" è via internet (tutti allo stesso indirizzo, il codice sceglie la partita);
    // nell'app desktop resta anche la partita in rete locale
    $('on-create').textContent = server ? 'Crea partita online' : 'Crea partita';
    $('on-create-server').hidden = !lan || !server;
    $('on-create-server').textContent = 'Crea in rete locale';
    $('on-create-info').textContent = server
      ? 'Ricevi un codice di 6 caratteri da dare agli amici: entrano da casa loro, ovunque siano, senza indirizzi IP né porte da aprire. La partita la simula il tuo computer: scegli tu squadre e durata e avvii quando siete pronti.'
      : lan
        ? 'La partita gira su questo computer, che fa anche da server: gli amici sulla stessa rete (Wi-Fi o cavo) entrano con il codice, senza indirizzi IP. Se Windows chiede il permesso del firewall, consentilo.'
        : 'Ricevi un codice di 6 caratteri da dare agli amici. Scegli tu squadre e durata, e avvii quando siete pronti.';
    $('on-host-row').hidden = !lan;
    $('on-host').value = this.settings.lanHost || '';
    $('on-server').textContent = server ? (this.settings.server ? server : server + ' (predefinito)') : (lan ? 'nessuno, si gioca in rete locale' : 'nessuno');
    $('on-status').textContent = ''; $('on-status').className = 'status';
  }
  onlineName() {
    if (this.eco.api.loggedIn() && this.eco.api.username) return this.eco.api.username;
    const n = $('on-name').value.trim().slice(0, 16);
    if (n) { this.settings.name = n; saveSettings(this.settings); }
    return this.settings.name;
  }
  onlineError(msg) {
    if (this.screen !== 'online') this.toast(msg, true);   // partita avviata da una sfida tra amici
    this.busy(null);
    this.netNote(msg, true);
    const st = $('on-status');
    st.className = 'status err';
    st.textContent = msg;
  }
  // errori della stanza, uguali per server online e rete locale
  roomErrorText(e) {
    switch (e.code) {
      case 'FULL': return 'La partita è al completo';
      case 'VERSION': return 'Versione del gioco diversa da quella dell\'host: aggiornate tutti alla stessa versione (la tua è ' + GAME_VERSION + ')';
      case 'RATE': return 'Troppi tentativi con codici sbagliati: aspetta un minuto e riprova';
      case 'BAD_REPLY': return 'Risposta non valida: all\'indirizzo indicato non c\'è un server di Campo Aperto';
    }
    return e.message;
  }
  // errori verso il server online
  serverErrorText(e, url) {
    switch (e.code) {
      case 'TIMEOUT': return 'Connessione scaduta: il server multiplayer ' + url + ' non risponde. Controlla la connessione e l\'indirizzo in Impostazioni → Online';
      case 'UNREACHABLE': return 'Server multiplayer non disponibile (' + url + '): è spento, l\'indirizzo è sbagliato oppure la rete lo blocca. Controlla l\'indirizzo in Impostazioni → Online';
      case 'NO_REPLY': return 'Connessione scaduta: il server ' + url + ' accetta il collegamento ma non risponde';
      case 'NOT_FOUND': return 'Nessuna partita con questo codice sul server ' + url + ': controlla il codice, o la partita è già stata chiusa';
    }
    return this.roomErrorText(e);
  }

  // ferma il server in rete locale (se questa sessione lo aveva avviato)
  stopLan() {
    if (!this.lanHosting) return;
    this.lanHosting = false; this.lanInfo = null;
    try { window.campoLan.hostStop().catch(() => {}); } catch (e) { /* ignora */ }
  }

  // where: 'server' (via internet, sul server online) oppure 'lan' (app desktop: ospitata su questo computer)
  // opts.friend: partita di una sfida tra amici (squadre, durata e lati fissati dalla competizione)
  // opts.invite: nome di un amico da invitare appena la stanza è pronta (amichevole 1 contro 1 dal pannello Amici)
  // opts.quick: nome dell'avversario della partita veloce (src/game/35_quick_match.js)
  async createOnline(where, opts) {
    const friend = opts && opts.friend || null;
    const quick = opts && opts.quick || null;
    const name = this.onlineName();
    const lan = !!window.campoLan && where === 'lan';
    const server = this.onlineServer();
    this.netLog = []; this.netLastError = '';
    if (!lan && !server) { this.onlineError('Nessun server online impostato: aggiungilo in Impostazioni → Online'); return; }
    let url = server, cancelled = false, link = null;
    this.busy(lan ? 'Avvio la partita su questo computer…' : 'Creo la partita online…', () => { cancelled = true; if (link) link.leave(); this.stopLan(); this.netNote('Annullato'); });
    try {
      if (lan) {
        const r = await window.campoLan.hostStart();
        if (cancelled) { try { window.campoLan.hostStop(); } catch (e) { /* ignora */ } return; }
        if (!r || r.error) throw new Error(r && r.error || 'Non riesco ad avviare il server della partita su questo computer');
        this.lanHosting = true; this.lanInfo = r;
        this.netNote('Server avviato: TCP ' + r.port + ' su tutte le schede di rete, ricerca UDP ' + (r.discovery ? 'attiva' : 'NON attiva (porta occupata)') + ', indirizzi ' + (r.addresses.join(', ') || 'nessuno'));
        url = 'ws://127.0.0.1:' + r.port;
      }
      link = new NetLink(url);
      await link.create(name);
      if (cancelled) return;
      this.netNote('Partita creata, codice ' + link.code);
      const host = new HostSession(link, this.db, name);
      host.stats = () => ({ fps: this.curFps || 0 });
      if (friend) {
        Object.assign(host.settings, { home: friend.home, away: friend.away, halfSeconds: friend.halfSeconds, difficulty: friend.difficulty });
        host.lockSides = { [friend.homeUser]: 0, [friend.awayUser]: 1 };
        host.members.get(link.id).side = name in host.lockSides ? host.lockSides[name] : -1;
      }
      if (quick) this.quick.setupHost(host, link.id, name, quick);
      host.settings.names = [this.settings.teamNames[host.settings.home] || '', this.settings.teamNames[host.settings.away] || ''];
      this.net = { link: link, host: host, lan: lan, friend: friend, quick: quick };
      // il codice della stanza va al server: l'amico lo trova nella competizione e entra con un clic
      if (opts && opts.invite && this.social) { this.net.invited = new Set([opts.invite]); this.social.inviteToRoom(opts.invite, link.code); }
      if (friend) this.eco.api.post('/api/friendcomps/' + encodeURIComponent(friend.code) + '/room', { fixture: friend.fixture, room: link.code })
        .catch(e => this.toast('Stanza aperta, ma il server non l\'ha registrata (' + e.message + '): dai al tuo amico il codice ' + link.code, true));
      host.onChange = () => { if (this.screen === 'lobby') this.renderLobby(); if (quick) this.quick.tryStart(); };
      this.bindLinkEvents(link);
      this.busy(null);
      this.mode = 'menu';
      this.showLobby();
      if (lan) {
        const li = this.lanInfo;
        if (!li.addresses.length) this.toast('Partita creata, ma questo computer non è collegato a nessuna rete', true);
        else if (!li.discovery) this.toast('La ricerca automatica non è attiva (porta UDP 8788 occupata): gli amici devono scrivere l\'indirizzo ' + li.addresses[0] + ':' + li.port, true);
        else this.toast('Partita pronta su ' + li.addresses[0] + ':' + li.port);
      }
    } catch (e) {
      if (lan) this.stopLan();
      if (cancelled) return;
      this.onlineError(lan ? (e.code ? 'Il server della partita su questo computer non risponde (' + e.code + '): riprova' : e.message) : this.serverErrorText(e, url));
    }
  }

  // opts: { code, friend } per entrare nella partita di una sfida tra amici senza scrivere il codice
  async joinOnline(opts) {
    const friend = opts && opts.friend || null;
    const quick = opts && opts.quick || null;
    const name = this.onlineName();
    const code = normalizeCode(opts && opts.code ? opts.code : $('on-code').value);
    this.netLog = []; this.netLastError = '';
    if (!NET.CODE_RE.test(code)) { this.onlineError('Codice partita non valido: sono 6 caratteri, lettere e numeri (senza 0, 1, I e O)'); return; }
    const lan = code[0] === 'L'; // le partite in rete locale hanno sempre codici con L, quelle dei server mai
    if (lan && !window.campoLan) { this.onlineError('Questo è il codice di una partita in rete locale: per entrare serve l\'app desktop di Campo Aperto'); return; }
    if (!lan && !this.onlineServer()) { this.onlineError('Codice non valido per la rete locale: i codici delle partite in rete locale iniziano con L. Se la partita è su un server online, impostalo in Impostazioni → Online'); return; }
    // indirizzo dell'host scritto a mano (facoltativo): destinatario in più per la ricerca e ripiego se nessuno risponde
    let addr = null, addrFromSaved = false;
    if (lan && $('on-host').value.trim()) {
      addr = parseHostAddress($('on-host').value);
      if (!addr) { this.onlineError('Indirizzo dell\'host non valido: scrivi quattro numeri da 0 a 255, per esempio 192.168.1.23 oppure 192.168.1.23:8787'); return; }
      const saved = parseHostAddress(this.settings.lanHost || '');
      addrFromSaved = !!saved && addr.text === saved.text;
    }
    let link = null, cancelled = false, f = null, target = null, url = this.onlineServer();
    this.busy((lan ? 'Cerco la partita ' : 'Entro nella partita ') + code + '…', () => { cancelled = true; if (link) link.leave(); this.netNote('Annullato'); });
    try {
      if (lan) {
        this.netNote('Ricerca in rete locale: UDP broadcast e scansione della sottorete' + (addr ? ', più ' + addr.ip : ''));
        const t0 = performance.now();
        try { f = await window.campoLan.find(code, addr ? [addr.ip] : []); } catch (e) { f = null; }
        if (cancelled) return;
        if (f && typeof f.url === 'string' && /^ws:\/\/[0-9.]+:\d+$/.test(f.url)) {
          url = f.url;
          this.netNote('Host trovato: ' + url + ' in ' + Math.round(performance.now() - t0) + ' ms');
        } else if (addr) {
          url = addr.url;
          this.netNote('Nessuna risposta alla ricerca (' + ((f && f.why) || 'errore') + '): provo l\'indirizzo ' + addr.text, true);
        } else { this.onlineError(this.lanFindMessage(f)); return; }
        const m = /^ws:\/\/([0-9.]+):(\d+)$/.exec(url);
        target = { ip: m[1], port: +m[2] };
        $('busy-text').textContent = 'Entro nella partita ' + code + ' su ' + target.ip + '…';
      }
      link = new NetLink(url, lan ? 3000 : 0); // in rete locale l'host risponde subito: 3 secondi bastano
      this.netNote('Collegamento WebSocket a ' + url);
      await link.join(code, name);
      if (cancelled) return;
      this.netNote('Entrato nella partita ' + code);
      if (lan) { this.settings.lanHost = target.ip + (target.port === 8787 ? '' : ':' + target.port); saveSettings(this.settings); }
      const client = new ClientSession(link, this.db, name);
      client.stats = () => ({ fps: this.curFps || 0 });
      this.net = { link: link, client: client, lan: lan, friend: friend, quick: quick };
      client.onLobby = () => { if (this.screen === 'lobby') this.renderLobby(); };
      client.onStart = m => {
        // la prima istantanea arriva prima di qualunque lobby: la partita era già in corso
        const late = !(client.lobby && client.lobby.phase === 'lobby');
        this.enterOnlineMatch(m);
        if (late && !m.humanById(link.id)) this.toast('Partita già iniziata: la guardi come spettatore');
      };
      client.onLobbyReturn = () => { this.mode = 'menu'; this.match = null; this.startDemo(); this.showLobby(); };
      client.onReject = reason => { this.netNote(reason, true); this.leaveOnline(false); this.backToMenuWith(reason, true); };
      this.bindLinkEvents(link);
      client.hello();
      this.busy(null);
      this.showLobby();
    } catch (e) {
      if (cancelled) return;
      let msg;
      if (!lan) msg = this.serverErrorText(e, url);
      else if (e.code === 'TIMEOUT' || e.code === 'UNREACHABLE') {
        msg = await this.lanConnectMessage(target, !!(f && f.url), addrFromSaved && !(f && f.url));
        if (cancelled) return;
      } else if (e.code === 'NOT_FOUND') msg = 'L\'host ' + target.ip + ':' + target.port + ' è raggiungibile, ma non ha nessuna partita con questo codice: controlla il codice e che l\'host sia ancora nella lobby';
      else if (e.code === 'NO_REPLY') msg = 'Connessione scaduta: l\'host ' + target.ip + ':' + target.port + ' accetta il collegamento ma non risponde';
      else msg = this.roomErrorText(e);
      this.onlineError(msg);
    }
  }

  isMac() { return /Mac/i.test((navigator.platform || '') + ' ' + (navigator.userAgent || '')); }
  macLocalNet() { return 'macOS sta bloccando l\'accesso alla rete locale. Apri Impostazioni di Sistema → Privacy e sicurezza → Rete locale e attiva Campo Aperto (o il Terminale, se avvii il gioco da lì), poi riavvia il gioco.'; }
  // la ricerca nella rete locale non ha trovato l'host: messaggio secondo il passo fallito
  lanFindMessage(f) {
    const why = f && f.why, det = f && f.detail ? ' (' + f.detail + ')' : '';
    if (why === 'no-network') return 'Non sei collegato a nessuna rete: collegati al Wi-Fi o al cavo della stessa rete dell\'host' + det;
    if (why === 'blocked') {
      if (this.isMac() && /^(EHOSTUNREACH|EPERM)$/.test(f.detail)) return this.macLocalNet() + det;
      return 'Questo computer non riesce a inviare messaggi nella rete locale: firewall o antivirus devono consentire Campo Aperto' + det;
    }
    return 'Partita non trovata nella rete locale: nessun host ha risposto alla ricerca. Controlla che siate sulla stessa rete (non la rete ospiti, nessuna VPN attiva), che l\'host sia ancora nella lobby e che sul suo computer il firewall consenta Campo Aperto (su Windows anche per le reti pubbliche). Se ancora non va, scrivi l\'indirizzo mostrato nella lobby dell\'host in «La partita non viene trovata?»' + det;
  }
  // il collegamento WebSocket all'host è fallito: una prova TCP diretta ne distingue la causa
  async lanConnectMessage(t, found, stale) {
    let r = null;
    try { r = await window.campoLan.check(t.ip, t.port); } catch (e) { r = null; }
    const c = r && r.code !== 'EINVAL' ? r.code : null; // EINVAL: indirizzo non di rete locale, non provato
    const at = (found ? 'Partita trovata a ' + t.ip + ':' + t.port + ', ma impossibile raggiungere l\'host: ' : 'Host non raggiungibile a ' + t.ip + ':' + t.port + ': ');
    const tag = c ? ' (' + c + ')' : '';
    // indirizzo vecchio: non do la colpa al firewall, l'host può aver cambiato indirizzo
    if (stale && c !== 'EHOSTUNREACH' && c !== 'EPERM') return at + 'è l\'ultimo indirizzo usato e potrebbe essere cambiato. Controlla quello mostrato ora nella lobby dell\'host' + tag;
    if (c === 'ECONNREFUSED') return at + 'il computer c\'è ma rifiuta la connessione, quindi non sta più ospitando oppure la porta è diversa' + tag;
    if (c === 'ETIMEDOUT') return at + 'non risponde. Di solito è il firewall del computer dell\'host: deve consentire Campo Aperto (su Windows anche per le reti pubbliche)' + tag;
    if (c === 'EHOSTUNREACH' || c === 'EPERM') return this.isMac() ? this.macLocalNet() + tag : at + 'la rete non lo raggiunge. Siete sulla stessa rete? Alcuni Wi-Fi (ospiti, pubblici) isolano i dispositivi tra loro' + tag;
    if (r && r.ok) return at + 'la porta risponde ma il gioco no. Controlla che l\'host usi la stessa versione del gioco (' + GAME_VERSION + ')';
    if (c) return at + 'la connessione non riesce' + tag;
    return at + 'il collegamento non riesce. Riprova tra poco';
  }

  bindLinkEvents(link) {
    const mine = () => this.net && this.net.link === link;
    link.on('reconnecting', () => { this.netNote('Connessione persa: provo a rientrare…', true); this.updateNetIndicator(); });
    link.on('reconnected', () => { this.netNote('Connessione ripristinata'); this.toast('Connessione ripristinata'); this.updateNetIndicator(); });
    link.on('host-lost', () => { this.netNote('Host disconnesso: lo aspetto qualche secondo', true); this.toast('Host disconnesso: lo aspetto qualche secondo…', true); this.updateNetIndicator(); });
    link.on('host-back', () => { this.netNote('L\'host è tornato'); this.toast('L\'host è tornato'); this.updateNetIndicator(); });
    link.on('peer', e => this.netNote('Giocatore ' + e.name + ': ' + ({ join: 'entrato', leave: 'uscito', drop: 'connessione persa', back: 'rientrato' }[e.ev] || e.ev), e.ev === 'drop'));
    link.on('closed', e => {
      if (!mine()) return;
      const lanClient = this.net.lan && !this.net.host;
      const why = { 'host-left': 'L\'host ha chiuso la partita', kicked: 'Sei stato tolto dalla partita', 'server-stop': lanClient ? 'Host disconnesso: ha chiuso il gioco' : 'Il server è stato spento' }[e.reason] || 'La partita è stata chiusa';
      this.netNote(why + ' (' + e.reason + ')', true);
      this.net = null; this.stopLan();
      this.backToMenuWith(why, true);
    });
    link.on('lost', () => {
      if (!mine()) return;
      this.stopLan();
      if (this.net.host && this.net.host.match && this.mode === 'host') {
        // l'host perde il server: la partita continua offline contro l'IA
        const m = this.net.host.match;
        for (const h of m.humans.slice()) if (h.id !== link.id) m.removeHuman(h.id);
        this.netNote('Server perso: la partita continua offline', true);
        this.net = null; this.mode = 'offline';
        $('netind').hidden = true;
        this.toast('Connessione al server persa: la partita continua offline', true);
      } else {
        const why = this.net.lan && !this.net.host ? 'Host disconnesso: non è più raggiungibile in rete e la connessione non si è ripristinata' : 'Connessione al server persa e non ripristinata';
        this.netNote(why, true);
        this.net = null;
        this.backToMenuWith(why, true);
      }
    });
  }

  // ---------- DIAGNOSTICA DI RETE ----------
  netNote(text, isErr) {
    const d = new Date();
    const ts = d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0');
    this.netLog.push({ ts: ts, text: text, err: !!isErr });
    if (this.netLog.length > 40) this.netLog.shift();
    if (isErr) this.netLastError = text;
    console.info('[rete] ' + ts + ' ' + text);
    this.renderNetDiag();
  }
  toggleNetDiag(on) {
    this.settings.netDebug = on === undefined ? !this.settings.netDebug : !!on;
    saveSettings(this.settings);
    $('netdiag').hidden = !this.settings.netDebug;
    if (this.screen === 'settings') $('st-netdebug').checked = this.settings.netDebug;
    this.refreshNetDiag();
  }
  // nell'app desktop chiede al processo principale indirizzi locali e dati del server della partita
  refreshNetDiag() {
    if ($('netdiag').hidden) return;
    if (window.campoLan && window.campoLan.status) window.campoLan.status().then(s => { this.lanStatus = s; this.renderNetDiag(); }, () => this.renderNetDiag());
    else this.renderNetDiag();
  }
  renderNetDiag() {
    if ($('netdiag').hidden) return;
    const n = this.net, link = n && n.link, s = this.lanStatus || {};
    const ago = t => t ? Math.round((Date.now() - t) / 1000) + ' s fa' : '';
    const rows = [
      ['Ruolo', !n ? 'nessuno' : n.host ? 'HOST' : 'CLIENT'],
      ['Modalità', !n ? (window.campoLan ? 'rete locale disponibile' : 'solo server online') : n.lan ? 'rete locale' : 'server online'],
      ['Trasporto', 'WebSocket su TCP' + (window.campoLan ? ', ricerca UDP ' + (s.discoveryPort || '') : '')],
      ['IP locali', s.addresses ? (s.addresses.join(', ') || 'nessuna rete') : (window.campoLan ? '…' : 'non disponibili nel browser')],
      ['Server', link ? link.url + (n.host && n.lan && s.addresses && s.addresses.length ? ' (per gli altri ' + s.addresses[0] + ':' + s.port + ')' : '') : '—'],
    ];
    if (s.hosting) {
      rows.push(['Porta', 'TCP ' + s.port + ', UDP ' + (s.discovery ? s.discoveryPort : 'non attiva') + ', ' + s.conns + ' collegamenti']);
      rows.push(['Ricerche', s.queries + ' ricevute, ' + s.answered + ' con questo codice' + (s.lastFrom ? ', ultima da ' + s.lastFrom + ' ' + ago(s.lastAt) : '')]);
    }
    rows.push(['Codice', link && link.code || '—']);
    rows.push(['Stato', link ? link.state : 'non collegato']);
    rows.push(['Ping', !link ? '—' : n.client ? 'host ' + n.client.rtt + ' ms, server ' + link.rtt + ' ms' : 'server ' + link.rtt + ' ms']);
    rows.push(['Errore', this.netLastError || 'nessuno']);
    const dl = $('nd-info');
    dl.textContent = '';
    for (const [k, v] of rows) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v;
      dl.appendChild(dt); dl.appendChild(dd);
    }
    const ol = $('nd-log');
    ol.textContent = '';
    for (const e of this.netLog.slice(-12).reverse()) {
      const li = document.createElement('li');
      li.textContent = e.ts + '  ' + e.text;
      if (e.err) li.className = 'err';
      ol.appendChild(li);
    }
  }

  backToMenuWith(text, isErr) {
    this.mode = 'menu'; this.match = null; this.paused = false; this.replay = null;
    $('pause').hidden = true; $('netind').hidden = true; this.busy(null);
    this.startDemo();
    this.showScreen('menu');
    this.toast(text, isErr);
  }

  leaveOnline(toMenu) {
    const n = this.net;
    if (n && n.quick && n.host && !n.quickStarted) this.quick.cancel();   // stanza della partita veloce chiusa prima di cominciare
    this.net = null;
    if (n) { if (n.client) n.client.close(); else n.link.leave(); }
    this.stopLan();
    $('netind').hidden = true;
    if (toMenu) { this.mode = 'menu'; this.match = null; this.startDemo(); if (n && n.friend) this.comps.openFriend(n.friend.code); else this.showScreen('online'); }
  }

  showLobby() {
    this.showScreen('lobby');
    this.renderLobby(true);
  }

  renderLobby(flip) {
    if (!this.net) return;
    const isHost = !!this.net.host;
    const L = isHost ? this.net.host.lobbyState() : this.net.client.lobby;
    const code = this.net.link.code;
    const board = $('lb-board');
    if (flip || board.dataset.code !== code) {
      board.dataset.code = code;
      board.textContent = '';
      code.split('').forEach((ch, i) => { const sp = document.createElement('span'); sp.className = 'flap flip'; sp.style.animationDelay = (i * 0.06) + 's'; sp.textContent = ch; board.appendChild(sp); });
    }
    const li = isHost && this.lanHosting && this.lanInfo;
    $('lb-lan').hidden = !li;
    if (li) {
      const ad = li.addresses;
      $('lb-lan-addr').textContent = ad.length ? ad[0] + ':' + li.port : 'nessuna rete trovata';
      $('lb-lan-copy').hidden = !ad.length;
      $('lb-lan-more').hidden = ad.length < 2;
      $('lb-lan-more').textContent = ad.length < 2 ? '' : 'Altri indirizzi: ' + ad.slice(1).map(a => a + ':' + li.port).join(' / ');
    }
    const teamsHint = ' Ognuno sceglie la squadra con «Gioca qui»: vanno bene anche squadre diverse, come 2 contro 1 (fino a ' + NET.MAX_PER_TEAM + ' per squadra, gli altri calciatori li muove l\'IA).';
    $('lb-sub').textContent = (isHost ? 'Sei l\'host: la partita gira sul tuo computer. Tieni aperto il gioco finché giocate.' : 'Sei collegato alla partita. Scegli una squadra e aspetta l\'avvio.') + teamsHint;
    if (!L) { $('lb-list-0').innerHTML = '<li class="empty">Caricamento…</li>'; return; }
    const s = L.settings, myId = this.net.link.id;
    const names = cleanTeamNames(s.names);
    const teams = [namedTeam(this.db[s.home], names[0]), namedTeam(this.db[s.away], names[1])];
    [0, 1].forEach(i => {
      $('lb-team-' + i).textContent = teams[i].name;
      $('lb-kit-' + i).style.background = teams[i].kits[i === 0 ? 'home' : 'away'][0];
      $('lb-col-' + i).style.borderTopColor = teams[i].kits[i === 0 ? 'home' : 'away'][0];
    });
    const me = L.members.find(m => m.id === myId);
    for (const side of [0, 1, -1]) {
      const list = L.members.filter(m => m.side === side);
      $('lb-list-' + side).innerHTML = list.length ? list.map(m => {
        const dot = !m.connected ? 'dot bad' : m.ping > 150 ? 'dot warn' : 'dot';
        return '<li class="' + (m.id === myId ? 'me' : '') + '"><span class="' + dot + '" title="' + (m.connected ? 'Collegato' : 'Disconnesso') + '"></span><span class="nm"></span>' +
          (m.isHost ? '<span class="tag">host</span>' : '') + '<span class="ping"></span></li>';
      }).join('') : '<li class="empty">Nessuno</li>';
      // i nomi vanno inseriti come testo (mai come HTML)
      const items = $('lb-list-' + side).querySelectorAll('.nm');
      const pings = $('lb-list-' + side).querySelectorAll('.ping');
      // ping all'host (quello che si sente in partita) e, tra parentesi, ping al server; per l'host i suoi fps
      list.forEach((m, i) => {
        if (items[i]) items[i].textContent = m.name;
        if (!pings[i]) return;
        pings[i].textContent = m.isHost ? 'server ' + m.srv + ' ms · ' + m.fps + ' fps' : m.connected ? m.ping + ' ms (server ' + m.srv + ')' : 'perso';
        pings[i].title = m.isHost ? 'Ping dell\'host al server e fotogrammi al secondo del suo computer' : 'Ritardo verso l\'host (andata e ritorno, passando dal server); tra parentesi il ritardo verso il server';
      });
      const btn = document.querySelector('[data-side="' + side + '"]');
      btn.classList.toggle('on', !!me && me.side === side);
      btn.disabled = L.phase !== 'lobby' || (side >= 0 && list.length >= NET.MAX_PER_TEAM && !(me && me.side === side));
    }
    const fr = this.net.friend;
    this.renderLobbyInvites(L, code, fr);
    $('lb-lag').textContent = lagAdvice(L.members);
    if (fr) {
      document.querySelectorAll('[data-side]').forEach(b => { b.disabled = true; });
      $('lb-sub').textContent = fr.compName + ': ' + fr.homeUser + ' gioca con ' + teams[0].name + ', ' + fr.awayUser + ' con ' + teams[1].name + '. ' +
        (isHost ? 'Avvia quando ci siete tutti e due.' : 'La partita la avvia chi ha aperto la stanza.');
    }
    const quick = this.net.quick;
    if (quick && !fr) {
      document.querySelectorAll('[data-side]').forEach(b => { b.disabled = true; });
      $('lb-sub').textContent = trf('Partita veloce contro {0}: le squadre le ha scelte il caso, chi ha aperto la stanza gioca in casa.', quick) + ' ' +
        (isHost ? (this.net.quickStarted ? tr('Per la rivincita premi Avvia.') : tr('Si comincia da sola appena entra.')) : tr('Si comincia da sola tra un attimo.'));
    }
    $('lb-host-opts').hidden = !isHost || !!fr || (!!quick && !this.net.quickStarted);
    if (fr) $('lb-settings-ro').textContent = 'Squadre, durata (' + (s.halfSeconds / 60) + ' minuti a tempo) e IA ' + ['facile', 'normale', 'difficile'][s.difficulty] + ' fissate dalla competizione. A fine partita il risultato va al server da solo.';
    if (isHost && !fr) {
      ['home', 'away'].forEach((which, i) => {
        const inp = $('lb-' + which + '-name');
        inp.placeholder = this.db[i === 0 ? s.home : s.away].name;
        if (document.activeElement !== inp) inp.value = teams[i].name;
      });
      const h = this.net.host;
      this.segmented('lb-len', [{ label: '2 min', value: 120 }, { label: '3 min', value: 180 }, { label: '5 min', value: 300 }], s.halfSeconds, v => h.setSettings({ halfSeconds: v }));
      this.segmented('lb-diff', [{ label: 'Facile', value: 0 }, { label: 'Normale', value: 1 }, { label: 'Difficile', value: 2 }], s.difficulty, v => h.setSettings({ difficulty: v }));
      // online il meteo si sceglie qui e vale per tutti (niente "A caso": lo decide chi ospita)
      this.segmented('lb-weather', WEATHER_CHOICES.filter(w => w[0] !== 'random').map(w => ({ label: w[1], value: w[0] })), s.weather || 'clear', v => h.setSettings({ weather: v }));
      this.segmented('lb-time', TIME_CHOICES.filter(w => w[0] !== 'random').map(w => ({ label: w[1], value: w[0] })), s.timeOfDay || 'night', v => h.setSettings({ timeOfDay: v }));
      $('lb-start').disabled = !h.canStart();
      $('lb-settings-ro').textContent = '';
    } else if (isHost) {
      $('lb-start').disabled = !this.net.host.canStart();
    } else if (!fr) {
      $('lb-settings-ro').textContent = trf('Durata di un tempo {0} minuti, IA {1}.', s.halfSeconds / 60, tr(['facile', 'normale', 'difficile'][s.difficulty])) + ' ' + weatherLine(s.weather, s.timeOfDay);
    }
    $('lb-start').hidden = !isHost;
    $('lb-wait').hidden = isHost;
    $('lb-leave').textContent = isHost ? 'Chiudi la partita' : 'Esci dalla lobby';
  }

  // «Invita amici» nella lobby: amici dell'account non ancora nella stanza (solo stanze online, non in rete locale)
  renderLobbyInvites(L, code, fr) {
    const so = this.social, box = $('lb-invite');
    const friends = so && so.ready() && so.friends ? so.friends.friends : null;
    const ok = !!friends && !fr && L && L.phase === 'lobby' && code && code[0] !== 'L';
    box.hidden = !ok;
    if (!ok) { if (so && so.ready() && !so.friends) so.refresh().then(() => { if (this.screen === 'lobby') this.renderLobby(); }); return; }
    const inRoom = new Set(L.members.map(m => m.name));
    const sent = this.net.invited || (this.net.invited = new Set());
    const list = friends.filter(f => !inRoom.has(f.username));
    $('lb-invite-list').innerHTML = list.length ? list.map(f => '<button class="seg' + (sent.has(f.username) ? ' sent' : '') + '" data-inv="' + esc(f.username) + '">' +
      (sent.has(f.username) ? 'Invitato: ' : 'Invita ') + esc(f.username) + '</button>').join('') : '<span class="small">Tutti i tuoi amici sono già qui (o non hai ancora amici: aggiungili dal pannello Amici).</span>';
    $('lb-invite-list').querySelectorAll('[data-inv]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      if (await so.inviteToRoom(b.dataset.inv, code)) sent.add(b.dataset.inv);
      if (this.screen === 'lobby') this.renderLobby();
    });
  }

  pickSide(side) {
    if (!this.net) return;
    if (this.net.host) { if (!this.net.host.setSide(this.net.link.id, side)) this.toast('Squadra al completo', true); }
    else this.net.client.requestSide(side);
  }

  copyCode() {
    const code = this.net && this.net.link.code;
    if (!code) return;
    const done = () => { $('lb-copied').textContent = 'Codice copiato: ' + code; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => { $('lb-copied').textContent = 'Copia non riuscita: il codice è ' + code; });
    else $('lb-copied').textContent = 'Il codice è ' + code;
  }

  // copia l'indirizzo del server in rete locale (ws://IP:porta)
  copyLanAddr() {
    const li = this.lanInfo;
    if (!li || !li.addresses.length) return;
    const url = 'ws://' + li.addresses[0] + ':' + li.port;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => this.toast('Indirizzo copiato: ' + url), () => this.toast('Copia non riuscita: l\'indirizzo è ' + url, true));
      else this.toast('L\'indirizzo è ' + url);
    } catch (e) { this.toast('Copia non riuscita: l\'indirizzo è ' + url, true); }
  }

  enterOnlineMatch(m) {
    const isHost = !!this.net.host;
    this.mode = isHost ? 'host' : 'client';
    const names = {};
    if (isHost) for (const mm of this.net.host.members.values()) names[mm.id] = mm.name;
    else Object.assign(names, this.net.client.names);
    this.prepareMatchView(m, this.net.link.id, names);
    $('netind').hidden = false;
    this.updateNetIndicator();
  }

  updateNetIndicator() {
    const n = this.net;
    if (!n || $('netind').hidden) return;
    const link = n.link;
    let cls = 'dot', text;
    if (link.state === 'reconnecting') { cls = 'dot warn'; text = 'Riconnessione…'; }
    else if (link.state !== 'online') { cls = 'dot bad'; text = 'Disconnesso'; }
    else if (n.host) {
      const others = [...n.host.members.values()].filter(m => !m.isHost);
      const lost = others.filter(m => !m.connected).length;
      text = 'Host, ' + others.length + (others.length === 1 ? ' giocatore' : ' giocatori') + (lost ? ', ' + lost + ' in attesa' : '') + ', server ' + link.rtt + ' ms';
      if (lost) cls = 'dot warn';
    } else {
      const r = n.client.rtt, hs = n.client.hostStats;
      text = 'Online, ' + r + ' ms (server ' + link.rtt + ' ms' + (hs ? ', host ' + hs.fps + ' fps' : '') + ')';
      if (r > 150 || (hs && hs.fps && hs.fps < 40)) cls = 'dot warn';
    }
    $('net-dot').className = cls;
    if ($('net-text').textContent !== tr(text)) $('net-text').textContent = text;
  }
}

// da dove viene il ritardo, dai numeri della lobby: rete verso il server, computer dell'host lento, o percorso lungo
function lagAdvice(members) {
  const host = members.find(m => m.isHost), others = members.filter(m => !m.isHost && m.connected);
  if (!host || !others.length) return '';
  const slowHost = host.fps > 0 && host.fps < 40;
  const far = [host].concat(others).filter(m => m.srv > 120);
  const laggy = others.filter(m => m.ping > 150);
  if (slowHost) return 'Il computer dell\'host va a ' + host.fps + ' fotogrammi al secondo: rallenta la partita per tutti. Sull\'host abbassa la grafica (Impostazioni → Grafica: qualità bassa, risoluzione dinamica) oppure fate ospitare a chi ha il computer più veloce.';
  if (far.length) return 'Ritardo di rete verso il server (' + far.map(m => m.name + ' ' + m.srv + ' ms').join(', ') + '): di solito sono reti con filtri o proxy (scuola, ufficio) o il Wi-Fi. Se siete nella stessa rete, con l\'app desktop usate «Crea in rete locale»: niente internet, ritardo di pochi millisecondi.';
  if (laggy.length) return 'Ritardo alto verso l\'host pur con il server vicino: probabilmente la connessione dell\'host in uscita. Provate a far ospitare un altro.';
  return '';
}

window.addEventListener('load', () => {
  // dati salvati da una versione precedente: si sistemano prima di partire (13_dati.js)
  try { migrateSavedData(); } catch (err) { console.warn(err); }
  try {
    window.game = new Game();
  } catch (err) {
    console.error(err);
    showStartupProblem(err);   // niente schermo nero: si può ripristinare (13_dati.js)
  }
});
