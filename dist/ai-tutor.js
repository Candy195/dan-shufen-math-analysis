(() => {
  const storageKey = 'shufendan-tutor-history-v1';
  const enabled = location.protocol === 'http:' && location.hostname === '127.0.0.1';
  const modes = { hint: '给我提示', check: '检查我的步骤', solve: '完整讲解' };
  let threads = [];
  let activeId;
  let config = null;
  let pending;
  let view;
  let replyMath;
  let mathModule;
  const mathCache = new Map();
  const codeOrMath = /```[^\n]*\n[\s\S]*?(?:```|$)|`[^`\n]+`|(?<!\\)\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|(?<![\\$])\$(?!\$)(?:\\.|[^$\n])+?\$/g;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.threads)) threads = saved.threads;
    activeId = saved?.activeId;
  } catch {}

  function store(thread) {
    if (thread?.messages.length) {
      thread.messages = thread.messages.slice(-100);
      threads = [thread, ...threads.filter(item => item.id !== thread.id)].slice(0, 30);
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify({ threads, activeId }));
    } catch {
      if (view?.root.isConnected) view.status.textContent = '浏览器存储空间不足，本轮对话仍可在此页面查看。';
    }
  }

  function createThread(contextKey = '') {
    return { id: crypto.randomUUID(), contextKey, title: '新对话', messages: [], mode: 'hint' };
  }

  async function api(path, payload, signal) {
    const options = payload === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal
    };
    const response = await fetch('/api/tutor/' + path, options);
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      const error = new Error(detail.error || '请重新打开淑芬旦 AI 本地服务。');
      error.status = response.status;
      throw error;
    }
    return response;
  }

  async function requestReply(payload, signal, onDelta) {
    const response = await api('chat', payload, signal);
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) throw new Error('连接提前结束，可以重试。');
        const lines = (buffer + value).split('\n');
        buffer = lines.pop();
        for (const line of lines.filter(Boolean)) {
          const event = JSON.parse(line);
          if (event.type === 'error') throw new Error(event.text);
          if (event.type === 'done') return;
          if (event.type === 'delta') onDelta(event.text);
        }
      }
    } finally { await reader.cancel().catch(() => {}); }
  }

  function renderMath(node, raw) {
    const block = raw.startsWith('$$') || raw.startsWith('\\[');
    const delimiter = raw.startsWith('$$') || raw.startsWith('\\') ? 2 : 1;
    const math = node.ownerDocument.createElement('span');
    math.className = block ? 'tutor-equation tutor-equation-block' : 'tutor-equation';
    if (replyMath) {
      try {
        let markup = mathCache.get(raw);
        if (!markup) {
          markup = replyMath.renderToString(raw.slice(delimiter, -delimiter).trim(), {
            displayMode: block, output: 'mathml', trust: false, throwOnError: true, maxExpand: 400, maxSize: 18
          });
          if (mathCache.size >= 180) mathCache.delete(mathCache.keys().next().value);
          mathCache.set(raw, markup);
        }
        math.innerHTML = markup;
      } catch {
        math.title = '此公式需要核对';
      }
    }
    if (!math.hasChildNodes()) math.textContent = raw;
    node.append(math);
  }

  function renderText(node, text, sources = [], companion, assistant = false) {
    const tokens = [];
    // Protect math and code before processing other Markdown or interface markers.
    let contentText = text.replaceAll('\0', '').replace(codeOrMath, raw => '\0' + (tokens.push(raw) - 1) + '\0');
    if (assistant) {
      contentText = contentText
        .replace(/^[\t ]*\[\[answer:[\w-]+\]\][\t ]*(?:\r?\n|$)/gim, '')
        .replace(/\[\[answer:[\w-]+\]\]/gi, '')
        .replace(/((?:我是|我叫|我的名字是|\bI(?: am|['’]m)|\bMy name is)\s*[「『“"*]*\s*)(?:Open[ \t-]+)?Deep[ \t-]*Tutor(?![\w/\\-]|\.[a-z0-9])/gi, '$1蛋淑芬');
    }

    function appendTokens(parent, value) {
      for (const part of value.split(/(\0\d+\0)/)) {
        if (!part.startsWith('\0')) { parent.append(part); continue; }
        const raw = tokens[Number(part.slice(1, -1))];
        if (raw.startsWith('`')) {
          const fenced = raw.startsWith('```');
          const rendered = document.createElement(fenced ? 'span' : 'code');
          if (fenced) rendered.className = 'tutor-reply-code';
          rendered.textContent = fenced ? raw.slice(raw.indexOf('\n') + 1).replace(/```$/, '') : raw.slice(1, -1);
          parent.append(rendered);
        } else renderMath(parent, raw);
      }
    }

    const fragments = document.createDocumentFragment();
    for (const line of contentText.split('\n')) {
      const heading = /^(#{1,4})\s+(.+)$/.exec(line);
      const row = document.createElement(heading ? 'strong' : 'span');
      row.className = heading ? 'tutor-reply-heading' : 'tutor-reply-line';
      const content = (heading?.[2] ?? line).replace(/^[-*] /, '• ');
      for (const part of content.split(/(\*\*[^*]+\*\*|\[(?:p\.\d+|K\d+)\])/)) {
        const source = part.startsWith('[') && sources.find(item => item.token === part.slice(1, -1));
        if (source?.href?.startsWith('#ai/reading/')) {
          const anchor = document.createElement('a');
          anchor.className = 'tutor-citation';
          anchor.href = source.href;
          anchor.title = source.label;
          anchor.textContent = part;
          anchor.addEventListener('click', event => { if (companion?.openSource?.(source.href)) event.preventDefault(); });
          row.append(anchor);
        } else if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          const strong = document.createElement('strong');
          appendTokens(strong, part.slice(2, -2));
          row.append(strong);
        } else appendTokens(row, part);
      }
      if (!row.hasChildNodes()) row.append(document.createElement('br'));
      fragments.append(row);
    }
    node.replaceChildren(fragments);
  }

  function addMessage(current, entry) {
    const article = document.createElement('article');
    article.className = 'tutor-message tutor-' + entry.role;
    const speaker = document.createElement('div');
    speaker.className = 'tutor-speaker';
    speaker.textContent = entry.role === 'user' ? '你' : '蛋淑芬';
    if (current.compact && entry.role === 'assistant') {
      const avatar = document.createElement('img');
      avatar.className = 'compact-reply-avatar';
      avatar.src = 'dan-shufen-mascot.svg';
      avatar.alt = '';
      speaker.prepend(avatar);
    }
    const body = document.createElement('div');
    body.className = 'tutor-message-body';
    renderText(body, entry.content + (entry.interrupted ? '\n\n（回复已中断）' : ''), entry.sources, current.companion, entry.role === 'assistant');
    article.append(speaker, body);
    if (entry.sources?.length && pending?.answer !== entry) {
      const used = document.createElement('details');
      used.className = 'tutor-source-list';
      const summary = document.createElement('summary');
      summary.textContent = '本次参考资料';
      used.append(summary);
      for (const source of entry.sources) {
        if (!source.href?.startsWith('#ai/reading/')) continue;
        const link = document.createElement('a');
        link.href = source.href;
        link.textContent = '[' + source.token + '] ' + source.label;
        link.addEventListener('click', event => { if (current.companion?.openSource?.(source.href)) event.preventDefault(); });
        used.append(link);
      }
      article.append(used);
    }
    if (!current.compact && entry.role === 'assistant' && entry.content && pending?.answer !== entry) {
      const save = document.createElement('button');
      save.className = 'tutor-save-reply';
      save.type = 'button';
      save.textContent = '收藏到学习笔记';
      const thread = current.thread;
      save.addEventListener('click', async () => {
        save.disabled = true;
        try {
          entry.noteId ||= crypto.randomUUID();
          await window.shufendanStudy.saveNote({ id: entry.noteId, title: thread.title, body: entry.content, href: '#ai/thread/' + thread.id });
          store(thread);
          save.textContent = '已收藏';
          current.status.textContent = '回复已收藏到学习笔记。';
        } catch (error) { current.status.textContent = error.message; save.disabled = false; }
      });
      article.append(save);
    }
    current.messages.append(article);
    return body;
  }

  function scrollToReply(current) {
    current.messages.scrollTop = current.messages.scrollHeight;
  }

  function paintHistory(current) {
    const list = current.root.querySelector('.tutor-history-list');
    list.replaceChildren();
    const available = current.companion ? threads.filter(thread => thread.contextKey === current.companion.key) : threads;
    for (const thread of available) {
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.tutorThread = thread.id;
      item.textContent = thread.title;
      if (thread.id === current.thread.id) item.setAttribute('aria-current', 'true');
      list.append(item);
    }
    current.root.querySelector('.tutor-no-history').hidden = Boolean(available.length);
    current.root.querySelector('[data-tutor-delete]').hidden = !current.thread.messages.length;
  }

  function paintContext(current) {
    const thread = current.thread;
    const missingPdf = thread.contextKey.startsWith('pdf/') && !current.context && !current.contextLoading;
    const title = current.compact && current.companion ? '针对讲义提问' : '数学分析问答';
    current.root.querySelector('.tutor-title').textContent = current.compact ? title :
      current.context?.title || (current.contextLoading ? '正在读取本地讲义…' : '数学分析答疑');
    const context = current.root.querySelector('.tutor-context');
    context.hidden = !current.context && !missingPdf;
    context.querySelector('span').textContent = missingPdf ? '讲义已无法读取。可以新建对话或重新导入。' :
      current.context?.label || (current.compact && current.context ? '当前资料 · ' + current.context.title : '随提问发送当前资料');
    const links = context.querySelector('.tutor-context-links');
    links.replaceChildren();
    for (const resource of current.context?.links || []) {
      const link = document.createElement('a');
      link.href = resource.href;
      link.textContent = resource.label;
      links.append(link);
    }
    const drill = current.context?.drillHref || (!current.companion && current.context && thread.contextKey && '#ai/drills/' + thread.contextKey.replace('/', '~'));
    if (drill && !current.compact) {
      const link = document.createElement('a');
      link.href = drill;
      link.textContent = '按这份资料出题';
      links.append(link);
    }
  }

  function paintThread(current) {
    const thread = current.thread;
    if (current.companion) current.context = current.companion.reference();
    else if (current.contextKey !== thread.contextKey) {
      const key = thread.contextKey;
      current.contextKey = key;
      const [type, id] = key.split('/');
      current.contextLoading = type === 'pdf';
      current.context = current.contextLoading ? null : current.resolveContext(type, id);
      if (current.contextLoading) {
        Promise.resolve(current.resolveContext(type, id)).then(context => {
          if (current.contextKey === key) current.context = context;
        }).catch(() => {}).finally(() => {
          if (!current.root.isConnected || current.contextKey !== key) return;
          current.contextLoading = false;
          paintContext(current);
          paintConnection(current);
        });
      }
    }
    paintContext(current);
    current.mode.value = thread.mode;
    current.messages.replaceChildren();
    current.pendingMessage = null;
    for (const entry of thread.messages) {
      const node = addMessage(current, entry);
      if (pending?.answer === entry) current.pendingMessage = node;
    }
    current.root.querySelector('.tutor-starters').hidden = !current.compact && Boolean(thread.messages.length);
    if (current.compact) {
      current.root.querySelectorAll('[data-tutor-starter]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.tutorStarter === thread.mode));
      });
    }
    paintHistory(current);
    scrollToReply(current);
  }

  function paintConnection(current) {
    const label = current.root.querySelector('.tutor-connection-state');
    label.textContent = config ? (config.model ? `已连接 ${config.model}` : '模型已连接') : '未连接模型';
    label.dataset.connected = String(Boolean(config));
    current.send.disabled = !config || Boolean(pending) || current.testing || current.contextLoading ||
      (current.thread.contextKey.startsWith('pdf/') && !current.context);
    current.stop.hidden = !pending || pending.thread !== current.thread;
    current.root.querySelector('[data-tutor-disconnect]').hidden = !config;
  }

  function setThread(current, thread, useFocus = false) {
    current.thread = thread;
    activeId = thread.id;
    current.input.value = '';
    current.status.textContent = pending?.thread === thread ? '正在回复…' : '';
    paintThread(current);
    paintConnection(current);
    store();
    if (useFocus) current.input.focus();
  }

  function refreshReply(thread, answer) {
    if (!view?.root.isConnected || view.thread !== thread || !view.pendingMessage) return;
    const nearBottom = view.messages.scrollHeight - view.messages.scrollTop - view.messages.clientHeight < 80;
    renderText(view.pendingMessage, answer.content || '蛋淑芬思考中…', answer.sources, view.companion, true);
    if (nearBottom) scrollToReply(view);
  }

  async function submit(current) {
    const question = current.input.value.trim();
    if (!question || current.send.disabled) return;
    const reference = current.companion ? current.companion.reference(question) : current.context;
    if (reference?.empty) { current.status.textContent = reference.empty; return; }
    const thread = current.thread;
    thread.mode = current.mode.value;
    if (!thread.messages.length) thread.title = (current.companion?.title || current.context?.title || question).slice(0, 48);
    thread.messages.push({ role: 'user', content: question });
    const history = thread.messages.slice(-16).filter(item => item.content).map(item => ({ role: item.role, content: item.content.slice(0, 6000) }));
    const answer = { role: 'assistant', content: '', sources: reference?.sources };
    thread.messages.push(answer);
    const controller = new AbortController();
    pending = { thread, controller, answer, renderFrame: 0 };
    current.input.value = '';
    current.status.textContent = '正在回复…';
    store(thread);
    paintThread(current);
    paintConnection(current);
    refreshReply(thread, answer);
    let result = '回复完成。';
    try {
      const context = reference ? reference.text + (thread.mode === 'solve' && reference.solution ? '\n参考解答\n'+reference.solution : '') : '';
      const reader = current.companion?.key === 'reader/compact' || thread.contextKey.startsWith('pdf/');
      const readerPath = current.companion?.readingTarget?.();
      await requestReply({ threadId: thread.id, mode: thread.mode, context, messages: history, reader, readerPath }, controller.signal, chunk => {
        answer.content += chunk;
        if (!pending.renderFrame) pending.renderFrame = requestAnimationFrame(() => {
          pending.renderFrame = 0;
          refreshReply(thread, answer);
        });
      });
    } catch (error) {
      result = controller.signal.aborted ? '已停止回复。' : error.message === 'Failed to fetch' ? '本地服务未连接，请重新打开。' : error.message;
      if (answer.content) answer.interrupted = true;
      if (error.status === 428) {
        config = null;
        if (view?.root.isConnected) setSettingsOpen(view.root.querySelector('.tutor-settings'), true);
      }
    } finally {
      if (!answer.content) thread.messages = thread.messages.filter(item => item !== answer);
      cancelAnimationFrame(pending.renderFrame);
      pending = null;
      store(thread);
      if (view?.root.isConnected) {
        const updated = view.thread === thread;
        if (updated) {
          const scroll = view.messages.scrollTop;
          paintThread(view);
          view.messages.scrollTop = scroll;
          view.status.textContent = result;
        } else paintHistory(view);
        paintConnection(view);
      }
    }
  }

  function setSettingsOpen(settings, opened) {
    if (settings.tagName !== 'DIALOG') settings.open = opened;
    else if (opened && !settings.open) settings.showModal();
    else if (!opened && settings.open) settings.close();
  }

  function setupSettings(current) {
    const settings = current.root.querySelector('.tutor-settings');
    const form = settings.querySelector('form');
    const { kind, base, model, key } = form.elements;
    const status = settings.querySelector('.tutor-settings-status');
    const test = form.querySelector('[type=submit]');
    const reuse = settings.querySelector('[data-tutor-use-local]');
    let edited = false;
    form.addEventListener('input', () => { edited = true; });
    function paintKind() {
      const deep = kind.value === 'deeptutor';
      model.closest('label').hidden = deep;
      model.required = !deep;
      base.placeholder = deep ? 'http://127.0.0.1:8001' : 'https://服务商地址/v1';
      form.querySelector('.tutor-key-label').textContent = deep ? '自建服务登录令牌' : 'API Key';
      form.querySelector('.tutor-settings-note').textContent = deep
        ? '自建服务需已配置模型并支持 WebSocket 2.0。本机关闭鉴权时可留空。'
        : '填写支持 Chat Completions 的服务地址和模型名。本机无密钥接口可留空。';
    }
    function showConfig() {
      kind.value = current.compact ? 'compatible' : config?.kind || 'compatible';
      const editableConfig = config?.kind === kind.value ? config : null;
      base.value = editableConfig?.base || '';
      model.value = editableConfig?.model || '';
      key.value = '';
      key.placeholder = editableConfig ? '沿用当前地址已连接的密钥' : '服务商提供的密钥';
      paintKind();
    }
    kind.addEventListener('change', paintKind);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      current.testing = true;
      test.disabled = true;
      status.textContent = '正在向模型发送测试请求…';
      paintConnection(current);
      try {
        const response = await api('test', { kind: kind.value, base: base.value.trim(), model: model.value, key: key.value });
        config = (await response.json()).config;
        showConfig();
        setSettingsOpen(settings, false);
        status.textContent = '';
        current.status.textContent = '连接成功，可以开始提问。';
        current.input.focus();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        key.value = '';
        current.testing = false;
        test.disabled = false;
        if (view?.root.isConnected) paintConnection(view);
      }
    });
    reuse?.addEventListener('click', async () => {
      current.testing = true;
      test.disabled = reuse.disabled = true;
      status.textContent = '正在读取完整版的模型设置…';
      paintConnection(current);
      try {
        const response = await api('use-local', {});
        config = (await response.json()).config;
        showConfig();
        setSettingsOpen(settings, false);
        current.status.textContent = '已连接完整版的默认模型，可以开始提问。';
      } catch (error) { status.textContent = error.message; }
      finally {
        current.testing = false;
        test.disabled = reuse.disabled = false;
        if (view?.root.isConnected) paintConnection(view);
      }
    });
    settings.querySelector('[data-tutor-disconnect]').addEventListener('click', async () => {
      try {
        await api('state', { clear: true });
        config = null;
        showConfig();
        paintConnection(current);
        status.textContent = '已清除本地服务中的连接信息。';
      } catch (error) {
        status.textContent = error.message;
      }
    });
    showConfig();
    if (!current.compact) setSettingsOpen(settings, !config);
    return () => {
      if (!edited) {
        showConfig();
        if (!current.compact) setSettingsOpen(settings, !config);
      }
      paintConnection(current);
    };
  }

  function mount(root, resolveContext, type = '', id = '', courseProgress) {
    if (!enabled) {
      const link = document.createElement('a');
      link.className = 'btn';
      link.href = 'http://127.0.0.1:4173/' + location.hash;
      link.textContent = '打开本机 AI 页面';
      root.innerHTML = '<section class="card tutor-offline"><h2>从本机服务使用 AI</h2><p>在电脑上先双击项目里的「启动淑芬旦AI.cmd」，再打开本机 AI 页面。第一次使用时需填写自己的模型连接。</p></section>';
      root.firstElementChild.append(link);
      return;
    }

    const sections = [['', '对话'], ['library', '讲义阅读'], ['knowledge', '知识库'], ['paths', '掌握路径'], ['drills', 'AI 练习'], ['notes', '学习笔记']];
    const saved = type === 'thread' && threads.find(thread => thread.id === id);
    const [savedKind, savedKey] = saved?.contextKey?.split('/') || [];
    const inReader = type === 'reading' || savedKind === 'reader';
    const inKnowledge = type === 'knowledge' || savedKind === 'kb';
    const active = inReader ? 'library' : inKnowledge ? 'knowledge' : sections.some(([section]) => section === type) ? type : '';
    const study = window.shufendanStudy;
    const findContext = (kind, key) => kind === 'pdf' ? study.context(key) : resolveContext(kind, key);
    root.innerHTML = '<nav class="tutor-workspace-nav" aria-label="答疑工作区">' + sections.map(([section, name]) =>
      `<a href="#ai${section ? '/' + section : ''}"${section === active ? ' aria-current="page"' : ''}>${name}</a>`).join('') + '</nav><div class="tutor-workspace-panel"></div>';
    root = root.querySelector('.tutor-workspace-panel');
    if (active) {
      const companionChat = (root, companion) => mountChat(root, findContext, type, saved?.id, companion);
      const workspace = window.shufendanWorkspace;
      let load;
      if (inReader) load = workspace.mountReader(root, saved ? savedKey : id, companionChat);
      else if (inKnowledge) load = workspace.mountKnowledge(root, saved ? savedKey : id, companionChat);
      else if (active === 'paths') load = workspace.mountPaths(root, id, courseProgress(), requestReply);
      else if (active === 'library') load = study.mountLibrary(root, id);
      else if (active === 'drills') load = study.mountDrills(root, id, findContext, requestReply);
      else load = study.mountNotes(root);
      load.catch(error => { if (root.isConnected) root.textContent = error.message; });
      return;
    }
    mountChat(root, findContext, type, id);
  }

  function compactChatMarkup(companion) {
    return `<section class="compact-chat${companion ? ' compact-reader-chat' : ''}" aria-label="数学分析问答">
      <header class="compact-chat-head">
        <h2 class="tutor-title"></h2><span class="tutor-connection-state" role="status"></span>
      </header>
      <dialog class="compact-dialog tutor-history" aria-label="对话记录">
        <div class="compact-dialog-heading"><h2>对话记录</h2><button class="btn btn-quiet" data-compact-close type="button" aria-label="关闭">×</button></div>
        <button class="btn btn-quiet" data-tutor-new type="button">＋ 新对话</button>
        <p class="meta tutor-no-history">还没有对话。</p><div class="tutor-history-list"></div>
        <div class="compact-dialog-links"><a href="#ai-full">完整版工作区</a><button class="btn btn-quiet" type="button" data-tutor-delete>删除这条对话</button></div>
      </dialog>
      <dialog class="compact-dialog tutor-settings" aria-label="模型设置">
        <div class="compact-dialog-heading"><h2>模型设置</h2><button class="btn btn-quiet" data-compact-close type="button" aria-label="关闭">×</button></div>
        <p class="compact-settings-offline" hidden>请从「启动淑芬旦AI.cmd」打开，使用模型答疑。<a href="http://127.0.0.1:4173/#ai/settings">打开本机版</a></p>
        <form class="tutor-settings-form" autocomplete="off">
          <input type="hidden" name="kind" value="compatible">
          <label>服务地址<input name="base" type="url" maxlength="500" required></label>
          <label><span class="tutor-key-label">API Key</span><input name="key" type="password" autocomplete="new-password" spellcheck="false" maxlength="4096"></label>
          <label>模型名称<input name="model" maxlength="160" placeholder="服务商提供的模型 ID"></label>
          <p class="meta tutor-settings-note"></p>
          <div class="actions"><button class="btn" type="submit">测试并连接</button><button type="button" class="btn btn-subtle" data-tutor-use-local>沿用完整版模型</button>
            <button type="button" class="btn btn-quiet" data-tutor-disconnect hidden>断开连接</button></div>
          <p class="tutor-settings-status" role="status"></p>
        </form>
      </dialog>
      <div class="tutor-context" hidden><span></span><div class="tutor-context-links"></div></div>
      <div class="tutor-messages" tabindex="0" aria-label="对话内容"></div>
      <form class="tutor-compose">
        <textarea id="tutor-question" maxlength="6000" rows="3" aria-label="输入问题" placeholder="${companion ? '关于这段讲义，你想问什么？' : '把你的问题或推导步骤贴在这里…'}" required></textarea>
        <select aria-label="答疑方式" name="mode" hidden>${Object.entries(modes).map(([mode, title]) => `<option value="${mode}">${title}</option>`).join('')}</select>
        <div class="tutor-compose-actions"><div class="tutor-starters">
          <button class="btn btn-quiet" type="button" data-tutor-starter="hint">给我提示</button>
          <button class="btn btn-quiet" type="button" data-tutor-starter="check">检查我的步骤</button>
          <button class="btn btn-quiet" type="button" data-tutor-starter="solve">完整讲解</button>
        </div><div class="actions"><button class="btn btn-subtle" type="button" data-tutor-stop hidden>停止</button><button class="btn compact-send" type="submit" aria-label="发送" disabled>↑</button></div></div>
        <p class="tutor-status" role="status"></p>
      </form>
    </section>`;
  }

  function mountChat(root, findContext, type, id, companion, controls) {
    root.innerHTML = controls ? compactChatMarkup(companion) : `<div class="tutor-layout${companion ? ' tutor-companion-layout' : ''}">
      <aside class="tutor-history" aria-label="对话记录">
        <button type="button" class="btn btn-subtle" data-tutor-new>＋ 新对话</button>
        <h2>对话记录</h2><p class="meta tutor-no-history">还没有对话</p><div class="tutor-history-list"></div>
      </aside>
      <section class="tutor-chat" aria-label="蛋淑芬的数学答疑">
        <header class="tutor-top">
          <div><h2 class="tutor-title"></h2><span class="tutor-connection-state" role="status">未连接</span></div>
          <button class="btn btn-quiet" type="button" data-tutor-delete>删除本地对话</button>
        </header>
        <details class="tutor-settings">
          <summary>模型连接设置</summary>
          <form class="tutor-settings-form" autocomplete="off">
            <label>连接类型<select name="kind"><option value="compatible">OpenAI 兼容接口</option><option value="deeptutor">自建学习服务</option></select></label>
            <label>服务地址<input name="base" type="url" maxlength="500" required></label>
            <label>模型名称<input name="model" maxlength="160" placeholder="服务商提供的 model ID"></label>
            <label><span class="tutor-key-label"></span><input name="key" type="password" autocomplete="new-password" spellcheck="false" maxlength="4096"></label>
            <p class="meta tutor-settings-note"></p>
            <p class="meta">测试连接会产生一次模型请求。密钥只保存在本机服务内存里，重启后需重新连接。</p>
            <div class="actions"><button type="submit" class="btn">测试并连接</button><button type="button" class="btn btn-quiet" data-tutor-disconnect hidden>断开并清除密钥</button></div>
            <p class="tutor-settings-status" role="status"></p>
          </form>
        </details>
        <div class="tutor-context" hidden><span>随提问发送当前资料</span><div class="tutor-context-links"></div></div>
        <div class="tutor-starters">
          <p>先把卡住的那一步告诉我。</p>
          <div class="actions">
            <button class="btn btn-subtle" type="button" data-tutor-starter="hint">给我一个提示</button>
            <button class="btn btn-subtle" type="button" data-tutor-starter="check">帮我检查做法</button>
            <button class="btn btn-subtle" type="button" data-tutor-starter="solve">从头讲解一遍</button>
          </div>
        </div>
        <div class="tutor-messages" tabindex="0" aria-label="对话内容"></div>
        <form class="tutor-compose">
          <label class="tutor-input-label" for="tutor-question">你的问题</label>
          <textarea id="tutor-question" maxlength="6000" rows="3" placeholder="输入数学分析问题，或贴出你的推导。" required></textarea>
          <div class="tutor-compose-actions">
            <select aria-label="答疑方式" name="mode">${Object.entries(modes).map(([mode, title]) => `<option value="${mode}">${title}</option>`).join('')}</select>
            <div class="actions"><button class="btn btn-subtle" type="button" data-tutor-stop hidden>停止生成</button><button class="btn" type="submit" disabled>发送</button></div>
          </div>
          <p class="tutor-status" role="status"></p>
        </form>
      </section>
    </div>`;

    const form = root.querySelector('.tutor-compose');
    const current = {
      root, companion, compact: Boolean(controls), resolveContext: findContext,
      input: form.querySelector('textarea'), mode: form.elements.mode, send: form.querySelector('[type=submit]'),
      stop: form.querySelector('[data-tutor-stop]'), messages: root.querySelector('.tutor-messages'), status: form.querySelector('.tutor-status')
    };
    view = current;
    const contextKey = companion?.key || (((type === 'pdf' && id) || findContext(type, id)) ? `${type}/${id}` : '');
    const thread = type === 'thread' ? threads.find(item => item.id === id) :
      contextKey ? threads.find(item => item.contextKey === contextKey) : threads.find(item => item.id === activeId);
    setThread(current, thread ?? createThread(contextKey));
    if (companion) {
      companion.changed = () => { current.context = companion.reference(); paintContext(current); };
      companion.focusQuestion = () => current.input.focus();
      if (controls) {
        let quotePrefix = '';
        companion.insertQuote = text => {
          const draft = current.input.value.startsWith(quotePrefix) ? current.input.value.slice(quotePrefix.length) : current.input.value;
          const prefix = text ? '引用：' + text + '\n\n' : '';
          if (prefix.length + draft.length > current.input.maxLength) {
            current.status.textContent = '选中的引用和现有草稿较长。请缩小选取范围或缩短问题。';
            return false;
          }
          quotePrefix = prefix;
          current.input.value = quotePrefix + draft;
          current.status.textContent = '';
          current.input.focus();
          return true;
        };
      }
    }
    const syncSettings = setupSettings(current);
    if (enabled && !replyMath) {
      mathModule ??= import(new URL('vendor/katex/katex.mjs', location.href)).then(({ default: katex }) => { replyMath = katex; })
        .catch(() => { mathModule = undefined; });
      void mathModule.then(() => {
        if (replyMath && view === current && root.isConnected && current.thread.messages.length) paintThread(current);
      });
    }
    if (enabled) api('state').then(response => response.json()).then(state => {
      if (!root.isConnected || current.testing) return;
      if (JSON.stringify(config) === JSON.stringify(state.config)) return;
      config = state.config;
      syncSettings();
    }).catch(() => {
      current.status.textContent = '本地服务未连接，请重新运行「启动淑芬旦AI.cmd」。';
    });
    if (controls) {
      const settings = root.querySelector('.tutor-settings');
      const history = root.querySelector('.tutor-history');
      controls.settings.addEventListener('click', () => setSettingsOpen(settings, true));
      controls.history.addEventListener('click', () => history.showModal());
      root.querySelectorAll('[data-compact-close]').forEach(button => {
        button.addEventListener('click', () => button.closest('dialog').close());
      });
      if (!enabled) {
        settings.querySelector('form').hidden = true;
        settings.querySelector('.compact-settings-offline').hidden = false;
      }
      if (controls.openSettings) setSettingsOpen(settings, true);
    }

    root.querySelector('[data-tutor-new]').addEventListener('click', event => {
      event.currentTarget.closest('dialog')?.close();
      setThread(current, createThread(companion?.key || (current.compact ? current.thread.contextKey : '')), true);
    });
    root.querySelector('.tutor-history-list').addEventListener('click', event => {
      const found = threads.find(item => item.id === event.target.dataset.tutorThread);
      if (found) {
        event.currentTarget.closest('dialog')?.close();
        setThread(current, found, current.compact);
      }
    });
    root.querySelector('[data-tutor-delete]').addEventListener('click', () => {
      if (current.thread === pending?.thread) {
        current.status.textContent = '停止或等待本轮回复后，再删除对话。';
        return;
      }
      if (!confirm('删除这条保存在浏览器里的对话？')) return;
      threads = threads.filter(item => item !== current.thread);
      const next = companion ? threads.find(thread => thread.contextKey === companion.key) : threads[0];
      setThread(current, next || createThread(companion?.key));
    });
    root.querySelector('.tutor-starters').addEventListener('click', event => {
      const choice = event.target.dataset.tutorStarter;
      if (!choice) return;
      current.mode.value = choice;
      if (!current.compact || !current.input.value.trim()) {
        current.input.value = choice === 'check' ? '我目前的做法是\n' : choice === 'hint' ? '请给我一个提示。' : '请从定义开始完整讲解。';
      }
      if (current.compact) root.querySelectorAll('[data-tutor-starter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tutorStarter === choice)));
      current.input.focus();
    });
    current.stop.addEventListener('click', () => pending?.controller.abort());
    form.addEventListener('submit', event => {
      event.preventDefault();
      void submit(current);
    });
    current.input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing && !current.send.disabled) form.requestSubmit();
    });
  }

  function mountCompact(root, getContext, type, id, companion, controls) {
    mountChat(root, (kind, key) => kind === 'pdf' ? window.shufendanStudy.context(key) : getContext(kind, key),
      type, id, companion, controls);
  }

  window.shufendanTutor = { mount, mountCompact };
})();
