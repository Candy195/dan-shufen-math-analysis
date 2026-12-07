(() => {
  const icons = {
    chat: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5h-9l2-3a8.5 8.5 0 1 1 15.5-5.5z',
    book: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14',
    knowledge: 'M20 5c0 1.7-3.6 3-8 3S4 6.7 4 5s3.6-3 8-3 8 1.3 8 3zm0 0v14c0 1.7-3.6 3-8 3s-8-1.3-8-3V5m16 7c0 1.7-3.6 3-8 3s-8-1.3-8-3',
    favorites: 'M6 4h12v17l-6-4-6 4z',
    history: 'M3 12a9 9 0 1 1 3 7m-3-7V5m0 7h7m2-5v6l4 2',
    settings: 'M4 6h16M4 12h16M4 18h16M8 3v6m7 0v6m-5 0v6',
    newChat: 'M12 5v14M5 12h14',
  };
  const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
  const recentKey = 'shufendan-compact-recent-paper';
  const study = () => window.shufendanStudy;
  const query = (root, selector) => root.querySelector(selector);
  const mathNamespace = 'http://www.w3.org/1998/Math/MathML';
  const mathTags = new Set('math mrow mi mo mn mtext mspace mfrac msqrt mroot msub msup msubsup munder mover munderover mmultiscripts mprescripts none mtable mtr mtd mstyle mpadded mphantom menclose'.split(' '));
  const mathAttributes = new Set('display displaystyle scriptlevel mathvariant stretchy symmetric largeop movablelimits fence separator form accent accentunder lspace rspace width height depth voffset minsize maxsize linethickness columnalign rowalign columnspacing rowspacing columnspan rowspan notation'.split(' '));

  function safeMath(markup) {
    const xml = new DOMParser().parseFromString(markup, 'application/xml');
    const root = xml.documentElement;
    if (root.localName !== 'math' || root.namespaceURI !== mathNamespace) return null;
    for (const node of [root, ...root.querySelectorAll('*')]) {
      if (node.namespaceURI !== mathNamespace || !mathTags.has(node.localName)) return null;
      for (const attribute of [...node.attributes]) {
        if (attribute.namespaceURI || !mathAttributes.has(attribute.name)) node.removeAttributeNode(attribute);
      }
    }
    return document.importNode(root, true);
  }

  function renderLectureText(node, text, formulas) {
    node.replaceChildren();
    let offset = 0;
    for (const match of text.matchAll(/(?<!\\)\$\$([\s\S]+?)\$\$|(?<![\\$])\$(?!\$)((?:\\.|[^$\n])+?)\$/g)) {
      const latex = match[0];
      const markup = formulas[latex];
      const math = markup && safeMath(markup);
      if (!math) continue;
      node.append(text.slice(offset, match.index));
      const span = document.createElement('span');
      span.dataset.lectureLatex = latex;
      span.toggleAttribute('data-lecture-display', latex.startsWith('$$'));
      span.append(math);
      node.append(span);
      offset = match.index + latex.length;
    }
    node.append(text.slice(offset));
  }

  function selectedLectureText(selected) {
    const range = selected.getRangeAt(0).cloneRange();
    const formulaAt = node => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest('[data-lecture-latex]');
    const first = formulaAt(range.startContainer);
    const last = formulaAt(range.endContainer);
    if (first) range.setStartBefore(first);
    if (last) range.setEndAfter(last);
    const excerpt = range.cloneContents();
    for (const math of excerpt.querySelectorAll('[data-lecture-latex]')) math.replaceWith(math.dataset.lectureLatex);
    return excerpt.textContent.trim();
  }

  function mountLectureSelection(surface, blocks, onSelection) {
    if (!surface || surface.querySelector('.compact-lecture-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'compact-lecture-overlay';
    const regions = [];
    const active = new Set();
    for (const block of blocks) {
      if (!Array.isArray(block.box)) continue;
      const [left, top, right, bottom] = block.box;
      if (right <= left || bottom <= top) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', block.text);
      button.setAttribute('aria-pressed', 'false');
      button.style.left = `${left / 10}%`;
      button.style.top = `${top / 10}%`;
      button.style.width = `${(right - left) / 10}%`;
      button.style.height = `${(bottom - top) / 10}%`;
      overlay.append(button);
      regions.push({ block, button });
      button.addEventListener('click', () => {
        if (dragged) return;
        if (active.has(block)) active.delete(block);
        else active.add(block);
        publish();
      });
    }
    const outline = document.createElement('div');
    outline.className = 'compact-lecture-outline';
    outline.hidden = true;
    overlay.append(outline);
    surface.append(overlay);

    function highlight() {
      for (const { block, button } of regions) button.setAttribute('aria-pressed', String(active.has(block)));
    }

    function publish() {
      highlight();
      onSelection(blocks.filter(block => active.has(block)).map(block => block.text).join('\n\n'));
    }

    let start;
    let dragged = false;
    overlay.addEventListener('pointerdown', event => {
      dragged = false;
      if (event.pointerType === 'touch' || event.button !== 0) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    overlay.addEventListener('pointermove', event => {
      if (start?.id !== event.pointerId || !event.buttons) return;
      if (!dragged && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;
      if (!dragged) overlay.setPointerCapture(event.pointerId);
      dragged = true;
      const bounds = overlay.getBoundingClientRect();
      const left = Math.min(start.x, event.clientX);
      const right = Math.max(start.x, event.clientX);
      const top = Math.min(start.y, event.clientY);
      const bottom = Math.max(start.y, event.clientY);
      outline.style.left = `${100 * (left - bounds.left) / bounds.width}%`;
      outline.style.top = `${100 * (top - bounds.top) / bounds.height}%`;
      outline.style.width = `${100 * (right - left) / bounds.width}%`;
      outline.style.height = `${100 * (bottom - top) / bounds.height}%`;
      outline.hidden = false;
      active.clear();
      for (const { block, button } of regions) {
        const area = button.getBoundingClientRect();
        if (left <= area.right && right >= area.left && top <= area.bottom && bottom >= area.top) active.add(block);
      }
      highlight();
    });
    function finish(event) {
      if (start?.id !== event.pointerId) return;
      start = undefined;
      outline.hidden = true;
      if (dragged) publish();
      queueMicrotask(() => { if (!start) dragged = false; });
    }
    overlay.addEventListener('pointerup', finish);
    overlay.addEventListener('pointercancel', finish);
  }

  function mount(root, type, detail, getContext, onChatOpen) {
    const reading = ['reading', 'reader', 'library'].includes(type);
    const knowledge = type === 'knowledge';
    root.innerHTML = `<header class="compact-head">
      <div class="compact-brand"><img alt="" src="dan-shufen-mascot.svg" width="44" height="44"><strong>蛋淑芬</strong></div>
      <nav class="compact-tabs" aria-label="蛋淑芬功能">
        <a href="#ai"${window.danShufenWorkspace.isQuestion(type) ? ' aria-current="page"' : ''}>${svg('chat')}问答</a>
        <a href="#ai/reading"${reading ? ' aria-current="page"' : ''}>${svg('book')}读讲义</a>
        <a href="#ai/knowledge"${knowledge ? ' aria-current="page"' : ''}>${svg('knowledge')}知识库</a>
        <a href="#ai/favorites"${type === 'favorites' ? ' aria-current="page"' : ''}>${svg('favorites')}收藏夹</a>
      </nav>
      <div class="compact-tools">
        ${reading ? '' : `<button class="btn btn-quiet" type="button" data-compact-new aria-label="新对话" title="新对话">${svg('newChat')}</button>`}
        <button class="btn btn-quiet" type="button" data-compact-history aria-label="对话记录">${svg('history')}<span>对话记录</span></button>
        <button class="btn btn-quiet" type="button" data-compact-settings aria-label="模型设置" title="模型设置">${svg('settings')}</button>
      </div>
    </header><div class="compact-body"></div>`;
    const controls = {
      newChat: query(root, '[data-compact-new]'),
      history: query(root, '[data-compact-history]'),
      settings: query(root, '[data-compact-settings]'),
    };
    const body = query(root, '.compact-body');
    if (reading) {
      const listeners = new AbortController();
      const readingTarget = mountReader(body, detail, getContext, controls, listeners.signal);
      return { readingTarget, dispose: () => listeners.abort() };
    }
    body.classList.add('compact-native-question');
    return window.danShufenWorkspace.mount(body, type, detail, getContext, { compact: true, controls, onChatOpen });
  }

  function mountReader(root, key = '', getContext, controls, signal) {
    root.innerHTML = `<section class="compact-reading" aria-label="读讲义">
      <header class="compact-reading-head"><div><h2>读讲义</h2><p>点击或框选原页上的段落与公式，即可引用。也可以切换到纯文字选取片段。</p></div>
        <button class="btn btn-quiet" type="button" data-compact-import>导入 PDF</button><input class="compact-file" type="file" accept="application/pdf,.pdf" hidden></header>
      <p class="compact-reading-status meta" role="status"></p>
      <div class="compact-reading-grid"><article class="compact-document" aria-label="讲义">
        <div class="compact-document-bar">
          <select aria-label="选择讲义" disabled><option value="">选择讲义</option></select>
          <div class="compact-pagination">
            <button class="btn btn-quiet" type="button" data-compact-page="-1" aria-label="上一页" disabled>←</button>
            <span class="meta" data-compact-counter></span>
            <button class="btn btn-quiet" type="button" data-compact-page="1" aria-label="下一页" disabled>→</button>
          </div>
        </div>
        <div class="compact-doc-actions" hidden><button class="btn btn-quiet" type="button" data-original aria-pressed="false">PDF 原页</button>
          <span class="compact-parser-status meta" role="status"></span><button class="btn btn-quiet" type="button" data-retry-lecture hidden>重试</button></div>
        <div class="compact-paper" tabindex="0">导入一份 PDF 开始阅读。之前导入的讲义会显示在这里。</div>
      </article><aside class="compact-reading-aside">
        <blockquote class="compact-quote"><strong>选中的内容</strong><div class="compact-quote-text">从讲义中选取一段正文或公式。</div></blockquote>
        <div class="compact-quote-actions"><button class="btn btn-subtle compact-quote-button" type="button" disabled>引用到提问框</button>
          <button class="btn btn-quiet compact-clear-quote" type="button" hidden>取消引用</button></div>
        <div class="compact-reading-conversation"></div>
      </aside></div>
    </section>`;

    const q = selector => query(root, selector);
    const chooser = q('select');
    const input = q('.compact-file');
    const importButton = q('[data-compact-import]');
    const counter = q('[data-compact-counter]');
    const status = q('.compact-reading-status');
    const doc = q('.compact-paper');
    const original = q('[data-original]');
    const quote = q('.compact-quote-text');
    const parseStatus = q('.compact-parser-status');
    const retry = q('[data-retry-lecture]');
    const quoteButton = q('.compact-quote-button');
    const clearQuote = q('.compact-clear-quote');
    const prev = q('[data-compact-page="-1"]');
    const next = q('[data-compact-page="1"]');
    let papers = [];
    let paper;
    let page = 1;
    let selection = '';
    let cited;
    let generation = 0;
    let showOriginal = true;
    let pageRender;
    let pageRead;
    let blocks;
    let formulas = Object.create(null);
    let parseError = '';
    const readingTarget = () => paper && '#ai/reading/' + study().pdfKey(paper.id, page);
    signal.addEventListener('abort', () => { pageRender?.abort(); pageRead?.abort(); }, { once: true });
    const reader = {
      key: 'reader/compact',
      title: '讲义答疑',
      readingTarget,
      reference() {
        return cited || null;
      },
      openSource(href) {
        const source = /^#ai\/reading\/(.+)~(\d+)$/.exec(href);
        const found = source && papers.find(item => item.id === source[1]);
        if (found) void open(found, source[2]);
        return Boolean(found);
      },
    };
    window.shufendanTutor.mountCompact(q('.compact-reading-conversation'), getContext, '', '', reader, controls);

    function clearSelection() {
      selection = '';
      quote.textContent = '从讲义中选取一段正文或公式。';
      quoteButton.disabled = true;
    }

    function selectExcerpt(excerpt) {
      if (!excerpt) return clearSelection();
      selection = excerpt;
      const overLimit = excerpt.length > 4500;
      quoteButton.disabled = overLimit;
      if (overLimit) quote.textContent = '选中的内容较长，请缩小范围，以便完整引用公式。';
      else renderLectureText(quote, excerpt, formulas);
    }

    function syncParsedPage() {
      if (showOriginal) {
        if (blocks?.length) mountLectureSelection(doc.querySelector('.tutor-pdf-surface'), blocks, selectExcerpt);
        return;
      }
      if (!blocks?.length) {
        doc.textContent = parseError || (blocks ? '这一页没有识别到可引用的正文或公式。' : '正在识别本页文字和公式…');
        return;
      }
      renderLectureText(doc, blocks.map(block => block.text).join('\n\n'), formulas);
    }

    function repaint() {
      if (!paper || signal.aborted) return;
      pageRender?.abort();
      clearSelection();
      original.setAttribute('aria-pressed', String(showOriginal));
      original.textContent = showOriginal ? '切换到纯文字' : '返回 PDF 原页';
      doc.toggleAttribute('data-pdf-original', showOriginal);
      if (showOriginal) {
        pageRender = new AbortController();
        const { signal: renderSignal } = pageRender;
        const canvas = document.createElement('div');
        canvas.className = 'tutor-original';
        doc.replaceChildren(canvas);
        void study().showOriginal(paper, page, canvas, undefined, { withSurface: true, signal: renderSignal })
          .then(() => { if (!renderSignal.aborted) syncParsedPage(); });
      } else syncParsedPage();
      doc.scrollTop = 0;
    }

    function readPage() {
      pageRead?.abort();
      pageRead = new AbortController();
      const { signal: readSignal } = pageRead;
      blocks = undefined;
      parseError = '';
      formulas = Object.create(null);
      parseStatus.textContent = '正在识别本页文字和公式…';
      retry.hidden = true;
      syncParsedPage();
      void study().readLecturePage(paper, page, readSignal).then(result => {
        if (readSignal.aborted) return;
        blocks = result;
        for (const block of blocks) Object.assign(formulas, block.math);
        parseStatus.textContent = blocks.length ? '' : '本页没有识别到可引用的内容。';
        syncParsedPage();
      }).catch(error => {
        if (readSignal.aborted) return;
        parseError = error.message;
        parseStatus.textContent = parseError;
        retry.hidden = false;
        syncParsedPage();
      });
    }

    function go(number) {
      if (!paper || signal.aborted) return;
      page = study().pageNumber(paper, number);
      window.shufendanTray?.remember(readingTarget(), paper.title);
      counter.textContent = `${page} / ${paper.pages.length}`;
      prev.disabled = page <= 1;
      next.disabled = page >= paper.pages.length;
      status.textContent = '';
      readPage();
      repaint();
      void study().put('reading', { id: paper.id, page }).catch(error => { if (!signal.aborted) status.textContent = error.message; });
    }

    async function open(item, specifiedPage) {
      if (!item || signal.aborted) return;
      const change = ++generation;
      let bookmark;
      try { bookmark = specifiedPage ? null : await study().get('reading', item.id); }
      catch (error) { if (!signal.aborted) status.textContent = error.message; }
      if (signal.aborted || change !== generation) return;
      paper = item;
      showOriginal = true;
      chooser.value = item.id;
      q('.compact-doc-actions').hidden = false;
      try { localStorage.setItem(recentKey, item.id); } catch {}
      go(specifiedPage || bookmark?.page || 1);
    }

    function updateChooser() {
      const placeholder = new Option('选择讲义', '', false, true);
      placeholder.disabled = true;
      chooser.replaceChildren(placeholder, ...papers.map(item => new Option(item.title, item.id)));
      chooser.disabled = !papers.length;
    }

    importButton.addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      input.disabled = importButton.disabled = true;
      status.textContent = '正在打开讲义…';
      try {
        const imported = await study().importPaper(file, (number, total) => {
          if (!signal.aborted) status.textContent = `正在读取第 ${number} / ${total} 页…`;
        });
        if (signal.aborted) return;
        papers.unshift(imported);
        updateChooser();
        await open(imported, 1);
        status.textContent = '讲义已保存到当前浏览器。';
      } catch (error) { if (!signal.aborted) status.textContent = error.message; }
      finally { input.value = ''; input.disabled = importButton.disabled = false; }
    });
    chooser.addEventListener('change', () => void open(papers.find(item => item.id === chooser.value)));
    prev.addEventListener('click', () => go(page - 1));
    next.addEventListener('click', () => go(page + 1));
    original.addEventListener('click', () => { showOriginal = !showOriginal; repaint(); });
    retry.addEventListener('click', readPage);
    document.addEventListener('selectionchange', () => {
      const selected = window.getSelection();
      if (signal.aborted || showOriginal || !blocks?.length || !selected?.rangeCount || selected.isCollapsed ||
          !doc.contains(selected.anchorNode) || !doc.contains(selected.focusNode)) return;
      selectExcerpt(selectedLectureText(selected));
    }, { signal });
    quoteButton.addEventListener('click', () => {
      if (!selection || quoteButton.disabled) return;
      const title = study().sourcePage(paper, page);
      const token = `p.${page}`;
      const href = '#ai/reading/' + study().pdfKey(paper.id, page);
      if (reader.insertQuote(`${title}\n${selection}`) === false) return;
      cited = { title: '针对讲义提问', label: '已引用 ' + title, text: `[${token}] ${title}\n${selection}`, sources: [{ token, href, label: title }] };
      clearQuote.hidden = false;
      reader.changed();
    });
    clearQuote.addEventListener('click', () => {
      cited = undefined;
      clearQuote.hidden = true;
      reader.changed();
      reader.insertQuote('');
    });
    study().all('papers').then(items => {
      if (signal.aborted) return;
      papers = [...items, ...papers.filter(paper => !items.some(item => item.id === paper.id))].sort((a, b) => b.added - a.added);
      updateChooser();
      if (paper) { chooser.value = paper.id; return; }
      const [id, specifiedPage] = key.split('~');
      let recent;
      try { recent = localStorage.getItem(recentKey); } catch {}
      return open(papers.find(item => item.id === (id || recent)) || papers[0], specifiedPage);
    }).catch(error => { if (!signal.aborted) status.textContent = error.message; });
    return readingTarget;
  }

  window.danShufenCompact = { mount };
})();
