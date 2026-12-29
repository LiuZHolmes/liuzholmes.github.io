/* ==========================================================================
   DEDSEC // NODE_0x7F — 博客交互逻辑
   ========================================================================== */
(function () {
  'use strict';

  var POSTS = Array.isArray(window.DEDSEC_POSTS) ? window.DEDSEC_POSTS.slice() : [];
  POSTS.sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fakeHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('0000' + (h >>> 0).toString(16).toUpperCase()).slice(-4);
  }

  function plainText(html) {
    return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  }

  /* ------------------------------------------------------------------------
     Boot overlay
     ------------------------------------------------------------------------ */
  function initBoot() {
    var boot = $('#boot');
    if (!boot) return;
    var already = false;
    try { already = sessionStorage.getItem('dedsec-booted') === '1'; } catch (e) { /* ignore */ }
    if (already || reducedMotion) {
      boot.remove();
      return;
    }
    var lines = [
      '<span class="dim">&gt; root@dedsec:~# ./boot --node 0x7f</span>',
      '&gt; knocking on ctOS backdoor... <span class="ok">[OPEN]</span>',
      '&gt; routing through 7 anonymous nodes... <span class="ok">[OK]</span>',
      '&gt; bypassing firewall... <span class="ok">[BYPASSED]</span>',
      '&gt; decrypting leaked archives... <span class="ok">4 FILES FOUND</span>',
      '<span class="hi">&gt; WAKE UP... FOLLOW THE WHITE RABBIT.</span>',
      '<span class="hi">&gt; ACCESS GRANTED — WELCOME, OPERATOR.</span>'
    ];
    var lineEls = $('#bootLines');
    var bar = $('#bootBar');
    var skip = $('#bootSkip');
    var idx = 0;
    var finished = false;
    var timer = null;

    function finish() {
      if (finished) return;
      finished = true;
      if (timer) window.clearInterval(timer);
      boot.classList.add('done');
      try { sessionStorage.setItem('dedsec-booted', '1'); } catch (e) { /* ignore */ }
      window.setTimeout(function () { if (boot.isConnected) boot.remove(); }, 380);
    }

    timer = window.setInterval(function () {
      if (finished) return;
      if (idx < lines.length) {
        lineEls.insertAdjacentHTML('beforeend', lines[idx] + '\n');
        idx += 1;
        bar.style.width = Math.round((idx / lines.length) * 100) + '%';
      } else {
        window.clearInterval(timer);
        window.setTimeout(finish, 300);
      }
    }, 250);

    function skipBoot() { finish(); }
    skip.addEventListener('click', skipBoot);
    boot.addEventListener('click', skipBoot);
    window.setTimeout(finish, 2600);
  }

  /* ------------------------------------------------------------------------
     Matrix digital rain
     ------------------------------------------------------------------------ */
  function initRain() {
    if (reducedMotion) return;
    var canvas = $('#rain');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[]=+*/#$%&';
    var fs = 14;
    var cw = 17;
    var ch = 19;
    var w = 0;
    var h = 0;
    var cols = 0;
    var drops = [];
    var last = 0;

    function newDrop(initial) {
      return {
        row: initial ? Math.floor(Math.random() * (h / ch)) : -Math.floor(Math.random() * 8),
        speed: 0.28 + Math.random() * 0.8,
        acc: 0,
        trailLen: 6 + Math.floor(Math.random() * 16),
        trail: [],
        bright: Math.random() < 0.12
      };
    }

    function resize() {
      w = canvas.width = Math.max(1, window.innerWidth);
      h = canvas.height = Math.max(1, window.innerHeight);
      cols = Math.ceil(w / cw);
      drops = [];
      for (var i = 0; i < cols; i++) drops.push(newDrop(true));
      ctx.font = fs + 'px "JetBrains Mono", "Menlo", monospace';
      ctx.textBaseline = 'top';
    }

    function draw(ts) {
      window.requestAnimationFrame(draw);
      if (document.hidden || ts - last < 55) return;
      last = ts;
      ctx.fillStyle = 'rgba(1, 4, 2, 0.13)';
      ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < cols; i++) {
        var d = drops[i];
        if (!d) continue;
        d.acc += d.speed * 0.55;
        if (d.acc >= 1) {
          d.acc -= 1;
          d.row += 1;
          d.trail.unshift(chars[Math.floor(Math.random() * chars.length)]);
          if (d.trail.length > d.trailLen) d.trail.pop();
          if (d.row * ch > h + d.trailLen * ch) {
            drops[i] = newDrop(false);
            continue;
          }
        }
        var x = i * cw + 2;
        for (var k = 0; k < d.trail.length; k++) {
          var r = d.row - k;
          if (r < 0) continue;
          var y = r * ch;
          if (y > h + ch) continue;
          if (k === 0) {
            ctx.fillStyle = d.bright ? 'rgba(225, 255, 238, 0.95)' : 'rgba(190, 255, 215, 0.9)';
          } else {
            var fade = 1 - k / d.trailLen;
            ctx.fillStyle = 'rgba(0, 255, 65, ' + (fade * (d.bright ? 0.8 : 0.58)).toFixed(3) + ')';
          }
          ctx.fillText(d.trail[k], x, y);
        }
      }
    }

    resize();
    window.addEventListener('resize', resize);
    window.requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     Clock + year + topbar state
     ------------------------------------------------------------------------ */
  function initChrome() {
    var clock = $('#clock');
    function tick() {
      if (!clock) return;
      var d = new Date();
      clock.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
    }
    tick();
    window.setInterval(tick, 1000);

    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    var topbar = $('#topbar');
    if (topbar) {
      var onScroll = function () {
        topbar.classList.toggle('scrolled', window.scrollY > 12);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    var files = $('#heroFiles');
    var tags = $('#heroTags');
    if (files) files.textContent = pad2(POSTS.length);
    if (tags) tags.textContent = pad2(uniqueTags().length);
  }

  function uniqueTags() {
    var seen = [];
    POSTS.forEach(function (p) {
      if (seen.indexOf(p.tag) === -1) seen.push(p.tag);
    });
    return seen;
  }

  /* ------------------------------------------------------------------------
     Archive: filters, search, cards
     ------------------------------------------------------------------------ */
  var state = { filter: 'all', query: '' };

  function tagLabel(tag) {
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].tag === tag) return POSTS[i].tagCn || tag;
    }
    return tag;
  }

  function getFiltered() {
    var q = state.query.trim().toLowerCase();
    return POSTS.filter(function (p) {
      if (state.filter !== 'all' && p.tag !== state.filter) return false;
      if (!q) return true;
      var haystack = [p.title, p.summary, p.tag, p.tagCn, p.date, plainText(p.body)].join(' ').toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderFilters() {
    var host = $('#filters');
    if (!host) return;
    var tags = uniqueTags();
    var html = '<button type="button" class="filter-btn' + (state.filter === 'all' ? ' active' : '') + '" data-filter="all" aria-pressed="' + (state.filter === 'all') + '">' +
      '<span>全部</span><span class="num">' + POSTS.length + '</span></button>';
    tags.forEach(function (tag) {
      var count = POSTS.filter(function (p) { return p.tag === tag; }).length;
      var active = state.filter === tag;
      html += '<button type="button" class="filter-btn' + (active ? ' active' : '') + '" data-filter="' + esc(tag) + '" aria-pressed="' + active + '">' +
        '<span>' + esc(tagLabel(tag)) + '</span><span class="num">' + count + '</span></button>';
    });
    host.innerHTML = html;

    var cloud = $('#tagCloud');
    if (cloud) {
      var cloudHtml = '';
      tags.forEach(function (tag) {
        var count = POSTS.filter(function (p) { return p.tag === tag; }).length;
        var active = state.filter === tag;
        cloudHtml += '<button type="button" class="cloud-tag' + (active ? ' active' : '') + '" data-filter="' + esc(tag) + '" aria-pressed="' + active + '">#' +
          esc(tag) + '<span>' + pad2(count) + '</span></button>';
      });
      cloud.innerHTML = cloudHtml;
    }
  }

  function renderPosts() {
    var host = $('#postList');
    if (!host) return;
    var list = getFiltered();
    var count = $('#searchCount');
    if (count) count.textContent = list.length + '/' + POSTS.length;

    if (!list.length) {
      host.innerHTML = '<div class="posts-empty">&gt; NO FILES FOUND_<br><span>换个关键词试试，或者清空筛选。</span></div>';
      return;
    }

    host.innerHTML = list.map(function (p) {
      var gIdx = POSTS.indexOf(p) + 1;
      var featured = gIdx === 1 && p.tag === 'Notice';
      return '' +
        '<article class="post-card' + (featured ? ' featured' : '') + '" data-open="' + esc(p.id) + '" tabindex="0" role="button" aria-label="阅读：' + esc(p.title) + '">' +
          '<span class="post-index" aria-hidden="true">' + pad2(gIdx) + '</span>' +
          '<div class="post-meta">' +
            (featured ? '<span class="pin">NEW</span>' : '') +
            '<span class="tag">' + esc(p.tag) + '</span>' +
            '<span class="tag-cn">' + esc(p.tagCn) + '</span>' +
            '<span class="meta-sep">/</span>' +
            '<span>' + esc(p.date) + '</span>' +
            '<span class="meta-sep">/</span>' +
            '<span>' + esc(p.readTime) + ' MIN</span>' +
            '<span class="read">FILE // 0x' + fakeHash(p.id) + '</span>' +
          '</div>' +
          '<h3 class="post-title">' + esc(p.title) + '</h3>' +
          '<p class="post-excerpt">' + esc(p.summary) + '</p>' +
          '<div class="post-foot">' +
            '<span class="decrypt">DECRYPT FILE <span class="arrow">→</span></span>' +
            '<span class="file-id">' + esc(String(p.date).replace(/-/g, '.')) + ' // SHA-' + fakeHash(p.title) + '</span>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function setFilter(tag) {
    state.filter = tag;
    renderFilters();
    renderPosts();
  }

  function initArchive() {
    var search = $('#searchInput');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        renderPosts();
      });
    }
    renderFilters();
    renderPosts();
  }

  /* ------------------------------------------------------------------------
     Code highlighting
     ------------------------------------------------------------------------ */
  var KW_SETS = {
    java: new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public return short static super switch synchronized this throw throws try void volatile while true false null String Integer Object'.split(' ')),
    python: new Set('def class return if elif else for while in not and or is None True False yield lambda import from as with try except finally pass break continue print range len global nonlocal AssertionError'.split(' ')),
    bash: new Set('if then else fi for in do done while echo cd ls git export sudo function local return exit cat rm mv cp set unset'.split(' '))
  };

  function highlightLine(line, lang) {
    var kind = (lang === 'python') ? 'python' : ((lang === 'bash' || lang === 'sh' || lang === 'shell') ? 'bash' : 'java');
    var kw = KW_SETS[kind];
    var comment = kind === 'java' ? '\\/\\/.*$' : '#.*$';
    var re = new RegExp('("(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')|(' + comment + ')|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_][A-Za-z0-9_]*\\b)', 'g');
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      if (m[1]) {
        out += '<span class="tok-str">' + esc(m[1]) + '</span>';
      } else if (m2IsComment(m)) {
        out += '<span class="tok-com">' + esc(m[2]) + '</span>';
        last = line.length;
        break;
      } else if (m[3]) {
        out += '<span class="tok-num">' + esc(m[3]) + '</span>';
      } else if (m[4]) {
        if (kw.has(m[4])) {
          out += '<span class="tok-kw">' + esc(m[4]) + '</span>';
        } else {
          out += esc(m[4]);
        }
      }
      last = m.index + m[0].length;
    }
    out += esc(line.slice(last));
    return out;
  }

  function m2IsComment(m) {
    return typeof m[2] === 'string' && m[2].length > 0;
  }

  function enhanceCode(root) {
    $$('pre.code-block', root).forEach(function (pre) {
      var lang = String(pre.getAttribute('data-lang') || 'text').toLowerCase();
      var codeEl = pre.querySelector('code');
      var raw = codeEl ? codeEl.textContent : pre.textContent;
      raw = raw.replace(/\r\n/g, '\n').replace(/\n$/, '');
      var lines = raw.split('\n');

      var wrap = document.createElement('div');
      wrap.className = 'code-wrap';

      var head = document.createElement('div');
      head.className = 'code-head';
      var langEl = document.createElement('span');
      langEl.className = 'lang';
      langEl.textContent = '// ' + lang.toUpperCase();
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-btn';
      copyBtn.setAttribute('data-copy', '1');
      copyBtn.textContent = 'COPY';
      copyBtn._rawCode = raw;
      head.appendChild(langEl);
      head.appendChild(copyBtn);

      var newPre = document.createElement('pre');
      var newCode = document.createElement('code');
      newCode.innerHTML = lines.map(function (line) {
        return '<span class="cl">' + highlightLine(line, lang) + '</span>';
      }).join('');
      newPre.appendChild(newCode);

      wrap.appendChild(head);
      wrap.appendChild(newPre);
      pre.replaceWith(wrap);
    });
  }

  function copyCode(btn) {
    var code = btn._rawCode || '';
    var settled = false;
    function finish(ok) {
      if (settled) return;
      settled = true;
      btn.textContent = ok ? 'COPIED ✓' : 'COPY FAILED';
      btn.classList.toggle('copied', ok);
      window.setTimeout(function () {
        if (!btn.isConnected) return;
        btn.textContent = 'COPY';
        btn.classList.remove('copied');
      }, 1600);
    }
    if (execCopy(code, btn)) { finish(true); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      var timer = window.setTimeout(function () { finish(false); }, 800);
      navigator.clipboard.writeText(code).then(function () {
        window.clearTimeout(timer);
        finish(true);
      }, function () {
        window.clearTimeout(timer);
        finish(false);
      });
    } else {
      finish(false);
    }
  }

  function execCopy(text, btn) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      var host = (btn && btn.closest && btn.closest('dialog[open]')) || document.body;
      host.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     Reader
     ------------------------------------------------------------------------ */
  var dialog = $('#readerDialog');
  var panel = $('#readerPanel');
  var articleHost = $('#readerArticle');
  var readerFile = $('#readerFile');
  var progressBar = $('#readerProgress');
  var lastFocus = null;
  var currentPostId = null;

  function updateProgress() {
    if (!panel || !progressBar) return;
    var max = panel.scrollHeight - panel.clientHeight;
    var pct = max > 0 ? Math.min(1, panel.scrollTop / max) : 1;
    progressBar.style.width = (pct * 100) + '%';
  }

  function renderReader(post) {
    var idx = POSTS.indexOf(post);
    var prev = idx > 0 ? POSTS[idx - 1] : null;
    var next = idx < POSTS.length - 1 ? POSTS[idx + 1] : null;
    var hex = fakeHash(post.id);

    if (readerFile) readerFile.textContent = 'FILE // 0x' + hex + ' · ' + String(post.tag).toUpperCase();
    articleHost.innerHTML = '' +
      '<div class="r-meta">' +
        '<span class="tag">' + esc(post.tag) + '</span>' +
        '<span class="tag-cn">' + esc(post.tagCn) + '</span>' +
        '<span class="meta-sep">/</span>' +
        '<span>' + esc(post.date) + '</span>' +
        '<span class="meta-sep">/</span>' +
        '<span>' + esc(post.readTime) + ' MIN READ</span>' +
        '<span class="meta-sep">/</span>' +
        '<span>DECRYPTED</span>' +
      '</div>' +
      '<h2 class="r-title" id="readerTitle">' + esc(post.title) + '</h2>' +
      '<p class="r-summary">' + esc(post.summary) + '</p>' +
      '<div class="r-divider">CONTENT_BEGIN // 0x' + hex + '</div>' +
      '<div class="r-body">' + post.body + '</div>' +
      '<p class="r-endmark">— END OF FILE // 0x' + hex + ' —</p>' +
      '<div class="r-foot">' +
        '<button type="button" class="r-nav-btn" data-nav="' + (prev ? esc(prev.id) : '') + '"' + (prev ? '' : ' disabled') + '>' +
          '<span>← PREV FILE</span><b>' + (prev ? esc(prev.title) : '已是第一份档案') + '</b>' +
        '</button>' +
        '<button type="button" class="r-nav-btn next" data-nav="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + '>' +
          '<span>NEXT FILE →</span><b>' + (next ? esc(next.title) : '已是最新档案') + '</b>' +
        '</button>' +
      '</div>';
    enhanceCode(articleHost);
  }

  function openPost(id) {
    if (!dialog) return;
    var post = POSTS.filter(function (p) { return p.id === id; })[0];
    if (!post) return;
    currentPostId = id;
    if (!dialog.open) {
      lastFocus = document.activeElement;
      renderReader(post);
      dialog.showModal();
      document.body.classList.add('no-scroll');
      if (panel) panel.scrollTop = 0;
      if (progressBar) progressBar.style.width = '0%';
      var closeBtn = $('.reader-close', dialog);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      window.requestAnimationFrame(updateProgress);
    } else {
      renderReader(post);
      if (panel) panel.scrollTop = 0;
      if (progressBar) progressBar.style.width = '0%';
    }
  }

  function closeReader() {
    if (dialog && dialog.open) dialog.close();
  }

  function initReader() {
    if (!dialog || !panel) return;
    panel.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeReader();
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('no-scroll');
      currentPostId = null;
      if (lastFocus && lastFocus.isConnected) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
      lastFocus = null;
    });

    articleHost.addEventListener('click', function (event) {
      var navBtn = event.target.closest('[data-nav]');
      if (navBtn && !navBtn.disabled && navBtn.getAttribute('data-nav')) {
        openPost(navBtn.getAttribute('data-nav'));
      }
    });

    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-action="close-reader"]')) {
        event.preventDefault();
        closeReader();
      }
    });
  }

  var SKULL_ART = [
    '                 ###############',
    '            #########################',
    '          #############################',
    '         ###############################',
    '        #################################',
    '       ###################################',
    '       ######### ############### #########',
    '       #######    #############    #######',
    '       #####       ###########       #####',
    '       ###          #########          ###',
    '       ####       #############       ####',
    '       #####   ###################   #####',
    '       ################# #################',
    '        ################ ################',
    '         ##############   ##############',
    '          ############     ############',
    '            #########################',
    '               #### #### #### ####',
    '               #### #### #### ####',
    '               #### #### #### ####',
    '                 ## #### #### ##',
    '                  # #### #### #'
  ].join('\n');

  /* ------------------------------------------------------------------------
     Interactive terminal
     ------------------------------------------------------------------------ */
  var termBody = $('#termBody');
  var termForm = $('#termForm');
  var termInput = $('#termInput');
  var cmdHistory = [];
  var historyPos = 0;

  function termLine(html, cls, plain) {
    if (!termBody) return;
    var div = document.createElement('div');
    div.className = 't-line' + (cls ? ' ' + cls : '');
    if (plain) div.textContent = html;
    else div.innerHTML = html;
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function echoCommand(cmd) {
    if (!termBody) return;
    var div = document.createElement('div');
    div.className = 't-line t-cmd';
    var p = document.createElement('span');
    p.className = 'p';
    p.textContent = 'root@dedsec:~#';
    div.appendChild(p);
    div.appendChild(document.createTextNode(' ' + cmd));
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function termOut(text, cls) {
    termLine(text, cls || 't-dim', true);
  }

  function openFromTerminal(n) {
    var num = parseInt(n, 10);
    if (!num || num < 1 || num > POSTS.length) {
      termOut('open: 无效的文件编号（可用编号 1-' + POSTS.length + '）', 't-warn');
      termOut('提示：输入 ls 查看全部档案。', 't-dim');
      return;
    }
    var post = POSTS[num - 1];
    termOut('> decrypting file #' + pad2(num) + ' ... ACCESS GRANTED', 't-ok');
    termOut('> opening: ' + post.title, 't-dim');
    window.setTimeout(function () { openPost(post.id); }, 260);
  }

  function runCommand(raw) {
    var input = String(raw == null ? '' : raw).trim();
    if (!input) return;
    if (!termBody) return;
    cmdHistory.push(input);
    historyPos = cmdHistory.length;
    echoCommand(input);

    var parts = input.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var arg = parts.slice(1).join(' ');

    if (cmd === 'help') {
      termOut('AVAILABLE COMMANDS // 可用指令', 't-hi');
      termOut('  help          显示这份帮助');
      termOut('  ls            列出全部档案（带编号）');
      termOut('  open <n>      解密并打开第 n 份档案');
      termOut('  whoami        查看当前身份');
      termOut('  date          显示当前时间');
      termOut('  ascii         打印 DEDSEC 字符画');
      termOut('  github        打开 GitHub 主页');
      termOut('  forum         前往「怪盗论坛」节点');
      termOut('  sudo hack     试试看就知道');
      termOut('  clear         清空终端');
    } else if (cmd === 'ls' || cmd === 'dir') {
      termOut('total ' + POSTS.length + ' files // 档案索引', 't-dim');
      POSTS.forEach(function (p, i) {
        var line = '<span class="t-hi">[' + pad2(i + 1) + ']</span> ' +
          '<span class="t-ok">' + esc(p.date) + '</span>  ' +
          '<span>' + esc(p.tag.padEnd(8, ' ')) + '</span> ' +
          esc(p.title);
        termLine(line);
      });
      termOut('使用 open <编号> 打开档案，例如：open 1', 't-dim');
    } else if (cmd === 'open' || cmd === 'cat' || cmd === 'read') {
      if (!arg) {
        termOut('用法：open <编号>（先输入 ls 查看编号）', 't-warn');
      } else {
        openFromTerminal(arg);
      }
    } else if (cmd === 'whoami') {
      termOut('guest // anonymous operator @ node_0x7f', 't-ok');
      termOut('no name. no face. no trackers.', 't-dim');
      termOut('POWER TO THE PEOPLE.', 't-hi');
    } else if (cmd === 'date' || cmd === 'time') {
      termOut(new Date().toString());
    } else if (cmd === 'github') {
      termLine('<span class="t-dim">&gt; redirecting to </span><a class="t-link" href="https://github.com/LiuZHolmes" target="_blank" rel="noopener noreferrer">https://github.com/LiuZHolmes ↗</a>');
    } else if (cmd === 'forum' || cmd === 'phan-site') {
      termLine('<span class="t-dim">&gt; redirecting to </span><a class="t-link" href="https://liuzholmes.github.io/MyPage/" target="_blank" rel="noopener noreferrer">怪盗论坛 // PHAN-SITE ↗</a>');
    } else if (cmd === 'sudo') {
      if (/hack|rm\s+-rf|root/i.test(arg)) {
        termOut('> escalating privileges...', 't-dim');
        termOut('> [DENIED] nice try. 这是一台静态博客，没有可以黑掉的服务器。', 't-warn');
        termOut('> ...不过你已经成功打开了终端，算是半个黑客了。', 't-dim');
      } else if (/make me a sandwich/i.test(arg)) {
        termOut('> 好的，三明治已生成：🥪（假的）', 't-ok');
      } else {
        termOut('guest is not in the sudoers file. This incident will NOT be reported — we do not snitch.', 't-warn');
      }
    } else if (cmd === 'hack' || cmd === 'breach') {
      termOut('> scanning ctOS nodes... 9,482 online', 't-dim');
      termOut('> bypassing firewall... [BYPASSED]', 't-ok');
      termOut('> 骗你的，这里只有 4 篇正经的技术笔记。', 't-hi');
    } else if (cmd === 'ascii' || cmd === 'skull' || cmd === 'banner') {
      var art = SKULL_ART.split('\n');
      for (var ai = 0; ai < art.length; ai++) termLine(esc(art[ai]), 't-ascii');
      termOut('> DEDSEC // WE ARE THE VOICE OF THE PEOPLE', 't-hi');
    } else if (cmd === 'secret' || cmd === 'easteregg') {
      termOut('> Wake up... The Matrix has you. Follow the white rabbit.', 't-ok');
      termOut('> The best way to predict the future is to hack it.', 't-ok');
      termOut('> 保持好奇，保持怀疑。 POWER TO THE PEOPLE.', 't-hi');
    } else if (cmd === 'clear' || cmd === 'cls') {
      termBody.innerHTML = '';
    } else if (cmd === 'echo') {
      termOut(arg);
    } else if (cmd === 'cd' || cmd === 'pwd') {
      termOut('/home/guest/node_0x7f');
    } else if (cmd === 'exit' || cmd === 'quit') {
      termOut('> 这里没有出口。只有更多档案。', 't-warn');
    } else {
      termOut('command not found: ' + input, 't-warn');
      termOut("输入 'help' 查看可用指令。", 't-dim');
    }
  }

  function initTerminal() {
    if (!termBody || !termForm || !termInput) return;
    termOut('root@dedsec:~# ./shell --encrypted --node 0x7f', 't-hi');
    termOut('> 连接已加密 · 输入 help 查看可用指令 · 试试 ascii', 't-dim');
    termOut('');

    termForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = termInput.value;
      termInput.value = '';
      runCommand(value);
    });

    termInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        if (termForm.requestSubmit) termForm.requestSubmit();
        else termForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      } else if (event.key === 'ArrowUp') {
        if (historyPos > 0) {
          historyPos -= 1;
          termInput.value = cmdHistory[historyPos] || '';
        }
        event.preventDefault();
      } else if (event.key === 'ArrowDown') {
        if (historyPos < cmdHistory.length - 1) {
          historyPos += 1;
          termInput.value = cmdHistory[historyPos] || '';
        } else {
          historyPos = cmdHistory.length;
          termInput.value = '';
        }
        event.preventDefault();
      }
    });

    var win = $('#terminalWin');
    if (win) {
      win.addEventListener('click', function (event) {
        if (event.target.closest('a, button')) return;
        if (window.getSelection && String(window.getSelection()).length) return;
        termInput.focus({ preventScroll: true });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global delegated events
     ------------------------------------------------------------------------ */
  function initDelegation() {
    document.addEventListener('click', function (event) {
      var filterEl = event.target.closest('[data-filter]');
      if (filterEl) {
        setFilter(filterEl.getAttribute('data-filter'));
        return;
      }
      var cmdEl = event.target.closest('[data-cmd]');
      if (cmdEl) {
        var cmd = cmdEl.getAttribute('data-cmd');
        runCommand(cmd);
        return;
      }
      var copyEl = event.target.closest('[data-copy]');
      if (copyEl) {
        copyCode(copyEl);
        return;
      }
      var openEl = event.target.closest('[data-open]');
      if (openEl) {
        openPost(openEl.getAttribute('data-open'));
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var openEl = event.target.closest && event.target.closest('[data-open]');
      if (!openEl) return;
      event.preventDefault();
      openPost(openEl.getAttribute('data-open'));
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  initChrome();
  initArchive();
  initReader();
  initTerminal();
  initDelegation();
  initRain();
  initBoot();
})();
