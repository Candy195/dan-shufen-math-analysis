(() => {
  const localApp = location.protocol === 'http:' && location.hostname === '127.0.0.1';
  const localLauncher = 'http://127.0.0.1:4173/';
  const pages = {
    chat: '/chat',
    knowledge: '/knowledge-bases',
    favorites: '/notebooks',
    settings: '/settings',
    history: '/space/chat-history',
    calendar: '/calendar',
    kanban: '/kanban',
  };
  const contexts = ['lesson', 'example', 'question', 'mistake'];
  const isQuestion = route => !route || route === 'chat' || contexts.includes(route);

  function make(tag, text, attrs = {}) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    for (const [attr, value] of Object.entries(attrs)) element.setAttribute(attr, value);
    return element;
  }

  function mount(root, route, detail, getContext, { compact = false, controls, onChatOpen } = {}) {
    const abort = new AbortController();
    let timer;
    let frameTimer;
    let frame;
    let surfaceOrigin;
    let context = contexts.includes(route) ? getContext(route, detail) : null;
    let nextChat;
    let currentChat;
    const action = make('button', '重试', { class: 'btn', type: 'button', hidden: '' });
    const title = make('h1', '蛋淑芬');
    const status = make('p', '', { role: 'status' });
    const mascot = document.querySelector('.mascot-avatar')?.cloneNode(true);
    if (mascot) {
      mascot.classList.remove('mascot-avatar');
      mascot.classList.add('tutor-launcher-mascot');
      for (const definition of mascot.querySelectorAll('[id]')) {
        const original = definition.id;
        definition.id = 'tutor-launcher-' + original;
        for (const part of mascot.querySelectorAll(`[fill="url(#${original})"]`)) part.setAttribute('fill', `url(#${definition.id})`);
      }
    }
    const launcher = make('div', '', { class: 'tutor-launcher' });
    if (mascot) launcher.append(mascot);
    launcher.append(title, status, action);
    root.replaceChildren(launcher);

    function sendContext() {
      frame?.contentWindow?.postMessage({ type: 'shufendan:course-context', context }, surfaceOrigin);
    }
    function onMessage(event) {
      if (event.source !== frame?.contentWindow || event.origin !== surfaceOrigin) return;
      if (event.data?.type === 'shufendan:surface-ready') {
        clearTimeout(frameTimer);
        frame.hidden = false;
        launcher.remove();
        if (controls) setControlsDisabled(false);
        sendContext();
      }
      if (event.data?.type === 'shufendan:return-to-course') {
        const link = context?.links.find(entry => entry.href === event.data.href);
        if (link) location.hash = link.href;
      }
      if (event.data?.type === 'shufendan:chat-location') {
        const path = event.data.path;
        if (typeof path !== 'string' || !/^\/chat(?:\/[\w-]+)?(?:\?dt_workspace=[\w%-]*)?$/.test(path)) return;
        const changed = currentChat !== path;
        currentChat = path;
        if (typeof event.data.title === 'string') window.shufendanTray?.remember(path, event.data.title);
        if (changed) onChatOpen?.(path);
      }
    }
    window.addEventListener('message', onMessage);

    function loadFrame(url) {
      clearTimeout(frameTimer);
      currentChat = undefined;
      frame.hidden = true;
      action.hidden = true;
      status.textContent = '正在加载蛋淑芬界面。';
      frame.before(launcher);
      if (controls) setControlsDisabled(true);
      frameTimer = setTimeout(() => {
        status.textContent = '蛋淑芬界面加载超时，请重试。';
        action.hidden = false;
      }, 15000);
      frame.src = url;
    }

    function openChat(path) {
      if (path !== '/chat' && (path === currentChat || !path.includes('?') && currentChat?.split('?')[0] === path)) return;
      nextChat = path;
      if (frame) loadFrame(new URL(path, surfaceOrigin).href);
    }

    function showFrame(url) {
      const address = new URL(url);
      if (address.protocol !== 'http:' || address.hostname !== '127.0.0.1') throw new Error('蛋淑芬的本地地址无效。');
      surfaceOrigin = address.origin;
      const src = new URL(nextChat || (Object.hasOwn(pages, route) ? pages[route] : '/chat'), address);
      frame = make('iframe', '', {
        class: 'tutor-surface-frame',
        title: '蛋淑芬',
        hidden: '',
        sandbox: 'allow-same-origin allow-scripts allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox allow-modals',
        allow: 'clipboard-read; clipboard-write; microphone; camera; fullscreen',
        referrerpolicy: 'no-referrer',
      });
      if (compact) frame.name = 'dan-shufen-question';
      frame.addEventListener('load', sendContext);
      root.replaceChildren(frame);
      loadFrame(src.href);
    }

    function setControlsDisabled(disabled) {
      for (const button of [controls.newChat, controls.history, controls.settings]) {
        if (button) button.disabled = disabled;
      }
    }

    async function connect(begin = false) {
      action.hidden = true;
      try {
        const response = await fetch('/api/tutor-surface', {
          method: begin ? 'POST' : 'GET', cache: 'no-store', signal: abort.signal,
        });
        if (!response.ok) throw new Error('请重新打开「启动淑芬旦AI.cmd」后重试。');
        const state = await response.json();
        if (abort.signal.aborted) return;
        if (state.phase === 'ready') return showFrame(state.url);
        if (state.phase === 'error') throw new Error(state.message);
        status.textContent = state.step === 'preparingUi' ? '正在准备学习界面，首次启动可能需要一点时间。'
          : state.step === 'startingCore' ? '正在启动本地学习服务。' : '正在打开蛋淑芬。';
        timer = setTimeout(() => connect(), 1400);
      } catch (error) {
        if (abort.signal.aborted) return;
        status.textContent = error instanceof TypeError ? '本地学习服务未连接，请重新打开启动窗口。' : error.message;
        action.hidden = false;
      }
    }

    if (controls) {
      setControlsDisabled(true);
      controls.newChat.addEventListener('click', () => {
        if (onChatOpen) onChatOpen('/chat');
        else openChat('/chat');
      }, { signal: abort.signal });
      for (const page of ['history', 'settings']) {
        controls[page].addEventListener('click', () => { location.hash = '#ai/' + page; }, { signal: abort.signal });
      }
    }
    if (localApp) {
      status.textContent = '正在打开蛋淑芬。';
      action.addEventListener('click', () => connect(true));
      void connect(true);
    } else {
      status.textContent = '请在项目文件夹双击「启动淑芬旦AI.cmd」，再从淑芬旦进入蛋淑芬。';
      launcher.append(make('a', '已启动，打开蛋淑芬', { href: localLauncher + location.hash, class: 'btn' }));
    }

    return {
      openChat,
      setContext(value) {
        context = value;
        sendContext();
      },
      dispose() {
        abort.abort();
        clearTimeout(timer);
        clearTimeout(frameTimer);
        window.removeEventListener('message', onMessage);
      },
    };
  }

  window.danShufenWorkspace = { mount, isQuestion };
})();
