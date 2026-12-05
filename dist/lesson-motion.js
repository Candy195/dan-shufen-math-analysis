const lessonMotionScenes = {
  definition: [
    ['先画出误差带','目标值是 1。绿带表示离 1 的距离严格小于 ε。',[40]],
    ['缩小容许误差','把 ε 改为 0.20。靠前的项可能留在带外，但尾部的误差一直在变小。',[20]],
    ['找出保证成立的项','当 ε = 0.05 时，1/n < 0.05 等价于 n > 20。从第 21 项起，所有项都在带内。',[5]]
  ],
  arithmetic: [
    ['看原来的比值','数列是 (3n² + 4n − 1)/(n² + 1)。横线标出将要比较的值 3。',[2]],
    ['分子分母同除 n²','化成 (3 + 4/n − 1/n²)/(1 + 1/n²)。低阶项随 n 增大而衰减。',[8]],
    ['读出剩下的主项','分子趋于 3，分母趋于 1。紫色到绿色参考线的距离是 |aₙ − 3|。',[24]]
  ],
  infinitesimal: [
    ['找到两条界','aₙ = (−1)ⁿ/n 在正负之间交替，同时夹在 −1/n 与 1/n 之间。',[2]],
    ['沿尾项向后看','上下两条界逐步靠向同一条水平线，夹在其中的数列项活动范围缩小。',[8]],
    ['让两条界趋于 0','aₙ 的绝对值不超过 1/n，于是误差也趋于 0。',[22]]
  ],
  stolz: [
    ['比较两个商','紫点是 (1 + ⋯ + n)/n²，绿点是相邻两项的差分商。',[2]],
    ['把长求和换成新增的一项','从 n 到 n + 1，分子增加 n + 1，分母增加 2n + 1，所以差分商是 (n + 1)/(2n + 1)。',[8]],
    ['由差分商推出原商极限','n² 严格递增并趋于无穷，差分商趋于 1/2。应用 Stolz 定理，原商也趋于 1/2。',[22]]
  ],
  monotone: [
    ['观察相邻项的方向','aₙ = 1 − 2⁻ⁿ 逐项上升，上方水平线是上界 1。',[2]],
    ['比较数列与上界','每一项都低于 1，第 n 项到 1 的距离是 2⁻ⁿ。',[6]],
    ['从上界确定极限','给定任意正误差，2⁻ⁿ 最终都会小于它。因此 1 还是最小上界，也就是极限。',[14]]
  ],
  subsequence: [
    ['按下标把数列分开','aₙ = (−1)ⁿ + 1/n 的偶数项用紫色，奇数项用绿色。',[2]],
    ['分别沿两列向后看','两列都在失去修正项 1/n，但偶数项靠向 1，奇数项靠向 −1。',[10]],
    ['用两个极限排除全列收敛','如果原数列收敛，所有子列都应趋于同一个数。这里已经找到两个不同极限。',[24]]
  ],
  cauchy: [
    ['去掉最前面的一项','考察 1/n 的尾部。去掉前 N 项后，最大的余项是 1/(N + 1)。',[1]],
    ['给所有尾项加上统一范围','余项全落在 (0,1/(N + 1)] 中，任意两项的距离都小于这个区间长度。',[5]],
    ['把尾部范围压到指定精度','任给 ε，只要 1/(N + 1) < ε，任意 m,n > N 的两项就相距小于 ε。',[14]]
  ],
  limsup: [
    ['取整段尾部的上下确界','从第一项开始，最大值来自第一个偶数下标，最小值来自第一个奇数下标。',[1]],
    ['移动尾部的起点','跳过前面几项后，尾部的上界下移、下界上移。注意图中显示的是尾部的界。',[6]],
    ['比较两条界的最终位置','上确界趋于 1，下确界趋于 −1。两条界各有极限，原数列仍不收敛。',[16]]
  ],
  'function-limit': [
    ['先限制函数值','在 y = 1 周围给一个宽绿带。我们要找一个 x 的范围，使非中心点的像全落进绿带。',[60]],
    ['再选横向邻域','在 x = 1 附近，|x² − 1| = |x − 1|·|x + 1|。在选定的小邻域中可用 3 控制第二因子。',[35]],
    ['ε 收紧时同步收紧 δ','取 δ = ε/3，紫色邻域随 ε 缩小。只要 0 < |x − 1| < δ，函数值就满足要求。',[15]]
  ],
  'point-continuity': [
    ['固定左右靠近的位置','当 x 从两侧趋近 1 时，直线 y = x + 1 都趋向空心点 (1,2)。',[4]],
    ['单独移动点值','把 f(1) 改成 3。实心点移动了，x ≠ 1 时的曲线和双侧极限都保持原样。',[3]],
    ['让点值与极限对齐','当 f(1) 填为 2，两个侧极限和点值相同，函数在这一点连续。',[2]]
  ],
  'derivative-definition': [
    ['先画一条割线','固定 P = (1,1)，在右侧取 Q。两点连线的斜率是差商 2 + h。',[8]],
    ['让 Q 从左侧接近 P','把 h 变为负数后再靠近 0。蓝色割线逐步贴近绿色切线。',[-1]],
    ['区分极限与代入','当 h = 0 时，两点重合，差商未定义。它从两侧逼近的共同值是 2。',[0]]
  ],
  'derivative-rules': [
    ['先看内层函数','计算 y = sin(x²)。x 的变化先传给 u = x²，内层变化率为 2x。',[0.3]],
    ['再乘外层的变化率','sin u 对 u 的变化率为 cos u，所以总斜率是 2x·cos(x²)。绿虚线是当前切线。',[0.9]],
    ['观察外层斜率变号','当 x² 进入 cos u < 0 的范围时，内层仍在增加，复合曲线的切线却向下倾斜。',[1.6]]
  ],
  'uniform-continuity': [
    ['固定横向距离','在 y = x² 上取相距 0.10 的两个点。从原点附近开始观察。',[0]],
    ['让两点一起向右走','保持横向距离不变，竖直距离从 0.01 增大。曲线越陡，同样的步长造成的变化越大。',[1.5]],
    ['把图上的现象推广','对任意固定正步长 h，(x+h)²−x² = 2xh+h² 都会随着 x 增大而增大，说明整条正半轴上不能用统一步长控制误差。',[4]]
  ],
  'interval-mean': [
    ['连接两个端点','在 [0,b] 上，蓝色割线的斜率等于平均变化率 b。',[1]],
    ['寻找平行切线','y = x² 的切线斜率是 2x。取 ξ = b/2，就得到斜率同样为 b 的绿线。',[2]],
    ['移动端点再检验条件','改变 b 后两条线依然平行。一般情形由闭区间连续和开区间可导保证至少有一个这样的点。',[3]]
  ],
  'taylor-local': [
    ['比较原函数和两种近似','用常数 1 或二阶多项式 1 − x²/2 来近似 cos x。先看离展开点较远的位置。',[1.25]],
    ['把观察点移向展开点','靠近 0 后，两种近似误差都变小，二阶近似的误差下降得更快。',[0.55]],
    ['用余项解释误差','cos x 的三次项系数为 0，二阶近似的绝对误差可用 |x|⁴/24 控制。',[0.15]]
  ],
  'curve-curvature': [
    ['从顶点的切线出发','抛物线 y = ax² 在原点的切线水平。绿色圆与抛物线在原点相切。',[0.5]],
    ['改变弯曲程度','增大 a 时，顶点的曲率 κ = 2a 增大。此时曲率圆需要变小。',[1]],
    ['比较半径与曲率','R = 1/κ。弯得越急，对应曲率圆的半径越小。',[2]]
  ],
  'global-graph': [
    ['先定位第一个驻点','对 x³ − 3x，一阶导数在 x = −1 由正变负，这里是一个局部极大点。',[-1]],
    ['区分拐点与极值点','经过 x = 0 时，二阶导数变号，但一阶导数没有变号。这里是拐点。',[0]],
    ['再定位另一个驻点','经过 x = 1 时，一阶导数由负变正，这里是局部极小点。',[1]]
  ],
  'global-optimization': [
    ['写出可行区间','用 20 米围栏并借墙做一边，可得面积 A(x) = x(20 − 2x)，0 ≤ x ≤ 10。',[0]],
    ['在内部找驻点','A′(x) = 20 − 4x，在 x = 5 处等于 0，这个候选点的面积为 50。',[5]],
    ['与另一个端点比较','x = 10 和 x = 0 的面积都为 0，因此 x = 5 给出闭区间最大值。',[10]]
  ],
  'riemann-sums': [
    ['先把曲边区域切开','对 [0,1] 上递增的 x²，左端矩形给下估计，右端矩形给上估计。',[2]],
    ['减小每段的宽度','增加等分段数，两组矩形越来越贴近曲线。上下和之差恰好是 1/n。',[8]],
    ['观察两组和夹向同一点','当 n 增大时，差趋于 0。两组和都趋于定积分的值 1/3。',[24]]
  ],
  'darboux-integrability': [
    ['让一个区间跨过跳点','阶跃函数在 1/2 左侧为 0，右侧为 1（含跳点）。跨过跳点的小区间上下高度相差 1。',[3]],
    ['细分并观察仍有误差的位置','除跳点附近影响到一个小区间外，其他区间的上、下矩形完全重合。',[9]],
    ['将上下和的差压小','这里只有 1/n 的总差。即使有一个跳点，仍能把上下和之差做得任意小。',[23]]
  ],
  'indefinite-substitution': [
    ['从一个原函数出发','函数 x 的一个原函数是 x²/2。先把另一个原函数向下平移。',[-1.5]],
    ['调到两条曲线重合','当积分常数 C = 0 时两条曲线重合。观察 x = 1 对应的斜率。',[0]],
    ['再向上平移','加了常数之后，函数值变了，同一横坐标处的切线斜率仍相同。',[1.5]]
  ],
  'indefinite-techniques': [
    ['拆成两个因子','绿色面积表示 ∫₀ᵇ xeˣ dx。取 u = x，dv = eˣ dx，便于分别求导和积分。',[0.3]],
    ['分清边界项和剩余积分','分部积分把原式写成 beᵇ − ∫₀ᵇ eˣ dx。变化较快的乘积被分成两个可直接计算的量。',[0.9]],
    ['核对差值代表面积','∫₀ᵇ xeˣ dx = beᵇ − (eᵇ − 1)。三个读数可以互相核对。',[1.6]]
  ],
  'integral-properties': [
    ['读出函数值的上下界','在 [0,b] 上，f(x)=1+2x 的最小值为 1、最大值为 1+2b。',[0.5]],
    ['把高度乘以底边','用两个矩形夹住曲边区域。底边都是 b，高度分别取最小值和最大值。',[1.1]],
    ['核对积分落在两个界之间','低界是 b，高界是 b(1+2b)，实际积分 b+b² 始终夹在中间。',[2]]
  ],
  'definite-computation': [
    ['从负贡献开始累积','f(t) = 2t − 1 在 t < 0.5 时为负，所以上限刚开始移动时，累积值下降。',[0.2]],
    ['找到累积方向改变的点','上限 x = 0.5 时，端点函数值等于 0，累积函数 A 在这里斜率为 0。',[0.5]],
    ['把端点值读成累积斜率','x > 0.5 时 A 开始上升。在每个位置都可比较 A′(x) 和 f(x)，它们相等。',[1.7]]
  ],
  'integral-geometry': [
    ['先确认哪条曲线在上方','在 [0,1] 上，y = x 在 y = x² 上方，切片高度是 x − x²。',[0.1]],
    ['移动一条竖直切片','在 x = 1/2 附近高度最大。单个切片的高度随着位置而变。',[0.5]],
    ['把切片高度累积起来','将 x − x² 对整个 [0,1] 积分得到面积 1/6。切片越靠近右交点，高度又降到 0。',[1]]
  ],
  'integral-length-physics': [
    ['用一条弦近似弧长','先将 y = x² 在 [0,1] 上的两端直接相连。弦长是第一种近似。',[1]],
    ['把曲线切成更多小弧','把中间采样点连成折线，折线更加贴近原曲线；每段都可用勾股定理计算。',[5]],
    ['把局部弧长写成积分','细分到极限时，每段长度近似 √(1+4x²)·Δx，积分给出真实弧长。',[18]]
  ],
  'improper-definition': [
    ['先在有限区间上积分','对 1/x、1/x² 都先积到同一个截断上限 T。',[2]],
    ['把截断上限推远','ln T 还在增长，另一条 1 − 1/T 开始接近水平参考线 1。',[15]],
    ['比较累积的极限','两种被积函数都趋于 0。前一种累积仍发散，后一种则趋于 1，剩余尾部为 1/T。',[50]]
  ],
  'integral-convergence-estimates': [
    ['先看衰减慢于 1/x 的情形','取 p = 0.8。紫线 x⁻ᵖ 衰减更慢，对 [1,∞) 的积分发散。',[0.8]],
    ['找到临界指数','p = 1 时，紫线与参考线重合，积分按 ln T 增长，仍然发散。',[1]],
    ['用尾部公式量化误差','p > 1 时反常积分收敛。截断到 T 后，剩余尾部为 T¹⁻ᵖ/(p − 1)。',[2.15]]
  ]
};

const additionalLessonPlots = (() => {
  const purple = '#5b36be';
  const green = '#08775b';
  const blue = '#3455a3';
  const mint = '#a8e5ce';
  const violet = '#e4d8f9';
  const rounded = (value, places=3) => value.toFixed(places);
  const dots = (points,color=green,type='dots') => ({points,color,type});
  const dash = (x0,y0,x1,y1,color=blue) => ({points:[[x0,y0],[x1,y1]],color,type:'dash'});
  const curve = (start,end,fn) => Array.from({length:81},(_,i)=>{
    const x = start+(end-start)*i/80;
    return [x,fn(x)];
  });
  const sequence = (n,fn) => Array.from({length:n},(_,i)=>[i+1,fn(i+1)]);
  const ticks = (...values) => values.map(value=>[value,String(value)]);
  const control = (id,label,min,max,step,value) => ({id,label,min,max,step,value});
  const axis = (x,y,xTicks,yTicks,unit='自变量 x') => ({x,y,xTicks,yTicks,unit});
  const region = (x,y,color) => ({x,y,color});
  const area = (start,end,fn,color) => ({points:[[start,0],...curve(start,end,fn),[end,0]],color});

  return {
    arithmetic: {
      title:'有理式的主项如何显出极限',
      intro:'紫点是 (3n² + 4n − 1)/(n² + 1)，绿线标出极限 3。',
      controls:[control('main-term-index','显示至第 n 项',1,24,1,2)],
      metrics:['当前 aₙ','低阶修正项 aₙ − 3','参考极限'],
      graph([n]) {
        const f = k => 3+(4*k-4)/(k*k+1);
        return {...axis([1,24],[2.92,3.94],[1,6,12,18,24],ticks(3,3.2,3.4,3.6,3.8),'项数 n'),
          series:[dash(1,3,24,3,green),dots(sequence(n,f),purple),dash(n,3,n,f(n),green),dots([[n,f(n)]])],
          values:[rounded(f(n)),rounded(f(n)-3),'3'],
          note:'aₙ − 3 = (4n − 4)/(n² + 1)。分子比分母低一阶，修正项最终趋于 0。'};
      }
    },
    infinitesimal: {
      title:'正负两条界怎样夹到同一个极限',
      intro:'绿点交替落在上、下两条界上。图中的曲线连接对应的界，数列本身只取整数下标。',
      controls:[control('squeeze-index','显示至第 n 项',1,24,1,2)],
      metrics:['下界 −1/n','当前数列项','上界 1/n'],
      graph([n]) {
        const upper = x => 1/x;
        const lower = x => -1/x;
        const f = x => (-1)**x/x;
        return {...axis([1,24],[-1.1,1.1],[1,6,12,18,24],ticks(-1,-.5,0,.5,1),'项数 n'),
          series:[{points:curve(1,24,upper),color:blue},{points:curve(1,24,lower),color:blue},
            dash(1,0,24,0),dots(sequence(n,f)),dash(n,lower(n),n,upper(n),green)],
          values:[rounded(lower(n)),rounded(f(n)),rounded(upper(n))],
          note:'上下界都趋于 0。夹逼定理把两条界的收敛传给位于其中的数列。'};
      }
    },
    stolz: {
      title:'比较原商和差分商',
      intro:'紫点是 (1 + ⋯ + n)/n²，绿点是差分商 (n + 1)/(2n + 1)。',
      controls:[control('stolz-index','显示至第 n 项',1,24,1,2)],
      metrics:['原商','差分商','共同极限'],
      graph([n]) {
        const original = k => (k+1)/(2*k);
        const difference = k => (k+1)/(2*k+1);
        return {...axis([1,24],[.47,1.04],[1,6,12,18,24],ticks(.5,.6,.7,.8,.9,1),'项数 n'),
          series:[dash(1,.5,24,.5),dots(sequence(n,original),purple),dots(sequence(n,difference))],
          values:[rounded(original(n)),rounded(difference(n)),'1/2'],
          note:'证明要检查分母数列 n² 严格递增并且趋向 +∞。此时才可以由差分商收敛推出原商收敛。'};
      }
    },
    monotone: {
      title:'单调有界时，极限在哪里',
      intro:'绿点是 aₙ = 1 − 2⁻ⁿ，蓝色虚线标出上界 1。',
      controls:[control('monotone-index','显示至第 n 项',1,16,1,2)],
      metrics:['当前 aₙ','距上界的差','上确界'],
      graph([n]) {
        const f = k => 1-2**(-k);
        return {...axis([1,16],[.43,1.07],[1,4,8,12,16],ticks(.5,.625,.75,.875,1),'项数 n'),
          series:[dash(1,1,16,1),dots(sequence(n,f)),dash(n,f(n),n,1,green)],
          values:[rounded(f(n),6),(2**(-n)).toPrecision(3),'1'],
          note:'上界不要求被任何一项取到。任取比 1 小的候选上界，总能找到更靠后的数列项超过它。'};
      }
    },
    subsequence: {
      title:'将奇数项与偶数项分别追踪',
      intro:'aₙ = (−1)ⁿ + 1/n，偶数项用紫色，奇数项用绿色。',
      controls:[control('subsequence-index','显示至第 n 项',2,24,1,2)],
      metrics:['最后一个偶数项','最后一个奇数项','两个子列的极限'],
      graph([n]) {
        const even = n-n%2, odd = n-1+n%2;
        const f = k => (-1)**k+1/k;
        const points = sequence(n,f);
        return {...axis([1,24],[-1.2,1.65],[1,6,12,18,24],ticks(-1,-.5,0,.5,1,1.5),'项数 n'),
          series:[dash(1,1,24,1,purple),dash(1,-1,24,-1,green),
            dots(points.filter(([k])=>k%2===0),purple),dots(points.filter(([k])=>k%2===1))],
          values:[rounded(f(even)),rounded(f(odd)),'1 和 −1'],
          note:'两条子列趋于不同的值。一个有界数列可以拥有多个极限点。'};
      }
    },
    'derivative-rules': {
      title:'链式法则怎样决定切线斜率',
      intro:'紫线是 sin(x²)，绿色虚线是标记点处的切线。调整 x 并比较内外层变化率。',
      controls:[control('chain-observation','观察位置 x',0,1.7,.05,.3)],
      metrics:['内层变化率 2x','外层变化率 cos(x²)','切线斜率'],
      graph([x]) {
        const f = t => Math.sin(t*t);
        const y = f(x), outside = Math.cos(x*x), slope = 2*x*outside;
        return {...axis([0,1.75],[-.3,1.2],[0,.5,1,1.5],ticks(0,.25,.5,.75,1)),
          series:[{points:curve(0,1.75,f)},dash(0,y-slope*x,1.75,y+slope*(1.75-x),green),dots([[x,y]])],
          values:[rounded(2*x),rounded(outside),rounded(slope)],
          note:'切线斜率 = 内层变化率 × 外层变化率。符号由两个因子的乘积决定。'};
      }
    },
    'darboux-integrability': {
      title:'一个跳点怎样影响上下和',
      intro:'阶跃函数在 1/2 左侧取 0，右侧及 1/2 处取 1。绿色是下矩形，浅紫色是上矩形多出的部分。',
      controls:[control('darboux-count','等分段数 n',2,24,1,3)],
      metrics:['下和 Lₙ','上和 Uₙ','上下和之差'],
      graph([n]) {
        let low = 0, high = 0;
        const step = x => Number(x>=.5);
        const regions = [];
        for (let i=0;i<n;i++) {
          const span = [i/n,(i+1)/n];
          const min = step(span[0]), max = step(span[1]);
          low += min/n;
          high += max/n;
          regions.push(region(span,[0,min],mint),region(span,[min,max],violet));
        }
        return {...axis([0,1],[0,1.12],[0,.25,.5,.75,1],ticks(0,.5,1)),regions,
          series:[{points:[[0,0],[.5,0]]},{points:[[.5,1],[1,1]]},dots([[.5,0]],purple,'open'),dots([[.5,1]],purple)],
          values:[rounded(low),rounded(high),rounded(high-low)],
          note:'用闭小区间取上、下确界。即使 1/2 恰在分割点上，跳点左侧的小区间仍贡献一个宽度为 1/n 的差。'};
      }
    },
    'indefinite-techniques': {
      title:'把分部积分的两项放回图上核对',
      intro:'绿色区域在 xeˣ 下方，从 0 到上限 b。面积可以通过边界项扣去剩余积分求出。',
      controls:[control('parts-upper','积分上限 b',.1,1.6,.05,.3)],
      metrics:['边界项 beᵇ','剩余积分 eᵇ − 1','原积分'],
      graph([b]) {
        const f = x => x*Math.exp(x);
        const boundary = f(b), remaining = Math.expm1(b);
        return {...axis([0,1.6],[0,8.5],[0,.4,.8,1.2,1.6],ticks(0,2,4,6,8)),
          areas:[area(0,b,f,'#c6efdf')],
          series:[{points:curve(0,1.6,f)},dash(b,0,b,boundary,green),dots([[b,boundary]])],
          values:[rounded(boundary),rounded(remaining),rounded(boundary-remaining)],
          note:'分部积分来自乘积法则。这里原函数是 (x − 1)eˣ + C，代入 0 和 b 得到同一个结果。'};
      }
    },
    'integral-properties': {
      title:'用两个矩形夹住定积分',
      intro:'取 f(x)=1+2x。绿、紫虚线分别给出下、上矩形的高度，绿色填充是曲边区域。',
      controls:[control('integral-comparison','区间右端 b',.2,2,.05,.5)],
      metrics:['下界 b','积分 b+b²','上界 b(1+2b)'],
      graph([b]) {
        const f = x => 1+2*x, upper = f(b);
        return {...axis([0,2],[0,5.2],[0,.5,1,1.5,2],ticks(0,1,2,3,4,5)),
          areas:[area(0,b,f,'#c6efdf')],
          series:[{points:curve(0,2,f)},dash(0,1,b,1,green),dash(0,upper,b,upper,blue),
            dash(b,0,b,upper,blue),dots([[b,upper]])],
          values:[rounded(b),rounded(b+b*b),rounded(b*upper)],
          note:'比较时三个面积都用了同一个底边 b，可直接应用 m(b−a) ≤ ∫ f ≤ M(b−a)。'};
      }
    },
    'integral-length-physics': {
      title:'从折线长度逼近曲线弧长',
      intro:'对 y = x² 在 [0,1] 上的弧，绿色折线连结等分采样点。坐标轴使用相同尺度。',
      controls:[control('arc-chords','折线段数 n',1,20,1,1)],
      metrics:['折线长度','积分给出的弧长','两者差值'],
      graph([n]) {
        const f = x => x*x;
        const polyline = Array.from({length:n+1},(_,i)=>[i/n,f(i/n)]);
        const approximate = polyline.slice(1).reduce((sum,[x,y],i)=>
          sum+Math.hypot(x-polyline[i][0],y-polyline[i][1]),0);
        const exact = Math.sqrt(5)/2+Math.asinh(2)/4;
        return {...axis([0,1.05],[0,1.05],[0,.25,.5,.75,1],ticks(0,.5,1)),equalScale:true,
          series:[{points:curve(0,1,f)},{points:polyline,color:green},dots(polyline)],
          values:[rounded(approximate,5),rounded(exact,5),rounded(exact-approximate,5)],
          note:'折线总长趋于 ∫₀¹ √(1+4x²) dx。每段长度来自横向变化和纵向变化的勾股关系。'};
      }
    },
    'integral-convergence-estimates': {
      title:'改变衰减指数，比较收敛与尾部大小',
      intro:'紫线是 x⁻ᵖ，蓝线是临界形状 1/x。绿色标出截断位置 T = 10。',
      controls:[control('tail-exponent','衰减指数 p',.65,2.2,.05,.8)],
      metrics:['对 [1,∞) 的积分','T = 10 时剩余尾部','临界指数'],
      graph([p]) {
        const f = x => x**(-p);
        return {...axis([1,14],[0,1.05],[1,5,10,14],ticks(0,.25,.5,.75,1)),
          series:[{points:curve(1,14,x=>1/x),type:'dash',color:blue},{points:curve(1,14,f)},
            dash(10,0,10,f(10),green),dots([[10,f(10)]])],
          values:[p>1?'收敛':'发散',p>1?rounded(10**(1-p)/(p-1),5):'无有限尾部','p = 1'],
          note:'收敛条件来自 p 型积分公式。截断以后，尾部误差还与 p 距临界值 1 有多远有关。'};
      }
    }
  };
})();

function lessonMotionSpec(id, fallback) {
  const plot = additionalLessonPlots[id] || fallback;
  return plot ? {...plot,scenes:lessonMotionScenes[id]} : null;
}

function lessonMotionControls(sceneCount) {
  return '<div class="lesson-motion"><div class="lesson-motion-actions">'+
    '<button type="button" class="btn" data-motion-play>播放动画</button>'+
    '<button type="button" class="btn btn-subtle" data-motion-back aria-label="上一步动画">上一步</button>'+
    '<button type="button" class="btn btn-subtle" data-motion-next aria-label="下一步动画">下一步</button></div>'+
    '<div class="control lesson-motion-progress"><label for="lesson-motion-stage">动画步骤'+
    ' <output data-motion-count></output></label><input type="range" id="lesson-motion-stage" min="1" max="'+sceneCount+'" step="1" value="1"></div>'+
    '<div class="lesson-motion-caption" aria-live="polite"><h3 data-motion-title></h3>'+
    '<p data-motion-caption></p></div></div>';
}

function bindLessonMotion(studio, scenes, inputs, redraw) {
  const play = studio.querySelector('[data-motion-play]');
  const back = studio.querySelector('[data-motion-back]');
  const next = studio.querySelector('[data-motion-next]');
  const slider = studio.querySelector('#lesson-motion-stage');
  const count = studio.querySelector('[data-motion-count]');
  const heading = studio.querySelector('[data-motion-title]');
  const caption = studio.querySelector('[data-motion-caption]');
  const visiblePanel = studio.closest('details');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const listenerOptions = {signal:listeners.signal};
  const stepDuration = 4200;
  const transition = 950;
  const totalDuration = scenes.length*stepDuration;
  let elapsed = 0, started = 0, request = 0, stepIndex = -1, exploring = false;

  function updatePlayLabel() {
    play.textContent = request ? '暂停' : elapsed >= totalDuration ? '重播' :
      elapsed && !exploring ? '继续播放' : '播放动画';
  }

  function showStep(index) {
    const [title,description] = scenes[index];
    stepIndex = index;
    heading.textContent = title;
    caption.textContent = description;
    count.textContent = (index+1)+' / '+scenes.length;
    slider.value = index+1;
    slider.setAttribute('aria-valuetext','第 '+(index+1)+' 步，'+title);
    back.disabled = index === 0;
    next.disabled = index === scenes.length-1;
  }

  function draw() {
    const index = Math.min(scenes.length-1,Math.floor(elapsed/stepDuration));
    const target = scenes[index][2];
    const origin = index > 0 ? scenes[index-1][2] : target;
    const ratio = motionPreference.matches ? 1 : Math.min(1,(elapsed-index*stepDuration)/transition);
    const eased = ratio*ratio*(3-2*ratio);
    if (stepIndex !== index) showStep(index);
    let changed = false;
    inputs.forEach((input,i)=>{
      const previous = input.value;
      input.value = origin[i]+(target[i]-origin[i])*eased;
      if (previous !== input.value) changed = true;
    });
    if (changed) redraw();
  }

  function pause() {
    cancelAnimationFrame(request);
    request = 0;
    updatePlayLabel();
  }

  function pointTo(index) {
    pause();
    exploring = false;
    stepIndex = -1;
    elapsed = index*stepDuration+(index ? transition : 0);
    draw();
    updatePlayLabel();
  }

  function tick(now) {
    elapsed = Math.min(totalDuration,now-started);
    draw();
    if (elapsed >= totalDuration) pause();
    else request = requestAnimationFrame(tick);
  }

  play.addEventListener('click',()=>{
    if (request) return pause();
    if (elapsed >= totalDuration || exploring) pointTo(elapsed >= totalDuration ? 0 : stepIndex);
    started = performance.now()-elapsed;
    request = requestAnimationFrame(tick);
    updatePlayLabel();
  },listenerOptions);
  back.addEventListener('click',()=>pointTo(Math.max(0,stepIndex-1)),listenerOptions);
  next.addEventListener('click',()=>pointTo(Math.min(scenes.length-1,stepIndex+1)),listenerOptions);
  slider.addEventListener('input',()=>pointTo(Number(slider.value)-1),listenerOptions);
  for (const input of inputs) {
    input.addEventListener('input',()=>{
      exploring = true;
      pause();
      heading.textContent = '自由调节';
      caption.textContent = '观察参数变化怎样影响图形和读数。播放或切换步骤可返回动画设定。';
    },listenerOptions);
  }
  visiblePanel?.addEventListener('toggle',()=>{
    if (!visiblePanel.open) pause();
  },listenerOptions);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) pause();
  },listenerOptions);
  pointTo(0);
  return ()=>{
    pause();
    listeners.abort();
  };
}
