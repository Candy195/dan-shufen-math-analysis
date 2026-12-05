const danShufen = (() => {
  'use strict';

  const greeting = ['你好，我叫蛋淑芬，很高兴遇见你！', '👋', 'wave'];
  const encouragement = [
    ['卡住很正常。先写下你已经知道的条件。', '(ง •̀_•́)ง', 'nod'],
    ['今天只弄懂一个定义，也算认真往前走了一步。', '🌱', 'nod'],
    ['这道题隔一会儿再看，说不定下一步就自己冒出来了。', '💡', 'nod']
  ];
  const everyday = [
    ['你继续写，我在这儿陪你。', '☺️', 'nod'],
    ['眼睛累了就看一眼远处，我帮你守着这道题。', '🍃', 'wave'],
    ['今天的数学学到这儿也可以。下次见，我还戴这副眼镜。', '(＾▽＾)', 'tilt'],
    ['我有两只鞋，所以我比绝对值还方便讨论左右。', '👞', 'tilt'],
    ['我今天换了个角度看问题。实际情况是，我的眼镜戴歪了。', '🤓', 'tilt'],
    ['你去倒杯水吧。我在这儿，领结也在这儿。', '💧', 'wave'],
    ['这么认真地看着我，是在想我的面积怎么求吗？', '(・ω・)', 'tilt']
  ];
  const general = [
    ...encouragement, ...everyday,
    ['我刚想跳过证明，柯西推了推眼镜。', '🤓', 'glasses'],
    ['我想给无穷多个练习编号。数到第三道，我先去喝水了。', '💧', 'wave'],
    ['我的脑子还在收敛，给我一点时间。', '(￣▽￣)', 'tilt'],
    ['准备用定理了？先检查它的条件都满足吗。', '🔎', 'nod'],
    ['题太长？先把它想让你证明的那句话圈出来。', '✏️', 'nod'],
    ['写不下去了就画个草图。画得像土豆也没关系，能看出趋势就行。', '🥔', 'tilt'],
    ['定义读了三遍还是绕？挑一个具体例子，把字母换成数字试一试。', '💡', 'nod'],
    ['想推翻一个“对所有”的结论？先从最简单的反例找起。', '🔍', 'nod'],
    ['做完也可以再检查一遍定理条件。这个习惯值得留下来。', '✓', 'nod'],
    ['我想练练分部积分。先把学习和休息分成两部分，剩下的交给积分。', '(￣▽￣)', 'tilt'],
    ['有人问我为什么总戴眼镜。我说我怕把 ε 看成 3。', '🤓', 'glasses'],
    ['等会儿，我扶一下眼镜。刚才把“存在”看成了“任意”，差点证明了不得了的东西。', '🤓', 'glasses'],
    ['我给今天的计划做了个泰勒展开。第一项是学习，高阶项全是零食。', '🍪', 'bounce']
  ];
  const mistake = [
    ['回看错题时，试试找出自己从哪一步开始想岔了。', '🔍', 'nod'],
    ['这次先找第一处出错的地方。后面跟着错的几步，可以一起解决。', '🧩', 'nod'],
    ['看懂解析以后，把它合上，试着从第一行重新写一遍。', '✍️', 'nod']
  ];
  const responses = {
    encouragement,
    mistake,
    'variant-correct': [['这道变式做对了！你把刚学会的方法用到了一道新题上。', '🎉', 'bounce']],
    milestone: [encouragement[1], everyday[1], everyday[5]]
  };
  const studyLines = {
    A: [
      ['我在呢！想先看一个知识点，还是先挑一道题看看？', '(｡･ω･｡)', 'wave'],
      ['咚咚！蛋淑芬已到岗。等你选好章节，我就开始记学习小结。', '🥚', 'bounce'],
      ['双击收到！我刚把小本子翻到新的一页，等你写下第一行。', '📒', 'nod'],
      ['我已经热身完毕，具体动作是从左边滚到右边。你想先看哪一节？', '🥚', 'tilt'],
      ['你找我呀？等会儿再双击，我就能告诉你刚刚学到了哪儿。', '✨', 'wave']
    ],
    B: [
      ['合上讲解试试，你能用自己的话说出刚才那条定理的条件吗？', '💡', 'nod'],
      ['可以先挑一道对应的例题，把关键一步写在草稿上。', '✍️', 'nod'],
      ['趁思路还热乎，来一道对应的练习？', '🌱', 'bounce'],
      ['先把这一节读明白也很好。晚一点再做一道，看看还能不能自己想起那一步。', '📖', 'nod'],
      ['挑一道例题盖住答案。能自己写到哪儿，就写到哪儿。', '✍️', 'glasses']
    ],
    C: [
      ['刚刚写出的关键一步，可以再用自己的话说一遍。', '👏', 'nod'],
      ['你可以接着学，也可以把印象最深的一题留到下次重做。', '✓', 'wave'],
      ['刚做过的题，我给你记在小本子上了。', '📒', 'nod'],
      ['再挑一题试试从结论往前想，看看解法能不能换一条路走。', '💡', 'tilt'],
      ['下次碰到相似的式子，你打算先检查哪个条件？', '🔎', 'glasses']
    ],
    D: [
      ['先看一个提示，完整解答晚点再展开。', '🔍', 'nod'],
      ['回去看一张方法卡，再试一道同类变式？', '🧩', 'tilt'],
      ['先挑一道最接近做出来的，从卡住的那一步继续。', '✍️', 'nod'],
      ['可以先写一句：我卡在选方法、算式变形，还是最后一步证明？', '✍️', 'glasses'],
      ['我刚把错题小本子打开了。你挑一步重来，我在旁边等。', '🥚', 'wave']
    ],
    E: [
      ['趁还记得，想想这次是从哪一步改回来的。', '✓', 'nod'],
      ['从回看讲解到自己重做，给这段来回补一个小勾。', '✓', 'bounce'],
      ['下次再遇到相似的题，我想听你说说第一步怎么想。', '💡', 'nod'],
      ['刚才还在草稿上绕圈的题，现在可以收进「我会做了」的小格子。', '✨', 'bounce'],
      ['试着找一道同类题，看看它和原题共用的是哪一步。', '🧩', 'glasses']
    ],
    F: [
      ['蛋淑芬本次已完成统计。现在申请一个原地转圈。', '🥚', 'tilt'],
      ['如果草稿纸能说话，它大概会说：麻烦把刚刚那步圈起来，我还挺重要的。', '✏️', 'glasses'],
      ['我最喜欢你在证明旁边补上「因为」的那一下。', '✨', 'nod'],
      ['我刚想给这道题求个导，后来发现我只是个蛋。', '🥚', 'tilt'],
      ['你负责写推导，我负责记得你已经推到了哪儿。', '📒', 'wave']
    ]
  };
  const sequence = ['前几项看着有点怪？极限关心的是足够靠后的那些项。', '↗', 'nod'];
  const rational = ['求有理式的极限卡住了？先看看分子分母，哪一项长得最快。', '💡', 'nod'];
  const uniform = ['逐点连续，可以每个点各挑一个 δ。一致连续，要让同一个 δ 照顾区间上的所有点。', '🔍', 'nod'];
  const meanValue = ['请拉格朗日出场前，记得查他的两张票：闭区间连续，开区间可导。', '🎟️', 'tilt'];
  const sums = ['黎曼和有三个动作：切小段、每段取一点、乘上段长再加起来。', '📐', 'nod'];
  const improper = ['碰见无穷的上限，先把它换成一个有限的数，算完再让那个数趋向无穷。', '∞', 'nod'];
  const lessonLines = {
    definition: [sequence],
    arithmetic: [rational, sequence],
    'uniform-continuity': [uniform],
    'interval-mean': [meanValue],
    'riemann-sums': [sums],
    'improper-definition': [improper]
  };
  const chapterLines = {'1':[sequence,rational], '5':[uniform,meanValue], '8':[sums], '12':[improper]};
  const gestures = {
    wave: {duration:1100, joints:{
      torso: [0,-3,2,-2,2,0],
      head: [0,4,-4,3,-2,0],
      'arm-left': [0,114,124,113,123,0],
      'elbow-left': [0,38,54,26,46,0],
      'hand-left': [0,6,-20,21,-14,0],
      'arm-right': [0,-9,-2,-8,1,0],
      'leg-left': [0,7,0,5,0,0],
      'foot-right': [0,0,-9,0,-5,0]
    }},
    nod: {duration:670, joints:{
      head: ['none','translateY(3px) rotate(5deg)','translateY(-1px) rotate(-3deg)','translateY(2px)','none'],
      torso: [0,3,-2,1,0],
      'arm-left': [0,18,9,12,0],
      'elbow-left': [0,21,9,12,0],
      'arm-right': [0,-11,-3,-5,0],
      'foot-left': [0,-9,0,-5,0]
    }},
    tilt: {duration:760, joints:{
      head: [0,9,7,0],
      torso: [0,6,3,0],
      'arm-left': [0,21,17,0],
      'arm-right': [0,-13,-9,0],
      'leg-right': [0,-9,-5,0],
      'foot-right': [0,11,6,0]
    }},
    glasses: {duration:940, joints:{
      head: [0,-5,-5,-3,0],
      torso: [0,2,3,2,0],
      'arm-right': [0,-124,-141,-137,0],
      'elbow-right': [0,-68,-101,-96,0],
      'hand-right': [0,-12,8,-9,0],
      'arm-left': [0,11,8,5,0],
      'foot-left': [0,-9,-7,0,0]
    }},
    bounce: {duration:830, joints:{
      body: ['none','translateY(4px) scaleY(.97)','translateY(-15px)','translateY(4px)','translateY(-6px)','none'],
      head: [0,-4,3,-3,2,0],
      'arm-left': [0,23,98,32,57,0],
      'arm-right': [0,-24,-98,-29,-52,0],
      'elbow-left': [0,13,27,9,19,0],
      'elbow-right': [0,-13,-27,-9,-19,0],
      'leg-left': [0,8,22,-6,12,0],
      'leg-right': [0,-8,-25,5,-14,0],
      'foot-left': [0,-7,-15,9,-7,0],
      'foot-right': [0,7,15,-9,7,0]
    }}
  };

  const widget = document.getElementById('mascot');
  const trigger = document.getElementById('mascot-trigger');
  const joints = Object.fromEntries([...trigger.querySelectorAll('[data-joint]')].map(part => [part.dataset.joint,part]));
  const speech = document.getElementById('mascot-speech');
  const line = document.getElementById('mascot-line');
  const extra = document.getElementById('mascot-extra');
  const report = document.getElementById('mascot-report');
  const studyCounts = document.getElementById('mascot-study-counts');
  const studyQuestions = document.getElementById('mascot-study-questions');
  const studyErrors = document.getElementById('mascot-study-errors');
  const studyErrorCount = document.getElementById('mascot-study-error-count');
  const studyErrorList = document.getElementById('mascot-study-error-list');
  const expression = document.getElementById('mascot-face');
  const close = document.getElementById('mascot-close');
  const options = document.getElementById('mascot-options');
  const showReport = document.getElementById('mascot-show-report');
  const hide = document.getElementById('mascot-hide');
  const restore = document.getElementById('mascot-restore');
  const status = document.getElementById('mascot-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hiddenKey = 'xi-dan-shufen-hidden';
  const greetedKey = 'xi-dan-shufen-greeted';
  const positionKey = 'xi-dan-shufen-position-v1';
  const header = document.querySelector('.top');
  const navigation = document.getElementById('nav');
  const smallScreen = matchMedia('(max-width: 700px)');
  const sideNavigation = matchMedia('(min-width: 1000px)');
  const arrowDelta = {ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]};
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  let greeted = readFlag(greetedKey);
  let hidden = readFlag(hiddenKey);
  let position = readPosition();
  let nextResponse;
  let pageLines = [];
  let lastLine;
  let lastStudyLine;
  let lastExtra;
  let readStudySummary;
  let bubbleTimer;
  let clickTimer;
  let activeAnimations = [];
  let press;
  let suppressClick = false;

  function readFlag(key) {
    try { return localStorage.getItem(key) === '1'; } catch { return false; }
  }

  function writeFlag(key, value) {
    try { localStorage.setItem(key, value ? '1' : '0'); } catch {}
  }

  function readPosition() {
    try {
      const saved = JSON.parse(localStorage.getItem(positionKey));
      if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) {
        return {x:clamp(saved.x,0,1), y:clamp(saved.y,0,1)};
      }
    } catch {}
    return null;
  }

  function savePosition() {
    try { localStorage.setItem(positionKey,JSON.stringify(position)); } catch {}
  }

  function bounds() {
    const left = smallScreen.matches ? 12 : 20;
    const headerBox = header.getBoundingClientRect();
    const right = headerBox.right - left;
    const navigationBox = navigation.getBoundingClientRect();
    const tabletHeader = !smallScreen.matches && !sideNavigation.matches;
    const headerBottom = Math.max(0,headerBox.bottom,tabletHeader ? navigationBox.bottom : 0);
    const viewportBottom = Math.min(window.innerHeight,window.visualViewport?.height ?? window.innerHeight);
    const floor = smallScreen.matches ? Math.min(viewportBottom,navigationBox.top) : viewportBottom;
    const height = trigger.offsetHeight;
    const bottom = floor - 10;
    const top = Math.min(headerBottom + 8,Math.max(0,bottom - height));
    return {left,right,top,bottom,maxX:Math.max(left,right - trigger.offsetWidth),maxY:Math.max(top,bottom - height)};
  }

  function placePanel(panel, limits = bounds()) {
    if (panel.hidden || hidden) return;
    const rect = trigger.getBoundingClientRect();
    panel.style.maxHeight = Math.max(48,limits.bottom - limits.top) + 'px';
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const x = clamp(rect.left + (rect.width - width)/2,limits.left,Math.max(limits.left,limits.right - width));
    const above = rect.top - height - 8;
    const below = rect.bottom + 8;
    const y = above >= limits.top || above + height - limits.top > limits.bottom - below ? above : below;
    panel.style.left = x - rect.left + 'px';
    panel.style.top = clamp(y,limits.top,Math.max(limits.top,limits.bottom - height)) - rect.top + 'px';
  }

  function placeAvatar() {
    if (hidden) return;
    const limits = bounds();
    let x = limits.maxX;
    let y = limits.maxY;
    if (position) {
      x = limits.left + position.x * (limits.maxX - limits.left);
      y = limits.top + position.y * (limits.maxY - limits.top);
    } else if (sideNavigation.matches) {
      const rail = navigation.getBoundingClientRect();
      if (rail.bottom + 12 <= y) x = clamp(rail.left + (rail.width - trigger.offsetWidth)/2,limits.left,limits.maxX);
    }
    widget.style.setProperty('--mascot-left',x + 'px');
    widget.style.setProperty('--mascot-top',y + 'px');
    widget.style.setProperty('--mascot-right','auto');
    widget.style.setProperty('--mascot-bottom','auto');
    placePanel(speech,limits);
    placePanel(options,limits);
  }

  function moveTo(x,y) {
    const {left,top,maxX,maxY} = bounds();
    position = {
      x:maxX === left ? (position?.x ?? 1) : clamp((x - left)/(maxX - left),0,1),
      y:maxY === top ? (position?.y ?? 1) : clamp((y - top)/(maxY - top),0,1)
    };
    placeAvatar();
  }

  function stopGesture() {
    for (const animation of activeAnimations) animation.cancel();
    activeAnimations = [];
  }

  function act(name) {
    stopGesture();
    if (motion.matches) return;
    const {duration, joints: tracks} = gestures[name];
    for (const [joint, values] of Object.entries(tracks)) {
      const part = joints[joint];
      const keyframes = values.map(value => ({transform:typeof value === 'number' ? 'rotate(' + value + 'deg)' : value}));
      if (part.animate) activeAnimations.push(part.animate(keyframes,{duration,easing:'ease-in-out'}));
    }
  }

  function announce(text) {
    status.textContent = text;
  }

  function closeSpeech() {
    clearTimeout(bubbleTimer);
    speech.hidden = true;
  }

  function dismissPanels() {
    closeSpeech();
    options.hidden = true;
    cancelClick();
  }

  function speak([text, face, action], isReport = false, extraText = '') {
    options.hidden = true;
    report.hidden = !isReport;
    line.textContent = text;
    extra.textContent = extraText;
    extra.hidden = !extraText;
    expression.textContent = face;
    speech.hidden = false;
    placePanel(speech);
    announce('蛋淑芬：' + (isReport ? studyCounts.textContent + studyQuestions.textContent : '') + text + extraText);
    clearTimeout(bubbleTimer);
    if (!isReport) {
      bubbleTimer = setTimeout(() => {
        if (!speech.contains(document.activeElement)) closeSpeech();
      }, 10000);
    }
    act(action);
  }

  function pick(lines, previous = lastLine) {
    const candidates = lines.length > 1 ? lines.filter(entry => entry !== previous) : lines;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function studyReport() {
    const data = readStudySummary?.();
    if (!data) return;
    const {time, lessons, completed, examples, questions, variants, errors, lastLesson} = data;
    const pending = errors.filter(attempt => !attempt.resolution);
    const started = lessons || examples || questions || variants;
    const group = !started ? 'A' : !questions && !variants ? 'B' :
      pending.length ? 'D' : errors.length ? 'E' : 'C';
    lastStudyLine = pick(studyLines[group],lastStudyLine);
    const [text, face, action] = lastStudyLine;
    if (!started) {
      speak(lastStudyLine);
      return;
    }

    studyCounts.textContent = '本次计时 '+time+'。浏览 '+lessons+' 个知识点，标记学完 '+completed+
      ' 个，展开 '+examples+' 道例题。'+(lastLesson ? '最近浏览「'+lastLesson+'」。' : '');
    studyQuestions.textContent = '做了 '+questions+' 道练习'+(variants ? '、'+variants+' 道变式' : '')+
      '。本次错题 '+errors.length+' 道'+(errors.length ?
        '，已订正或完成变式 '+(errors.length-pending.length)+' 道，待复习 '+pending.length+' 道' : '')+'。';
    studyErrors.hidden = !errors.length;
    studyErrors.open = errors.length > 0 && errors.length <= 2;
    studyErrorCount.textContent = '查看本次错题（'+errors.length+' 道）';
    studyErrorList.replaceChildren(...[...pending,...errors.filter(attempt => attempt.resolution)].map(attempt => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const state = document.createElement('small');
      link.href = '#'+attempt.route;
      link.textContent = attempt.title;
      link.addEventListener('click',closeSpeech);
      state.textContent = attempt.resolution || '待复习';
      item.append(link,state);
      return item;
    }));
    let aside = '';
    if (Math.random() < 1/3) {
      lastExtra = pick(studyLines.F,lastExtra);
      aside = lastExtra[0];
    }
    speak([text,face,action],true,aside);
  }

  function interact() {
    if (!greeted) {
      greeted = true;
      writeFlag(greetedKey, true);
      speak(greeting);
      return;
    }
    const contextual = responses[nextResponse];
    nextResponse = undefined;
    const contextLine = pageLines.length && !pageLines.includes(lastLine) ? pick(pageLines) : null;
    lastLine = contextual ? pick(contextual) : contextLine || pick(general);
    speak(lastLine);
  }

  function updateVisibility() {
    widget.hidden = hidden;
    restore.hidden = !hidden;
    placeAvatar();
  }

  function setHidden(value) {
    hidden = value;
    writeFlag(hiddenKey, hidden);
    nextResponse = undefined;
    dismissPanels();
    updateVisibility();
  }

  function showOptions() {
    cancelClick();
    closeSpeech();
    options.hidden = false;
    placePanel(options);
    hide.focus({preventScroll:true});
  }

  function cancelPress() {
    if (!press) return;
    clearTimeout(press.timer);
    if (press.dragging) {
      delete widget.dataset.dragging;
      savePosition();
    }
    press = undefined;
  }

  function cancelClick() {
    clearTimeout(clickTimer);
    clickTimer = undefined;
  }

  trigger.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    cancelPress();
    suppressClick = false;
    const rect = trigger.getBoundingClientRect();
    press = {id:event.pointerId, x:event.clientX, y:event.clientY, left:rect.left, top:rect.top, timer:setTimeout(() => {
      press.held = true;
      suppressClick = true;
      showOptions();
    }, 550)};
    if (event.isTrusted) trigger.setPointerCapture(event.pointerId);
  });
  document.addEventListener('pointermove', event => {
    if (press?.id !== event.pointerId || press.held) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!press.dragging) {
      if (Math.hypot(dx,dy) < 9) return;
      clearTimeout(press.timer);
      press.dragging = true;
      suppressClick = true;
      widget.dataset.dragging = '';
      stopGesture();
      dismissPanels();
    }
    moveTo(press.left + dx,press.top + dy);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    document.addEventListener(type, event => {
      if (press?.id === event.pointerId) cancelPress();
    });
  }
  window.addEventListener('blur', () => {
    cancelPress();
    cancelClick();
  });
  window.addEventListener('resize', placeAvatar);
  window.visualViewport?.addEventListener('resize', placeAvatar);
  motion.addEventListener('change', () => { if (motion.matches) stopGesture(); });
  trigger.addEventListener('click', event => {
    if (suppressClick && event.detail > 0) {
      suppressClick = false;
      return;
    }
    if (event.detail===0) {
      cancelClick();
      interact();
    } else if (clickTimer!==undefined) {
      cancelClick();
      studyReport();
    } else {
      clickTimer = setTimeout(() => {
        clickTimer = undefined;
        interact();
      }, 330);
    }
  });
  trigger.addEventListener('contextmenu', event => {
    event.preventDefault();
    if (press?.dragging) return;
    if (press || event.pointerType === 'touch') suppressClick = true;
    cancelPress();
    showOptions();
  });
  trigger.addEventListener('keydown', event => {
    if (event.shiftKey && event.key === 'Enter') {
      event.preventDefault();
      cancelClick();
      if (!event.repeat) studyReport();
    } else if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      showOptions();
    } else if (event.shiftKey && Object.hasOwn(arrowDelta,event.key)) {
      event.preventDefault();
      const [dx,dy] = arrowDelta[event.key];
      const {left,top} = trigger.getBoundingClientRect();
      moveTo(left + dx,top + dy);
      savePosition();
    }
  });
  close.addEventListener('click', () => {
    closeSpeech();
    trigger.focus({preventScroll:true});
  });
  studyErrors.addEventListener('toggle',() => placePanel(speech));
  showReport.addEventListener('click', () => {
    studyReport();
    close.focus({preventScroll:true});
  });
  hide.addEventListener('click', () => {
    setHidden(true);
    restore.focus({preventScroll:true});
    announce('已隐藏蛋淑芬，可以在右上角重新显示。');
  });
  restore.addEventListener('click', () => {
    setHidden(false);
    trigger.focus({preventScroll:true});
    announce('已重新显示蛋淑芬。');
  });
  document.addEventListener('pointerdown', event => {
    if (!widget.contains(event.target)) dismissPanels();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || (speech.hidden && options.hidden)) return;
    const focusWasInside = widget.contains(document.activeElement);
    dismissPanels();
    if (focusWasInside) trigger.focus({preventScroll:true});
  });
  window.addEventListener('storage', event => {
    if (event.key === greetedKey || event.key === null) greeted = readFlag(greetedKey);
    if (event.key === hiddenKey || event.key === null) {
      hidden = readFlag(hiddenKey);
      if (hidden) dismissPanels();
      updateVisibility();
    }
    if ((event.key === positionKey || event.key === null) && !press?.dragging) {
      position = readPosition();
      placeAvatar();
    }
  });

  return {
    setStudySummary(reader) {
      readStudySummary = reader;
    },
    setPage(page, lessonId, chapterId) {
      cancelPress();
      dismissPanels();
      if (nextResponse !== 'milestone') nextResponse = undefined;
      pageLines = lessonLines[lessonId] || chapterLines[chapterId] || (page === 'mistakes' ? mistake : []);
      updateVisibility();
    },
    offer(kind) {
      if (!hidden) nextResponse = kind;
    }
  };
})();
