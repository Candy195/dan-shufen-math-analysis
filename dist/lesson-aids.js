"use strict";

const lessonProofs = {
  definition:[{
    title:'数列极限的唯一性',
    claim:'若实数数列 xₙ 收敛，则它只有一个极限。',
    steps:[
      ['让两个误差带分开','假设 xₙ 同时趋于 a 和 b，且 a≠b。取 ε=|a−b|/3>0。按两次极限定义，存在阈值 N₁、N₂，分别保证 |xₙ−a|&lt;ε 和 |xₙ−b|&lt;ε。'],
      ['让同一项满足两次估计','取 n>max{N₁,N₂}。由三角不等式得到下式，和 ε 的取值矛盾。','|a−b| ≤ |a−xₙ|+|xₙ−b| &lt; 2|a−b|/3。'],
      ['得出结论','假设 a≠b 导致矛盾，所以 a=b。']
    ]
  }],
  arithmetic:[{
    title:'数列乘积的极限定理',
    claim:'若 xₙ→a、yₙ→b，且 a、b 均为实数，则 xₙyₙ→ab。',
    steps:[
      ['先控制一个因子','因为 yₙ→b，充分靠后的各项绝对值至多为 |b|+1。取 M=|b|+1。'],
      ['把乘积误差拆开','在充分靠后的位置，可把总误差估计为两个分别趋于零的量。','|xₙyₙ−ab| = |(xₙ−a)yₙ+a(yₙ−b)| ≤ M|xₙ−a|+|a|·|yₙ−b|。'],
      ['用定义合并估计','任取 ε>0。分别要求 |xₙ−a|&lt;ε/(2M)、|yₙ−b|&lt;ε/[2(|a|+1)]，再取这些要求和有界要求对应的最大阈值。这样总误差小于 ε，故乘积极限为 ab。']
    ]
  }],
  infinitesimal:[{
    title:'夹逼定理',
    claim:'若充分靠后时 aₙ≤bₙ≤cₙ，且 aₙ、cₙ 都趋于 L，则 bₙ→L。',
    steps:[
      ['同时控制两条边界','任取 ε>0。因为 aₙ→L，可取 N₁ 使 n>N₁ 时 aₙ>L−ε；因为 cₙ→L，可取 N₂ 使 n>N₂ 时 cₙ&lt;L+ε。'],
      ['把中间项夹进误差带','取 N 同时不小于 N₁、N₂ 以及原不等式开始成立的阈值。对任意 n>N，有下式。','L−ε &lt; aₙ ≤ bₙ ≤ cₙ &lt; L+ε。'],
      ['回到极限定义','因此 |bₙ−L|&lt;ε。因为 ε 任意，bₙ→L。']
    ]
  }],
  stolz:[{
    title:'Stolz 定理的有限极限情形',
    claim:'若 yₙ 严格递增到 +∞，且相邻差分商趋于有限数 L，则 xₙ/yₙ→L。',
    steps:[
      ['把目标改成零误差','令 zₙ=xₙ−Lyₙ，则 (zₙ₊₁−zₙ)/(yₙ₊₁−yₙ)→0。给定 ε>0，取 M 使 k≥M 时 |zₖ₊₁−zₖ|≤(ε/2)(yₖ₊₁−yₖ)。严格递增保证右侧非负。'],
      ['把相邻差累加','对 n>M，将 zₙ 从 z<sub>M</sub> 逐项加差，并应用三角不等式。','|zₙ|≤|z<sub>M</sub>|+(ε/2)(yₙ−y<sub>M</sub>)。'],
      ['用增长的分母压掉固定项','充分大的 n 时 yₙ>0。除以 yₙ 后，固定部分可用 (|z<sub>M</sub>|+(ε/2)|y<sub>M</sub>|)/yₙ 控制，最终小于 ε/2。故 |xₙ/yₙ−L|&lt;ε。']
    ]
  }],
  monotone:[{
    title:'单调有界定理',
    claim:'单调不减且有上界的实数数列收敛到它的上确界。',
    steps:[
      ['用上确界确定候选值','令 s=sup{xₙ:n≥1}。集合非空且有上界，所以 s 是有限实数。'],
      ['用最小上界找到一项','任取 ε>0，s−ε 不是全体项的上界。因此存在 N，使 x<sub>N</sub>>s−ε。'],
      ['用单调性控制后续全部项','对 n≥N，单调性给出 xₙ≥x<sub>N</sub>，上界给出 xₙ≤s，因此 s−ε&lt;xₙ≤s。由定义，xₙ→s。单调不增且有下界时，对 −xₙ 使用同一论证。']
    ]
  }],
  subsequence:[{
    title:'有界数列必有收敛子列',
    claim:'每个有界实数数列都可以抽出一个收敛子列。',
    steps:[
      ['反复保留含有无穷多下标的一半','用闭区间 I₀=[a,b] 装下全部数列项。把它分成两个闭半区间，至少一个含有无穷多个下标对应的项。保留这个半区间，并继续二分，得到 I₁⊇I₂⊇⋯。'],
      ['让选出的下标严格递增','每个 Iⱼ 都含有无穷多下标，所以可从中选取 x<sub>nⱼ</sub>，并使 nⱼ>nⱼ₋₁。这里数值可以重复，下标必须递增。'],
      ['用区间长度控制子列误差','区间长度是 (b−a)/2ʲ，趋于 0。按闭区间套定理，有唯一公共点 ξ。因为 ξ 与 x<sub>nⱼ</sub> 均在 Iⱼ 内，其距离至多是区间长度，因此 x<sub>nⱼ</sub>→ξ。']
    ]
  }],
  cauchy:[{
    title:'实数数列的柯西收敛准则',
    claim:'实数数列收敛，当且仅当对每个 ε>0，存在 N 使所有 m,n>N 都满足 |xₘ−xₙ|&lt;ε。',
    steps:[
      ['证明收敛必能控制任意两项','若 xₙ→L，就为 ε/2 取阈值 N。m,n>N 时，|xₘ−xₙ|≤|xₘ−L|+|xₙ−L|&lt;ε。'],
      ['由柯西条件得到一个收敛子列','将 ε 取 1，固定一个阈值后的下标 m。此后各项都落在距 xₘ 小于 1 的区间内，前面的项又只有有限多个，所以整个数列有界。由有界数列子列定理，可取 x<sub>nⱼ</sub>→L。'],
      ['把子列的极限推广到整个数列','任取 ε>0，为 ε/2 取柯西阈值 N。再取一个 nⱼ>N 且 |x<sub>nⱼ</sub>−L|&lt;ε/2 的子列项。对每个 n>N 都有以下估计。','|xₙ−L|≤|xₙ−x<sub>nⱼ</sub>|+|x<sub>nⱼ</sub>−L|&lt;ε。'],
      ['得出结论','因此 xₙ→L。固定的子列项可以和阈值之后任意一项比较，这是充分性证明的关键。']
    ]
  }],
  limsup:[{
    title:'上下极限相等与数列收敛的等价性',
    claim:'对有界实数数列，有限极限存在，当且仅当上极限等于下极限。',
    steps:[
      ['为每个尾部保留两个界','设 U<sub>N</sub>=sup{xₙ:n≥N}，L<sub>N</sub>=inf{xₙ:n≥N}。随着尾部缩小，上界列不增、下界列不减；它们都有界，因此都收敛。'],
      ['证明同界推出收敛','若两列都趋于 L，则对每个 ε>0 可取足够大的 N，使 L−ε&lt;L<sub>N</sub>≤U<sub>N</sub>&lt;L+ε。对所有 n≥N，xₙ 都在这两个界之间，所以 xₙ→L。'],
      ['证明收敛推出同界','若 xₙ→L，对任意 ε>0，充分靠后的整个尾部都包含于 (L−ε,L+ε)，其上下确界都落在 [L−ε,L+ε]。因此它们的极限均为 L。']
    ]
  }],
  'function-limit':[{
    title:'ε–δ 定义与 Heine 判据的等价性',
    claim:'设 a 是定义域的聚点。有限极限 f(x)→L 等价于对每个在定义域内趋于 a、且不等于 a 的数列 xₙ，都有 f(xₙ)→L。',
    steps:[
      ['从邻域控制推出任意点列的控制','设 f(x)→L。给定 ε>0，取使函数误差小于 ε 的 δ。因为 xₙ→a 且 xₙ≠a，充分大的 n 后满足 0&lt;|xₙ−a|&lt;δ，于是 |f(xₙ)−L|&lt;ε。'],
      ['若邻域定义失败，就构造反例点列','若 f(x) 不趋于 L，则存在 ε₀>0，使任意 δ>0 都能在定义域中找到 0&lt;|x−a|&lt;δ 且 |f(x)−L|≥ε₀ 的点。逐次取 δ=1/n，令对应点为 xₙ。'],
      ['用反例点列完成逆向证明','这样 xₙ→a、xₙ≠a，函数值却一直离 L 至少 ε₀，不可能趋于 L。与对所有点列的假设矛盾，故邻域定义成立。']
    ]
  }],
  'point-continuity':[{
    title:'复合函数的连续性',
    claim:'若 g 在 a 处连续，f 在 b=g(a) 处连续，且复合在 a 附近有定义，则 f∘g 在 a 处连续。',
    steps:[
      ['先从外层函数倒推所需精度','任取 ε>0。由 f 在 b 处连续，存在 η>0，使定义域内任意 u 满足 |u−b|&lt;η 时，就有 |f(u)−f(b)|&lt;ε。这里 u=b 时也成立。'],
      ['再由内层函数取得这个精度','由 g 在 a 处连续，对上述 η 取 δ>0。只要 |x−a|&lt;δ，就有 |g(x)−b|&lt;η。'],
      ['合并两层邻域','将 u=g(x) 代入外层结论，得到 |f(g(x))−f(g(a))|&lt;ε。因此复合函数在 a 处连续。']
    ]
  }],
  'derivative-definition':[{
    title:'可导推出连续',
    claim:'若 f 在 a 点有有限导数，则 f 在 a 点连续。',
    steps:[
      ['将差值写成差商乘增量','当 h≠0 时，有以下恒等式。','f(a+h)−f(a)=h·[f(a+h)−f(a)]/h。'],
      ['利用差商已有有限极限','可导意味着差商趋于 f′(a)，因此它在充分小的去心邻域中有界。设其绝对值至多为 M。则 |f(a+h)−f(a)|≤M|h|→0。'],
      ['解释反向为何不成立','这只能推出连续。比如 f(x)=|x| 在 0 处连续，左差商恒为 −1、右差商恒为 1，因此不可导。']
    ]
  }],
  'derivative-rules':[{
    title:'链式法则',
    claim:'若 g 在 a 处可导，f 在 b=g(a) 处可导，且复合在 a 附近有定义，则 (f∘g)′(a)=f′(b)g′(a)。',
    steps:[
      ['写出外层函数的线性展开','由 f 可导，可写 f(b+k)−f(b)=[f′(b)+η(k)]k，其中 η(k)→0 并约定 η(0)=0。这样 k=0 的情况也满足等式，不必除以内层增量。'],
      ['把内层函数的增量代进去','令 k=g(a+h)−g(a)。因为 g 可导所以连续，h→0 时 k→0；当 h≠0 时 k/h→g′(a)。'],
      ['让复合差商取极限','复合差商等于 [f′(b)+η(k)]·k/h，两因子的极限分别是 f′(b) 与 g′(a)。由极限的乘法法则，得到链式法则。']
    ]
  }],
  'uniform-continuity':[{
    title:'闭区间上的连续函数一致连续',
    claim:'若 f 在有限闭区间 [a,b] 上连续（端点取相应单侧连续），则 f 在 [a,b] 上一致连续。',
    steps:[
      ['否定能共用 δ 的结论','若不一致连续，则存在 ε₀>0。对每个 n 可取 xₙ,yₙ∈[a,b]，使 |xₙ−yₙ|&lt;1/n，但 |f(xₙ)−f(yₙ)|≥ε₀。'],
      ['让两组点趋到同一个点','xₙ 有界，可抽出 x<sub>nⱼ</sub>→ξ。闭区间包含极限点，所以 ξ∈[a,b]。由 |x<sub>nⱼ</sub>−y<sub>nⱼ</sub>|→0，同下标的 y<sub>nⱼ</sub> 也趋于 ξ。'],
      ['使用连续性导出矛盾','在 ξ 处连续，所以两组函数值均趋于 f(ξ)，其差的绝对值趋于 0，和始终至少为 ε₀ 矛盾。故 f 一致连续。']
    ]
  }],
  'interval-mean':[
    {
      title:'从 Rolle 定理到 Lagrange 中值定理',
      claim:'若 f 在 [a,b] 连续、在 (a,b) 可导，则至少有一个 ξ∈(a,b)，使 f′(ξ) 等于端点割线的斜率。',
      steps:[
        ['先说明端点等值的情形','若 f(a)=f(b)，且 f 恒定，则内部任一点导数都为 0。若 f 不恒定，闭区间上至少有一个最大值或最小值不同于端点值；对应的取值点在内部。由 Fermat 定理，该点导数为 0。这就是 Rolle 定理。'],
        ['减去端点所确定的直线','设割线斜率 k=[f(b)−f(a)]/(b−a)，令 g(x)=f(x)−f(a)−k(x−a)。g 在闭区间连续、内部可导，且 g(a)=g(b)=0。'],
        ['把辅助函数的零导数还原','Rolle 定理给出 ξ 使 g′(ξ)=0。因 g′(ξ)=f′(ξ)−k，得到 f′(ξ)=k。']
      ]
    },
    {
      title:'介值定理的零点情形',
      claim:'若 f 在 [a,b] 上连续且 f(a)f(b)&lt;0，则至少有一个内点 ξ 满足 f(ξ)=0。',
      steps:[
        ['递归保留异号的半区间','二分当前区间。若中点函数值为 0，证明结束。否则中点必与其中一个端点异号，保留这个端点与中点围成的半区间。'],
        ['用闭区间套找到两端的共同极限','若一直没有遇到零点，区间嵌套且长度依次减半。由闭区间套定理，左右端点都趋于同一点 ξ。区间左、右端的函数值一直保持原来的异号方向。'],
        ['通过连续性把符号传给极限','假设左端函数值为负，右端为正。连续性使两列函数值都趋于 f(ξ)，故 f(ξ) 同时不大于 0 且不小于 0，因此等于 0。原端点函数值非零，所以 ξ 位于内部。']
      ]
    }
  ],
  'taylor-local':[{
    title:'带 Lagrange 余项的 Taylor 公式',
    claim:'若 f 在包含 a 与 x 的线段上有直到 n+1 阶连续导数，且 x≠a，则 Taylor 多项式的误差等于 f<sup>(n+1)</sup>(ξ)(x−a)<sup>n+1</sup>/(n+1)!，ξ 在 a 与 x 之间。',
    steps:[
      ['把展开点改成变量','固定 x，设 G(t)=f(x)−∑<sub>k=0</sub><sup>n</sup> f<sup>(k)</sup>(t)(x−t)ᵏ/k!，以及 H(t)=(x−t)<sup>n+1</sup>。两者在 t=x 时都为 0，要求的误差正是 G(a)。'],
      ['观察相邻项求导后相消','对 G 的有限和求导：每一项的系数导数项，和下一项对 (x−t) 的求导项抵消，只剩最高阶项。','G′(t)=−f<sup>(n+1)</sup>(t)(x−t)ⁿ/n!，H′(t)=−(n+1)(x−t)ⁿ。'],
      ['应用 Cauchy 中值定理','在线段内部 H′ 非零。对 G、H 在以 a、x 为端点的闭区间用 Cauchy 中值定理，得 G(a)/H(a)=G′(ξ)/H′(ξ)。化简右式，再乘 H(a)，即为所述余项。']
    ]
  }],
  'curve-curvature':[{
    title:'参数曲率公式的推导',
    claim:'若平面曲线 r(t)=(x(t),y(t)) 二阶连续可导且 r′(t) 非零，则 κ=|x′y″−y′x″|/(x′²+y′²)<sup>3/2</sup>。',
    steps:[
      ['把速度分解为大小与方向','在正则点附近取连续可微的切向角 φ，记速度大小为 v=√(x′²+y′²)>0，单位切向量 T=(cos φ,sin φ)，左法向量 N=(−sin φ,cos φ)。有 r′=vT 及 ds/dt=v。'],
      ['取行列式去掉沿切向的变化','求导得 r″=v′T+vφ′N。由于 det(T,T)=0、det(T,N)=1，故 det(r′,r″)=v²φ′。'],
      ['把方向变化换算成每单位弧长','曲率是 |dφ/ds|=|φ′|/v。代入 φ′ 的表达式，得到 κ=|det(r′,r″)|/v³，也就是所述公式。']
    ]
  }],
  'global-graph':[{
    title:'导数符号与单调性',
    claim:'若 f 在区间内可导且 f′≥0，则 f 单调不减；若 f′>0，则严格递增。对于负号情形结论方向反转。',
    steps:[
      ['任选一对需要比较的点','从区间内任取 x&lt;y。可导性保证 f 在 [x,y] 连续且在 (x,y) 可导。由 Lagrange 中值定理，有 ξ∈(x,y) 使 f(y)−f(x)=f′(ξ)(y−x)。'],
      ['由同一符号控制整个区间','y−x>0，所以 f′(ξ)≥0 给出 f(y)≥f(x)；在 f′ 始终为正的情形给出 f(y)>f(x)。以上比较对任意 x&lt;y 都成立。'],
      ['联到符号表','查到导数的零点或函数断点后，在各个区间分别使用上述结论，再通过两侧符号来判断有没有局部极值。']
    ]
  }],
  'global-optimization':[{
    title:'Fermat 极值必要条件',
    claim:'若 f 在区间内点 c 可导，并在 c 有局部极值，则 f′(c)=0。',
    steps:[
      ['从局部极大值获得两侧差商的符号','若 c 是局部极大点，充分小的 h 满足 f(c+h)−f(c)≤0。除以 h 后，当 h>0 时差商≤0；当 h&lt;0 时差商≥0。'],
      ['比较左右两个差商极限','因可导，左右差商极限相等。该值既≤0 又≥0，故 f′(c)=0。局部极小点可对 −f 应用上述论证。'],
      ['理解条件的用途','它筛选内部可导的极值候选点。比如 f(x)=x³ 在 0 的导数为 0，但 0 两侧仍严格递增；是否有极值还需进一步判断。']
    ]
  }]
};

const lessonDiagrams = (() => {
  const green='#08775b';
  const violet='#5b36be';
  const indigo='#3455a3';
  const marker='#906b9c';
  const softGreen='#b8ecdc75';
  const softViolet='#dcd0ff93';
  const points=(a,b,y)=>Array.from({length:b-a+1},(_,i)=>[a+i,y(a+i)]);
  const curve=(a,b,y)=>Array.from({length:121},(_,i)=>{
    const x=a+(b-a)*i/120;
    return [x,y(x)];
  });
  const ticks=(...values)=>values.map(x=>[x,String(x)]);
  const line=(x1,y1,x2,y2,color=marker)=>({points:[[x1,y1],[x2,y2]],type:'dash',color});
  const dot=(points,color=green,type='dots')=>({points,type,color});
  const dec=(value,digits=2)=>value.toFixed(digits);
  const interval=(a,b)=>'('+dec(a)+'，'+dec(b)+')';

  return {
    definition:{
      title:'ε 越小，数列要从第几项起才全部进入误差带？',
      intro:'画出 xₙ=1+(−1)ⁿ/n 的前 24 项。绿色带是距 1 小于 ε 的范围，绿点表示从阈值之后开始的项。',
      controls:[{id:'sequence-epsilon',label:'误差半径 ε',min:5,max:50,step:5,value:20,display:p=>dec(p/100)}],
      metrics:['误差带','阈值 Nε','从哪一项起'],
      graph([p]) {
        const e=p/100, N=Math.floor(100/p);
        const x=n=>1+(-1)**n/n;
        return {
          x:[1,24],xTicks:[1,6,12,18,24],unit:'下标 n',
          y:[0,2],yTicks:ticks(0,0.5,1,1.5,2),
          regions:[{x:[1,24],y:[1-e,1+e],color:softGreen}],
          series:[line(1,1,24,1),line(N,0,N,2),dot(points(1,N,x),violet),dot(points(N+1,24,x))],
          values:[interval(1-e,1+e),N,'第 '+(N+1)+' 项'],
          note:'误差恰为 1/n，严格小于 ε 需要 n>1/ε。图只画出前 24 项，这个不等式适用于其后所有项。'
        };
      }
    },
    cauchy:{
      title:'为什么要比较尾部任意两项？',
      intro:'用 xₙ=1/n 示范。滑动 N，从图上移去前 N 项，观察还可能出现多大的距离。',
      controls:[{id:'cauchy-threshold',label:'去掉前 N 项',min:1,max:14,step:1,value:4}],
      metrics:['尾部最大值','尾部下确界','任意两项距离上界'],
      graph([n]) {
        const upper=1/(n+1);
        return {
          x:[1,20],xTicks:[1,5,10,15,20],unit:'下标 n',
          y:[0,1.07],yTicks:ticks(0,0.25,0.5,0.75,1),
          regions:[{x:[n+1,20],y:[0,upper],color:softGreen}],
          series:[line(n+1,upper,20,upper,green),dot(points(1,n,k=>1/k),marker),dot(points(n+1,20,k=>1/k))],
          values:['1/'+(n+1),'0','1/'+(n+1)],
          note:'只要 m,n>N，两项都在 (0,1/(N+1)] 内。这个界只与 N 有关，和两项隔了多少个下标无关。'
        };
      }
    },
    limsup:{
      title:'移动尾部起点，观察上下界',
      intro:'图中是 xₙ=(−1)ⁿ(1+1/n)。绿色实点是仍在尾部的项，两条虚线是该尾部的上下确界。',
      controls:[{id:'tail-start',label:'尾部从 n=N 开始',min:1,max:16,step:1,value:4}],
      metrics:['上确界 Uₙ','下确界 Lₙ','最终上下极限'],
      graph([n]) {
        const even=n+n%2, odd=n+1-n%2;
        const upper=1+1/even, lower=-1-1/odd;
        const x=k=>(-1)**k*(1+1/k);
        return {
          x:[1,20],xTicks:[1,5,10,15,20],unit:'下标 n',
          y:[-2.1,1.7],yTicks:ticks(-2,-1,0,1),
          regions:[{x:[n,20],y:[lower,upper],color:softViolet}],
          series:[line(n,upper,20,upper,indigo),line(n,lower,20,lower,marker),dot(points(1,n-1,x),marker),dot(points(n,20,x))],
          values:[dec(upper,3),dec(lower,3),'1 和 −1'],
          note:'该尾部的最大值在第一个偶数下标，最小值在第一个奇数下标。两条界越往后越接近 ±1，仍然不重合，所以上下极限不同。'
        };
      }
    },
    'function-limit':{
      title:'把竖直误差带换成横向邻域',
      intro:'在 a=1 处观察 f(x)=x²。绿带表示函数值距 1 小于 ε，紫带表示选择的 x 邻域。',
      controls:[{id:'function-epsilon',label:'函数值误差 ε',min:15,max:60,step:5,value:30,display:p=>dec(p/100)}],
      metrics:['函数值误差带','选取的 δ','横向邻域'],
      graph([p]) {
        const e=p/100,d=e/3;
        return {
          x:[0.62,1.36],xTicks:[0.7,1,1.3],unit:'自变量 x',
          y:[0.35,1.86],yTicks:ticks(0.5,1,1.5),
          regions:[{x:[0.62,1.36],y:[1-e,1+e],color:softGreen},{x:[1-d,1+d],y:[0.35,1.86],color:softViolet}],
          series:[line(0.62,1,1.36,1),{points:curve(0.62,1.36,x=>x*x)},dot([[1,1]])],
          values:[interval(1-e,1+e),dec(d,3),interval(1-d,1+d)],
          note:'0<|x−1|<δ 时 |x+1|<3，因此 |x²−1|<3δ=ε。横向邻域两端和中心点不参与这次极限检验。'
        };
      }
    },
    'point-continuity':{
      title:'点值与极限值什么时候对得上？',
      intro:'对 x≠1 画 y=x+1。在 x=1 处，空心点是两侧共同趋近的位置，实心点是指定的函数值。',
      controls:[{id:'point-value',label:'指定的点值 f(1)',min:0,max:4,step:0.25,value:3}],
      metrics:['左极限','右极限','连续性'],
      graph([value]) {
        return {
          x:[0,2],xTicks:[0,1,2],unit:'自变量 x',
          y:[0,4.2],yTicks:ticks(0,1,2,3,4),
          series:[{points:[[0,1],[2,3]]},dot([[1,2]],violet,'open'),dot([[1,value]])],
          values:['2','2',value===2?'连续':'不连续'],
          note:value===2?'实心点填在极限位置上，两个侧极限与点值都等于 2。':'移动实心点只改变 f(1)，两侧极限一直都是 2。'
        };
      }
    },
    'derivative-definition':{
      title:'让割线逼近切线',
      intro:'固定 P=(1,1)，移动抛物线 y=x² 上的另一点 Q。蓝色虚线是割线，绿色虚线是 P 点切线。',
      controls:[{id:'difference-h',label:'横坐标改变量 h',min:-8,max:8,step:1,value:5,display:n=>dec(n/10,1)}],
      metrics:['Q 的横坐标','割线斜率','切线斜率'],
      graph([offset]) {
        const h=offset/10, slope=2+h;
        const secant=offset===0?[]:[line(0,1-slope,2,1+slope,indigo)];
        return {
          x:[0,2],xTicks:[0,0.5,1,1.5,2],unit:'自变量 x',
          y:[-2,4.15],yTicks:ticks(-2,0,2,4),
          series:[{points:curve(0,2,x=>x*x)},line(0,-1,2,3,green),...secant,dot([[1,1],[1+h,(1+h)**2]])],
          values:[dec(1+h),offset===0?'此时未定义':dec(slope),'2'],
          note:offset===0?'Q 与 P 重合，割线没有定义。导数 2 是从两侧趋近时割线斜率的极限。':'差商化简为 2+h。从左或右让 h 趋于 0，割线的斜率都趋于 2。'
        };
      }
    },
    'uniform-continuity':{
      title:'同样近的两个点，函数值总是同样近吗？',
      intro:'在 f(x)=x² 上把两个横坐标始终保持相距 0.10，一起向右移动，比较两点的竖直高度差。',
      controls:[{id:'uniform-x',label:'第一个点的横坐标',min:0,max:4,step:0.1,value:1,display:x=>dec(x,1)}],
      metrics:['固定横向间距','实际高度差','是否小于 0.30'],
      graph([x]) {
        const y=x+0.1, gap=0.2*x+0.01;
        return {
          x:[0,4.2],xTicks:[0,1,2,3,4],unit:'自变量 x',
          y:[0,18],yTicks:ticks(0,5,10,15),
          series:[{points:curve(0,4.2,t=>t*t)},line(x,x*x,y,x*x,green),line(y,x*x,y,y*y,green),dot([[x,x*x],[y,y*y]])],
          values:['0.10',dec(gap),gap<0.3?'是':'否'],
          note:'高度差为 0.2x+0.01。图展示固定间距在不同位置的效果；若要否定整个半轴的一致连续性，对任意固定间距都可用同样的公式把两点充分向右移。'
        };
      }
    },
    'interval-mean':{
      title:'找一条与端点割线平行的切线',
      intro:'对 y=x² 使用区间 [0,b]。蓝色虚线连结两个端点，绿色虚线是中值点处的切线。',
      controls:[{id:'mean-end',label:'右端点 b',min:1,max:3,step:0.1,value:2,display:v=>dec(v,1)}],
      metrics:['割线斜率','中值点 ξ','ξ 处切线斜率'],
      graph([b]) {
        const c=b/2;
        return {
          x:[0,3.2],xTicks:[0,1,2,3],unit:'自变量 x',
          y:[-2.6,10.6],yTicks:ticks(-2,0,3,6,9),
          series:[{points:curve(0,3.2,x=>x*x)},line(0,0,b,b*b,indigo),line(0,-c*c,3.2,3.2*b-c*c,green),dot([[0,0],[b,b*b]],indigo),dot([[c,c*c]])],
          values:[dec(b),dec(c),dec(2*c)],
          note:'割线的斜率是 b。f′(ξ)=2ξ，因此 ξ=b/2 处的切线正好与割线平行。'
        };
      }
    },
    'taylor-local':{
      title:'离展开点越近，多项式近似有多准？',
      intro:'以 0 展开 cos x。紫线是原函数，蓝色虚线是常数近似 1，绿色虚线是二阶近似 1−x²/2。',
      controls:[{id:'taylor-eval',label:'取值点 x',min:0,max:1.3,step:0.05,value:0.6,display:v=>dec(v)}],
      metrics:['cos x','常数近似误差','二阶近似误差'],
      graph([x]) {
        const exact=Math.cos(x), second=t=>1-t*t/2;
        const err0=1-exact, err2=Math.abs(exact-second(x));
        const small=v=>v===0?'0':v.toPrecision(3);
        return {
          x:[-1.3,1.3],xTicks:[-1,-0.5,0,0.5,1],unit:'取值点 x',
          y:[0.1,1.08],yTicks:ticks(0.25,0.5,0.75,1),
          series:[line(-1.3,1,1.3,1,indigo),{points:curve(-1.3,1.3,second),type:'dash',color:green},
            {points:curve(-1.3,1.3,Math.cos)},line(x,0.1,x,1,marker),dot([[x,exact]])],
          values:[dec(exact,5),small(err0),small(err2)],
          note:'对 cos x，二阶多项式也正好是三阶多项式，因为三次项系数为 0。由四阶余项，二阶近似误差不超过 |x|⁴/24。'
        };
      }
    },
    'curve-curvature':{
      title:'用曲率圆比较抛物线在顶点的弯曲',
      intro:'紫线为 y=ax²，绿色圆为顶点处的曲率圆，两条曲线在原点相切。图中横纵坐标用相同尺度。',
      controls:[{id:'parabola-a',label:'抛物线系数 a',min:0.5,max:2,step:0.1,value:1,display:v=>dec(v,1)}],
      metrics:['顶点曲率 κ','曲率半径 R','圆心纵坐标'],
      graph([a]) {
        const r=1/(2*a);
        const circle=Array.from({length:121},(_,i)=>{
          const angle=i*Math.PI/60;
          return [r*Math.cos(angle),r+r*Math.sin(angle)];
        });
        return {
          x:[-1.5,1.5],xTicks:[-1,0,1],unit:'横坐标 x',equalScale:true,
          y:[0,2.45],yTicks:ticks(0,1,2),
          series:[line(-1.5,0,1.5,0),{points:curve(-1.5,1.5,x=>a*x*x)},{points:circle,color:green},dot([[0,0],[0,r]])],
          values:[dec(2*a),dec(r),dec(r)],
          note:'在原点，y′=0 而 y″=2a，所以 κ=2a。a 越大，顶点附近弯得越急，拟合的曲率圆半径越小。'
        };
      }
    },
    'global-graph':{
      title:'一阶导数和二阶导数各在看什么？',
      intro:'曲线为 f(x)=x³−3x，蓝点标出两个驻点。移动绿点，比较斜率符号与弯曲方向。',
      controls:[{id:'graph-position',label:'观察位置 x',min:-2,max:2,step:0.1,value:0.5,display:v=>dec(v,1)}],
      metrics:['一阶导数 f′','二阶导数 f″','该点含义'],
      graph([x]) {
        const f=x=>x**3-3*x;
        const kind=x===-1?'局部极大':x===1?'局部极小':x===0?'拐点':Math.abs(x)>1?'递增区间':'递减区间';
        return {
          x:[-2,2],xTicks:[-2,-1,0,1,2],unit:'自变量 x',
          y:[-2.3,2.3],yTicks:ticks(-2,-1,0,1,2),
          series:[line(0,-2.3,0,2.3,marker),{points:curve(-2,2,f)},dot([[-1,2],[1,-2]],indigo),dot([[x,f(x)]])],
          values:[dec(3*x*x-3),dec(6*x),kind],
          note:'f′ 的符号告诉你往右走是升还是降；f″ 的符号告诉你斜率是增加还是减少。x=0 处 f″ 变号，这里是拐点。'
        };
      }
    },
    'global-optimization':{
      title:'把端点与驻点放在同一张图上比较',
      intro:'用 20 m 围栏借墙围出矩形，横轴是垂直墙的边长 x，纵轴是面积。蓝点表示两个端点与驻点。',
      controls:[{id:'fence-side',label:'垂直墙的边长 x',min:0,max:10,step:0.25,value:3,display:v=>dec(v)+' m'}],
      metrics:['当前面积','最大面积','最优边长 x'],
      graph([x]) {
        const area=t=>t*(20-2*t);
        return {
          x:[0,10],xTicks:[0,2.5,5,7.5,10],unit:'边长 m',
          y:[0,53],yTicks:ticks(0,10,20,30,40,50),
          series:[{points:curve(0,10,area)},dot([[0,0],[5,50],[10,0]],indigo),dot([[x,area(x)]])],
          values:[dec(area(x))+' m²','50 m²','5 m'],
          note:'约束给出 0≤x≤10。面积函数在内点 x=5 取驻值 50，而两个端点面积均为 0，所以这里的最大值在内点。'
        };
      }
    }
  };
})();
