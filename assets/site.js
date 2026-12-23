/* greasysweet.rip
 * One first-party script. No dependencies. Its only network calls are cookie-free
 * visit counts to GoatCounter (see "Visit stats" below).
 * User input only ever reaches the page through textContent.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const EMAIL = 'greasysweetsec@gmail.com';
  const REPORT = 'assets/Redacted_Pentest_Report.pdf';
  const RESUME = 'assets/Resume.pdf';
  const RESUME_DOCX = 'assets/Resume.docx';

  console.log('%c👋 Poking around in devtools? Good instinct.', 'font:600 14px system-ui;color:#b6a8fb');
  console.log('%cNo inline scripts, strict CSP, and user input only ever touches textContent.\nLet\'s talk: ' + EMAIL, 'font:12px ui-monospace,monospace;color:#bcbcc5');
  console.log('%c♪ the terminal knows one dance move. ask it nicely.', 'font:11px ui-monospace,monospace;color:#7f7e88');

  /* ---------- Name "decrypt" ---------- */
  const name = $('.name');
  if (name && !reduce) {
    const glyphs = '!<>-_/[]{}=+*^?#$%&01';
    $$('.scr', name).forEach((span, idx) => {
      const final = span.textContent;
      span.dataset.final = final;
      span.style.display = 'inline-block';
      span.style.width = span.getBoundingClientRect().width + 'px';
      span.style.whiteSpace = 'nowrap';
      const total = 42 + idx * 14;
      let frame = 0;
      const tick = () => {
        let out = '';
        for (let i = 0; i < final.length; i++) {
          out += frame >= (total * (i + 1)) / final.length ? final[i] : glyphs[(Math.random() * glyphs.length) | 0];
        }
        span.textContent = out;
        if (frame++ < total) setTimeout(tick, 22);
        else { span.textContent = final; span.style.width = ''; }
      };
      tick();
    });
  }

  /* ---------- Count-up ---------- */
  const countUp = (b) => {
    const m = b.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || reduce) return;
    const end = +m[1], suffix = m[2], t0 = performance.now(), dur = 1300;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) setTimeout(() => step(performance.now()), 16);
    };
    step(t0);
  };

  /* ---------- Scroll reveal ----------
   * Position-based, not threshold-based: any section whose top has crossed
   * 88% of the viewport is revealed, including ones skipped by a fast scroll
   * or an anchor jump. Nothing can be left stranded at opacity 0. */
  let pending = $$('[data-reveal]');
  const show = (t) => {
    t.classList.add('in');
    $$('[data-count]', t).forEach(countUp);
  };
  const revealCheck = () => {
    if (!pending.length) return;
    const line = innerHeight * 0.88;
    pending = pending.filter((t) => (t.getBoundingClientRect().top < line ? (show(t), false) : true));
  };
  if (reduce) {
    pending.forEach((t) => t.classList.add('in'));
    pending = [];
  } else {
    let rq = false;
    const onScroll = () => { if (!rq) { rq = true; requestAnimationFrame(() => { rq = false; revealCheck(); }); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    addEventListener('hashchange', revealCheck);
    revealCheck();
  }

  /* ---------- Print: show everything, open every write-up ---------- */
  addEventListener('beforeprint', () => {
    $$('.name .scr').forEach((s) => { if (s.dataset.final) s.textContent = s.dataset.final; });
    $$('[data-reveal]').forEach((t) => t.classList.add('in'));
    $$('.s-chain').forEach((t) => t.classList.add('in'));
    $$('.case details').forEach((d) => { d.dataset.wasOpen = d.open ? '1' : ''; d.open = true; });
  });
  addEventListener('afterprint', () => {
    $$('.case details').forEach((d) => { d.open = d.dataset.wasOpen === '1'; });
  });

  /* ---------- Cursor spotlight ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.surface, .case, .ach').forEach((c) => {
      c.classList.add('spot');
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', e.clientX - r.left + 'px');
        c.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    });
  }

  /* ---------- Nav: scroll progress + current section ---------- */
  const nav = $('.nav');
  if (nav) {
    const links = $$('.nav-links a[href^="#"]', nav); // sections only: the menu also lists the résumé
    const secs = links.map((a) => document.getElementById(a.hash.slice(1)));
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      nav.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      const mid = innerHeight * 0.35;
      let cur = -1;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) cur = i; });
      if (scrollY >= max - 2) cur = secs.length - 1;
      links.forEach((a, i) => a.setAttribute('aria-current', i === cur ? 'true' : 'false'));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- Menu (narrow screens) ----------
   * The browser's own popover opens and closes it, so the menu works without this script.
   * All that's left to do here is close it once you've picked something. */
  const menu = $('.nav-links[popover]');
  if (menu && typeof menu.hidePopover === 'function') {
    const shut = () => { if (menu.matches(':popover-open')) menu.hidePopover(); };
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) shut(); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', shut); // rotated or resized to the inline layout
  }

  /* ---------- Visit stats (GoatCounter) ----------
   * Cookie-free counting with no third-party script: one small request per page view
   * and per tracked click, sent to greasysweet.goatcounter.com. Nothing is stored on
   * the visitor's device. Skipped off the real domain, in automated browsers, and in
   * your own browser after you visit greasysweet.rip/#nocount (#count turns it back on).
   */
  const GC = 'https://greasysweet.goatcounter.com/count';
  if (location.hash === '#nocount' || location.hash === '#count') {
    try {
      if (location.hash === '#nocount') localStorage.setItem('gc-skip', '1');
      else localStorage.removeItem('gc-skip');
    } catch (e) { /* storage blocked: nothing to remember */ }
    window.history.replaceState(null, '', location.pathname + location.search);
  }
  let gcSkip = !/(^|\.)greasysweet\.rip$/.test(location.hostname) || navigator.webdriver === true;
  try { gcSkip = gcSkip || localStorage.getItem('gc-skip') === '1'; } catch (e) { /* ignore */ }
  const gcSend = (params) => {
    if (gcSkip) return;
    const q = new URLSearchParams(params);
    q.set('s', [screen.width, screen.height, window.devicePixelRatio || 1].join(','));
    q.set('rnd', Math.random().toString(36).slice(2));
    const url = GC + '?' + q;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
  };
  const track = (name, title) => gcSend({ p: name, t: title, e: 'true' });
  gcSend({ p: location.pathname, t: document.title, r: document.referrer });

  // Clicks worth knowing about. First match wins, so the order matters.
  const EVENTS = [
    ['[data-resume]', 'resume-open', 'Opened résumé picker'],
    ['a[href$="Resume.pdf"]', 'resume-pdf', 'Downloaded résumé (PDF)'],
    ['a[href$="Resume.docx"]', 'resume-docx', 'Downloaded résumé (Word)'],
    ['a[href*="Pentest_Report"]', 'report-pdf', 'Opened pentest report'],
    ['a[href^="mailto:"]', 'email', 'Clicked email / Hire me'],
  ];
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (!a) return;
    const hit = EVENTS.find(([sel]) => a.matches(sel));
    if (hit) track(hit[1], hit[2]);
    else if (/^https?:$/.test(a.protocol) && a.hostname !== location.hostname) {
      const host = a.hostname.replace(/^www\./, '');
      track('out-' + host, 'Outbound link: ' + host);
    }
  }, true);

  /* ---------- Résumé: ask which format (PDF or Word) ---------- */
  const cv = $('#cv');
  if (cv && typeof cv.showModal === 'function') {
    let opener = null;
    $$('a[data-resume]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let "open in new tab" through
      e.preventDefault();
      opener = a.closest('[popover]') ? $('.menu-btn') : a; // the menu closes behind the picker, so its link can't take focus back
      cv.showModal();
    }));
    // Close on the X, on a click outside the panel, and shortly after a download starts.
    cv.addEventListener('click', (e) => {
      if (e.target === cv || e.target.closest('[data-close]')) cv.close();
      else if (e.target.closest('a[download]')) setTimeout(() => cv.close(), 200);
    });
    cv.addEventListener('close', () => { if (opener) opener.focus(); });
  }

  /* ---------- Interactive terminal ---------- */
  const term = $('.term');
  const body = term && $('.body', term);
  if (!term || !body) return;

  // A part is [className, text] or { href, text }.
  const line = (parts, cls = '') => {
    const d = document.createElement('div');
    d.className = 'ln ' + cls;
    parts.forEach((p) => {
      let s;
      if (Array.isArray(p)) {
        s = document.createElement('span');
        if (p[0]) s.className = p[0];
        s.textContent = p[1];
      } else {
        s = document.createElement('a');
        s.href = p.href;
        s.textContent = p.text;
        s.className = 'tlink';
        if (!p.href.startsWith('mailto:')) s.target = '_blank';
        s.rel = 'noopener';
      }
      d.appendChild(s);
    });
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  };
  const out = (...rows) => rows.forEach((r) => line(r, 'res'));

  const demo = [
    { p: '$', t: 'subfinder -d target.redacted -silent | httpx -silent' },
    { o: [['tag g', '[live]'], ['', 'hosts resolved → live.txt']] },
    { p: '#', t: 'reading the JS bundle in DevTools', c: 'c' },
    { o: [['tag m', '[medium]'], ['', 'F-05 hardcoded API keys '], ['hl', 'main.*.dist.js']] },
    { p: '#', t: 'manual testing in Burp: where does input land?', c: 'c' },
    { o: [['tag m', '[medium]'], ['', 'F-01 HTML injection '], ['hl', '+'], ['', ' F-04 static CSP nonce']] },
    { o: [['tag h', '[high]'], ['', 'F-06 bearer token theft via blob upload '], ['hl', '7.7']] },
    { p: '#', t: 'F-04 + F-06 chained → session compromise. reported.', c: 'c' },
  ];

  let skip = false;
  let busy = true;

  const runDemo = async () => {
    body.textContent = '';
    body.setAttribute('aria-busy', 'true');   // don't announce the demo one keystroke at a time
    for (const row of demo) {
      if (row.o) {
        line(row.o);
        if (!skip) await sleep(380);
        continue;
      }
      const d = line([['ps', row.p], ['', '']], row.c || '');
      const span = d.lastChild;
      if (skip || reduce) { span.textContent = row.t; continue; }
      for (const ch of row.t) {
        if (skip) { span.textContent = row.t; break; }
        span.textContent += ch;
        await sleep(18 + Math.random() * 26);
      }
      await sleep(260);
    }
    line([['', ''], ['hl', "type 'help', or tap a command below ↓"]], 'c');
    body.removeAttribute('aria-busy');
    busy = false;
    prompt();
  };

  let input;
  const history = [];
  let hIdx = 0;

  const prompt = () => {
    const d = document.createElement('div');
    d.className = 'ln input-ln';
    const ps = document.createElement('span');
    ps.className = 'ps';
    ps.textContent = '$';
    input = document.createElement('input');
    input.type = 'text';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('aria-label', 'Terminal command. Type help for a list of commands.');
    d.append(ps, input);
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    input.addEventListener('keydown', onKey);
  };

  const submit = (raw, refocus = true) => {
    const d = input.parentElement;
    input.removeEventListener('keydown', onKey);
    const echo = document.createElement('span');
    echo.textContent = raw;
    input.replaceWith(echo);
    d.classList.remove('input-ln');
    if (raw.trim()) { history.push(raw); hIdx = history.length; }
    // Whatever a command does, always hand back a prompt.
    try { run(raw.trim()); } catch (e) { out([['tag h', '[error]'], ['', 'that broke something. nice find.']]); }
    prompt();
    if (refocus) input.focus({ preventScroll: true });
  };

  const onKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(input.value); }
    else if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
    else if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); commands.clear(); prompt(); input.focus(); }
  };

  const findings = () => out(
    [['tag h', '[high]  '], ['', 'F-06  bearer token extraction via blob upload   7.7']],
    [['tag m', '[med]   '], ['', 'F-01  HTML injection in conversation messages   5.4']],
    [['tag m', '[med]   '], ['', 'F-02  stored HTML injection, five form fields   5.4']],
    [['tag m', '[med]   '], ['', 'F-03  unencoded HTML in generated reports       5.4']],
    [['tag m', '[med]   '], ['', 'F-05  hardcoded API keys in public bundle       5.3']],
    [['tag m', '[med]   '], ['', 'F-04  static CSP nonce                          4.4']],
    [['', '→ full write-up: '], { href: REPORT, text: 'report.pdf' }],
  );
  const contact = () => out(
    [['', 'email   '], { href: 'mailto:' + EMAIL, text: EMAIL }],
    [['', 'intigriti  '], { href: 'https://app.intigriti.com/profile/greasysweet', text: 'app.intigriti.com/profile/greasysweet' }],
    [['', 'hackerone  '], { href: 'https://hackerone.com/greasysweet?type=user', text: 'hackerone.com/greasysweet' }],
    [['', 'obb     '], { href: 'https://www.openbugbounty.org/researchers/GreasySweet/', text: 'openbugbounty.org/researchers/GreasySweet' }],
    [['', 'github  '], { href: 'https://github.com/GreasySweet', text: 'github.com/GreasySweet' }],
  );

  /* ---------- Secret: letsdance ---------- */
  const SONG = 'assets/audio/LETSDANCE.mp3';
  const BEAT = 400;      // ms per move
  const CELL = 14;       // columns per dancer (3 per row keeps it phone-width)
  // Each dancer has its own moves; different lengths keep them out of step.
  const CREW = [
    ['(•_•)', '( •_•)>⌐■-■', '(⌐■_■)', '┏(⌐■_■)┛', '┗(⌐■_■)┓', '\\(⌐■_■)/', '(⌐■_■)ノ', '┗(⌐■_■)┛'],
    ['<(o.o<)', '(>o.o)>', '^(o.o)^', 'v(o.o)v', '<(o.o)>', '(>o.o<)'],
    ['ʕ•ᴥ•ʔ', 'ʕ •ᴥ•ʔ', 'ʕ•ᴥ• ʔ', 'ʕง•ᴥ•ʔง', 'ᕕʕ•ᴥ•ʔᕗ', 'ʕ ᵔᴥᵔ ʔ', 'ʕノ•ᴥ•ʔノ'],
    ['[¬º-°]¬', '¬[º-°¬]', '└[∵┌]', '[┐∵]┘', '└[∵]┘', '┌[∵]┐', '♪[∵]♪', '¯\\[∵]/¯', '[∵]'],
    ['┏(^o^)┛', '┗(^o^)┓', '┗(^o^)┛', '┏(^o^)┓', '\\(^o^)/', '(^o^)', 'ᕕ(^o^)ᕗ'],
    ['~(˘▾˘~)', '(~˘▾˘)~', '♪~(˘▾˘)', '(˘▾˘)~♪', '~(˘▾˘)~', '(っ˘▾˘)っ', '⊂(˘▾˘⊂)'],
  ];
  // Every 16 beats the whole floor hits the same routine for 4 beats.
  const SYNC = ['\\(°o°)/', '└(°o°)┘', '┌(°o°)┐', '\\(°o°)/'];
  const BOW = '(_ _)';
  const LIGHTS = ['*', '·', '+', '·', '°', '·', '+', '·'];
  const WIDTH = CELL * 3;
  const pad = (s) => (' ' + s).padEnd(CELL);
  const lights = (k) => Array.from({ length: WIDTH }, (_, i) => (i % 2 ? ' ' : LIGHTS[(i / 2 + k) % LIGHTS.length])).join('');

  let song = null;
  let groove = null;
  const stopDance = (msg) => {
    if (groove) {
      clearInterval(groove.timer);
      groove.cells.forEach((c) => { c.textContent = pad(BOW); });
      groove.lights.textContent = ' '.repeat(WIDTH);
      groove = null;
    }
    if (song && !song.paused) song.pause();
    if (msg) out([['c', msg]]);
  };
  const letsdance = () => {
    if (song && !song.paused) { stopDance("party's over. the crew takes a bow. (run it again to restart)"); return; }
    if (groove) stopDance();
    song = song || new Audio(SONG);
    song.currentTime = 0;
    song.volume = 0.6;
    song.onended = () => stopDance('🎶 that was it. type letsdance to go again.');

    out([['tag g', '[♪]'], ['hl', "LET'S DANCE!"], ['c', "  ('stop' to end)"]]);
    const top = line([['hl', lights(0)]], 'res dance');
    const rows = [line([['', ''], ['', ''], ['', '']], 'res dance'), line([['', ''], ['', ''], ['', '']], 'res dance')];
    line([], 'floor');
    const cells = rows.flatMap((r) => Array.from(r.children));
    // Shades guy opens front and center; the rest of the crew fills in around him.
    const order = [1, 0, 2, 4, 3, 5];
    const g = groove = { cells, lights: top.firstChild, timer: 0 };

    if (reduce) {
      cells.forEach((c, i) => { c.textContent = pad(CREW[order.indexOf(i)][2]); });
    } else {
      let beat = 0;
      const step = () => {
        const sync = beat >= 16 && beat % 16 < 4;
        cells.forEach((c, i) => {
          const who = order.indexOf(i);
          const joined = beat >= who * 2;   // one new dancer every 2 beats
          const moves = CREW[who];
          c.textContent = !joined ? pad('') : sync ? pad(SYNC[beat % 16]) : pad(moves[(beat + who) % moves.length]);
          c.className = sync ? 'hl' : '';
        });
        g.lights.textContent = lights(beat);
        beat++;
      };
      step();
      g.timer = setInterval(step, BEAT);
    }
    song.play().catch((e) => { if (e.name !== 'AbortError') stopDance('[muted] your browser blocked audio. click the terminal and try again.'); }); // AbortError: stopped while loading
  };

  const commands = {
    help: () => out(
      [['hl', 'available commands']],
      [['', '  whoami     who I am']],
      [['', '  report     the featured pentest report']],
      [['', '  findings   what that report found']],
      [['', '  cases      more bugs from my reports']],
      [['', '  badges     achievements unlocked']],
      [['', '  stats      track record']],
      [['', '  tools      what I test with']],
      [['', '  certs      what I\'m studying for']],
      [['', '  resume     my résumé']],
      [['', '  contact    how to reach me']],
      [['', '  ls · cat · clear · and maybe a few others…']],
    ),
    whoami: () => out(
      [['hl', 'greasy sweet']],
      [['', 'web security researcher & bug bounty hunter · Louisiana, US Central']],
      [['', 'I chain small bugs into real impact, then write reports that get them fixed.']],
      [['tag g', '[open]'], ['', 'to junior pentest & AppSec roles']],
    ),
    report: () => out(
      [['', 'web app assessment · Apr 2026 · 1 high, 5 medium · 10 pages']],
      [['', 'stored HTML injection + static CSP nonce → top-frame redirect;']],
      [['', 'SVG-as-JPEG on a same-origin blob URL → bearer token theft.']],
      [['', '→ open: '], { href: REPORT, text: 'report.pdf' }],
    ),
    findings,
    cases: () => out(
      [['tag h', '[ato]    '], ['', 'open redirect leaks SSO session token → account takeover']],
      [['tag h', '[authz]  '], ['', 'shop API token → customer PII + forged reviews']],
      [['tag h', '[idor]   '], ['', 'empty key → bucket listing → write to other users\' notebooks']],
      [['tag m', '[cloud]  '], ['', 'public S3 bucket: customer receipts + .pfx cert']],
      [['tag m', '[dns]    '], ['', 'dangling A record → stranger\'s site on a company subdomain']],
      [['tag m', '[xss×3]  '], ['', 'iframe onload · \"> attribute breakout past WAF · img onerror']],
      [['c', 'scroll to "case files" for the write-ups']],
    ),
    badges: () => out(
      [['hl', 'intigriti']],
      // Short enough not to wrap on a phone; the page itself says what each badge is for.
      [['tag h', '  [high] '], ['', 'High Alert       17 mar 2026']],
      [['tag m', '  [med]  '], ['', 'Impact Maker     24 sep 2025']],
      [['tag g', '  [web]  '], ['', 'The Web Slinger  24 sep 2025']],
      [['tag g', '  [1st]  '], ['', 'Bronze Finder    24 sep 2025']],
      [['', '  → verify: '], { href: 'https://app.intigriti.com/profile/greasysweet', text: 'app.intigriti.com/profile/greasysweet' }],
      [['hl', 'milestones']],
      [['', '  Hall of Fame · Bounty Hunter 9+ · Patch Maker 20+ · Prolific 40+']],
      [['c', '  [locked] BSCP · in prep']],
    ),
    stats: () => out(
      [['hl', '40+ '], ['', 'vulnerabilities reported']],
      [['hl', '9+  '], ['', 'bounties paid']],
      [['hl', '20+ '], ['', 'websites fixed']],
      [['hl', '1   '], ['', 'high severity on Intigriti']],
    ),
    tools: () => out(
      [['', 'burp suite · nuclei · ffuf · dirb · subfinder · assetfinder · httpx · gau']],
      [['', 'nmap · metasploit · sqlmap · aws cli · ghidra · custom wordlists & payloads']],
      [['', 'python · bash · javascript · sql · go (basic)']],
    ),
    resume: () => out([['', '→ download: '], { href: RESUME, text: 'resume.pdf' }, ['', '  ·  '], { href: RESUME_DOCX, text: 'resume.docx' }]),
    certs: () => out(
      [['tag m', '[now]   '], ['', 'CompTIA Security+']],
      [['tag g', '[next]  '], ['', 'BSCP: Burp Suite Certified Practitioner']],
      [['c', '        prep: PortSwigger labs · see "training"']],
    ),
    contact,
    ls: () => out([['hl', 'report.pdf  resume.pdf  resume.docx  findings.txt  cases.txt  badges.txt  certs.txt  contact.txt']]),
    clear: () => { stopDance(); body.textContent = ''; },
    exit: () => out([['', "there is no escape. try 'contact' instead."]]),
    hack: () => out([['', 'only with written permission and a defined scope 🙂']]),
    pwd: () => out([['', '/home/greasy/recon']]),
    date: () => out([['', new Date().toString()]]),
  };
  commands['?'] = commands.help;
  commands.cv = commands.resume;
  commands.email = commands.contact;
  commands.letsdance = letsdance;
  commands.dance = letsdance;
  commands.stop = () => (song && !song.paused ? stopDance('music stopped.') : out([['', 'nothing to stop. or is there… 🕺']]));
  commands.hire = () => out([['', "permission denied. try 'sudo hire greasy'"]]);

  const files = { 'report.pdf': commands.report, 'resume.pdf': commands.resume, 'resume.docx': commands.resume, 'findings.txt': findings, 'badges.txt': () => commands.badges(), 'cases.txt': commands.cases, 'certs.txt': () => commands.certs(), 'contact.txt': contact };

  // Inputs that look like someone testing the terminal itself. Quotes only count in an SQL shape
  // or on their own, so "I'm hiring" and echo "hello" are treated as ordinary input.
  const markup = /[<>]|javascript:|on\w+\s*=|\b(?:alert|confirm|prompt)\s*\(|\{\{|\$\{|\.\.\//i;
  const sql = /\bunion\b.*\bselect\b|\bdrop\s+table\b|['"`]\s*(?:or|and)\b.*=|['"`]\s*--[\s-]*$|^[\s;()-]*['"`][\s;()'"`-]*$/i;
  const isProbe = (s) => markup.test(s) || sql.test(s);
  const unquote = (s) => s.replace(/^(['"`])((?:(?!\1).)*)\1$/, '$2').trim(); // 'help' runs help

  // Encoded payloads: peel the layers (display only; the result is never rendered as HTML).
  const ENTITIES = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&', sol: '/', lpar: '(', rpar: ')', grave: '`' };
  const codePoint = (n) => (n <= 0x10ffff ? String.fromCodePoint(n) : '\ufffd'); // out of range or NaN: replacement character
  const decoders = [
    ['url', /%[0-9a-f]{2}/i, (s) => s.replace(/%([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))],
    ['html entities', /&(#x?[0-9a-f]+|[a-z]+);/i, (s) => s
      .replace(/&#x([0-9a-f]+);?/gi, (_, h) => codePoint(parseInt(h, 16)))
      .replace(/&#(\d+);?/g, (_, d) => codePoint(+d))
      .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)],
    ['unicode escapes', /\\(u\{?[0-9a-f]{2,6}\}?|x[0-9a-f]{2})/i, (s) => s
      .replace(/\\u\{([0-9a-f]{1,6})\}/gi, (_, h) => codePoint(parseInt(h, 16)))
      .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\x([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))],
    ['base64', /^[A-Za-z0-9+/]{8,}={0,2}$/, (s) => {
      if (s.length % 4) return s;
      try { const d = atob(s); return /^[\x09\x0a\x0d\x20-\x7e]+$/.test(d) ? d : s; } catch { return s; }
    }],
  ];
  const peel = (input) => {
    const steps = [];
    let s = input;
    for (let layer = 0; layer < 6; layer++) {
      const hit = decoders.find(([, test, fn]) => test.test(s) && fn(s) !== s);
      if (!hit) break;
      s = hit[2](s);
      steps.push([hit[0], s]);
    }
    return steps;
  };
  const clip = (s) => (s.length > 64 ? s.slice(0, 63) + '…' : s);

  const run = (raw) => {
    if (!raw) return;
    const layers = peel(raw);
    if (layers.length && isProbe(layers[layers.length - 1][1])) {
      const n = layers.length;
      out(
        [['tag m', '[decoded]'], ['', `peeled ${n} layer${n > 1 ? 's' : ''}: ${layers.map((l) => l[0]).join(' → ')}`]],
        ...layers.map(([kind, val]) => [['c', `  ${kind.padEnd(16)}`], ['hl', clip(val)]]),
      );
      if (n > 1) out([['', `${n}x encoded? respect. o7`]]);
      out(
        [['tag g', '[inert]'], ['', 'still just text. nothing here decodes your input before it renders.']],
        [['', 'fun fact: that exact trick is how I found F-01. the target ran escapeText() then charactersToHTML(), which decoded entities straight back into innerHTML.']],
        [['', '→ how I found it: '], { href: REPORT, text: 'report.pdf' }, ['', '  ·  want me to test yours? '], { href: 'mailto:' + EMAIL, text: 'contact' }],
      );
      return;
    }
    if (isProbe(raw)) {
      out(
        [['tag m', '[nope]'], ['', 'nice try 😏 that rendered as plain text.']],
        [['', 'everything you type goes through textContent, never innerHTML.']],
        [['', 'want me to try that on your app instead? → '], { href: 'mailto:' + EMAIL, text: 'contact' }],
      );
      return;
    }
    const [cmd, ...args] = unquote(raw).split(/\s+/);
    const c = cmd.toLowerCase();
    if (c === 'sudo') {
      if (/hire/i.test(args.join(' '))) {
        out(
          [['c', '[sudo] password for recruiter: ********']],
          [['tag g', '[ok]'], ['', 'access granted. drafting offer…']],
          [['', '→ send it to '], { href: 'mailto:' + EMAIL + '?subject=Let%27s%20talk', text: EMAIL }],
        );
      } else {
        out([['', 'recruiter is not in the sudoers file. this incident will be reported.']], [['c', "(hint: 'sudo hire greasy')"]]);
      }
      return;
    }
    if (/^let['’]?s$/.test(c) && /^dance!?$/i.test(args[0] || '')) { letsdance(); return; }
    if (c === 'rm') { out([['tag h', '[denied]'], ['', "you can't rm my portfolio. nice instinct though."]]); return; }
    if (c === 'cat' || c === 'open') {
      const key = (args[0] || '').toLowerCase();
      const f = Object.prototype.hasOwnProperty.call(files, key) && files[key];
      if (f) f(); else out([['', `${c}: ${args[0] || ''}: no such file. try 'ls'`]]);
      return;
    }
    if (c === 'echo') { out([['', unquote(args.join(' '))]]); return; }
    if (Object.prototype.hasOwnProperty.call(commands, c)) { commands[c](); return; }
    out([['', `command not found: ${cmd}. try 'help'`]]);
  };

  // Chips under the terminal. On touch screens, don't move focus to the input: it would open the keyboard.
  const touch = window.matchMedia('(pointer: coarse)').matches;
  $$('.try button').forEach((b) => b.addEventListener('click', () => {
    const cmd = b.dataset.cmd;
    if (busy) { skip = true; const wait = setInterval(() => { if (!busy) { clearInterval(wait); input.value = cmd; submit(cmd, !touch); } }, 30); return; }
    input.value = cmd;
    submit(cmd, !touch);
  }));

  term.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    if (busy) { skip = true; return; }
    if (input && window.getSelection().isCollapsed) input.focus({ preventScroll: true });
  });

  // Start the demo once the terminal is on screen.
  if ('IntersectionObserver' in window) {
    const tio = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { tio.disconnect(); runDemo(); }
    });
    tio.observe(term);
  } else {
    runDemo();
  }
})();
