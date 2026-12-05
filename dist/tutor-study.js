(() => {
  const maxFileSize = 20 * 1024 * 1024;
  const maxPages = 120;
  const pageTextLimit = 4800;
  const vendor = new URL('vendor/pdfjs/', location.href);
  let database;
  let pdfLibrary;

  function db() {
    if (!database) {
      database = new Promise((resolve, reject) => {
        const request = indexedDB.open('shufendan-study-v1', 2);
        let blocked = false;
        request.onupgradeneeded = () => {
          for (const name of ['papers', 'files', 'drills', 'notes', 'reading', 'collections', 'attempts', 'paths']) {
            if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, { keyPath: 'id' });
          }
        };
        request.onblocked = () => {
          blocked = true;
          reject(new Error('请关闭仍打开旧版淑芬旦的标签页，再刷新以升级学习资料库。'));
        };
        request.onsuccess = () => {
          const connection = request.result;
          if (blocked) { connection.close(); return; }
          connection.onversionchange = () => { connection.close(); database = null; };
          resolve(connection);
        };
        request.onerror = () => reject(new Error('浏览器无法打开本地学习资料库。'));
      }).catch(error => { database = null; throw error; });
    }
    return database;
  }

  async function access(stores, mode, operation) {
    const connection = await db();
    return new Promise((resolve, reject) => {
      const transaction = connection.transaction(stores, mode);
      transaction.onabort = () => reject(new Error('浏览器无法保存或读取资料，请检查可用存储空间。'));
      const request = operation(transaction);
      transaction.oncomplete = () => resolve(request?.result);
    });
  }

  const get = (store, key) => access(store, 'readonly', tx => tx.objectStore(store).get(key));
  const all = store => access(store, 'readonly', tx => tx.objectStore(store).getAll());
  const put = (store, record) => access(store, 'readwrite', tx => tx.objectStore(store).put(record));
  const remove = (store, key) => access(store, 'readwrite', tx => tx.objectStore(store).delete(key));

  async function update(store, key, change) {
    let value;
    await access(store, 'readwrite', tx => {
      const records = tx.objectStore(store);
      const request = records.get(key);
      request.onsuccess = () => {
        value = change(request.result);
        if (value) records.put(value);
      };
    });
    return value;
  }

  function button(label, action) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'btn btn-subtle';
    element.textContent = label;
    element.addEventListener('click', action);
    return element;
  }

  function link(label, href) {
    const element = document.createElement('a');
    element.href = href;
    element.textContent = label;
    return element;
  }

  function details(label, content) {
    const element = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = label;
    const paragraph = document.createElement('p');
    paragraph.className = 'tutor-multiline';
    paragraph.textContent = content;
    element.append(summary, paragraph);
    return element;
  }

  function pdfKey(id, page) { return `${id}~${page}`; }

  function sourcePage(paper, page) { return `${paper.title} · 第 ${page} 页`; }

  function pageNumber(paper, candidate) {
    const page = Number(candidate);
    return Number.isInteger(page) ? Math.max(1, Math.min(page, paper.pages.length)) : 1;
  }

  async function context(key = '') {
    const [id, candidate] = key.split('~');
    const paper = await get('papers', id);
    if (!paper) return null;
    const page = pageNumber(paper, candidate);
    const title = sourcePage(paper, page);
    const text = paper.pages[page - 1]?.trim();
    if (!text) return null;
    return { title, text: `[p.${page}] ${title}\n\n${text.slice(0, pageTextLimit)}`,
      sources: [{ token: `p.${page}`, href: '#ai/reading/' + pdfKey(id, page), label: title }],
      links: [{ href: '#ai/library/' + pdfKey(id, page), label: '回到讲义第 ' + page + ' 页' }] };
  }

  function loadPdfLibrary() {
    if (!pdfLibrary) {
      pdfLibrary = import(new URL('build/pdf.min.mjs', vendor)).then(pdf => {
        pdf.GlobalWorkerOptions.workerSrc = new URL('build/pdf.worker.min.mjs', vendor).href;
        return pdf;
      }).catch(() => { pdfLibrary = null; throw new Error('无法加载本地 PDF 阅读组件，请重新启动淑芬旦。'); });
    }
    return pdfLibrary;
  }

  async function openPdf(file) {
    const pdf = await loadPdfLibrary();
    return pdf.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      cMapUrl: new URL('cmaps/', vendor).href,
      standardFontDataUrl: new URL('standard_fonts/', vendor).href,
      useWasm: false, isEvalSupported: false, maxImageSize: 12_000_000
    });
  }

  async function importPaper(file, applyProgress) {
    if (!/\.pdf$/i.test(file.name)) throw new Error('请选择一个 PDF 文件。');
    if (file.size > maxFileSize) throw new Error('请选择 20 MB 以内的 PDF。');
    const task = await openPdf(file);
    try {
      const pdf = await task.promise;
      if (pdf.numPages > maxPages) throw new Error('这份 PDF 超过 120 页，请先拆出要学习的部分。');
      const pages = [];
      for (let number = 1; number <= pdf.numPages; number++) {
        applyProgress(number, pdf.numPages);
        const page = await pdf.getPage(number);
        const content = await page.getTextContent();
        const text = content.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('');
        pages.push(text.replace(/[\t ]+/g, ' ').replace(/ *\n */g, '\n').trim().slice(0, 18000));
        page.cleanup();
      }
      const id = crypto.randomUUID();
      const paper = { id, title: file.name.slice(0, 150), pages, added: Date.now() };
      await access(['papers', 'files'], 'readwrite', tx => {
        tx.objectStore('papers').put(paper);
        tx.objectStore('files').put({ id, file });
      });
      return paper;
    } catch (error) {
      if (error.name === 'PasswordException') throw new Error('这份 PDF 有密码，请先导出可读取的副本。');
      if (error.name === 'InvalidPDFException') throw new Error('这份 PDF 无法读取，请检查文件是否完整。');
      throw error;
    } finally { await task.destroy(); }
  }

  function makeSelectablePage(panel, canvas, viewport, signal) {
    const page = document.createElement('div');
    page.className = 'tutor-pdf-page';
    page.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
    const surface = document.createElement('div');
    surface.className = 'tutor-pdf-surface';
    surface.style.width = `${viewport.width}px`;
    surface.style.height = `${viewport.height}px`;
    surface.style.setProperty('--total-scale-factor', viewport.scale * (viewport.userUnit ?? 1));
    const layer = document.createElement('div');
    layer.className = 'tutor-pdf-text';
    surface.append(canvas, layer);
    page.append(surface);
    panel.replaceChildren(page);
    const fit = width => surface.style.setProperty('--pdf-fit', width / viewport.width);
    fit(page.clientWidth);
    const observer = new ResizeObserver(([entry]) => {
      if (page.isConnected) fit(entry.contentRect.width);
      else observer.disconnect();
    });
    observer.observe(page);
    signal?.addEventListener('abort', () => observer.disconnect(), { once: true });
    return layer;
  }

  async function showOriginal(paper, page, panel, control, { selectable = false, signal } = {}) {
    if (signal?.aborted) return false;
    if (control) control.disabled = true;
    panel.hidden = false;
    panel.textContent = '正在读取原页…';
    let task, rendering, textLayer;
    const cancel = () => {
      rendering?.cancel();
      textLayer?.cancel();
    };
    signal?.addEventListener('abort', cancel, { once: true });
    try {
      const record = await get('files', paper.id);
      if (signal?.aborted) return false;
      if (!record) throw new Error('原 PDF 已删除。');
      task = await openPdf(record.file);
      if (signal?.aborted) return false;
      const pdf = await task.promise;
      const original = await pdf.getPage(page);
      if (signal?.aborted) return false;
      const base = original.getViewport({ scale: 1 });
      const viewport = original.getViewport({ scale: Math.min(1.8, 1350 / Math.max(base.width, base.height)) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.setAttribute('aria-label', sourcePage(paper, page));
      rendering = original.render({ canvas, canvasContext: canvas.getContext('2d'), viewport });
      await rendering.promise;
      rendering = null;
      if (signal?.aborted) return false;
      if (!selectable) {
        panel.replaceChildren(canvas);
        return false;
      }

      const layer = makeSelectablePage(panel, canvas, viewport, signal);
      try {
        const pdfjs = await loadPdfLibrary();
        if (signal?.aborted) return false;
        textLayer = new pdfjs.TextLayer({
          textContentSource: original.streamTextContent({ includeMarkedContent: true }),
          container: layer, viewport,
        });
        await textLayer.render();
        const hasText = Boolean(layer.textContent.trim());
        if (hasText) canvas.setAttribute('aria-hidden', 'true');
        return hasText;
      } catch {
        layer.remove();
        return false;
      }
    } catch {
      if (!signal?.aborted) panel.textContent = '这一页的图像无法显示。可以查看原 PDF 或阅读本页提取的文字。';
      return false;
    } finally {
      signal?.removeEventListener('abort', cancel);
      if (task) await task.destroy().catch(() => {});
      if (control) control.disabled = false;
    }
  }

  async function mountLibrary(root, key = '') {
    root.innerHTML = `<div class="tutor-library">
      <div class="card tutor-library-list"><h2>本机 PDF 讲义</h2>
      <label class="tutor-file-picker">导入 PDF<input type="file" accept=".pdf,application/pdf" disabled></label>
      <p class="meta">单份最多 20 MB、120 页。文件保存在当前浏览器。</p>
      <p class="tutor-status" role="status"></p><div class="tutor-paper-list"></div></div>
      <div class="card tutor-paper-detail"><p class="meta">打开一份讲义，选择要问的页码。</p></div>
    </div>`;
    const picker = root.querySelector('input[type=file]');
    const status = root.querySelector('.tutor-status');
    const list = root.querySelector('.tutor-paper-list');
    const detail = root.querySelector('.tutor-paper-detail');
    const [selectedId, selectedPage] = key.split('~');
    const papers = (await all('papers')).sort((a, b) => b.added - a.added);
    if (!root.isConnected) return;
    if (!papers.length) list.textContent = '还没有讲义';
    for (const paper of papers) {
      const item = link(`${paper.title}（${paper.pages.length} 页）`, '#ai/library/' + pdfKey(paper.id, 1));
      if (paper.id === selectedId) item.setAttribute('aria-current', 'true');
      list.append(item);
    }

    function showPage(paper, candidate) {
      const page = pageNumber(paper, candidate);
      const excerpt = paper.pages[page - 1];
      const route = pdfKey(paper.id, page);
      detail.innerHTML = `<header class="tutor-paper-heading"><h2></h2><button class="btn btn-quiet" type="button" data-remove-paper>移除讲义</button></header>
        <form class="tutor-page-picker"><button type="button" class="btn btn-subtle" data-step="-1">上一页</button>
        <label>第 <input aria-label="讲义页码" type="number" min="1" step="1" required> 页</label><span class="meta"></span>
        <button type="submit" class="btn btn-quiet">跳页</button><button type="button" class="btn btn-subtle" data-step="1">下一页</button></form>
        <div class="actions tutor-paper-actions"></div><div class="tutor-original" hidden></div><div class="tutor-excerpt"></div>`;
      detail.querySelector('h2').textContent = paper.title;
      const form = detail.querySelector('form');
      const input = form.querySelector('input');
      input.max = paper.pages.length;
      input.value = page;
      form.querySelector('span').textContent = `共 ${paper.pages.length} 页`;
      form.querySelector('[data-step="-1"]').disabled = page === 1;
      form.querySelector('[data-step="1"]').disabled = page === paper.pages.length;
      const jump = number => { location.hash = 'ai/library/' + pdfKey(paper.id, pageNumber(paper, number)); };
      form.addEventListener('submit', event => { event.preventDefault(); jump(input.value); });
      form.addEventListener('click', event => {
        if (event.target.dataset.step) jump(page + Number(event.target.dataset.step));
      });
      const actions = detail.querySelector('.tutor-paper-actions');
      const original = detail.querySelector('.tutor-original');
      const preview = button('查看 PDF 原页', () => {
        if (!original.hidden) { original.hidden = true; preview.textContent = '查看 PDF 原页'; return; }
        preview.textContent = '收起原页';
        if (original.querySelector('canvas')) original.hidden = false;
        else void showOriginal(paper, page, original, preview);
      });
      const reader = link('沉浸阅读', '#ai/reading/' + route);
      reader.className = 'btn btn-subtle';
      actions.append(reader, preview);
      if (excerpt) {
        const ask = link('问讲义这一页', '#ai/pdf/' + route);
        ask.className = 'btn';
        const generate = link('按本页出题', '#ai/drills/pdf~' + route);
        generate.className = 'btn btn-subtle';
        actions.prepend(ask, generate);
      }
      const notice = document.createElement('p');
      notice.className = 'meta';
      notice.textContent = excerpt
        ? `第 ${page} 页的文字摘录。提问时会发送这一页最多 ${pageTextLimit} 字，公式和排版可对照 PDF 原页。`
        : '这一页没有可提取的文字。可以查看原页，或复制、输入题目后到对话里提问。';
      const body = detail.querySelector('.tutor-excerpt');
      body.append(notice);
      if (excerpt) body.append(details('查看提问时会附带的文字', excerpt.slice(0, pageTextLimit)));
      detail.querySelector('[data-remove-paper]').addEventListener('click', async () => {
        if (!confirm('移除这份讲义及本地 PDF 副本？')) return;
        try {
          await access(['papers', 'files'], 'readwrite', tx => {
            tx.objectStore('papers').delete(paper.id);
            tx.objectStore('files').delete(paper.id);
          });
          if (root.isConnected) location.hash = 'ai/library';
        } catch (error) { status.textContent = error.message; }
      });
    }

    const selected = papers.find(paper => paper.id === selectedId);
    if (selected) showPage(selected, selectedPage);
    else if (selectedId) detail.textContent = '这份讲义已移除，或保存在其他浏览器中。';
    picker.addEventListener('change', async () => {
      const [file] = picker.files;
      if (!file) return;
      picker.disabled = true;
      status.textContent = '正在打开 PDF…';
      try {
        const paper = await importPaper(file, (page, total) => { status.textContent = `正在读取第 ${page} / ${total} 页…`; });
        if (root.isConnected) location.hash = 'ai/library/' + pdfKey(paper.id, 1);
      } catch (error) {
        status.textContent = error.message || '无法导入这份讲义。';
      } finally {
        picker.disabled = false;
        picker.value = '';
      }
    });
    picker.disabled = false;
  }

  function parseDrills(raw) {
    const result = parseModelJSON(raw, '模型没有返回可读取的题组，请再试一次。');
    const fields = { title: 100, prompt: 1200, hint: 800, solution: 5200 };
    if (!Array.isArray(result?.questions) || result.questions.length !== 3 || result.questions.some(question =>
      !question || Object.entries(fields).some(([name, max]) => typeof question[name] !== 'string' || !question[name].trim() || question[name].length > max)
    )) throw new Error('模型没有返回三道完整练习，请再试一次。');
    return result.questions.map(question => Object.fromEntries(Object.keys(fields).map(name => [name, question[name].trim()])));
  }

  function parseModelJSON(raw, message) {
    try { return JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
    catch { throw new Error(message); }
  }

  async function saveNote({ title, body, href = '', id = crypto.randomUUID() }) {
    await put('notes', { id, title: title.slice(0, 140), body: body.slice(0, 42000), href, updated: Date.now() });
  }

  const verdicts = { correct: '推导成立', partial: '推导需要补充', incorrect: '推导有误' };

  function gradeFrom(raw) {
    const result = parseModelJSON(raw, '模型没有返回可读取的批改结果，请重试。');
    const fields = ['feedback', 'firstIssue', 'nextStep'];
    if (!result || !Object.hasOwn(verdicts, result.verdict) || fields.some(field => typeof result[field] !== 'string' || result[field].length > 2200) || !result.feedback.trim()) {
      throw new Error('模型没有返回可读取的批改结果，请重试。');
    }
    if (result.verdict !== 'correct' && !result.firstIssue.trim()) throw new Error('批改未说明出错步骤，请重试。');
    return { verdict: result.verdict, ...Object.fromEntries(fields.map(field => [field, result[field].trim()])) };
  }

  function exerciseCard(question, { id, title, href, lessonId }, previous, requestReply, status) {
    const article = document.createElement('article');
    article.className = 'tutor-drill';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const prompt = document.createElement('p');
    prompt.className = 'tutor-multiline';
    prompt.textContent = question.prompt;
    const grade = document.createElement('form');
    grade.className = 'tutor-grade';
    grade.innerHTML = `<label>我的推导<textarea rows="3" maxlength="6000" required></textarea></label>
      <div class="actions"><button type="submit" class="btn btn-subtle">请蛋淑芬批改</button><button type="button" class="btn btn-quiet" data-grade-stop hidden>停止批改</button></div>
      <p class="tutor-grade-status meta" role="status"></p><section class="tutor-grade-result" hidden></section>`;
    const response = grade.querySelector('.tutor-grade-result');
    const input = grade.querySelector('textarea');
    const feedback = grade.querySelector('.tutor-grade-status');
    const submit = grade.querySelector('[type=submit]');
    const stop = grade.querySelector('[data-grade-stop]');
    let latest = previous;
    let controller;

    function paintGrade() {
      response.hidden = !latest;
      if (!latest) return;
      const title = document.createElement('h4');
      title.textContent = 'AI 批改 · ' + verdicts[latest.verdict];
      response.replaceChildren(title);
      for (const [label, value] of [['评价', latest.feedback], ['第一处需要修改的地方', latest.firstIssue], ['下一步', latest.nextStep]]) {
        if (!value) continue;
        const text = document.createElement('p');
        text.className = 'tutor-multiline';
        text.textContent = label + '　' + value;
        response.append(text);
      }
      if (latest.wasWrong) response.append(link('查看 AI 错题复习', '#ai/review'));
    }

    if (latest) input.value = latest.answer;
    paintGrade();
    stop.addEventListener('click', () => controller?.abort());
    grade.addEventListener('submit', async event => {
      event.preventDefault();
      const answer = input.value.trim();
      if (!answer || controller) return;
      controller = new AbortController();
      submit.disabled = true;
      stop.hidden = false;
      feedback.textContent = '正在逐步核对推导…';
      let raw = '';
      try {
        await requestReply({ threadId: crypto.randomUUID(), mode: 'grade',
          context: `题面\n${question.prompt}\n\n参考解答\n${question.solution}`,
          messages: [{ role: 'user', content: answer }] }, controller.signal, chunk => { raw += chunk; });
        const result = gradeFrom(raw);
        latest = await update('attempts', id, stored => ({ id, question, href, lessonId, answer, ...result,
          wasWrong: Boolean(stored?.wasWrong || result.verdict !== 'correct'), updated: Date.now() }));
        paintGrade();
        feedback.textContent = result.verdict === 'correct' ? '批改已保存。' : '已加入 AI 错题与记忆卡。';
      } catch (error) {
        feedback.textContent = controller.signal.aborted ? '已停止批改。' : error.status === 428 ? '请先到「对话」完成模型连接。' : error.message;
      } finally {
        controller = null;
        submit.disabled = false;
        stop.hidden = true;
      }
    });

    const favorite = button('收藏到学习笔记', async () => {
      favorite.disabled = true;
      try {
        await saveNote({ title: question.title, body: `${question.prompt}\n\n提示\n${question.hint}\n\n完整解答\n${question.solution}`, href });
        favorite.textContent = '已收藏';
      } catch (error) { status.textContent = error.message; favorite.disabled = false; }
    });
    favorite.dataset.drillFavorite = '';
    article.append(heading, prompt, grade, details('查看提示', question.hint), details('完整解答', question.solution), favorite);
    return article;
  }

  async function showQuestions(list, set, status, requestReply) {
    list.replaceChildren();
    if (!set) return;
    const attempts = new Map((await all('attempts')).map(attempt => [attempt.id, attempt]));
    const label = document.createElement('p');
    label.className = 'meta';
    label.textContent = `AI 生成练习 · ${set.topic} · ${set.level}。可对照课程核验解答。`;
    list.append(label);
    if (set.href) list.append(link('返回出题资料', set.href));
    set.questions.forEach((question, index) => {
      const id = `${set.generation || 'legacy-' + set.id}:${index}`;
      list.append(exerciseCard(question, { id, title: `${index + 1}. ${question.title}`, href: set.href, lessonId: set.lessonId }, attempts.get(id), requestReply, status));
    });
  }

  async function mountDrills(root, key = '', resolveContext, requestReply) {
    root.innerHTML = `<section class="card tutor-study-card"><div class="tutor-practice-heading"><h2>生成数学分析练习</h2><a class="btn btn-quiet" href="#ai/review">AI 错题复习</a></div>
      <form class="tutor-drill-form"><label>知识点或题型<input name="topic" maxlength="180" required placeholder="例如 单调有界定理与递推数列"></label>
      <label>难度<select name="level"><option>中等</option><option>较难</option></select></label>
      <div class="actions"><button type="submit" class="btn">生成 3 道题</button><button type="button" class="btn btn-subtle" data-stop-drills hidden>停止生成</button></div></form>
      <p class="meta tutor-drill-reference" hidden></p><p class="tutor-status" role="status"></p><div class="tutor-drill-list"></div>
    </section>`;
    const form = root.querySelector('form');
    const status = root.querySelector('.tutor-status');
    const list = root.querySelector('.tutor-drill-list');
    const generate = form.querySelector('[type=submit]');
    const stop = root.querySelector('[data-stop-drills]');
    const delimiter = key.indexOf('~');
    let reference;
    generate.disabled = true;
    try {
      if (delimiter >= 0) reference = await resolveContext(key.slice(0, delimiter), key.slice(delimiter + 1));
      if (reference) {
        form.elements.topic.value = reference.title.slice(0, 180);
        const label = root.querySelector('.tutor-drill-reference');
        label.hidden = false;
        label.textContent = '出题时会附带当前资料。';
        form.elements.topic.readOnly = true;
      } else if (key) status.textContent = '这份资料已无法读取，可以手动输入知识点。';
      await showQuestions(list, await get('drills', key || 'general'), status, requestReply);
    } finally { generate.disabled = false; }

    let controller;
    stop.addEventListener('click', () => controller?.abort());
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const topic = form.elements.topic.value.trim();
      const level = form.elements.level.value;
      if (!topic || controller) return;
      controller = new AbortController();
      generate.disabled = true;
      stop.hidden = false;
      status.textContent = '正在出题并生成完整解答…';
      let raw = '';
      try {
        await requestReply({ threadId: crypto.randomUUID(), mode: 'drill', context: reference?.text || '',
          messages: [{ role: 'user', content: `主题：${topic}\n难度：${level}。请按要求出三道练习。` }] }, controller.signal, chunk => { raw += chunk; });
        const questions = parseDrills(raw);
        const set = { id: key || 'general', generation: crypto.randomUUID(), topic, level, href: reference?.links?.[0]?.href || '', lessonId: reference?.lessonId, questions };
        await put('drills', set);
        await showQuestions(list, set, status, requestReply);
        status.textContent = '题组已生成。';
      } catch (error) {
        status.textContent = controller.signal.aborted ? '已停止生成。' : error.status === 428 ? '请先到「对话」完成模型连接。' : error.message;
      } finally {
        controller = null;
        generate.disabled = false;
        stop.hidden = true;
      }
    });
  }

  async function mountReview(root, selectedId, requestReply) {
    const wrong = (await all('attempts')).filter(item => item.wasWrong).sort((a, b) => b.updated - a.updated);
    if (!root.isConnected) return;
    root.innerHTML = `<section class="card tutor-study-card"><h2>AI 错题复习</h2><div class="actions"><a class="btn btn-subtle" href="#flashcards/ai">复习错题记忆卡</a><a class="btn btn-quiet" href="#mistakes">课程错题</a></div>
      <p class="tutor-status" role="status"></p><div class="tutor-ai-mistakes"></div></section>`;
    const list = root.querySelector('.tutor-ai-mistakes');
    const status = root.querySelector('.tutor-status');
    const selected = wrong.find(item => encodeURIComponent(item.id) === selectedId);
    if (selected) {
      list.append(link('返回 AI 错题', '#ai/review'));
      if (selected.href?.startsWith('#')) list.append(link('回看出题资料', selected.href));
      list.append(exerciseCard(selected.question, { id: selected.id, title: selected.question.title, href: selected.href, lessonId: selected.lessonId }, selected, requestReply, status));
      return;
    }
    if (!wrong.length) list.textContent = '做完一道 AI 练习并提交推导后，需订正的题目会出现这里。';
    for (const item of wrong) {
      const row = document.createElement('div');
      row.className = 'tutor-review-row';
      const description = document.createElement('span');
      description.className = 'meta';
      description.textContent = item.verdict === 'correct' ? '已订正' : '待复习';
      row.append(link(item.question.title, '#ai/review/' + encodeURIComponent(item.id)), description);
      list.append(row);
    }
  }

  async function reviewCards() {
    return (await all('attempts')).filter(item => item.wasWrong).map(item => ({
      id: 'ai:' + item.id, type: 'AI 错题', question: item.question.prompt, answer: item.question.solution,
      href: '#ai/review/' + encodeURIComponent(item.id), sourceHref: item.href, ai: true
    }));
  }

  async function mountNotes(root) {
    root.innerHTML = `<section class="card tutor-study-card"><h2>我的学习笔记</h2>
      <details class="tutor-note-editor"><summary>写一条笔记</summary><form>
      <label>标题<input name="title" maxlength="140" required></label>
      <label>内容<textarea name="body" maxlength="42000" rows="6" required></textarea></label>
      <div class="actions"><button type="submit" class="btn">保存笔记</button><button type="button" class="btn btn-quiet" data-reset-note>取消编辑</button></div></form></details>
      <p class="tutor-status" role="status"></p><div class="tutor-note-list"></div></section>`;
    const editor = root.querySelector('.tutor-note-editor');
    const form = editor.querySelector('form');
    const list = root.querySelector('.tutor-note-list');
    const status = root.querySelector('.tutor-status');
    let editing;

    function reset() { editing = null; form.reset(); editor.open = false; editor.querySelector('summary').textContent = '写一条笔记'; }
    async function paint() {
      const notes = (await all('notes')).sort((a, b) => b.updated - a.updated);
      list.replaceChildren();
      if (!notes.length) list.textContent = '还没有笔记。可以收藏对话或 AI 练习。';
      for (const note of notes) {
        const entry = details(note.title, note.body);
        const controls = document.createElement('div');
        controls.className = 'actions';
        if (note.href?.startsWith('#')) controls.append(link(note.href.startsWith('#ai/thread/') ? '回到原对话' : '回到学习资料', note.href));
        controls.append(button('编辑', () => {
          editing = note;
          form.elements.title.value = note.title;
          form.elements.body.value = note.body;
          editor.querySelector('summary').textContent = '编辑笔记';
          editor.open = true;
          form.elements.title.focus();
        }), button('删除', async () => {
          if (!confirm('删除这条学习笔记？')) return;
          try {
            await remove('notes', note.id);
            if (editing?.id === note.id) reset();
            await paint();
          } catch (error) { status.textContent = error.message; }
        }));
        entry.append(controls);
        list.append(entry);
      }
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const title = form.elements.title.value.trim();
      const body = form.elements.body.value.trim();
      if (!title || !body) return;
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true;
      try {
        await saveNote({ id: editing?.id, href: editing?.href, title, body });
        reset();
        await paint();
        status.textContent = '已保存到本机。';
      } catch (error) { status.textContent = error.message; }
      finally { submit.disabled = false; }
    });
    form.querySelector('[data-reset-note]').addEventListener('click', reset);
    await paint();
  }

  window.shufendanStudy = {
    mountLibrary, mountDrills, mountNotes, mountReview, reviewCards, context, saveNote, parseModelJSON,
    get, all, put, remove, update, pdfKey, pageNumber, sourcePage, showOriginal, importPaper
  };
})();
