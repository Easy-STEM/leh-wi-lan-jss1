/* Leh Wi Lan JSS 1 lesson viewer. Plain JavaScript, no build step.
   Copyright (c) 2026 EasySTEM. MIT License (see viewer/LICENSE). */
(function () {
  'use strict';

  var BOOKS = [
    { id: 'jss1-maths', name: 'Mathematics' },
    { id: 'jss1-english', name: 'English Language' }
  ];
  var bookCache = {};
  var state = { book: null, lessons: [], filter: '' };

  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- rich text: **bold**, $maths$, [img:path], \$ ---------- */

  function renderMath(tex) {
    tex = tex.replace(/_{2,}/g, '\\underline{\\qquad}'); // answer blanks written as ____
    if (window.katex) {
      try {
        return window.katex.renderToString(tex, { throwOnError: false, strict: 'ignore', output: 'html' });
      } catch (e) { /* fall through */ }
    }
    return '<code class="tex">' + esc(tex) + '</code>';
  }

  function plain(s, base) {
    // s is non-maths text; handle images, bold, escaped dollars, newlines
    var out = '';
    var re = /\[img:([^\]]+)\]/g, last = 0, m;
    while ((m = re.exec(s))) {
      out += fmt(s.slice(last, m.index));
      var src = m[1].trim();
      if (src && src.indexOf('...') === -1) {
        out += '<img class="inline-img" loading="lazy" alt="" src="' + esc(base + 'media/' + src) + '">';
      } else {
        out += esc(m[0]);
      }
      last = re.lastIndex;
    }
    return out + fmt(s.slice(last));
  }

  function fmt(s) {
    return esc(s.replace(/\\\$/g, '$'))
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function rich(text, base) {
    if (text == null) return '';
    text = String(text);
    var out = '', buf = '', i = 0, inMath = false;
    while (i < text.length) {
      var c = text[i];
      if (c === '\\' && text[i + 1] === '$') { buf += '\\$'; i += 2; continue; }
      if (c === '$') {
        if (inMath) { out += renderMath(buf); buf = ''; inMath = false; }
        else {
          // only start maths if a closing unescaped $ exists
          var rest = text.slice(i + 1).replace(/\\\$/g, '  ');
          if (rest.indexOf('$') === -1) { buf += c; i++; continue; }
          out += plain(buf, base); buf = ''; inMath = true;
        }
        i++; continue;
      }
      buf += c; i++;
    }
    out += inMath ? renderMath(buf) : plain(buf, base);
    return out;
  }

  /* ---------- data loading ---------- */

  function getJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ': ' + r.status);
      return r.json();
    });
  }

  function loadBook(id) {
    if (!bookCache[id]) bookCache[id] = getJSON(id + '/book.json');
    return bookCache[id];
  }

  /* ---------- navigation ---------- */

  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    var bookId = parts[0] && BOOKS.some(function (b) { return b.id === parts[0]; }) ? parts[0] : 'jss1-maths';
    var code = parts[1] || null;
    showBook(bookId).then(function () {
      if (code) showLesson(bookId, code); else showHome(bookId);
    }).catch(showError);
  }

  function showBook(id) {
    if (state.book === id) { markActive(); return Promise.resolve(); }
    state.book = id;
    var nav = $('books');
    nav.innerHTML = '';
    BOOKS.forEach(function (b) {
      var a = el('a', b.id === id ? 'active' : '', esc(b.name));
      a.href = '#/' + b.id;
      nav.appendChild(a);
    });
    $('list').innerHTML = '<p class="muted">Loading...</p>';
    return loadBook(id).then(function (book) {
      state.lessons = book.lessons;
      renderList();
    });
  }

  function renderList() {
    var list = $('list');
    list.innerHTML = '';
    var q = state.filter.toLowerCase();
    var term = null, ul = null, n = 0;
    state.lessons.forEach(function (l) {
      if (q && (l.title + ' ' + l.code + ' ' + (l.theme || '')).toLowerCase().indexOf(q) === -1) return;
      if (l.term !== term) {
        term = l.term;
        list.appendChild(el('h3', 'term', 'Term ' + esc(term)));
        ul = el('ul');
        list.appendChild(ul);
      }
      var li = el('li');
      var a = el('a', null, '<span class="num">' + esc(l.number) + '</span> ' + esc(l.title));
      a.href = '#/' + state.book + '/' + l.code;
      a.dataset.code = l.code;
      li.appendChild(a);
      ul.appendChild(li);
      n++;
    });
    if (!n) list.appendChild(el('p', 'muted', 'No lessons match.'));
    markActive();
  }

  function markActive() {
    var code = location.hash.split('/')[2];
    Array.prototype.forEach.call(document.querySelectorAll('#list a'), function (a) {
      a.classList.toggle('active', a.dataset.code === code);
    });
  }

  function showHome(bookId) {
    var book = BOOKS.filter(function (b) { return b.id === bookId; })[0];
    var main = $('main');
    main.innerHTML = '';
    var box = el('section', 'home');
    box.innerHTML =
      '<h1>JSS 1 ' + esc(book.name) + '</h1>' +
      '<p>' + state.lessons.length + ' interactive lessons from the Leh Wi Lan pupils\' handbooks and lesson plans for Sierra Leone, ' +
      'with tap-to-answer and self-check practice questions. Every question has a hint and a step-by-step worked solution.</p>' +
      '<p>Pick a lesson from the list. Answers have been checked independently; the lessons are ready for teacher review.</p>';
    var grid = el('div', 'cards');
    state.lessons.slice(0, 12).forEach(function (l) {
      var a = el('a', 'card');
      a.href = '#/' + bookId + '/' + l.code;
      a.innerHTML = '<img loading="lazy" alt="" src="' + bookId + '/media/covers/' + esc(l.code) + '.png">' +
        '<span><b>' + esc(l.number) + '.</b> ' + esc(l.title) + '</span>';
      grid.appendChild(a);
    });
    box.appendChild(grid);
    main.appendChild(box);
    markActive();
  }

  function showError(err) {
    $('main').innerHTML = '<p class="error">Could not load: ' + esc(err.message || err) + '</p>';
  }

  /* ---------- lesson ---------- */

  function showLesson(bookId, code) {
    var main = $('main');
    main.innerHTML = '<p class="loading">Loading lesson...</p>';
    markActive();
    var meta = state.lessons.filter(function (l) { return l.code === code; })[0];
    if (!meta) { showError(new Error('lesson ' + code + ' not found')); return; }
    getJSON(bookId + '/' + meta.json).then(function (lesson) {
      renderLesson(bookId, lesson, meta);
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }).catch(showError);
  }

  function renderLesson(bookId, L, meta) {
    var base = bookId + '/';
    var main = $('main');
    main.innerHTML = '';
    var score = { right: 0, total: 0, el: null };

    var head = el('header', 'lesson-head');
    var coverHtml = L.cover && L.cover.src
      ? '<img class="cover" alt="' + esc(L.cover.alt || '') + '" src="' + esc(base + 'media/' + L.cover.src) + '">' : '';
    head.innerHTML = coverHtml +
      '<div><p class="crumbs">' + esc(L.subject) + ' · ' + esc(L.class) + ' · Term ' + esc(L.term) + ' · Lesson ' + esc(L.number) + ' · <code>' + esc(L.code) + '</code></p>' +
      '<h1>' + esc(L.title) + '</h1>' +
      (L.theme ? '<p class="theme">' + esc(L.theme) + '</p>' : '') + '</div>';
    main.appendChild(head);

    if (L.pupil.outcomes && L.pupil.outcomes.length) {
      var oc = el('div', 'outcomes', '<h2>Learning outcomes</h2>');
      var ul = el('ul');
      L.pupil.outcomes.forEach(function (o) { ul.appendChild(el('li', null, rich(o, base))); });
      oc.appendChild(ul);
      main.appendChild(oc);
    }

    score.el = el('p', 'score');
    main.appendChild(score.el);

    L.pupil.steps.forEach(function (step, i) {
      var sec = el('section', 'step step-' + step.kind);
      sec.appendChild(el('p', 'step-kind', esc(kindLabel(step.kind)) + ' · step ' + (i + 1) + ' of ' + L.pupil.steps.length));
      if (step.title) sec.appendChild(el('h2', null, rich(step.title, base)));
      step.blocks.forEach(function (b) { sec.appendChild(renderBlock(b, base, score)); });
      main.appendChild(sec);
    });
    updateScore(score);

    if (L.pupil.notes && L.pupil.notes.length) {
      var notes = el('details', 'notes');
      notes.appendChild(el('summary', null, 'Editorial notes (' + L.pupil.notes.length + ')'));
      var nl = el('ul');
      L.pupil.notes.forEach(function (n) { nl.appendChild(el('li', null, rich(n, base))); });
      notes.appendChild(nl);
      main.appendChild(notes);
    }

    if (L.teacher && L.teacher.sections) main.appendChild(renderTeacher(L.teacher, base));

    var credit = el('p', 'credit', esc(L.credit || '') +
      ' <a href="' + esc(base + meta.json) + '">Lesson JSON</a> · <a href="' + esc(base + meta.markdown) + '">Markdown</a>');
    main.appendChild(credit);

    // previous / next
    var idx = state.lessons.indexOf(meta);
    var pn = el('nav', 'prevnext');
    if (idx > 0) { var p = state.lessons[idx - 1]; pn.appendChild(link('#/' + bookId + '/' + p.code, '← ' + p.number + '. ' + p.title)); }
    if (idx < state.lessons.length - 1) { var nx = state.lessons[idx + 1]; pn.appendChild(link('#/' + bookId + '/' + nx.code, nx.number + '. ' + nx.title + ' →', 'next')); }
    main.appendChild(pn);
  }

  function link(href, text, cls) { var a = el('a', cls || null, esc(text)); a.href = href; return a; }

  function kindLabel(k) {
    return { learn: 'Learn', example: 'Example', practice: 'Practice' }[k] || k;
  }

  function renderBlock(b, base, score) {
    switch (b.kind) {
      case 'text': return el('p', 'text', rich(b.text, base));
      case 'tip': return el('aside', 'tip', '<b>Tip</b> ' + rich(b.text, base));
      case 'list': {
        var l = el(b.ordered ? 'ol' : 'ul', 'blist');
        (b.items || []).forEach(function (it) { l.appendChild(el('li', null, rich(it, base))); });
        return l;
      }
      case 'table': return renderTable(b.rows || [], base);
      case 'picture': {
        var f = el('figure', 'picture');
        f.innerHTML = '<img loading="lazy" src="' + esc(base + 'media/' + b.src) + '" alt="' + esc(b.alt || '') + '">' +
          (b.caption ? '<figcaption>' + rich(b.caption, base) + '</figcaption>' : '');
        return f;
      }
      case 'reveal': return renderReveal(b, base);
      case 'question': return renderQuestion(b, base, score);
      default: return el('p', 'muted', '[' + esc(b.kind) + ']');
    }
  }

  function renderTable(rows, base) {
    var wrap = el('div', 'table-wrap');
    var t = el('table');
    var width = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    rows.forEach(function (r, i) {
      var tr = el('tr');
      r.forEach(function (c, j) {
        var td = el(i === 0 ? 'th' : 'td', null, rich(c, base));
        if (j === r.length - 1 && r.length < width) td.colSpan = width - r.length + 1;
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    return wrap;
  }

  function renderReveal(b, base) {
    var box = el('div', 'reveal');
    if (b.intro) box.appendChild(el('p', 'intro', rich(b.intro, base)));
    var ol = el('ol', 'lines');
    box.appendChild(ol);
    var lines = b.lines || [];
    var shown = 0;
    var btn = el('button', 'btn small', 'Show next line');
    var all = el('button', 'btn small ghost', 'Show all');
    function next() {
      if (shown < lines.length) { ol.appendChild(el('li', null, rich(lines[shown], base))); shown++; }
      if (shown >= lines.length) { btn.remove(); all.remove(); }
    }
    btn.onclick = next;
    all.onclick = function () { while (shown < lines.length) next(); };
    var bar = el('div', 'bar'); bar.appendChild(btn); if (lines.length > 1) bar.appendChild(all);
    box.appendChild(bar);
    return box;
  }

  function shuffleStable(arr, seed) {
    // deterministic shuffle so the correct choice is not always first
    var a = arr.slice(), h = 0;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    for (var k = a.length - 1; k > 0; k--) {
      h = (h * 1103515245 + 12345) >>> 0;
      var j = h % (k + 1); var t = a[k]; a[k] = a[j]; a[j] = t;
    }
    return a;
  }

  function renderQuestion(q, base, score) {
    var box = el('div', 'question');
    score.total++;
    var done = false;
    function mark(ok) {
      if (done) return; done = true;
      if (ok) score.right++;
      box.classList.add(ok ? 'q-right' : 'q-tried');
      updateScore(score);
    }
    if (q.ref) box.appendChild(el('p', 'qref', esc(q.ref)));
    box.appendChild(el('div', 'prompt', rich(q.prompt, base)));
    var fb = el('div', 'feedback');

    if (q.mode === 'choice' && q.choices && q.choices.length) {
      var ch = el('div', 'choices');
      var firstTry = true;
      shuffleStable(q.choices, q.prompt + (q.ref || '')).forEach(function (c) {
        var b = el('button', 'choice', rich(c.text, base));
        b.onclick = function () {
          if (b.disabled) return;
          b.classList.add(c.correct ? 'right' : 'wrong');
          fb.className = 'feedback ' + (c.correct ? 'ok' : 'no');
          fb.innerHTML = rich(c.feedback || (c.correct ? 'Yes.' : 'Not quite. Try again.'), base);
          if (c.correct) {
            Array.prototype.forEach.call(ch.children, function (x) { x.disabled = true; });
            mark(firstTry);
          } else {
            b.disabled = true;
            firstTry = false;
          }
        };
        ch.appendChild(b);
      });
      box.appendChild(ch);
      box.appendChild(fb);
    } else {
      // self-check: pupil writes or works it out, then compares with the answer
      box.appendChild(el('p', 'muted small', 'Work it out in your exercise book (or type below), then check the answer.'));
      var ta = el('textarea'); ta.rows = 2; ta.setAttribute('aria-label', 'Your answer');
      box.appendChild(ta);
      var ans = el('div', 'answer hidden');
      ans.innerHTML = '<b>Answer:</b> ' + rich(q.answerKey || '', base) +
        (q.answerPictures || []).map(function (p) {
          return '<img loading="lazy" alt="Answer picture" src="' + esc(base + 'media/' + p) + '">';
        }).join('');
      var selfBar = el('div', 'bar hidden');
      var yes = el('button', 'btn small', 'I got it right');
      var no = el('button', 'btn small ghost', 'Not yet');
      yes.onclick = function () { mark(true); selfBar.remove(); };
      no.onclick = function () { mark(false); selfBar.remove(); };
      selfBar.appendChild(yes); selfBar.appendChild(no);
      var show = el('button', 'btn small', 'Check answer');
      show.onclick = function () { ans.classList.remove('hidden'); selfBar.classList.remove('hidden'); show.remove(); };
      var bar0 = el('div', 'bar'); bar0.appendChild(show);
      box.appendChild(bar0);
      box.appendChild(ans);
      box.appendChild(selfBar);
    }

    var tools = el('div', 'bar tools');
    if (q.hint) {
      var hb = el('button', 'btn small ghost', 'Hint');
      var hint = el('div', 'hint hidden', '<b>Hint:</b> ' + rich(q.hint, base));
      hb.onclick = function () { hint.classList.toggle('hidden'); };
      tools.appendChild(hb);
      box.appendChild(tools);
      box.appendChild(hint);
    }
    if (q.solution && q.solution.length) {
      var sb = el('button', 'btn small ghost', 'How to work it out');
      var sol = el('ol', 'solution hidden');
      q.solution.forEach(function (s) { sol.appendChild(el('li', null, rich(s, base))); });
      sb.onclick = function () { sol.classList.toggle('hidden'); };
      tools.appendChild(sb);
      if (!tools.parentNode) box.appendChild(tools);
      box.appendChild(sol);
    }
    return box;
  }

  function updateScore(s) {
    if (!s.el) return;
    s.el.textContent = s.total
      ? 'Practice: ' + s.right + ' of ' + s.total + ' right first time'
      : '';
  }

  function renderTeacher(T, base) {
    var d = el('details', 'teacher');
    d.appendChild(el('summary', null, 'Teacher\'s lesson plan' + (T.minutes ? ' (' + esc(T.minutes) + ' minutes)' : '')));
    var info = el('div', 'tinfo');
    if (T.teachingAids) info.appendChild(el('p', null, '<b>Teaching aids:</b> ' + rich(T.teachingAids, base)));
    if (T.preparation) info.appendChild(el('p', null, '<b>Preparation:</b> ' + rich(T.preparation, base)));
    d.appendChild(info);
    T.sections.forEach(function (s) {
      d.appendChild(el('h3', null, esc(s.name) + (s.minutes ? ' <span class="muted">(' + esc(s.minutes) + ' minutes)</span>' : '')));
      var ul = el('ul', 'titems');
      (s.items || []).forEach(function (it) {
        var li = el('li', 'k-' + it.kind);
        if (it.level) li.style.marginLeft = (it.level * 1.2) + 'em';
        li.innerHTML = '<span class="tkind">' + esc(it.kind) + '</span> ' + (it.label ? esc(it.label) + ' ' : '') + rich(it.text || '', base);
        if (it.rows) li.appendChild(renderTable(it.rows, base));
        ul.appendChild(li);
      });
      d.appendChild(ul);
    });
    return d;
  }

  /* ---------- start ---------- */

  $('search').addEventListener('input', function (e) { state.filter = e.target.value; renderList(); });
  window.addEventListener('hashchange', route);
  route();
})();
