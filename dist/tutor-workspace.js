(() => {
  const study = window.shufendanStudy;
  const sourceHref = (id, page) => '#ai/reading/' + study.pdfKey(id, page);
  let activeSelection;

  function unmount() { activeSelection?.abort(); }

  function make(tag, text, attributes = {}) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  async function mountReader(root, key, chat) {
    const [id, specifiedPage] = key.split('~');
    const [paper, bookmark] = await Promise.all([study.get('papers', id), study.get('reading', id)]);
    if (!root.isConnected) return;
    if (!paper) {
      root.append(make('p', '这份讲义已无法打开。'), make('a', '返回讲义', { href: '#ai/library', class: 'btn' }));
      return;
    }
    root.innerHTML = `<div class="tutor-reader">
      <section class="card tutor-reader-paper" aria-label="讲义阅读器">
        <header class="tutor-reader-header"><div><a href="#ai/library">← 返回讲义</a><h2></h2></div></header>
        <form class="tutor-page-picker tutor-reader-pages"><button type="button" data-page="-1" class="btn btn-subtle">上一页</button>
          <label>第 <input type="number" min="1" step="1" aria-label="阅读页码" required> 页</label><span class="meta"></span>
          <button class="btn btn-quiet" type="submit">跳页</button><button type="button" data-page="1" class="btn btn-subtle">下一页</button>
        </form>
        <div class="tutor-reader-actions actions">
          <button type="button" data-reader-view="original" class="btn btn-subtle">PDF 原页</button>
          <button type="button" data-reader-view="text" class="btn btn-subtle">可选文字</button>
          <button type="button" data-reader-quote class="btn btn-quiet" disabled>引用所选文字</button>
          <button type="button" data-reader-save class="btn btn-quiet" disabled>收藏选段</button>
        </div>
        <p class="tutor-reader-feedback meta" role="status"></p>
        <div class="tutor-reader-content"></div>
      </section>
      <div class="tutor-reader-chat"></div>
    </div>`;
    const section = root.querySelector('.tutor-reader-paper');
    section.querySelector('h2').textContent = paper.title;
    const form = section.querySelector('form');
    const input = form.querySelector('input');
    const body = section.querySelector('.tutor-reader-content');
    const feedback = section.querySelector('.tutor-reader-feedback');
    const original = section.querySelector('[data-reader-view="original"]');
    const text = section.querySelector('[data-reader-view="text"]');
    const quote = section.querySelector('[data-reader-quote]');
    const save = section.querySelector('[data-reader-save]');
    const pages = paper.pages.length;
    input.max = pages;
    form.querySelector('span').textContent = `共 ${pages} 页`;
    let page = study.pageNumber(paper, specifiedPage || bookmark?.page);
    let format = 'original';
    let selection = '';
    let quoted = '';

    const reader = {
      key: 'reader/' + paper.id,
      title: paper.title,
      reference() {
        const marker = `p.${page}`;
        const title = study.sourcePage(paper, page);
        const excerpt = paper.pages[page - 1];
        const cite = { token: marker, href: sourceHref(paper.id, page), label: title };
        const lead = quoted ? `已选段落\n${quoted}\n\n` : '';
        return {
          title: `讲义答疑 · 第 ${page} 页`, text: excerpt ? `[${marker}] ${title}\n${lead}${excerpt.slice(0, 4500 - lead.length)}` : '',
          sources: excerpt ? [cite] : [], links: [],
          label: quoted ? `引用第 ${page} 页选段` : excerpt ? `随问题发送第 ${page} 页文字` : `第 ${page} 页可预览，可手动输入题面`,
          drillHref: excerpt ? '#ai/drills/pdf~' + study.pdfKey(paper.id, page) : ''
        };
      },
      openSource(href) {
        if (!href.startsWith('#ai/reading/' + id + '~')) return false;
        go(href.split('~')[1]);
        section.scrollIntoView({ block: 'nearest' });
        return true;
      }
    };

    function paintPaper() {
      selection = '';
      quote.disabled = save.disabled = true;
      original.disabled = false;
      original.setAttribute('aria-pressed', String(format === 'original'));
      text.setAttribute('aria-pressed', String(format === 'text'));
      if (format === 'original') {
        const canvasPanel = make('div', '', { class: 'tutor-original' });
        body.replaceChildren(canvasPanel);
        void study.showOriginal(paper, page, canvasPanel, original);
        return;
      }
      const excerpt = paper.pages[page - 1];
      body.replaceChildren(make('div', excerpt || '此页没有可提取的文字。可以切回 PDF 原页。', { class: 'tutor-reader-text', tabindex: '0' }));
    }

    function go(number) {
      page = study.pageNumber(paper, number);
      input.value = page;
      form.querySelector('[data-page="-1"]').disabled = page <= 1;
      form.querySelector('[data-page="1"]').disabled = page >= pages;
      quoted = '';
      feedback.textContent = '';
      history.replaceState(null, '', sourceHref(paper.id, page));
      void study.put('reading', { id, page }).catch(error => { if (root.isConnected) feedback.textContent = error.message; });
      paintPaper();
      reader.changed?.();
    }

    function selectText() {
      const picked = window.getSelection();
      if (format !== 'text' || !picked?.anchorNode || !body.contains(picked.anchorNode) || !body.contains(picked.focusNode)) return;
      selection = picked.toString().trim().slice(0, 900);
      quote.disabled = save.disabled = !selection;
    }

    form.addEventListener('submit', event => { event.preventDefault(); go(input.value); });
    form.addEventListener('click', event => { if (event.target.dataset.page) go(page + Number(event.target.dataset.page)); });
    original.addEventListener('click', () => { format = 'original'; paintPaper(); });
    text.addEventListener('click', () => { format = 'text'; paintPaper(); });
    body.addEventListener('pointerup', selectText);
    body.addEventListener('keyup', selectText);
    activeSelection = new AbortController();
    document.addEventListener('selectionchange', selectText, { signal: activeSelection.signal });
    quote.addEventListener('click', () => {
      quoted = selection;
      feedback.textContent = `已引用第 ${page} 页选段，可以继续提问。`;
      reader.changed?.();
      reader.focusQuestion?.();
    });
    save.addEventListener('click', async () => {
      try {
        await study.saveNote({ title: study.sourcePage(paper, page), body: selection, href: sourceHref(id, page) });
        feedback.textContent = '已保存到学习笔记。';
      } catch (error) { feedback.textContent = error.message; }
    });
    go(page);
    chat(root.querySelector('.tutor-reader-chat'), reader);
  }

  function terms(query) {
    const compact = query.toLowerCase().normalize('NFKC').replace(/\s*([\p{Script=Han}])\s*/gu, '$1');
    const words = compact.match(/[\p{Script=Latin}\p{Script=Greek}0-9]+/gu) || [];
    for (const phrase of compact.match(/\p{Script=Han}+/gu) || []) {
      if (phrase.length === 1) words.push(phrase);
      for (let i = 0; i < phrase.length - 1; i++) words.push(phrase.slice(i, i + 2));
    }
    return [...new Set(words)].slice(0, 60);
  }

  function rankedPages(papers, query) {
    const words = terms(query);
    if (!words.length) return [];
    const trim = value => value.toLowerCase().normalize('NFKC').replace(/(\p{Script=Han})\s+(?=\p{Script=Han})/gu, '$1');
    return papers.flatMap(paper => paper.pages.flatMap((excerpt, index) => {
      if (!excerpt.trim()) return [];
      const normalized = trim(excerpt);
      const title = trim(paper.title);
      let score = 0;
      let position = 0;
      for (const word of words) {
        const found = normalized.indexOf(word);
        if (found >= 0) {
          if (!score) position = found;
          score += word.length > 1 ? 2 : 1;
        }
        if (title.includes(word)) score += 0.5;
      }
      if (!score) return [];
      const start = Math.max(0, position - 220);
      return [{ paper, page: index + 1, score, excerpt: excerpt.slice(start, start + 1100) }];
    })).sort((a, b) => b.score - a.score).slice(0, 4);
  }

  async function mountKnowledge(root, selectedId, chat) {
    const [papers, stored] = await Promise.all([study.all('papers'), study.all('collections')]);
    if (!root.isConnected) return;
    const collections = [{ id: '', title: '全部讲义', paperIds: papers.map(paper => paper.id) }, ...stored];
    const selected = collections.find(collection => collection.id === selectedId) || collections[0];
    const sources = papers.filter(paper => selected.paperIds.includes(paper.id));
    root.innerHTML = `<div class="tutor-knowledge">
      <section class="card tutor-knowledge-library"><h2>知识库</h2><div class="tutor-paper-list"></div>
        <details class="tutor-note-editor"><summary>新建知识库</summary><form>
          <label>名称<input name="title" required maxlength="70"></label><fieldset><legend>选择讲义</legend></fieldset>
          <div class="actions"><button class="btn" type="submit">创建知识库</button></div></form></details>
        <a class="btn btn-quiet" href="#ai/library">管理 PDF 讲义</a><p class="tutor-status" role="status"></p>
      </section>
      <div class="tutor-knowledge-main"><section class="card tutor-knowledge-search"><h2></h2><form><label>检索讲义<input name="query" required maxlength="150" placeholder="例如 数列极限的定义"></label><button type="submit" class="btn btn-subtle">检索</button></form><div class="tutor-knowledge-results"></div></section>
        <div class="tutor-knowledge-chat"></div></div>
    </div>`;
    const list = root.querySelector('.tutor-paper-list');
    for (const collection of collections) {
      const name = collection.title === '全部讲义' ? collection.title : `${collection.title}（${collection.paperIds.filter(id => papers.some(p => p.id === id)).length} 份）`;
      const item = make('a', name, { href: '#ai/knowledge' + (collection.id ? '/' + collection.id : '') });
      if (collection.id === selected.id) item.setAttribute('aria-current', 'true');
      list.append(item);
    }
    const create = root.querySelector('.tutor-note-editor form');
    const fields = create.querySelector('fieldset');
    if (!papers.length) fields.append(make('p', '请先导入一份 PDF 讲义。'));
    for (const paper of papers) {
      const label = make('label', '', { class: 'tutor-check-label' });
      label.append(make('input', '', { type: 'checkbox', name: 'paper', value: paper.id }), make('span', paper.title));
      fields.append(label);
    }
    const status = root.querySelector('.tutor-status');
    create.addEventListener('submit', async event => {
      event.preventDefault();
      const title = create.elements.title.value.trim();
      const paperIds = new FormData(create).getAll('paper');
      if (!title || !paperIds.length) { status.textContent = '请输入名称并选择讲义。'; return; }
      try {
        const id = crypto.randomUUID();
        await study.put('collections', { id, title, paperIds });
        if (root.isConnected) location.hash = 'ai/knowledge/' + id;
      } catch (error) { status.textContent = error.message; }
    });
    if (selected.id) {
      const remove = make('button', '移除当前知识库', { type: 'button', class: 'btn btn-quiet' });
      remove.addEventListener('click', async () => {
        if (!confirm('移除这个知识库分组？讲义仍在 PDF 讲义里。')) return;
        try {
          await study.remove('collections', selected.id);
          if (root.isConnected) location.hash = 'ai/knowledge';
        } catch (error) { status.textContent = error.message; }
      });
      status.before(remove);
    }
    const search = root.querySelector('.tutor-knowledge-search');
    search.querySelector('h2').textContent = selected.title;
    const searchForm = search.querySelector('form');
    const results = root.querySelector('.tutor-knowledge-results');
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      const matches = rankedPages(sources, searchForm.elements.query.value);
      results.replaceChildren();
      if (!matches.length) results.append(make('p', '没有匹配的页码。可换一个具体的知识点。', { class: 'meta' }));
      for (const match of matches) {
        const item = make('div', '', { class: 'tutor-knowledge-hit' });
        item.append(make('a', study.sourcePage(match.paper, match.page), { href: sourceHref(match.paper.id, match.page) }),
          make('p', match.excerpt.slice(0, 200), { class: 'meta' }));
        results.append(item);
      }
    });
    if (!sources.length) results.append(make('p', '请在「PDF 讲义」添加带可选文字的资料。', { class: 'meta' }));
    chat(root.querySelector('.tutor-knowledge-chat'), {
      key: 'kb/' + (selected.id || 'all'), title: selected.title,
      reference(question = '') {
        const matches = rankedPages(sources, question);
        const references = matches.map((match, index) => ({ token: `K${index + 1}`, href: sourceHref(match.paper.id, match.page), label: study.sourcePage(match.paper, match.page) }));
        return {
          title: selected.title, label: `在「${selected.title}」检索后答疑`, sources: references, links: [],
          empty: question && !matches.length ? '当前知识库没有找到相关页码，请换一个关键词或选择其他讲义。' : '',
          text: matches.map((match, i) => `[${references[i].token}] ${references[i].label}\n${match.excerpt}`).join('\n\n')
        };
      }
    });
  }

  async function mountPaths(root, pathId, course, requestReply) {
    const byId = new Map(course.map(lesson => [lesson.id, lesson]));
    const [stored, attempts] = await Promise.all([study.all('paths'), study.all('attempts')]);
    if (!root.isConnected) return;
    root.innerHTML = `<section class="card tutor-study-card"><div class="tutor-practice-heading"><h2>掌握路径</h2><a class="btn btn-quiet" href="#ai/paths">路径列表</a></div>
      <p class="tutor-status" role="status"></p><div class="tutor-path-content"></div></section>`;
    const status = root.querySelector('.tutor-status');
    const panel = root.querySelector('.tutor-path-content');
    const current = stored.find(path => path.id === pathId);
    if (current) {
      panel.append(make('h3', current.goal));
      const list = make('ol', '', { class: 'tutor-path-list' });
      for (const step of current.steps) {
        const lesson = byId.get(step.id);
        if (!lesson) continue;
        const item = make('li');
        const chunk = current.evidence?.[step.id];
        item.append(make('h4', lesson.title), make('p', step.objective),
          make('p', `${lesson.learned ? '课程已学' : '待学课程'} · 选择题答对 ${lesson.correct} 道 · 书面题已自评 ${lesson.selfChecked} 道`, { class: 'meta' }));
        const assessed = attempts.filter(attempt => attempt.lessonId === step.id);
        if (assessed.length) {
          const correct = assessed.filter(attempt => attempt.verdict === 'correct').length;
          item.append(make('p', `AI 批改通过 ${correct} 道 · 待订正 ${assessed.length - correct} 道`, { class: 'meta' }));
        }
        const links = make('div', '', { class: 'actions' });
        links.append(make('a', '回看知识点', { href: '#lesson/' + step.id, class: 'btn btn-subtle' }),
          make('a', '练习与自评', { href: '#practice/' + lesson.chapter + '/' + step.id, class: 'btn btn-quiet' }),
          make('a', '问蛋淑芬', { href: '#ai/lesson/' + step.id, class: 'btn btn-quiet' }),
          make('a', '复习记忆卡', { href: '#flashcards/lesson/' + step.id, class: 'btn btn-quiet' }));
        item.append(links);
        const evidence = make('details', '', { class: 'tutor-note-editor' });
        const label = make('summary', chunk ? '已保存自评' : '记录我的掌握情况');
        const form = make('form');
        const wrapper = make('label', '用自己的话写下关键条件或方法');
        const text = make('textarea', '', { maxlength: '1800', rows: '3', required: '' });
        text.value = chunk || '';
        wrapper.append(text);
        form.append(wrapper, make('button', '保存自评', { type: 'submit', class: 'btn btn-subtle' }));
        form.addEventListener('submit', async event => {
          event.preventDefault();
          const explanation = text.value.trim();
          if (!explanation) return;
          try {
            const latest = await study.update('paths', current.id, saved => saved && ({ ...saved, evidence: { ...saved.evidence, [step.id]: explanation } }));
            if (!latest) throw new Error('这条学习路径已经移除。');
            label.textContent = '已保存自评';
            status.textContent = '自评已保存。';
          } catch (error) { status.textContent = error.message; }
        });
        evidence.append(label, form);
        item.append(evidence);
        list.append(item);
      }
      panel.append(list);
      return;
    }

    for (const path of stored.sort((a,b) => b.created-a.created)) {
      const row = make('div', '', { class: 'tutor-review-row' });
      row.append(make('a', path.goal, { href: '#ai/paths/' + path.id }), make('span', `${path.steps.length} 个知识点`, { class: 'meta' }));
      panel.append(row);
    }
    const editor = make('section', '', { class: 'tutor-path-create' });
    editor.innerHTML = `<h3>新建掌握路径</h3><form><label>学习目标<input name="goal" maxlength="180" required placeholder="例如 能用 ε–N 定义证明数列极限"></label>
      <div class="actions"><button type="submit" class="btn">请蛋淑芬拟提纲</button><button type="button" class="btn btn-quiet" data-pick-topics>手动选择知识点</button></div></form>
      <form class="tutor-path-draft" hidden><div class="tutor-path-steps"></div><button type="submit" class="btn">保存路径</button></form>`;
    panel.append(editor);
    const form = editor.querySelector('form');
    const draft = editor.querySelector('.tutor-path-draft');
    const steps = draft.querySelector('.tutor-path-steps');
    const goal = form.elements.goal;
    let draftGoal = '';
    let draftSteps = [];

    function openDraft(target, candidates, generated) {
      draftGoal = target;
      draftSteps = candidates;
      steps.replaceChildren(make('h4', generated ? '提纲草稿' : '选择知识点'));
      for (const candidate of candidates) {
        const label = make('label', '', { class: 'tutor-check-label' });
        const check = make('input', '', { type: 'checkbox', name: 'lesson', value: candidate.id });
        check.checked = generated;
        label.append(check, make('span', byId.get(candidate.id).title + ' · ' + candidate.objective));
        steps.append(label);
      }
      draft.hidden = false;
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const target = goal.value.trim();
      if (!target) return;
      const button = form.querySelector('[type=submit]');
      button.disabled = true;
      status.textContent = '正在从课程目录选择知识点…';
      draft.hidden = true;
      let raw = '';
      try {
        await requestReply({ threadId: crypto.randomUUID(), mode: 'path',
          context: course.map(item => `${item.id} · 第 ${item.chapter} 章 · ${item.title}`).join('\n'),
          messages:[{role:'user',content:target}] }, undefined, chunk => { raw += chunk; });
        const message = '模型没有返回与课程目录匹配的提纲，可重试或手动选择。';
        const result = study.parseModelJSON(raw, message);
        if (!Array.isArray(result?.steps) || result.steps.length < 2 || result.steps.length > 8 || new Set(result.steps.map(step => step?.id)).size !== result.steps.length ||
            result.steps.some(step => !byId.has(step?.id) || typeof step.objective !== 'string' || !step.objective.trim() || step.objective.length > 160)) throw new Error(message);
        openDraft(target, result.steps.map(({id, objective}) => ({id, objective})), true);
        status.textContent = '确认需要保留的知识点，再保存路径。';
      } catch (error) { status.textContent = error.status === 428 ? '请先到「对话」连接模型，也可以手动选择知识点。' : error.message; }
      finally { button.disabled = false; }
    });
    form.querySelector('[data-pick-topics]').addEventListener('click', () => {
      if (!goal.reportValidity() || !goal.value.trim()) return;
      openDraft(goal.value.trim(), course.map(item => ({ id:item.id, objective:'学习并完成对应练习' })), false);
    });
    draft.addEventListener('submit', async event => {
      event.preventDefault();
      const chosen = new Set(new FormData(draft).getAll('lesson'));
      if (!chosen.size) { status.textContent = '请至少选择一个知识点。'; return; }
      try {
        const id = crypto.randomUUID();
        await study.put('paths', { id, goal:draftGoal, steps:draftSteps.filter(step=>chosen.has(step.id)), evidence:{}, created:Date.now() });
        if (root.isConnected) location.hash = 'ai/paths/' + id;
      } catch (error) { status.textContent = error.message; }
    });
  }

  window.shufendanWorkspace = { mountReader, mountKnowledge, mountPaths, unmount };
})();
