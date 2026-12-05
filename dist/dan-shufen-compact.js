(() => {
  let listeners;
  const icons = {
    chat: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5h-9l2-3a8.5 8.5 0 1 1 15.5-5.5z',
    book: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14',
    knowledge: 'M20 5c0 1.7-3.6 3-8 3S4 6.7 4 5s3.6-3 8-3 8 1.3 8 3zm0 0v14c0 1.7-3.6 3-8 3s-8-1.3-8-3V5m16 7c0 1.7-3.6 3-8 3s-8-1.3-8-3',
    history: 'M3 12a9 9 0 1 1 3 7m-3-7V5m0 7h7m2-5v6l4 2',
    progress: 'M4 4v16h16M9 16v-4m5 4V8m5 8V5',
    settings: 'M4 6h16M4 12h16M4 18h16M8 3v6m7 0v6m-5 0v6',
    newChat: 'M12 5v14M5 12h14',
  };
  const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
  const recentKey = 'shufendan-compact-recent-paper';
  const study = () => window.shufendanStudy;
  const query = (root, selector) => root.querySelector(selector);

  function mount(root, type, detail, getContext) {
    listeners?.abort();
    listeners = new AbortController();
    const { signal } = listeners;
    const reading = ['reading', 'reader', 'library'].includes(type);
    const knowledge = type === 'knowledge';
    root.innerHTML = `<header class="compact-head">
      <div class="compact-brand"><img alt="" src="dan-shufen-mascot.svg" width="44" height="44"><strong>蛋淑芬</strong></div>
      <nav class="compact-tabs" aria-label="蛋淑芬功能">
        <a href="#ai" data-compact-question${reading || knowledge ? '' : ' aria-current="page"'}>${svg('chat')}问答</a>
        <a href="#ai/reading"${reading ? ' aria-current="page"' : ''}>${svg('book')}读讲义</a>
        <a href="#ai/knowledge"${knowledge ? ' aria-current="page"' : ''}>${svg('knowledge')}知识库</a>
      </nav>
      <div class="compact-tools">
        ${reading ? '' : `<button class="btn btn-quiet" type="button" data-compact-new aria-label="新对话" title="新对话">${svg('newChat')}</button>`}
        <button class="btn btn-quiet" type="button" data-compact-history aria-label="对话记录">${svg('history')}<span>对话记录</span></button>
        ${reading ? '' : `<button class="btn btn-quiet" type="button" data-compact-progress aria-label="学习进度" title="学习进度">${svg('progress')}</button>`}
        <button class="btn btn-quiet" type="button" data-compact-settings aria-label="模型设置" title="模型设置">${svg('settings')}</button>
      </div>
    </header><div class="compact-body"></div>`;
    const controls = {
      question: query(root, '[data-compact-question]'),
      newChat: query(root, '[data-compact-new]'),
      history: query(root, '[data-compact-history]'),
      progress: query(root, '[data-compact-progress]'),
      settings: query(root, '[data-compact-settings]'),
    };
    const body = query(root, '.compact-body');
    if (reading) mountReader(body, detail, getContext, controls, signal);
    else {
      body.classList.add('compact-native-question');
      window.danShufenWorkspace.mount(body, type, detail, getContext, { compact: true, controls });
    }
  }

  function mountReader(root, key = '', getContext, controls, signal) {
    root.innerHTML = `<section class="compact-reading" aria-label="读讲义">
      <header class="compact-reading-head"><div><h2>读讲义</h2><p>在 PDF 原页选中文字，就能引用到问题里。</p></div>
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
        <div class="compact-doc-actions" hidden><button class="btn btn-quiet" type="button" data-original aria-pressed="false">PDF 原页</button></div>
        <div class="compact-paper" tabindex="0">导入一份 PDF 开始阅读。之前导入的讲义会显示在这里。</div>
      </article><aside class="compact-reading-aside">
        <blockquote class="compact-quote"><strong>选中的内容</strong><p>从讲义中选一段文字。</p></blockquote>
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
    const quote = q('.compact-quote p');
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
    signal.addEventListener('abort', () => pageRender?.abort(), { once: true });
    const reader = {
      key: 'reader/compact',
      title: '讲义答疑',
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
      quote.textContent = '从讲义中选一段文字。';
      quoteButton.disabled = true;
    }

    function repaint() {
      if (!paper || signal.aborted) return;
      pageRender?.abort();
      clearSelection();
      const text = paper.pages[page - 1]?.trim();
      const renderOriginal = showOriginal || !text;
      original.setAttribute('aria-pressed', String(renderOriginal));
      original.disabled = !text;
      original.textContent = renderOriginal ? '切换到纯文字' : '返回 PDF 原页';
      if (!text) original.textContent = 'PDF 原页';
      doc.toggleAttribute('data-pdf-original', renderOriginal);
      if (renderOriginal) {
        pageRender = new AbortController();
        const { signal: renderSignal } = pageRender;
        const canvas = document.createElement('div');
        canvas.className = 'tutor-original';
        doc.replaceChildren(canvas);
        void study().showOriginal(paper, page, canvas, undefined, { selectable: true, signal: renderSignal })
          .then(canSelect => {
            if (!renderSignal.aborted && !canSelect) quote.textContent = text
              ? '这页原图无法选中文字。可以切换为纯文字再引用。'
              : '这页没有可选文字。可以阅读原页并手动输入问题。';
          });
      } else doc.textContent = text;
      doc.scrollTop = 0;
    }

    function go(number) {
      if (!paper || signal.aborted) return;
      page = study().pageNumber(paper, number);
      counter.textContent = `${page} / ${paper.pages.length}`;
      prev.disabled = page <= 1;
      next.disabled = page >= paper.pages.length;
      status.textContent = '';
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
    document.addEventListener('selectionchange', () => {
      const selected = window.getSelection();
      if (signal.aborted || !paper || !selected?.anchorNode || !doc.contains(selected.anchorNode) || !doc.contains(selected.focusNode)) return;
      const excerpt = selected.toString().trim().slice(0, 900);
      if (!excerpt) return;
      selection = excerpt;
      quote.textContent = excerpt;
      quoteButton.disabled = false;
    }, { signal });
    quoteButton.addEventListener('click', () => {
      if (!selection) return;
      const title = study().sourcePage(paper, page);
      const token = `p.${page}`;
      const href = '#ai/reading/' + study().pdfKey(paper.id, page);
      cited = { title: '针对讲义提问', label: '已引用 ' + title, text: `[${token}] ${title}\n${selection}`, sources: [{ token, href, label: title }] };
      clearQuote.hidden = false;
      reader.changed();
      reader.insertQuote(selection);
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
  }

  window.danShufenCompact = { mount, unmount: () => listeners?.abort() };
})();
