const mathAnalysisFlashcards = {
  definition: [
    ['epsilon','定义','用 ε–N 语言写出 aₙ → A。','对任意 ε &gt; 0，存在正整数 N，使得对所有 n ≥ N，都有 |aₙ − A| &lt; ε。N 可以依赖 ε。'],
    ['witness','小算','用 ε–N 定义证明 1/n → 0，可以怎样选 N？','取 N = ⌊1/ε⌋ + 1。若 n ≥ N，则 n &gt; 1/ε，所以 |1/n − 0| &lt; ε。']
  ],
  arithmetic: [
    ['quotient','定理条件','使用数列极限的商法则时，分母要满足什么条件？','若 aₙ → A、bₙ → B 且 B ≠ 0，则 bₙ 最终非零，aₙ/bₙ → A/B。'],
    ['leading','小算','求 (3n² + 4n − 1)/(n² + 1) 的极限，第一步怎么写？','分子、分母同除以 n²，得 (3 + 4/n − 1/n²)/(1 + 1/n²)。分母极限为 1，故原极限为 3。']
  ],
  infinitesimal: [
    ['squeeze','定理条件','数列夹逼定理需要哪两项条件？','从某项起有 aₙ ≤ bₙ ≤ cₙ，且 aₙ、cₙ 都趋于同一个 L，则 bₙ → L。'],
    ['rationalize','小算','求 √n(√(n + 1) − √n) 的极限。','乘以共轭式，化为 √n/(√(n + 1) + √n) = 1/(√(1 + 1/n) + 1)，极限为 1/2。']
  ],
  stolz: [
    ['hypotheses','定理条件','在 Stolz 定理的常用分母趋于无穷型中，分母数列要满足什么？','bₙ 严格递增且 bₙ → +∞。若 (aₙ₊₁ − aₙ)/(bₙ₊₁ − bₙ) → L，则 aₙ/bₙ → L。'],
    ['average','方法','用 Stolz 定理处理 (x₁ + ⋯ + xₙ)/n，差分商是什么？','分子的差为 xₙ₊₁，分母的差为 1，所以差分商为 xₙ₊₁。若 xₙ → L，则算术平均也趋于 L。']
  ],
  monotone: [
    ['monotone','定理','单调递增且有上界的数列收敛到哪里？','收敛到所有项组成的集合的上确界。单调递减且有下界时，极限是下确界。'],
    ['bound','易错','上确界与最大值有什么区别？举例说明。','最大值必须属于原集合。上确界是最小上界，可以不属于集合。例如 (0,1) 的上确界为 1，但这个集合没有最大值。']
  ],
  subsequence: [
    ['bounded','定理','有界实数列一定收敛吗？一定能找到什么？','不一定收敛，但由 Bolzano–Weierstrass 定理，必有收敛子列。'],
    ['even-odd','反例','怎样利用偶数项和奇数项证明 (−1)ⁿ 不收敛？','偶数子列恒为 1，奇数子列恒为 −1。若全列收敛，任意子列都必须趋于同一个极限，与这两个不同极限矛盾。']
  ],
  cauchy: [
    ['criterion','定义','用 ε 语言写出实数列是柯西数列的条件。','对任意 ε &gt; 0，存在正整数 N，使得当 m,n ≥ N 时，|aₘ − aₙ| &lt; ε。在实数中，这与数列收敛等价。'],
    ['pair','易错','仅知道 aₙ₊₁ − aₙ → 0，能判定数列是柯西数列吗？','不能。例如 aₙ = √n 的相邻项差趋于 0，但 aₙ 无界。柯西条件需要同时控制所有足够靠后的两项。']
  ],
  limsup: [
    ['tails','定义','如何用尾部上确界和下确界定义有界数列的上下极限？','对尾部 {aₖ : k ≥ n} 取上确界 Uₙ 和下确界 Vₙ。上极限是 lim Uₙ，下极限是 lim Vₙ。'],
    ['alternating','小算','aₙ = (−1)ⁿ + 1/n 的上极限和下极限分别是什么？','上极限为 1，下极限为 −1。偶数项趋于 1，奇数项趋于 −1，且任意足够靠后的项都接近这两个值之一。']
  ],
  'function-limit': [
    ['punctured','定义','写出 x → a 时 f(x) → L 的 ε–δ 条件。','对任意 ε &gt; 0，存在 δ &gt; 0，使定义域内所有满足 0 &lt; |x − a| &lt; δ 的 x 都满足 |f(x) − L| &lt; ε。'],
    ['heine','方法','怎样用 Heine 定理反证函数在 a 处没有极限？','找两列定义域内的点 xₙ、yₙ，均趋于 a 且每项都不等于 a，使 f(xₙ)、f(yₙ) 趋于不同的值。']
  ],
  'point-continuity': [
    ['three','定理条件','函数在一个内点连续时，需要哪些条件？','f(a) 已定义，x → a 的双侧极限存在，并且该极限等于 f(a)。'],
    ['removable','小算','将 f(x) = (x² − 1)/(x − 1) 延拓为在 x = 1 连续，f(1) 应取多少？','当 x ≠ 1 时约去 x − 1，得 f(x) = x + 1，所以必须补定义 f(1) = 2。']
  ],
  'derivative-definition': [
    ['difference','定义','用差商写出 f 在内点 a 的导数。','f′(a) = lim<sub>h→0</sub> [f(a + h) − f(a)]/h，前提是这个双侧极限存在且有限。'],
    ['absolute','反例','为什么 f(x) = |x| 在 0 连续却不可导？','左差商为 −1，右差商为 1，因此双侧差商极限不存在。']
  ],
  'derivative-rules': [
    ['chain','方法','求复合函数 f(g(x)) 的导数时，链式法则怎么写？','在相应可导条件下，(f ∘ g)′(x) = f′(g(x)) · g′(x)。'],
    ['inverse','定理条件','在反函数求导公式中，哪一项不能为零？','若 f 在 a 附近有连续反函数，且 f 在 a 可导、f′(a) ≠ 0，则 (f⁻¹)′(f(a)) = 1/f′(a)。']
  ],
  'uniform-continuity': [
    ['uniform','定义','一致连续中的 δ 可以依赖哪个变量？','给定 ε &gt; 0，可选一个只依赖 ε 的 δ &gt; 0。对区间内任意 x,y，只要 |x − y| &lt; δ，就有 |f(x) − f(y)| &lt; ε。'],
    ['square','反例','怎样反证 x² 在 ℝ 上不一致连续？','取 xₙ = n、yₙ = n + 1/n。两点距离趋于 0，函数值之差却等于 2 + 1/n²，趋于 2。']
  ],
  'interval-mean': [
    ['mean','定理条件','拉格朗日中值定理的条件和结论是什么？','f 在 [a,b] 连续且在 (a,b) 可导，a &lt; b。存在 ξ ∈ (a,b)，使 f′(ξ) = [f(b) − f(a)]/(b − a)。'],
    ['bound','方法','若区间内部 |f′| ≤ M，如何用中值定理估计 |f(x) − f(y)|？','在以 x,y 为端点的闭区间上，若 f 连续且在内部可导，中值定理给出 |f(x) − f(y)| ≤ M|x − y|。']
  ],
  'taylor-local': [
    ['first','方法','用局部展开求极限时，怎样判断展开到几阶？','先检查低阶项是否抵消，保留抵消后首个非零项，并确认余项比这个主项高阶。'],
    ['cosine','小算','求 lim<sub>x→0</sub> (1 − cos x)/x²。','cos x = 1 − x²/2 + o(x²)。因此 (1 − cos x)/x² = 1/2 + o(1)，极限为 1/2。']
  ],
  'curve-curvature': [
    ['vertical','定理条件','正则参数曲线 (x(t),y(t)) 何时在 t₀ 处有竖直切线？','当 x′(t₀) = 0 且 y′(t₀) ≠ 0 时，切向量竖直，切线为 x = x(t₀)。'],
    ['curvature','公式','正则平面参数曲线的曲率怎么计算？','κ = |x′y″ − y′x″|/(x′² + y′²)<sup>3/2</sup>，其中 (x′,y′) ≠ (0,0)。']
  ],
  'global-graph': [
    ['oblique','方法','如何求 x → +∞ 时可能存在的斜渐近线 y = kx + b？','先求 k = lim<sub>x→+∞</sub> f(x)/x，再求 b = lim<sub>x→+∞</sub> [f(x) − kx]。两个极限都要有限，且 k ≠ 0 才是斜渐近线。'],
    ['stationary','反例','f′(a) = 0 就能断定 a 是极值点吗？','不能。f(x) = x³ 在 0 的导数为 0，但函数在 0 两侧都递增，所以 0 不是极值点。']
  ],
  'global-optimization': [
    ['candidates','方法','在闭区间上求连续函数的最大值、最小值，应比较哪些点？','比较区间两端的值，以及内部导数为 0 或导数不存在处的函数值。连续性保证闭区间上能取到最值。'],
    ['quadratic','小算','求 f(x) = x² − 2x 在 [0,3] 上的最大值与最小值。','唯一内部驻点是 x = 1。比较 f(0) = 0、f(1) = −1、f(3) = 3，最小值为 −1，最大值为 3。']
  ],
  'riemann-sums': [
    ['sum','定义','对带标记分割，Riemann 和怎么写？','每个小区间 [xᵢ₋₁,xᵢ] 取 ξᵢ，Riemann 和为 Σ<sub>i=1</sub><sup>n</sup> f(ξᵢ)(xᵢ − xᵢ₋₁)。可积性要求分割的模趋于 0 时，所有这类和趋于同一个值。'],
    ['right-end','小算','用 n 等分和右端点写出 f(x) = x 在 [0,1] 上的 Riemann 和。','每段长度为 1/n，右端点为 i/n。所求和为 Σ<sub>i=1</sub><sup>n</sup>(i/n)(1/n) = (n + 1)/(2n)，极限为 1/2。']
  ],
  'darboux-integrability': [
    ['criterion','定理条件','怎样用 Darboux 上下和判别有界函数可积？','对任意 ε &gt; 0，都能找到一个分割 P，使 U(f,P) − L(f,P) &lt; ε，当且仅当 f 在该闭区间上 Riemann 可积。'],
    ['dirichlet','反例','[0,1] 上有理点取 1、无理点取 0 的函数为什么不可积？','每个正长度的小区间上都有有理数和无理数，所以上确界为 1，下确界为 0。任何分割的上下和之差都为 1。']
  ],
  'indefinite-substitution': [
    ['family','定义','同一区间上同一个函数的两个原函数有何关系？','两者只差一个常数。因为它们的差的导数恒为 0，所以在整个区间上恒为同一个常数。'],
    ['inner','小算','用换元法计算 ∫2x cos(x²) dx。','取 u = x²，du = 2x dx，得到 ∫cos u du = sin u + C = sin(x²) + C。']
  ],
  'indefinite-techniques': [
    ['parts','公式','写出分部积分公式。','∫u dv = uv − ∫v du。选 u 时优先考虑求导后能简化的部分，选 dv 时要能求出 v。'],
    ['xe','小算','用分部积分计算 ∫xeˣ dx。','取 u = x，dv = eˣ dx，则 du = dx、v = eˣ。原式为 xeˣ − ∫eˣ dx = (x − 1)eˣ + C。']
  ],
  'integral-properties': [
    ['compare','定理条件','已知 m ≤ f(x) ≤ M，怎样用区间长度夹住定积分？','若 f 在 [a,b] 可积且 a &lt; b，则 m(b − a) ≤ ∫ₐᵇ f(x) dx ≤ M(b − a)。'],
    ['abs','易错','|∫ f| 与 ∫ |f| 的大小关系是什么？','在同一个正向积分区间上，|∫ f| ≤ ∫ |f|。函数值可能正负相消，所以一般不能直接换成等号。']
  ],
  'definite-computation': [
    ['ftc','定理条件','已知 f 在 [a,b] 连续，G(x) = ∫ₐˣ f(t) dt 的导数是什么？','对 x ∈ (a,b)，有 G′(x) = f(x)。积分变量 t 与上限变量 x 要区分。'],
    ['upper','小算','求 d/dx [∫₀<sup>x²</sup> cos(t²) dt]。','先对变上限的积分使用微积分基本定理，再乘以 (x²)′，得 2x cos(x⁴)。']
  ],
  'integral-geometry': [
    ['area','方法','用定积分求两条曲线在 [a,b] 间的面积，曲线相交怎么办？','面积为 ∫ₐᵇ |f(x) − g(x)| dx。若上下位置交换，在交点分段，每段对上方函数减下方函数积分。'],
    ['disk','公式','0 ≤ y ≤ f(x) 绕 x 轴旋转，怎样用圆盘法写体积？','在 f(x) ≥ 0 的区间 [a,b] 上，垂直 x 轴的截面积为 π[f(x)]²。体积为 ∫ₐᵇ π[f(x)]² dx。']
  ],
  'integral-length-physics': [
    ['length','公式','若 f 在 [a,b] 上连续可导，曲线 y = f(x) 的弧长如何表示？','L = ∫ₐᵇ √(1 + [f′(x)]²) dx。被积函数来自弧长微元 ds。'],
    ['work','应用','力沿直线位移方向的分量是 F(x)，从 a 移到 b 的功怎样计算？','W = ∫ₐᵇ F(x) dx。F(x) 是有符号的分量，方向相反时给出负贡献。']
  ],
  'improper-definition': [
    ['cutoff','定义','怎样定义 ∫₁<sup>+∞</sup> f(x) dx？','先对有限区间求 ∫₁ᵀ f(x) dx，再令 T → +∞。只有极限存在且有限，才说反常积分收敛。'],
    ['p','定理条件','∫₁<sup>+∞</sup> x⁻ᵖ dx 与 ∫₀¹ x⁻ᵖ dx 分别何时收敛？','前者当且仅当 p &gt; 1 收敛，后者当且仅当 p &lt; 1 收敛。p = 1 时两者都发散。']
  ],
  'integral-convergence-estimates': [
    ['comparison','定理条件','比较判别里，已知最终有 0 ≤ f ≤ g，可以推出哪两个方向？','若 ∫g 收敛，则 ∫f 收敛。若 ∫f 发散，则 ∫g 发散。这里比较的是共同反常端附近的非负函数。'],
    ['tail','小算','把 ∫₁<sup>+∞</sup> x⁻² dx 截断到 T ≥ 1，舍掉的尾部是多少？','尾部 ∫<sub>T</sub><sup>+∞</sup> x⁻² dx = 1/T。若想让误差严格小于 ε，可取 T &gt; 1/ε。']
  ]
};

function createFlashcardReview(chapters, lessons, getMistakeTopics) {
  const storagePrefix = 'xi-analysis-flashcard-v1:';
  const minute = 60 * 1000;
  const day = 24 * 60 * minute;
  const newCardLimit = 8;
  const ratings = [
    {id:'again', label:'重来', hint:'没想起来或答错'},
    {id:'hard', label:'困难', hint:'正确，但回忆很费力'},
    {id:'good', label:'良好', hint:'想一想就答对了'},
    {id:'easy', label:'轻松', hint:'很快就答对了'}
  ];
  const allCards = lessons.flatMap(lesson => (mathAnalysisFlashcards[lesson.id] || [])
    .map(([key, type, question, answer]) => ({id:lesson.id+':'+key, lesson, type, question, answer})));
  let aiCards = [];
  const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const localDate = new Intl.DateTimeFormat('zh-CN',{
    month:'long', day:'numeric', hour:'2-digit', minute:'2-digit'
  });
  const records = new Map();
  let storageAvailable = true;
  let root;
  let scope;
  let session;
  let completed = 0;
  let dueTimer;

  function read(card) {
    if (storageAvailable) {
      try {
        const state = JSON.parse(localStorage.getItem(storagePrefix+card.id));
        if (Number.isFinite(state?.dueAt) && state.dueAt > 0 && state.dueAt < 8.64e15 &&
            Number.isInteger(state.days) && state.days >= 0 && state.days <= 365) {
          records.set(card.id,state);
        } else {
          records.delete(card.id);
        }
      } catch (error) {
        if (error instanceof SyntaxError) records.delete(card.id);
        else storageAvailable = false;
      }
    }
    return records.get(card.id);
  }

  function save(card,state) {
    records.set(card.id,state);
    if (storageAvailable) {
      try { localStorage.setItem(storagePrefix+card.id,JSON.stringify(state)); }
      catch { storageAvailable = false; }
    }
  }

  function schedule(rating, previous, now) {
    const pastDays = previous?.days || 0;
    if (rating === 'again') {
      return {delay:'10 分钟', state:{dueAt:now+10*minute, days:Math.min(3,Math.floor(pastDays/3))}};
    }
    const base = rating === 'hard' ? 1 : rating === 'good' ? 3 : 7;
    const multiplier = rating === 'hard' ? 1.25 : rating === 'good' ? 2 : 3;
    const days = Math.min(365,Math.max(base,Math.ceil(pastDays*multiplier)));
    return {delay:days+' 天', state:{dueAt:now+days*day,days}};
  }

  function chapterDeck(chapter) {
    return {title:chapter.title, cards:allCards.filter(card => card.lesson.chapter === chapter.id)};
  }

  function getDeck(route, lessonId) {
    if (route === 'ai') return {title:'AI 错题记忆卡', cards:aiCards, ai:true};
    if (route === 'mistakes') {
      const topics = getMistakeTopics();
      return {title:'错题相关',cards:allCards.filter(card => topics.has(card.lesson.id)),mistakes:true};
    }
    const lesson = route === 'lesson' && lessons.find(item => item.id === lessonId);
    if (lesson) return {title:lesson.title,cards:allCards.filter(card => card.lesson === lesson)};
    const chapter = chapters.find(item => item.id === route);
    if (chapter) return chapterDeck(chapter);
    return {title:'全部知识点',cards:allCards,overview:true};
  }

  function partition(cards, now) {
    const fresh = [], due = [], scheduled = [];
    for (const card of cards) {
      const state = read(card);
      if (!state) fresh.push(card);
      else if (state.dueAt <= now) due.push({card,at:state.dueAt});
      else scheduled.push(state.dueAt);
    }
    due.sort((a,b) => a.at-b.at);
    return {fresh,due:due.map(entry => entry.card),next:scheduled.length ? Math.min(...scheduled) : null};
  }

  function deckRow(title, href, cards, now) {
    const {due,fresh} = partition(cards,now);
    return '<a class="memory-deck-row" href="#flashcards/'+href+'"><strong>'+title+'</strong>'+
      '<span>到期 '+due.length+' · 新卡 '+fresh.length+'</span></a>';
  }

  function deckMarkup() {
    const now = Date.now();
    const {due,fresh,next} = partition(scope.cards,now);
    if (next) dueTimer = setTimeout(() => paint(),Math.min(2147483647,Math.max(200,next-now+200)));
    const outcome = completed ? '<p role="status" class="memory-done">本轮已完成 '+completed+' 张卡片。</p>' : '';
    const empty = !scope.cards.length ? (scope.ai ? 'AI 练习中需订正的题目会自动加入这里。' : '这里会显示错题涉及的知识点。完成练习后可以回来复习。') :
      next ? '这组卡片暂时没有到期项。下次复习时间是 '+localDate.format(next)+'。' : '';
    const action = due.length || fresh.length ?
      '<button type="button" class="btn" data-memory-start>'+ (completed ? '开始下一轮' : '开始复习')+'</button>'+
      (fresh.length > newCardLimit ? '<small class="meta">先复习到期卡，每轮最多加入 '+newCardLimit+' 张新卡。</small>' : '') :
      '<p class="meta memory-empty">'+empty+'</p>'+
      (scope.mistakes && !scope.cards.length ? '<a class="btn btn-subtle" href="#mistakes">查看错题复习</a>' : '');
    const stats = '<dl class="memory-stats"><div><dt>到期待复习</dt><dd>'+due.length+'</dd></div>'+
      '<div><dt>未学新卡</dt><dd>'+fresh.length+'</dd></div><div><dt>牌组总数</dt><dd>'+scope.cards.length+' 张</dd></div></dl>';
    const decks = scope.overview ? '<section class="card memory-decks"><h2>按章节选牌组</h2><div class="memory-deck-list">'+
      chapters.map(chapter => deckRow(chapter.title,chapter.id,chapterDeck(chapter).cards,now)).join('')+
      '</div>'+deckRow('错题相关','mistakes',getDeck('mistakes').cards,now)+deckRow('AI 错题','ai',aiCards,now)+'</section>' : '';
    return '<div class="memory-dashboard">'+
      '<section class="card memory-overview"><div class="memory-section-head"><h2 tabindex="-1" data-memory-focus>'+scope.title+'</h2>'+
      (scope.overview ? '' : '<a class="btn btn-subtle" href="#flashcards">全部牌组</a>')+'</div>'+
      outcome+stats+'<div class="memory-actions">'+action+'</div></section>'+decks+'</div>';
  }

  function cardMarkup(card) {
    const {reviewed, queue, revealed} = session;
    const chapter = card.ai ? null : chapters.find(item => item.id === card.lesson.chapter);
    const question = card.ai ? escapeText(card.question).replaceAll('\n','<br>') : card.question;
    const answer = card.ai ? escapeText(card.answer).replaceAll('\n','<br>') : card.answer;
    const links = card.ai ? '<a href="'+escapeText(card.href)+'">回看批改与订正</a>'+
      (card.sourceHref?.startsWith('#') ? '<a href="'+escapeText(card.sourceHref)+'">回看出题资料</a>' : '') :
      '<a href="#lesson/'+card.lesson.id+'">回看知识点</a><a href="#methods/'+card.lesson.method+'">解题方法</a><a href="#practice/'+card.lesson.chapter+'">本章练习</a>';
    const state = revealed ? read(card) : null;
    const grading = ratings.map((rating,index) =>
      '<button type="button" class="memory-grade" data-memory-grade="'+rating.id+'" aria-keyshortcuts="'+(index+1)+'"'+
      '><strong>'+rating.label+'</strong><span class="memory-grade-hint">'+rating.hint+'</span>'+
      '<small>'+schedule(rating.id,state,Date.now()).delay+'</small></button>').join('');
    return '<div class="memory-session"><div class="memory-session-head">'+
      '<button type="button" class="btn btn-subtle" data-memory-back>返回牌组</button>'+
      '<span class="meta">第 '+(reviewed+1)+' / '+(reviewed+queue.length)+' 张</span></div>'+
      '<article class="card memory-card">'+
      '<div class="memory-tags"><span class="chip">'+card.type+'</span><span class="meta">'+(chapter?.title || 'AI 练习')+'</span></div>'+
      '<h2 class="memory-question" tabindex="-1"'+(revealed?'':' data-memory-focus')+'>'+question+'</h2>'+
      (revealed ? '<section class="memory-answer"><h3 tabindex="-1" data-memory-focus>参考答案</h3><p>'+answer+'</p></section>'+
        '<p class="memory-rate-label">按实际回忆情况自评</p><div class="memory-ratings" role="group" aria-label="回忆难度">'+grading+'</div>'+
        '<div class="quick memory-links">'+links+'</div>'+
        '<small class="memory-key-hint">键盘 1 至 4 可评分</small>' :
        '<button type="button" class="btn" data-memory-reveal aria-keyshortcuts="Space">显示答案</button>'+
        '<small class="memory-key-hint">空格键可翻卡</small>')+'</article></div>';
  }

  function paint(focus = false) {
    clearTimeout(dueTimer);
    if (!root?.isConnected) return;
    root.innerHTML = (session ? cardMarkup(session.queue[0]) : deckMarkup())+
      (!storageAvailable ? '<p class="meta memory-storage">当前浏览器无法保存复习安排，记录只在此页面打开期间有效。</p>' : '');
    if (focus) {
      const heading = root.querySelector('[data-memory-focus]');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'nearest'});
    }
  }

  function start() {
    const {due,fresh} = partition(scope.cards,Date.now());
    const queue = due.concat(fresh.slice(0,newCardLimit));
    if (!queue.length) return paint();
    completed = 0;
    session = {queue, revealed:false, reviewed:0};
    paint(true);
  }

  function grade(rating) {
    if (!session?.revealed) return;
    const card = session.queue.shift();
    const now = Date.now();
    const previous = read(card);
    if (!previous || previous.dueAt <= now) {
      save(card,schedule(rating,previous,now).state);
      session.reviewed++;
    }
    if (session.queue.length) {
      session.revealed = false;
    } else {
      completed = session.reviewed;
      session = null;
    }
    paint(true);
  }

  document.addEventListener('keydown', event => {
    if (!session || !root?.contains(event.target) || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target.closest('a,button,input,select,textarea,[contenteditable]')) return;
    if (!session.revealed && event.code === 'Space') {
      event.preventDefault();
      session.revealed = true;
      paint(true);
    } else if (session.revealed && /^[1-4]$/.test(event.key)) {
      event.preventDefault();
      grade(ratings[Number(event.key)-1].id);
    }
  });
  window.addEventListener('storage', event => {
    if (root && !session && (event.key === null || event.key.startsWith(storagePrefix))) paint();
  });

  return {
    mount(container,route,lessonId,generated=[]) {
      root = container;
      aiCards = generated;
      scope = getDeck(route,lessonId);
      completed = 0;
      container.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (Object.hasOwn(button.dataset,'memoryStart')) start();
        else if (Object.hasOwn(button.dataset,'memoryBack')) {
          session = null;
          paint(true);
        } else if (Object.hasOwn(button.dataset,'memoryReveal') && session) {
          session.revealed = true;
          paint(true);
        } else if (ratings.some(rating => rating.id === button.dataset.memoryGrade)) grade(button.dataset.memoryGrade);
      });
      paint();
    },
    unmount() {
      clearTimeout(dueTimer);
      root = null;
      session = null;
    }
  };
}
