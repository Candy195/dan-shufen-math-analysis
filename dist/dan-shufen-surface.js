(() => {
  const appOrigin = document.querySelector('meta[name="shufendan-parent"]')?.content;
  const compactQuestion = Boolean(appOrigin && parent !== window && window.name === 'dan-shufen-question');
  const removedSettings = new Set([
    'appearance', 'task-models', 'embedding', 'search', 'voice', 'multimodal',
    'starters', 'chat', 'attachments', 'video-learning', 'memory', 'tools', 'capabilities', 'agents',
    'network', 'status', 'about',
  ]);
  function settingsSection(url) {
    if (url.origin !== location.origin) return '';
    const path = url.pathname.match(/^\/settings(?:\/([^/]+))?\/?$/);
    return path ? path[1] || url.hash.slice(1) : '';
  }
  function isRemovedSettings(section) {
    return removedSettings.has(section) || section.startsWith('agent-');
  }
  function isRemovedWorkspacePage(url) {
    return url.origin === location.origin && /^\/(?:agents|partners|notebooks|co-writer)(?:\/|$)/.test(url.pathname);
  }
  function redirectRemovedPage(url) {
    if (isRemovedSettings(settingsSection(url))) location.replace('/settings/llm');
    else if (isRemovedWorkspacePage(url)) location.replace('/chat');
    else return false;
    return true;
  }
  function questionTurn(turn) {
    return {
      ...turn,
      // An empty connector list inherits the workspace defaults. This ID matches no connector.
      ...(compactQuestion ? { mcp: ['shufendan:disabled'] } : {}),
      consult_partner_id: null,
      partner_discussion_group_id: null,
      partner_group_references: [],
      answer_by: null,
    };
  }
  if (appOrigin) {
    const NativeWebSocket = window.WebSocket;
    window.WebSocket = class extends NativeWebSocket {
      send(data) {
        const url = new URL(this.url);
        if (url.hostname === '127.0.0.1' && url.pathname === '/ws' && typeof data === 'string') {
          let message;
          try { message = JSON.parse(data); } catch {}
          if (message?.type === 'start_turn' || message?.type === 'message') {
            data = JSON.stringify(questionTurn(message));
          } else if (message?.type === 'regenerate') {
            data = JSON.stringify({ ...message, overrides: questionTurn(message.overrides) });
          }
        }
        return super.send(data);
      }
    };
  }
  if (compactQuestion) {
    document.documentElement.dataset.sfdQuestion = '';
    const capabilities = new Set(['chat', 'deep_solve', 'ask_questions', 'deep_question', 'deep_research']);
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const rawUrl = input instanceof Request ? input.url : input;
      const url = new URL(rawUrl, location.href);
      const localUrl = url.origin === location.origin || (url.protocol === 'http:' && url.hostname === '127.0.0.1');
      const method = (options?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
      if (localUrl && method === 'PUT' && url.pathname === '/api/settings/page-customization/chat') {
        return Response.json({ detail: '蛋淑芬问答已移除自定义页面。' }, { status: 404 });
      }
      const response = await nativeFetch(input, options);
      if (!localUrl || method !== 'GET' || !response.ok) return response;

      let data;
      if (url.pathname === '/api/capabilities/registered') {
        data = await response.clone().json();
        if (!Array.isArray(data.capabilities)) return response;
        data.capabilities = data.capabilities.filter(item =>
          capabilities.has(typeof item === 'string' ? item : item?.id ?? item?.name));
      } else if (url.pathname === '/api/settings/page-customization') {
        data = await response.clone().json();
        if (!data?.chat) return response;
        data.chat.hidden_modes = [];
        data.chat.controls = { ...data.chat.controls, skills: false, create: false, preferences: false, mcp: false, partners: false };
      } else if (/^\/chat\/[\w-]+\/?$/.test(location.pathname) && /^\/api\/sessions\/[\w-]+$/.test(url.pathname)) {
        data = await response.clone().json();
        if (!data.preferences) return response;
        // Use the native composer defaults even when a conversation had manual choices.
        data.preferences = {
          ...data.preferences, skills: [], mcp: [], create_target: '', persona: '', answer_by: '',
          side_chat_group_id: '', partner_group_references: [],
        };
      } else {
        return response;
      }
      return Response.json(data, { status: response.status });
    };
  }
  if (appOrigin) {
    redirectRemovedPage(new URL(location.href));
    const fixedServices = new Set(['task', 'embedding', 'search', 'tts', 'stt', 'imagegen', 'videogen']);
    const settingsWrites = new Set(['apply', 'apply/provider', 'apply/service', 'apply/registry', 'catalog']);
    const fixedSettings = new Set([
      '/api/settings/chat-starters', '/api/settings/chat-attachments', '/api/settings/video-learning', '/api/memory/settings',
      '/api/settings/enabled-tools', '/api/capabilities/settings',
      '/api/settings/network', '/api/system/update/settings',
    ]);
    const emptyAgentLists = new Map([
      ['/api/partners', []], ['/api/partner-groups', []],
      ['/api/partners/navigation', { partners: [], groups: [], sessions: [], unavailable: [] }],
      ['/api/subagents/detect', { backends: [] }], ['/api/subagents/backends/options', { backends: [] }],
      ['/api/subagents/connections', { connections: [] }],
    ]);
    const fetchSettings = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      const method = (options?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
      const path = url.pathname.replace(/\/$/, '');
      const action = path.startsWith('/api/settings/') ? path.slice('/api/settings/'.length) : '';
      const local = url.origin === location.origin || (url.protocol === 'http:' && url.hostname === '127.0.0.1');
      if (!local) return fetchSettings(input, options);
      if (/^\/api\/(?:partners|partner-groups|subagents)(?:\/|$)/.test(path)) {
        if (method === 'GET' && emptyAgentLists.has(path)) return Response.json(emptyAgentLists.get(path));
        return Response.json({ detail: '蛋淑芬已移除伙伴与智能体功能。' }, { status: 404 });
      }
      if (method !== 'GET' && method !== 'HEAD' && fixedSettings.has(path)) {
        return Response.json({ detail: '此设置由淑芬旦自动管理。' }, { status: 403 });
      }
      if (method === 'POST' && path === '/api/sessions/submission-replacement') {
        const request = new Request(input instanceof Request ? input : url, options);
        const body = await request.clone().json().catch(() => null);
        if (body?.request) {
          body.request = questionTurn(body.request);
          return fetchSettings(new Request(request, { body: JSON.stringify(body) }));
        }
      }
      if (!compactQuestion && method === 'GET' && action === 'page-customization') {
        const response = await fetchSettings(input, options);
        if (!response.ok) return response;
        const data = await response.clone().json();
        if (!data?.chat) return response;
        data.chat.controls = { ...data.chat.controls, partners: false };
        return Response.json(data, { status: response.status });
      }
      if (!['POST', 'PUT'].includes(method) || !settingsWrites.has(action)) return fetchSettings(input, options);

      if (action.startsWith('apply/')) {
        const request = new Request(input instanceof Request ? input.clone() : url, options);
        const payload = await request.json().catch(() => null);
        if (fixedServices.has(payload?.service ?? payload?.ref?.service) || payload?.kind === 'task_choice') {
          return Response.json({ detail: '此设置由淑芬旦自动管理。' }, { status: 403 });
        }
      }
      const response = await fetchSettings(input, options);
      if (response.ok) {
        try { await fetchSettings('/__shufendan/model-defaults', { method: 'POST' }); } catch {}
      }
      return response;
    };
  }
  try {
    for (const [key, value] of [['deeptutor-language', 'zh'], ['deeptutor-response-language', 'zh'], ['deeptutor-theme', 'light']]) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    }
  } catch {}

  const logoSelector = 'img[src*="/brand/"], img[src*="%2Fbrand%2F"]';
  let context;
  let toolbar;
  let pending = false;

  function dismissSponsorAnnouncement() {
    for (const link of document.querySelectorAll('a[href*="modelgo.ai"]')) {
      let container = link.parentElement;
      for (let depth = 0; container && depth < 5; depth++, container = container.parentElement) {
        const dismiss = [...container.querySelectorAll('button')].find(button => /^(暂不|暫不|Not now)$/i.test(button.textContent.trim()));
        if (dismiss && /赞助商|贊助商|Sponsor/.test(container.textContent)) {
          dismiss.click();
          return;
        }
      }
    }
  }

  function renameWorkspace() {
    for (const trigger of document.querySelectorAll('.dt-workspace-trigger')) {
      if (!trigger.querySelector('.dt-workspace-glyph.is-general')) continue;
      const walker = document.createTreeWalker(trigger, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const label = walker.currentNode;
        if (/^(General workspace|通用工作区|通用工作區|常规工作区|一般工作區|工作区|工作區)$/i.test(label.nodeValue.trim())) {
          label.nodeValue = '蛋淑芬';
        }
      }
    }
  }

  function addContext(composer) {
    if (toolbar?.isConnected || !context || !composer) return;
    toolbar = document.createElement('div');
    toolbar.className = 'sfd-course-context';
    const title = document.createElement('strong');
    title.textContent = context.title;
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = '引用课程内容';
    add.addEventListener('click', () => {
      const input = document.querySelector('main .dt-composer-surface textarea');
      if (!input) return;
      const excerpt = [context.text, context.solution && '参考推导\n' + context.solution].filter(Boolean).join('\n\n').slice(0, 5000);
      const prefix = `请结合淑芬旦中「${context.title}」的材料回答。\n\n${excerpt}\n\n我的问题是：`;
      const value = input.value ? `${prefix}\n${input.value}` : prefix;
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new InputEvent('input', { bubbles: true }));
      input.focus();
      input.setSelectionRange(value.length, value.length);
      add.disabled = true;
      add.textContent = '已引用';
    });
    toolbar.append(title, add);
    for (const link of context.links ?? []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = link.label;
      button.addEventListener('click', () => parent.postMessage({ type: 'shufendan:return-to-course', href: link.href }, appOrigin));
      toolbar.append(button);
    }
    composer.before(toolbar);
  }

  function refresh() {
    pending = false;
    if (appOrigin) {
      if (redirectRemovedPage(new URL(location.href))) return;
      for (const link of document.querySelectorAll('a[href*="/settings"], a[href*="/agents"], a[href*="/partners"], a[href*="/notebooks"], a[href*="/co-writer"]')) {
        const url = new URL(link.href);
        const section = settingsSection(url);
        link.toggleAttribute('data-sfd-settings-hidden', isRemovedSettings(section) || section === 'progress' || isRemovedWorkspacePage(url));
      }
      for (const heading of document.querySelectorAll('nav p:first-child')) {
        const entries = heading.nextElementSibling?.querySelectorAll('[data-tour^="tour-nav-"]');
        if (!entries?.length) continue;
        heading.parentElement.toggleAttribute('data-sfd-settings-hidden',
          [...entries].every(entry => entry.hasAttribute('data-sfd-settings-hidden')));
      }
    }
    renameWorkspace();
    dismissSponsorAnnouncement();
    for (const logo of document.querySelectorAll(logoSelector)) {
      if (/DeepTutor/i.test(logo.alt)) logo.alt = '蛋淑芬';
    }
    if (document.title.includes('DeepTutor')) document.title = document.title.replace(/(?:Open )?DeepTutor/g, '蛋淑芬');
    for (const link of document.querySelectorAll('.dt-product-sidebar a[href="/chat"]')) {
      if (/^(新对话|新對話|New conversation)$/.test(link.textContent.trim())) link.dataset.sfdNewChat = '';
    }
    if (/^\/settings(?:\/general)?\/?$/.test(location.pathname)) {
      for (const description of document.querySelectorAll('main header p')) {
        if (description.textContent.includes('DeepTutor')) description.textContent = description.textContent.replaceAll('DeepTutor', '蛋淑芬');
      }
    }
    if (location.pathname === '/chat') {
      const mark = document.querySelector('main img[src*="/brand/black-logo"]');
      const welcome = mark?.parentElement;
      const heading = welcome?.querySelector('h1');
      if (heading) {
        welcome.dataset.sfdWelcome = '';
        heading.dataset.sfdGreeting = '';
        if (document.documentElement.lang.startsWith('zh')) {
          const hour = new Date().getHours();
          const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
          const message = compactQuestion ? '你想学点什么？' : greeting + '，今天想学些什么？';
          if (heading.textContent !== message) heading.textContent = message;
        }
      }
      const composer = document.querySelector('main .dt-composer-surface');
      if (composer) composer.dataset.sfdComposer = '';
      for (const button of document.querySelectorAll('main button')) {
        if (/^(讲解|解题|练习|规划|研究|Explain|Solve|Practice|Plan|Research)$/.test(button.textContent.trim())) {
          button.dataset.sfdShortcut = '';
        }
      }
      addContext(composer);
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(refresh);
  }

  window.addEventListener('message', event => {
    if (!appOrigin || event.origin !== appOrigin || event.source !== parent ||
        event.data?.type !== 'shufendan:course-context' || !event.data.context?.title) return;
    context = event.data.context;
    schedule();
  });
  document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    schedule();
    if (appOrigin && parent !== window) parent.postMessage({ type: 'shufendan:surface-ready' }, appOrigin);
  }, { once: true });
})();
