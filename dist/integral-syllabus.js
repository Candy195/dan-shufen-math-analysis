"use strict";

const integralSyllabus = (() => {
  function task(prompt,hint,reason,answer,options) {
    const steps=Array.isArray(reason)?reason:[['推导',reason]];
    return {prompt,hint,outline:[hint,answer],solution:[...steps,['结论',answer]],options};
  }
  function family(title,reference,build,reviewSettings,...settings) {
    return {title,reference,items:settings.map(args=>build(...args)),variant:build(...reviewSettings)};
  }
  const source={
    riemann:'积分讲义 01 §2',
    darboux:'积分讲义 02 §2',
    properties:'积分讲义 03 两版本 §2',
    application:'积分讲义 04 §2–4',
    indefinite:'积分讲义 05 §2–3',
    definite:'积分讲义 06 §2–3',
    improper:'积分讲义 07 §2–3',
    global:'积分讲义 08 §3–4',
    exercises:'不定积分习题'
  };
  const integral=(a,b,f)=>'∫<sub>'+a+'</sub><sup>'+b+'</sup> '+f+' dx';
  const power=(x,k)=>x+'<sup>'+k+'</sup>';
  const num=x=>String(x).replace('-', '−');

  const rightLinear=(b,k)=>task('用右端点 Riemann 和计算 '+integral(0,b,k+'x')+'。','先求 Δx 与第 i 个右端点。',
    '等分后 Δx='+b+'/n，xᵢ='+b+'i/n。右端点和为 ('+k*b*b+'/n²)∑i。代入 ∑i=n(n+1)/2，得 ('+k*b*b+'/2)(1+1/n)。',
    '令 n→∞，积分为 '+k*b*b/2+'。',[String(k*b*b/2),String(k*b*b),String(k*b*b/4),'0']);
  const leftSquare=(b)=>task('用左端点和计算 '+integral(0,b,'x²')+'。','左端点下标取 0 到 n−1。',
    '左端点和为 ('+b**3+'/n³)∑<sub>i=0</sub><sup>n−1</sup>i²。平方和等于 (n−1)n(2n−1)/6，所以左和为 '+b**3+'(1−1/n)(2−1/n)/6。函数连续，Riemann 和可用于计算积分。',
    '积分为 '+b**3+'/3。');
  const midpoint=(b,k)=>task('求 f(x)='+k+'x 在 [0,'+b+'] 上任意等分的中点和。','在每段中取 (i−1/2)Δx。',
    'Δx='+b+'/n，中点为 '+b+'(i−1/2)/n。和为 ('+k*b*b+'/n²)∑(i−1/2)。其中 ∑(i−1/2)=n²/2。',
    '任意 n 的中点和都是 '+k*b*b/2+'，也就是该定积分。');
  const signed=(b)=>task('求 '+integral(-b,b,'x')+'，并求曲线与横轴围成的总面积。','把横轴下的有符号贡献和面积分开。',
    '两侧都是底、高均为 '+b+' 的直角三角形。左段积分为 −'+b*b/2+'，右段积分为 '+b*b/2+'，两块几何面积均取正值。',
    '积分等于 0；总面积为 '+b*b+'。');
  const mesh=(a,b,c)=>task('分点依次为 0、'+a+'、'+b+'、'+c+'。求分割的模。',
    '分割的模取最长一段的宽度。','相邻分点差依次为 '+a+'、'+(b-a)+'、'+(c-b)+'。模是三者的最大值。',
    '分割的模为 '+Math.max(a,b-a,c-b)+'。');
  const constant=(a,b,c)=>task('用任意带标记分割证明 '+integral(a,b,String(c))+' 的值与取点无关。',
    '每个标记点的函数值都一样。','对任意分割和任意标记，和为 '+c+'∑Δxᵢ='+c+'·('+b+'−'+a+')。因此分割加细不会改变和。',
    '积分为 '+c*(b-a)+'。');
  const samples=(b,k)=>task('把极限 lim<sub>n→∞</sub>(1/n)∑<sub>i=1</sub><sup>n</sup> '+k+'('+b+'i/n)² 写成积分并求值。',
    '把 1/n 写成 (b/n)/b。','在 [0,'+b+'] 等分宽度是 '+b+'/n，右端点 '+b+'i/n。原和为对应 Riemann 和的 1/'+b+' 倍，因连续性趋于 (1/'+b+')'+integral(0,b,k+'x²')+'。',
    '积分结果乘 1/'+b+' 后为 '+k*b*b+'/3。');

  const gapLine=(b,k)=>task('将 [0,'+b+'] 等分成 n 段，求 f(x)='+k+'x 的 Darboux 上下和之差。',
    '每段振幅等于斜率乘段长。','每段长 '+b+'/n，振幅 '+k*b+'/n。上和减下和是所有振幅乘以段宽后的和，因此差为 '+k*b*b+'/n。',
    '上下和之差趋于 0，所以函数 Riemann 可积。');
  const jump=(b,c,l,r)=>task('在 [0,'+b+'] 上，f(x) 在 x&lt;'+c+' 时等于 '+l+'，在 x≥'+c+' 时等于 '+r+'。证明可积并求积分。',
    '只要把跳点附近可能有振幅的区间缩短。','选很短的区间覆盖跳点，其他每段上函数恒定，上下和之差只来自短区间，至多 |'+r+'−'+l+'| 乘其长度。因此可积。分段积分时，单独修改一个端点不影响值。',
    '定积分为 '+l+'·'+c+'+'+r+'·'+(b-c)+'='+ (l*c+r*(b-c))+'。');
  const dirichlet=(a,b,h)=>task('判定 [ '+a+'，'+b+' ] 上的函数是否 Riemann 可积：有理点取 '+h+'，无理点取 0。',
    '每个非退化子区间同时有有理数和无理数。','每段上确界为 '+h+'、下确界为 0。任意分割的上和等于 '+h*(b-a)+'，下和等于 0。这个正差不能通过加细消除。',
    '函数不可积。',['不可积','可积且积分为 0','可积且积分为 '+h*(b-a),'可积且积分为 '+h*(b-a)/2]);
  const monotoneGap=(b,rise)=>task('已知 f 在 [0,'+b+'] 单调不减，且 f('+b+')−f(0)='+rise+'。用等分证明可积并估计上下和之差。',
    '每段振幅是两个端点的差，累加后中间项相消。','每段宽为 '+b+'/n，振幅为 f(xᵢ)−f(xᵢ₋₁)。求和得到 U−L=('+b+'/n)[f('+b+')−f(0)]='+b*rise+'/n。',
    '差趋于 0，故函数可积。');
  const continuousGap=(b,L)=>task('若在 [0,'+b+'] 上有 |f(x)−f(y)|≤'+L+'|x−y|，给出任意分割的上下和差上界。',
    '用分割的模控制每段振幅。','记模为 δ。在每段上振幅≤'+L+'δ，因此乘以各段长度再相加得到 U−L≤'+L+'δ·'+b+'。该不等式对所有分割成立。',
    '上界为 '+L*b+'δ；当 δ→0，由 Darboux 判别法可积。');
  const refinement=(l,m,h)=>task('原区间长度为 '+(l+m)+'，下确界为 0、上确界为 '+h+'。细分后左段宽 '+l+' 且值域在 [0,'+h/2+']，右段宽 '+m+' 且值域在 ['+h/2+','+h+']，各端值均能取到。比较细分前后上下和。',
    '各段分别用上、下确界乘宽度。','原上和 '+(l+m)*h+'，原下和 0。新上和为 '+l+'×'+h/2+'+'+m+'×'+h+'；新下和为 '+m+'×'+h/2+'。',
    '新上和 '+(l*h/2+m*h)+'，新下和 '+m*h/2+'；细分使上和下降、下和上升。');
  const singlePoint=(b,a,k)=>task('f(x)=0，只有 x='+a+' 时 f(x)='+k+'。证明它在 [0,'+b+'] 上可积并求值。',
    '只围住这一点，就能让非零贡献任意小。','选覆盖该点的分割小区间，使所有接触该点的区间总长度小于 ε/'+k+'。下和为 0，上和小于 ε。',
    '上、下积分都为 0，故原积分为 0。');
  const topic=(id,title,summary,equation,note,method,families)=>({id,title,summary,equation,note,method,families});
  const sums=topic('riemann-sums','Riemann 和与定积分定义',
    '把区间分割，在每段选一个标记点，将函数值乘宽度后求和。当分割的模趋于零，若任意取点都趋于同一值，就得到定积分。',
    '∫<sub>a</sub><sup>b</sup> f(x) dx = lim<sub>‖P‖→0</sub> ∑ f(ξᵢ)Δxᵢ',
    '模是最长一段的宽度。左端点、右端点或中点和是便于计算的实例。横轴下方对积分作负贡献。',
    ['分割、取点、求和、取极限','Riemann 和、积分定义与有符号面积','先写区间宽度与采样点，再用求和公式计算；从数列识别积分时核对因子是否等于段宽。'],[
      family('右端点和',source.riemann,rightLinear,[4,1],[1,2],[2,1],[3,2]),
      family('平方函数的左端点和',source.riemann,leftSquare,[4],[1],[2],[3]),
      family('线性函数的中点和',source.riemann,midpoint,[3,4],[1,2],[2,3],[4,1]),
      family('有符号积分与面积',source.riemann,signed,[4],[1],[2]),
      family('分割的模',source.riemann,mesh,[1,4,9],[1,3,4],[2,3,6]),
      family('常值函数与任意取点',source.riemann,constant,[2,5,4],[0,2,3],[1,5,2]),
      family('把点列极限换成积分',source.definite,samples,[4,3],[2,1],[3,2])
    ]);
  const darboux=topic('darboux-integrability','Darboux 上下和与可积性',
    '对子区间用上确界和下确界代替标记值，便得到上和与下和。细化分割使两者越来越紧。',
    'Riemann 可积 ⇔ 对任意 ε>0，存在 P 使 U(f,P)−L(f,P)&lt;ε',
    '闭区间上的连续函数与有界单调函数都可积。跳点可以单独控制，但每个小区间都大幅振荡时，上下和可能一直分开。',
    ['分段估计振幅','连续、单调、分段和振荡函数的可积性','写 U−L=∑ωᵢΔxᵢ，控制每段振幅；反例证明该差对任意分割都不会任意小。'],[
      family('线性函数的上下和差',source.darboux,gapLine,[4,2],[1,2],[2,3],[3,1]),
      family('孤立跳跃的影响',source.darboux,jump,[6,2,3,5],[2,1,1,3],[4,1,2,5],[5,3,0,2]),
      family('每段都振荡的反例',source.darboux,dirichlet,[2,5,3],[0,1,1],[0,2,1],[1,3,2]),
      family('单调函数的振幅相消',source.darboux,monotoneGap,[3,5],[1,3],[2,4]),
      family('连续性给出统一误差上界',source.darboux,continuousGap,[4,3],[2,2],[3,4]),
      family('细分如何改变上下和',source.darboux,refinement,[2,1,8],[1,1,4],[1,2,6]),
      family('单点改值与积分不变',source.properties,singlePoint,[4,2,3],[1,.5,1],[3,1,2])
    ]);

  const linear=(a,b)=>a+'x'+(b<0?'−'+Math.abs(b):'+'+b);
  const logLinear=(a,b)=>task('求 ∫ dx/('+linear(a,b)+')。','令 u='+linear(a,b)+'。',
    '在不经过分母零点的区间上，du='+a+' dx，积分化为 (1/'+a+')∫du/u。',
    '结果为 ln|'+linear(a,b)+'|/'+a+'+C。');
  const expLinear=(a,b)=>task('求 ∫ e<sup>'+linear(a,b)+'</sup> dx。','把整个指数作为新变量。',
    '令 u='+linear(a,b)+'，则 du='+a+' dx，且 ∫eᵘdu=eᵘ+C。补上变量换元的常数因子。',
    '结果为 e<sup>'+linear(a,b)+'</sup>/'+a+'+C。',['e<sup>'+linear(a,b)+'</sup>/'+a+'+C','e<sup>'+linear(a,b)+'</sup>+C',a+'e<sup>'+linear(a,b)+'</sup>+C','ln|'+linear(a,b)+'|+C']);
  const tangentPower=(n)=>task('求 ∫ tan<sup>'+n+'</sup>x sec²x dx。','找出 tan x 的微分。',
    '在 cos x≠0 的任一连续区间，令 u=tan x，则 du=sec²x dx。积分变成 ∫u<sup>'+n+'</sup>du。',
    '结果为 tan<sup>'+(n+1)+'</sup>x/'+(n+1)+'+C。');
  const rootSin=(a)=>task('在 x>0 时求 ∫ sin('+ (a===1?'':a)+'√x)/√x dx。','令 u=√x，此时 dx/√x=2du。',
    '由 x=u²、dx=2u du，原积分等于 2∫sin('+a+'u)du。积分后代回 u。',
    '结果为 −(2/'+a+')cos('+a+'√x)+C。');
  const arcsinRoot=(a)=>task('求 ∫ dx/√(1−'+a+'x²)。','令 u=√'+a+'·x，使根式成为标准形式。',
    '在 |x|&lt;1/√'+a+' 内，du=√'+a+' dx。于是积分为 (1/√'+a+')∫du/√(1−u²)，被积函数是 arcsin u 的导数。',
    '结果为 arcsin(√'+a+'·x)/√'+a+'+C。');
  const squareArctan=(a,b)=>task('求 ∫ dx/('+a+'+'+b+'x²)。','先提出常数，再让二次项系数变为 1。',
    '取 u=√('+b+'/'+a+')x，dx=√('+a+'/'+b+')du。原积分化为 [1/√('+a*b+')]∫du/(1+u²)。',
    '结果为 arctan[√('+b+'/'+a+')x]/√'+a*b+'+C。');
  const logSine=(a)=>task('求 ∫ sin x cos x/('+a+'+sin²x) dx。','分母的导数与分子只差常数 2。',
    '令 u='+a+'+sin²x，则 du=2sin x cos x dx。因为 u>0，原积分化为 (1/2)∫du/u。',
    '结果为 (1/2)ln('+a+'+sin²x)+C。');

  const xExp=(a)=>task('求 ∫ x e<sup>'+a+'x</sup> dx。','分部积分时令 u=x、dv=e<sup>'+a+'x</sup>dx。',
    '有 du=dx、v=e<sup>'+a+'x</sup>/'+a+'。于是原积分为 xe<sup>'+a+'x</sup>/'+a+'−(1/'+a+')∫e<sup>'+a+'x</sup>dx。',
    '结果为 e<sup>'+a+'x</sup>(x/'+a+'−1/'+a*a+')+C。');
  const xLog=(n)=>task('在 x>0 时求 ∫ x<sup>'+n+'</sup>ln x dx。','让对数因子求导，幂函数因子积分。',
    '取 u=ln x、dv=x<sup>'+n+'</sup>dx，有 du=dx/x、v=x<sup>'+(n+1)+'</sup>/'+(n+1)+'。于是积分为 x<sup>'+(n+1)+'</sup>ln x/'+(n+1)+'−(1/'+(n+1)+')∫x<sup>'+n+'</sup>dx。',
    '结果为 x<sup>'+(n+1)+'</sup>[ln x/'+(n+1)+'−1/'+(n+1)**2+']+C。');
  const arctanPart=(a)=>task('求 ∫ arctan('+a+'x) dx。','令 u=arctan('+a+'x)，dv=dx。',
    '分部积分得 x arctan('+a+'x)−∫'+a+'x/(1+'+a*a+'x²) dx。后一积分令 t=1+'+a*a+'x²，dt='+2*a*a+'x dx。',
    '结果为 x arctan('+a+'x)−ln(1+'+a*a+'x²)/'+(2*a)+'+C。');
  const partialFraction=(a)=>task('求 ∫ dx/[x(x+'+a+')]。','把分母拆成两个一次因子。',
    '在 x≠0、−'+a+' 的各个连通区间，1/[x(x+'+a+')]=(1/'+a+')[1/x−1/(x+'+a+')]。',
    '结果为 (1/'+a+')ln|x/(x+'+a+')|+C。');
  const completeSquare=(a)=>task('求 ∫ dx/(x²−'+2*a+'x+'+(a*a+1)+')。','将分母配方为平方加 1。',
    '分母为 (x−'+a+')²+1。令 u=x−'+a+'，du=dx。用 arctan u 的导数直接积分。',
    '结果为 arctan(x−'+a+')+C。');
  const sineReduction=(n)=>task('用分部积分建立 I<sub>'+n+'</sub>=∫sin<sup>'+n+'</sup>x dx 与低两阶积分的关系。',
    '把一项 sin x 分给 dv，余下的幂分给 u。',
    '取 u=sin<sup>'+(n-1)+'</sup>x、dv=sin x dx，得到 I<sub>'+n+'</sub>=−sin<sup>'+(n-1)+'</sup>x cos x+'+(n-1)+'∫sin<sup>'+(n-2)+'</sup>x cos²x dx。利用 cos²x=1−sin²x，最后的积分等于 I<sub>'+(n-2)+'</sub>−I<sub>'+n+'</sub>（原函数相差常数不计）。',
    '因此 I<sub>'+n+'</sub>=−sin<sup>'+(n-1)+'</sup>x cos x/'+n+'+('+ (n-1)+'/'+n+')I<sub>'+(n-2)+'</sub>+C。');
  const halfAngle=(a)=>task('在不跨越半角代换奇点的区间内求 ∫ dx/('+a+'+sin x)。',
    '令 t=tan(x/2)，将 sin x 与 dx 同时化成 t 的有理式。',
    'sin x=2t/(1+t²)，dx=2dt/(1+t²)。原积分变为 ∫2dt/[ '+a+'t²+2t+'+a+' ]。设 u='+a+'t+1，则分母=(u²+'+(a*a-1)+')/'+a+'，得到 ∫2du/(u²+'+(a*a-1)+')。',
    '结果为 2 arctan[('+a+'tan(x/2)+1)/√'+(a*a-1)+']/√'+(a*a-1)+'+C。');
  const substitution=topic('indefinite-substitution','原函数与不定积分换元',
    '不定积分是一族原函数。在一个区间上，任意两个原函数之差为常数。换元时要同时替换自变量和微分。',
    '∫ f(g(x))g′(x) dx = F(g(x))+C，F′=f',
    '对数原函数注意绝对值。反三角原函数注意定义域。可以对结果求导核对。',
    ['寻找已知原函数或内层微分','常用积分公式、凑微分与根式换元','先找内层和它的导数，写清 du 和常数因子，积分后回代并验算。'],[
      family('线性分母的对数原函数',source.exercises+' §2.1 (1) 及变式',logLinear,[6,1],[4,-3],[3,2],[5,-1]),
      family('线性指数换元',source.exercises+' §2.1 (4) 及变式',expLinear,[5,3],[3,2],[2,1],[4,-1]),
      family('正切幂的凑微分',source.exercises+' §2.1 (8) 及变式',tangentPower,[8],[10],[4],[6]),
      family('平方根换元',source.exercises+' §2.1 (12) 及变式',rootSin,[3],[1],[2]),
      family('反正弦型积分',source.exercises+' §2.1 (2) 及变式',arcsinRoot,[5],[2],[3]),
      family('反正切型积分',source.exercises+' §2.1 (6) 及变式',squareArctan,[4,3],[2,5],[3,2]),
      family('分母导数型积分',source.exercises+' §2.1 (20) 及变式',logSine,[4],[1],[2])
    ]);
  const parts=topic('indefinite-techniques','分部积分与有理化',
    '分部积分来自乘积求导。分式可以拆成简单部分，某些根式或三角有理式可以通过合适的代换化为有理函数。',
    '∫u dv = uv−∫v du',
    '选择 u 时考虑求导后能否简化；选择 dv 时要能写出 v。三角半角代换须在相应的连通区间内使用。',
    ['把复杂积分化成较简单的积分','分部积分、部分分式、递推和半角代换','先识别乘积、分母或特殊结构。必要时配方或分解，再明确剩余积分比原式简单。'],[
      family('多项式乘指数',source.exercises+' §2.3 (1) 及变式',xExp,[4],[2],[1],[3]),
      family('幂函数乘对数',source.exercises+' §2.3 (12) 及变式',xLog,[4],[2],[1],[3]),
      {title:'反三角函数的分部积分',reference:source.exercises+' §2.3 (6)–(7) 及变式',variant:arctanPart(3),items:[
        arctanPart(1),arctanPart(2),
        task('在 −1&lt;x&lt;1 时求 ∫ arcsin x dx。','令 u=arcsin x、dv=dx。',
          '由分部积分，原式为 x arcsin x−∫x/√(1−x²) dx。令 t=1−x²，dt=−2x dx，后一积分为 −√(1−x²)+C。',
          '原积分为 x arcsin x+√(1−x²)+C。')
      ]},
      family('拆成部分分式',source.indefinite,partialFraction,[4],[1],[3]),
      family('二次分母配方',source.exercises+' §2.1 (17) 及变式',completeSquare,[3],[1],[2]),
      family('由分部积分得到递推',source.exercises+' §2.5 (1)',sineReduction,[8],[4],[6]),
      family('三角有理式的半角换元',source.exercises+' §2.8 (2) 及变式',halfAngle,[4],[2],[3])
    ]);

  const bounds=(b,k,c)=>task('不用原函数，估计 '+integral(0,b,k+'x²+'+c)+' 的上下界。',
    '先找整个区间上的最小值和最大值。','因为 0≤x²≤'+b*b+'，被积函数介于 '+c+' 与 '+(k*b*b+c)+'。积分保持逐点不等式，比较两个常值函数的积分。',
    '积分介于 '+c*b+' 与 '+(k*b*b+c)*b+' 之间。');
  const weighted=(b,k)=>task('找出 c∈[0,'+b+']，使 '+integral(0,b,k+'x·x²')+'='+k+'c·'+integral(0,b,'x²')+'。',
    '积分中值定理中的权函数是非负的 x²。',
    '被平均函数 '+k+'x 连续，权函数 x² 非负且积分为 '+b**3+'/3>0。左侧积分为 '+k*b**4+'/4。两边除以权函数积分，再除以 '+k+'。',
    '可取 c='+3*b+'/4。');
  const schwarz=(b)=>task('在 [0,'+b+'] 上用 Cauchy–Schwarz 不等式估计 (∫x dx)²，并与真值比较。所有积分都取该区间。',
    '把 x 写成 x·1，平方后比较两个平方积分的乘积。',
    '由 Cauchy–Schwarz，(∫x dx)²≤(∫x² dx)(∫1 dx)='+b**4+'/3。用原函数直接计算，左边实际等于 '+b**4+'/4。',
    '上界为 '+b**4+'/3，真值为 '+b**4+'/4，严格小于上界。');
  const jensen=(b)=>task('令 X 是 [0,'+b+'] 上的均匀平均，比较 x² 的平均与 x 的平均的平方。',
    '先把积分除以区间长度；凸函数会满足 Jensen 不等式。',
    'x 的平均为 '+b+'/2，x² 的平均为 '+b*b+'/3。也可积分 (x−'+b+'/2)²≥0 后展开，得到两数之差。',
    'x² 的平均比 x 的平均的平方大 '+b*b+'/12。');
  const oriented=(a,b,k)=>task('已知 '+integral(a,b,'f(x)')+'='+k+'，求 '+integral(b,a,'[2f(x)+1]')+'。',
    '先改成正向积分，再用线性性。',
    '正向区间上积分为 2×'+k+'+('+b+'−'+a+')='+(2*k+b-a)+'。调换上下限需变号。',
    '结果为 '+num(-(2*k+b-a))+'。',[''+num(-(2*k+b-a)),''+(2*k+b-a),''+num(-2*k),''+k]);
  const split=(a,b,c,v,w)=>task('已知 '+integral(a,b,'f(x)')+'='+v+'，'+integral(a,c,'f(x)')+'='+w+'，求 '+integral(b,c,'f(x)')+'。',
    '区间可加性把总积分拆成首段与末段。','因为 a&lt;b&lt;c，∫<sub>a</sub><sup>c</sup>f=∫<sub>a</sub><sup>b</sup>f+∫<sub>b</sub><sup>c</sup>f，代入题设再移项。',
    '末段积分等于 '+num(w-v)+'。');
  const absoluteBound=(b,k)=>task('对 f(x)=sin('+k+'x)，给出 '+integral(0,b,'f(x)')+' 的绝对值上界。',
    '积分的绝对值不超过绝对值的积分。',
    '由 −|f(x)|≤f(x)≤|f(x)|，积分保持不等式，得 |∫f|≤∫|f|。因 |sin('+k+'x)|≤1，右端至多是区间长度。',
    '一个可用的上界是 '+b+'。');

  const ftc=(n,b)=>task('用 Newton–Leibniz 公式计算 '+integral(0,b,power('x',n))+'。',
    '先找原函数，再用上限值减下限值。','被积函数连续，原函数为 x<sup>'+(n+1)+'</sup>/'+(n+1)+'。在 '+b+' 与 0 处代入并相减。',
    '积分为 '+b**(n+1)+'/'+(n+1)+'。');
  const definiteSub=(b,k)=>task('计算 '+integral(0,b,'2x('+k+'+x²)²')+'。',
    '令 t='+k+'+x²，记得把上下限一并换成 t 的值。',
    'dt=2x dx；当 x 从 0 到 '+b+'，t 从 '+k+' 到 '+(k+b*b)+'。新积分为 ∫<sub>'+k+'</sub><sup>'+(k+b*b)+'</sup>t²dt，用 t³/3 计算。',
    '结果为 '+((k+b*b)**3-k**3)+'/3。');
  const moving=(n,k)=>task('求 F(x)=∫<sub>0</sub><sup>'+k+'x²</sup> t<sup>'+n+'</sup> dt 的导数。',
    '先对积分上限求导，再乘上限函数的导数。',
    't<sup>'+n+'</sup> 连续，由微积分基本定理，F 可写成原函数在 '+k+'x² 与 0 的差。对可变上端点用链式法则，得到 ('+k+'x²)<sup>'+n+'</sup>·'+2*k+'x。',
    'F′(x)='+2*k**(n+1)+'x<sup>'+(2*n+1)+'</sup>。');
  const definiteParts=(a)=>task('计算 '+integral(0,1,'xe<sup>'+a+'x</sup>')+'。',
    '分部积分时务必保留端点项。',
    '取 u=x、dv=e<sup>'+a+'x</sup>dx。端点项 [xe<sup>'+a+'x</sup>/'+a+']₀¹=e<sup>'+a+'</sup>/'+a+'。余下积分为 (1/'+a+')∫₀¹e<sup>'+a+'x</sup>dx=(e<sup>'+a+'</sup>−1)/'+a*a+'。',
    '答案为 e<sup>'+a+'</sup>/'+a+'−(e<sup>'+a+'</sup>−1)/'+a*a+'。');
  const symmetry=(a,n)=>task('计算 '+integral(-a,a,power('x',2*n+1)+'+2')+'。',
    '先判断奇函数项，再积分常数项。',
    'x<sup>'+(2*n+1)+'</sup> 为奇函数；由 x=−t 换元，负半区间与正半区间的积分恰好抵消。常数项为 2 乘上区间的长度 '+2*a+'。',
    '结果为 '+4*a+'。');
  const reversedBounds=(n,b)=>task('求 F(x)=∫<sub>x</sub><sup>'+b+'</sup> t<sup>'+n+'</sup> dt 的导数。',
    '把函数变限放到上限，对调限时带上负号。','被积函数连续。F(x)=−∫<sub>'+b+'</sub><sup>x</sup>t<sup>'+n+'</sup>dt，按基本定理，后一积分的导数是 x<sup>'+n+'</sup>。',
    'F′(x)=−x<sup>'+n+'</sup>。',['−x<sup>'+n+'</sup>','x<sup>'+n+'</sup>','0',b+'x<sup>'+n+'</sup>']);
  const bothBounds=(a,b)=>task('求 F(x)=∫<sub>'+a+'x</sub><sup>'+b+'x</sup> cos t dt 的导数。',
    '上下限都在动，分别求导后相减。','用原函数 sin t 得 F(x)=sin('+b+'x)−sin('+a+'x)。两项分别按链式法则求导。',
    'F′(x)='+b+'cos('+b+'x)−'+a+'cos('+a+'x)。');
  const properties=topic('integral-properties','定积分的性质、中值与不等式',
    '定积分满足线性、区间可加性和保序性。连续函数的加权平均可以由一个点的函数值代表。',
    '若 g≥0 且 ∫g>0，则 ∫fg=f(ξ)∫g（f 连续）',
    '不等式估计前先检查积分区间方向与权函数符号。Cauchy–Schwarz 是 Hölder 不等式的平方情形，Jensen 比较凸函数与平均的先后次序。',
    ['先定符号，再用保序性或平均','有界估计、加权中值与积分不等式','根据问题选点值界、适当权函数或平方不等式，并先明确是否对平均作了归一化。'],[
      family('直接用上下界估计',source.properties,bounds,[2,3,4],[1,2,1],[2,1,3],[3,1,2]),
      family('积分第一中值定理',source.properties,weighted,[4,2],[1,1],[2,3],[3,1]),
      family('积分型 Cauchy–Schwarz',source.properties,schwarz,[4],[1],[2],[3]),
      family('积分型 Jensen',source.properties,jensen,[4],[1],[2]),
      family('上下限方向和线性性',source.properties,oriented,[2,5,4],[0,1,3],[1,3,2]),
      family('子区间的积分可加性',source.properties,split,[1,3,6,4,9],[0,1,3,2,5],[0,2,4,3,6]),
      family('估计积分的绝对值',source.global,absoluteBound,[3,5],[1,2],[2,3])
    ]);
  const fundamental=topic('definite-computation','微积分基本定理与定积分计算',
    '下限固定的积分累积连续函数。它的导数等于被积函数，定积分因此可由原函数在两端的差求出。',
    'A(x)=∫<sub>a</sub><sup>x</sup>f(t)dt ⇒ A′(x)=f(x)；∫<sub>a</sub><sup>b</sup>f=F(b)−F(a)',
    '定积分换元后用新变量的上下限。分部积分要带上端点贡献。奇偶对称只适用于相应的对称区间。',
    ['先选定积分计算策略','原函数、变限求导、对称与分部积分','直接求原函数或换元后代端点；变限积分同时处理上、下端点，分别乘上链式因子。'],[
      family('用原函数减端点值',source.definite,ftc,[3,3],[2,1],[3,2],[4,2]),
      family('定积分换元与换限',source.definite,definiteSub,[2,4],[1,1],[2,2],[1,3]),
      family('变上限函数求导',source.definite,moving,[4,2],[2,1],[3,2],[2,3]),
      family('分部积分的端点项',source.definite,definiteParts,[3],[1],[2]),
      family('对称区间的奇函数项',source.definite,symmetry,[3,2],[1,1],[2,2]),
      family('下限变化的负号',source.definite,reversedBounds,[4,5],[2,2],[3,3]),
      family('上下限同时变化',source.definite,bothBounds,[2,5],[1,2],[2,3])
    ]);

  const between=(k)=>task('求 y='+k+'x 与 y='+k+'x² 在 [0,1] 所围的面积。',
    '在区间内始终用上方曲线减下方曲线。','因为 x≥x²，面积为 ∫₀¹'+k+'(x−x²) dx。计算 ['+k+'(x²/2−x³/3)]₀¹。',
    '面积为 '+k+'/6。');
  const parabolaArea=(a)=>task('求 y=x('+a+'−x) 与横轴之间的面积。',
    '由两个根确定非负区域。','根是 0、'+a+'，二者之间 y≥0。将 ax−x² 在 [0,'+a+'] 积分，结果为 '+a**3+'/2−'+a**3+'/3。',
    '所求面积为 '+a**3+'/6。');
  const polarArea=(r,k)=>task('极坐标中半径恒为 '+r+'，角度由 0 变到 π/'+k+'。用极坐标面积公式计算扇形面积。',
    '每个微小扇形的面积是 r²dθ/2。','半径恒定，因此面积等于 (1/2)∫<sub>0</sub><sup>π/'+k+'</sup>'+r*r+' dθ。',
    '面积为 '+r*r+'π/'+(2*k)+'。');
  const disks=(k,b)=>task('将 y='+k+'x 与横轴在 [0,'+b+'] 围成的区域绕横轴旋转，求体积。',
    '固定 x 后的截面是圆盘。','半径为 '+k+'x，截面积为 π·'+k*k+'x²。沿 x 从 0 到 '+b+' 将截面积积分。',
    '体积为 '+k*k*b**3+'π/3。',[k*k*b**3+'π/3',k*k*b**3+'π',k*k*b**3+'π/2','0']);
  const washers=(r,b)=>task('把 [0,'+b+'] 上曲线 y=x+'+r+' 与 y=x 之间的区域绕横轴旋转，求体积。',
    '截面为圆环，面积用外圆盘减去内圆盘。','截面积为 π[(x+'+r+')²−x²]=π('+r*r+'+'+2*r+'x)。对 [0,'+b+'] 积分。',
    '体积为 '+(r*r*b+r*b*b)+'π。');
  const sections=(k,b)=>task('一个立体在 x∈[0,'+b+'] 的截面是边长 '+k+'(1−x/'+b+') 的正方形，求体积。',
    '截面积是边长的平方，积分时不要漏平方。','A(x)='+k*k+'(1−x/'+b+')²。令 u=1−x/'+b+'，dx=−'+b+'du，换限后体积为 '+k*k*b+'∫₀¹u²du。',
    '体积为 '+k*k*b+'/3。');
  const unsigned=(a,b)=>task('求 y=x−'+a+' 与横轴在 [0,'+b+'] 上围成的总面积。',
    '在交点处分段，面积使用绝对值。','交点为 x='+a+'。左侧三角形底、高分别为 '+a+'、'+a+'；右侧三角形底、高均为 '+(b-a)+'。',
    '总面积为 '+(a*a+(b-a)**2)/2+'。');

  const arcLine=(k,b)=>task('用弧长公式求 y='+k+'x 在 [0,'+b+'] 上的长度。',
    '图像弧长被积函数为 √(1+y′²)。','因为 y′='+k+' 恒定，弧长积分等于 '+b+'·√(1+'+k*k+')。',
    '长度为 '+b+'√'+(1+k*k)+'。');
  const arcCircle=(r,k)=>task('求参数曲线 (x,y)=('+r+'cos t,'+r+'sin t) 在 0≤t≤π/'+k+' 的弧长。',
    '积分参数速度的大小。','速度为 (−'+r+'sin t,'+r+'cos t)，它的模为 '+r+'。沿参数区间积分。',
    '弧长为 '+r+'π/'+k+'。');
  const surface=(k,b)=>task('将 y='+k+'x（0≤x≤'+b+'）绕横轴旋转，求侧面积。',
    '微小弧段围成圆台，使用周长乘弧长元。','侧面积是 ∫₀<sup>'+b+'</sup>2π('+k+'x)√(1+'+k*k+')dx。积分中只剩线性 x。',
    '侧面积为 '+k*b*b+'π√'+(1+k*k)+'。');
  const hydro=(w,h)=>task('矩形竖直板宽 '+w+' m，上边与水面齐平，底边在深度 '+h+' m。水密度为 ρ，重力加速度为 g，求水对单侧板的压力合力大小。',
    '压力随深度变化，先对水平条带写出微元力。','深度 y 处压强为 ρgy，条带面积为 '+w+' dy，因此 dF='+w+'ρgy dy。沿深度从 0 积到 '+h+'。',
    '合力大小为 '+w*h*h/2+'ρg N。');
  const spring=(k,b)=>task('沿伸长方向拉理想弹簧，所需力大小为 F(x)='+k+'x N。由伸长 0 拉到 '+b+' m，外力做功多少？',
    '微元功为同方向的力乘位移。','沿正方向移动，dW=F(x)dx。积分为 ['+k+'x²/2]₀<sup>'+b+'</sup>。',
    '外力做功 '+k*b*b/2+' J。');
  const arcNonlinear=(k,b)=>task('求曲线 y=(2·'+k+'/3)x<sup>3/2</sup> 在 [0,'+b+'] 上的弧长。',
    '导数平方后成为线性项。','y′='+k+'√x，弧长积分为 '+integral(0,b,'√(1+'+k*k+'x)')+'。令 u=1+'+k*k+'x，du='+k*k+'dx。',
    '弧长为 2[(1+'+k*k*b+')<sup>3/2</sup>−1]/'+(3*k*k)+'。');
  const mass=(k,b)=>task('一条曲线从起点到终点的弧长为 '+b+' m，以弧长 s 标记位置。线密度为 '+k+'(1+s) kg/m。求总质量。',
    '变量已经是弧长，直接把线密度按 ds 积分。','微元 dM='+k+'(1+s)ds。由 [s+s²/2] 在 0 与 '+b+' 的差乘 '+k+' 得质量。',
    '总质量为 '+k*(b+b*b/2)+' kg。');
  const geometry=topic('integral-geometry','面积、截面与旋转体积',
    '应用积分先选切分方式。平面区域可按条带或极角切分，立体可以把已知截面积沿轴累加。',
    'A=∫(上边界−下边界)dx；V=∫A(x)dx',
    '旋转体积使用圆盘或圆环的面积。积分计算几何面积时需按交点分段，确保高度非负。',
    ['选方向，再画出典型截面','平面面积、极坐标面积、截面体积','写出切分变量、区间和单个条带或截面，再累加取极限；图形相交时先找交点。'],[
      family('两条曲线之间的面积',source.application,between,[4],[1],[2],[3]),
      family('抛物线与横轴围成的面积',source.application,parabolaArea,[5],[2],[3],[4]),
      family('极坐标扇形面积',source.application,polarArea,[3,5],[2,2],[3,3],[4,4]),
      family('旋转时的圆盘截面',source.application,disks,[3,2],[1,2],[2,1]),
      family('旋转时的圆环截面',source.application,washers,[3,2],[1,2],[2,3]),
      family('已知正方形截面求体积',source.application,sections,[4,3],[2,3],[3,2]),
      family('跨越横轴时分段求面积',source.application,unsigned,[2,6],[1,3],[2,5])
    ]);
  const mechanics=topic('integral-length-physics','弧长、旋转侧面积与力学累积',
    '几何量和物理量的累积都要先选择正确的微元。弧长的微元由局部斜率决定，力和密度随位置变化时需要积分。',
    'ds=√(1+y′²)dx；dS=2πr ds；dW=F(x)dx（同向一维运动）',
    '旋转体的侧面积与体积用不同微元。静水压力先求深度处的压强，再乘条带面积；质量可按弧长积分。',
    ['写清微元和单位','曲线弧长、表面积、压强、功与线密度','先确定变量是横坐标、弧长还是深度。分别写速度、周长或力，再和正确的微元相乘。'],[
      family('直线的弧长公式',source.application,arcLine,[3,4],[1,2],[2,3],[3,2]),
      family('参数形式的弧长',source.application,arcCircle,[5,3],[2,2],[3,3],[4,2]),
      family('旋转曲面的侧面积',source.application,surface,[4,2],[1,2],[2,1],[3,2]),
      family('水对矩形板的压力',source.application,hydro,[4,5],[2,3],[3,4]),
      family('位置变化的力和功',source.application,spring,[5,4],[3,2],[4,3]),
      family('曲线弧长的换元',source.application,arcNonlinear,[3,2],[1,3],[2,2]),
      family('按弧长累积线密度',source.application,mass,[4,3],[2,3],[3,2])
    ]);

  const pTail=(b,p)=>task('判定并计算收敛时的 '+integral(b,'+∞','x<sup>−'+p+'</sup>')+'。',
    '先把无穷上限截成 T，再取极限。',
    p===1?'截断值为 ln(T/'+b+')，T→∞ 时趋于 +∞。':'截断值为 (T<sup>1−'+p+'</sup>−'+b+'<sup>1−'+p+'</sup>)/(1−'+p+')。当 p>1 时第一项趋零；当 p&lt;1 时它增长到 +∞。',
    p>1?'收敛，值为 '+b+'<sup>1−'+p+'</sup>/('+p+'−1)。':'积分发散。',
    p>1?undefined:['发散','收敛且等于 0','收敛且等于 1','收敛但没有值']);
  const pOrigin=(b,p)=>task('判定并计算收敛时的 '+integral(0,b,'x<sup>−'+p+'</sup>')+'。',
    '在下端截去 x=0，用 u→0⁺ 定义。','截断后从 u 积到 '+b+'。'+(p===1?'值为 ln('+b+'/u)，随 u→0⁺ 无界。':'原函数为 x<sup>1−'+p+'</sup>/(1−'+p+')。下端项只有在 p&lt;1 时趋于 0；p>1 时积分趋于 +∞。'),
    p<1?'收敛，值为 '+b+'<sup>1−'+p+'</sup>/(1−'+p+')。':'积分发散。');
  const inner=(b,c,k)=>task('计算 '+integral(-b,c,k+'/√|x|')+'。',
    '瑕点 0 在区间内部，左右分别截断。','左侧令 u=−x，变成从 0 到 '+b+' 的 u<sup>−1/2</sup> 积分；右侧积分区间是 [0,'+c+']。两侧均因 1/2&lt;1 收敛。',
    '两侧相加，结果为 '+2*k+'(√'+b+'+√'+c+')。');
  const expoTail=(a,k)=>task('计算 '+integral(a,'+∞','e<sup>−'+k+'x</sup>')+'。',
    '先计算截断区间 [a,T] 上的原函数差。','原函数是 −e<sup>−'+k+'x</sup>/'+k+'。代入 T 与 '+a+' 后，让 T→+∞，上端指数趋于 0。',
    '收敛，值为 e<sup>'+num(-k*a)+'</sup>/'+k+'。');
  const logOrigin=(k)=>task('计算 '+integral(0,1,k+'ln x')+'。',
    '先在 [u,1] 用原函数 x ln x−x。','截断积分为 '+k+'[−1−u ln u+u]。因为 u ln u→0，可令 u→0⁺。例如令 t=1/u，有 u ln u=−(ln t)/t→0。',
    '收敛，值为 −'+k+'。');
  const principalValue=(k)=>task('判断 '+integral('−∞','+∞',k+'x/(1+x²)')+' 是否收敛。另求从 −T 到 T 的积分极限。',
    '广义积分在两侧分别取极限，对称截断是另一种极限。',
    '原函数为 ('+k+'/2)ln(1+x²)。右半轴的积分趋于 +∞，左半轴趋于 −∞，普通广义积分要求两边各有有限值。因为函数为奇函数，任何对称区间上的积分都为 0。',
    '普通广义积分发散，对称截断极限（主值）为 0。');
  const arctanTail=(a)=>task('计算 '+integral(a,'+∞','1/(1+x²)')+'。',
    '用 arctan x 的极限计算无穷端点。','对 T>a，截断积分为 arctan T−arctan '+a+'。T→+∞ 时 arctan T→π/2。',
    '积分收敛，值为 π/2−arctan '+a+'。');

  const compare=(p,c)=>task('判断 '+integral(1,'+∞','1/(x<sup>'+p+'</sup>+'+c+')')+' 的敛散性。',
    '把分母和 x 的幂做双向比较。','在 x≥1 时，x<sup>'+p+'</sup>≤x<sup>'+p+'</sup>+'+c+'≤'+(1+c)+'x<sup>'+p+'</sup>。取倒数，把被积函数夹在 1/[ '+(1+c)+'x<sup>'+p+'</sup> ] 与 1/x<sup>'+p+'</sup> 之间。',
    p>1?'上方的 p 型积分收敛，故原积分收敛。':'下方的 p 型积分发散，故原积分发散。');
  const limitCompare=(m)=>task('用极限比较判断 '+integral(1,'+∞','x/(x<sup>'+m+'</sup>+1)')+' 的敛散性。',
    '与 x<sup>1−'+m+'</sup> 比较。','两函数均为正，商为 x<sup>'+m+'</sup>/(x<sup>'+m+'</sup>+1)→1，所以两积分同敛散。',
    m>2?'比较函数指数为 −'+(m-1)+'，p>'+1+'，原积分收敛。':'比较函数为 1/x，原积分发散。');
  const conditionally=(k)=>task('判断 '+integral(1,'+∞','sin('+k+'x)/x')+' 是绝对收敛、条件收敛还是发散。',
    '用 Dirichlet 判收敛，再在每个周期找 |sin| 有正下界的一段。',
    [['先证明收敛','sin('+k+'x) 在 [1,T] 的积分有统一上界，1/x 单调趋于 0，故由 Dirichlet 判别法收敛。'],
     ['排除绝对收敛','对大整数 j，取区间 [(2jπ+π/6)/'+k+', (2jπ+5π/6)/'+k+']，其中正弦值至少 1/2，区间长度固定且 1/x 的下界是常数乘 1/j。各段互不相交，绝对积分至少包含一个发散的调和级数倍数。']],
    '原积分条件收敛。',['条件收敛','绝对收敛','发散','积分等于 0 因此绝对收敛']);
  const absolute=(p)=>task('判断 '+integral(1,'+∞','cos x/x<sup>'+p+'</sup>')+' 是否绝对收敛。',
    '取绝对值后用 1/x 的幂作上界。',
    '因 |cos x|≤1，绝对值积分不超过 ∫₁<sup>+∞</sup>x<sup>−'+p+'</sup> dx。这里 '+p+'>1，比较积分收敛。',
    '原积分绝对收敛。');
  const tailError=(p,t)=>task('将 '+integral(1,'+∞','x<sup>−'+p+'</sup>')+' 截断在 T='+t+'。求被忽略的尾部。',
    '尾部就是从 T 到无穷远的同一个 p 型积分。',
    '因 '+p+'>1，原积分与截断积分都有限。其差为 ∫<sub>'+t+'</sub><sup>+∞</sup>x<sup>−'+p+'</sup>dx = '+t+'<sup>1−'+p+'</sup>/('+p+'−1)。',
    '截断误差为 1/'+((p-1)*t**(p-1))+'。');
  const trapezoid=(b,n)=>task('用 '+n+' 个等长区间的复合梯形公式估计 '+integral(0,b,'x²')+'，求误差。',
    '梯形和等于同一分割的左、右端点和的平均。',
    '由平方和公式，左和为 '+b**3+'(1−1/n)(2−1/n)/6，右和为 '+b**3+'(1+1/n)(2+1/n)/6。平均后得 Tₙ='+b**3+'/3+'+b**3+'/(6n²)，真值为 '+b**3+'/3。',
    '当 n='+n+' 时，梯形和为 '+b**3+'/3+'+b**3+'/'+(6*n*n)+'，高估量为 '+b**3+'/'+(6*n*n)+'。');
  const spikes=(n)=>task('在每个整数 k≥1 右侧放一个互不相交的三角形尖峰，高为 1，底宽为 1/'+n+'<sup>k</sup>，区间之外取 0。讨论函数在无穷远的极限及广义积分。',
    '峰值考察点值极限，三角形面积考察积分。',
    '每个尖峰的面积为 1/(2·'+n+'<sup>k</sup>)，所以总积分是收敛的几何级数，值为 1/[2('+n+'−1)]。峰顶的下标位置趋于无穷且函数值恒为 1；整数处函数值恒为 0。',
    '广义积分收敛，但函数在无穷远没有极限。');
  const improper=topic('improper-definition','反常积分定义、瑕点与 p 型',
    '积分区间无界或函数在区间上有无界处时，先在普通闭区间上积分，再让截断端点趋于相应边界。',
    '∫<sub>a</sub><sup>+∞</sup> f = lim<sub>T→+∞</sub> ∫<sub>a</sub><sup>T</sup> f',
    '有内部瑕点要从左右分别取极限。全实轴积分也要把两端分别判定。p 型在无穷远要求 p>1，在 0 附近要求 p<1。',
    ['标出所有需要截断的边界','无穷区间、无界点与主值','在每个异常端点独立写极限。可计算时求原函数，不可把两侧的发散量用对称截断抵消。'],[
      family('无穷远的 p 型积分',source.improper,pTail,[3,0.25],[1,2],[2,1],[2,.5]),
      family('原点附近的 p 型积分',source.improper,pOrigin,[4,0.5],[1,.5],[2,1],[3,2]),
      family('对内部瑕点两侧分别取极限',source.improper,inner,[4,16,3],[1,4,1],[4,9,2],[1,9,3]),
      family('无穷端点的指数原函数',source.improper,expoTail,[2,4],[0,2],[1,3]),
      family('对数在零处的瑕点',source.improper,logOrigin,[3],[1],[2]),
      family('奇函数、主值与积分的区别',source.improper,principalValue,[3],[1],[2]),
      family('反正切在无穷远的值',source.improper,arctanTail,[2],[0],[1])
    ]);
  const tests=topic('integral-convergence-estimates','敛散判别、整体估计与数值近似',
    '比较法控制非负被积函数，Dirichlet 判别法处理有抵消的振荡。估计误差时可将区间拆成可计算的部分和可控制的尾部。',
    '绝对收敛 ⇒ 收敛；条件收敛时绝对值积分发散',
    '积分收敛并不单独保证被积函数在无穷远趋于零。梯形公式的误差可用分段估计或具体算式核对。',
    ['先辨符号与振荡，再控制尾部','比较、Dirichlet、截断与数值近似','非负函数和已知 p 型比较；振荡函数检查原函数有界与衰减，把绝对积分单独判定。'],[
      family('非负积分的直接比较',source.improper,compare,[3,5],[2,2],[1,2],[3,1]),
      family('无穷远的主项比较',source.improper,limitCompare,[5],[3],[2],[4]),
      family('振荡抵消与条件收敛',source.improper,conditionally,[4],[1],[2],[3]),
      family('振荡积分的绝对收敛',source.improper,absolute,[4],[2],[3]),
      family('用 p 型尾和保证截断误差',source.global,tailError,[4,3],[2,10],[3,4]),
      family('复合梯形公式与误差',source.global,trapezoid,[3,6],[1,4],[2,5]),
      family('小面积尖峰与极限反例',source.global,spikes,[4],[2],[3])
    ]);

  const proof=(title,claim,...steps)=>[{title,claim,steps}];
  const proofs={
    'riemann-sums':proof('定积分的线性性','若 f、g 都在 [a,b] 可积，则 αf+βg 也可积，且积分等于相应的线性组合。',
      ['用同一组分割与标记','任取带标记分割，把每个小段的贡献展开。','S(αf+βg)=αS(f)+βS(g)。'],
      ['让分割的模趋于零','因为两个函数都可积，两组和分别趋于其积分；这对任意标记都成立。利用有限极限的线性运算，得到结论。']),
    'darboux-integrability':proof('闭区间上的连续函数 Riemann 可积','若 f 在 [a,b] 连续，则上、下 Darboux 积分相等。',
      ['用一致连续性统一控住振幅','给定 ε>0（a&lt;b）。闭区间上的连续性推出一致连续，取 δ 使 |x−y|&lt;δ 时 |f(x)−f(y)|&lt;ε/[2(b−a)]。'],
      ['给分割规定模','选 ‖P‖&lt;δ。每个子区间上的振幅至多为 ε/[2(b−a)]。乘各段宽度并相加，得 U(f,P)−L(f,P)≤ε/2。'],
      ['由 Darboux 判别法完成证明','因为上下和之间的距离可以任意小，故 f 可积。']),
    'indefinite-substitution':proof('换元公式来自链式法则','若 F′=f 且 g 可导，复合在所讨论的区间内有定义，则 F(g(x)) 是 f(g(x))g′(x) 的原函数。',
      ['先求复合函数的导数','由链式法则，有 (F∘g)′(x)=F′(g(x))g′(x)=f(g(x))g′(x)。'],
      ['说明积分常数','两个原函数的差导数恒为零，由中值定理在同一连通区间上为常数，因此加上 C 得全体原函数。']),
    'indefinite-techniques':proof('分部积分公式','若 u、v 在区间上可导，且公式涉及的函数有原函数，则 ∫u v′dx=uv−∫v u′dx（原函数相差常数）。',
      ['从乘积求导出发','(uv)′=u′v+uv′，把 uv′ 单独留在一侧。'],
      ['两边求原函数','对恒等式 uv′=(uv)′−u′v 求原函数，得到公式。实际选择 u、v′ 时，需要能写出 v，并希望 u′v 更容易积分。']),
    'integral-properties':proof('积分第一中值定理','若 f 在 [a,b] 连续、g 非负且可积，并且 ∫g>0，则存在 ξ∈[a,b] 使 ∫fg=f(ξ)∫g。',
      ['用最小值与最大值夹住乘积','由闭区间连续性，f 的最小值 m 和最大值 M 都能取到。因 g≥0，逐点有 mg≤fg≤Mg。这里连续函数与可积函数的积可积。'],
      ['将加权平均夹在值域内','积分后除以正数 ∫g，得 m≤∫fg/∫g≤M。按介值定理，f 能取到这个比值，便得到结论。']),
    'definite-computation':proof('变上限积分求导与 Newton–Leibniz 公式','若 f 在 [a,b] 连续，则 A(x)=∫<sub>a</sub><sup>x</sup>f 的导数在内点为 f(x)，且任意原函数 F 给出 ∫<sub>a</sub><sup>b</sup>f=F(b)−F(a)。',
      ['比较差商和一个点值','由可加性，A(x+h)−A(x)=∫<sub>x</sub><sup>x+h</sup>f(t)dt。差商减 f(x) 的绝对值不超过 x 与 x+h 之间 |f(t)−f(x)| 的上确界。h 为负时反转积分限即可得到同一个估计。'],
      ['用连续性让误差趋零','h→0 时该上界趋于零，所以 A′(x)=f(x)。'],
      ['比较两个原函数','A−F 在区间内部导数为 0，在闭区间连续，故为常数。用 A(a)=0 求出常数 −F(a)，于是 A(b)=F(b)−F(a)。']),
    'integral-geometry':proof('由截面近似得到旋转圆盘公式','若半径函数 r(x) 在 [a,b] 上连续且非负，则图像下方旋转体的体积为 π∫<sub>a</sub><sup>b</sup> r(x)²dx。',
      ['给每一小段夹出两个圆柱','固定一段，用半径的最小值旋转得到内圆柱，用最大值旋转得到外圆柱。两者体积分别是最小截面积或最大截面积乘段宽。'],
      ['对所有段相加','真实体积介于 A(x)=πr(x)² 的下和与上和之间。A 连续，由可积性，两个和能任意接近同一个积分值。'],
      ['用夹逼确定体积','因此连续截面积的定积分就是累积体积。']),
    'integral-length-physics':proof('从折线长度推得弧长公式','若 y 在 [a,b] 上具有连续导数，则图像弧长为 ∫<sub>a</sub><sup>b</sup>√(1+y′²)dx。',
      ['计算相邻点间的弦长','以分点连折线。每段长度是 √(Δx²+Δy²)，由中值定理，Δy=y′(ξ)Δx，于是该段长度为 √(1+y′(ξ)²)Δx。'],
      ['识别为 Riemann 和','连续导数保证 √(1+y′²) 连续。模趋于零时折线长度之和趋于其定积分，也就给出弧长。']),
    'improper-definition':proof('p 型积分在两端的条件为什么相反','∫₁<sup>+∞</sup>x<sup>−p</sup>dx 当且仅当 p>1 收敛，∫₀¹x<sup>−p</sup>dx 当且仅当 p&lt;1 收敛。',
      ['p≠1 时使用同一个原函数','原函数为 x<sup>1−p</sup>/(1−p)。若 x→∞，端点项有限恰在 1−p&lt;0 时成立；若 x→0⁺，它有限恰在 1−p>0 时成立。'],
      ['分开处理 p=1','此时原函数为 ln x。ln T 随 T→∞ 增长无界，−ln u 随 u→0⁺ 增长无界，因此两种积分都发散。']),
    'integral-convergence-estimates':proof('Dirichlet 判别法的一个常用情形','若 f 连续且 F(x)=∫<sub>a</sub><sup>x</sup>f(t)dt 有界，g 连续可导、单调不增且趋于 0，则 ∫<sub>a</sub><sup>+∞</sup>fg 收敛。',
      ['先把振荡放入一个有界原函数','在 [s,t] 分部积分：∫fg=F(t)g(t)−F(s)g(s)−∫Fg′。设 |F|≤M。因 g 单调不增且趋于 0，g≥0、g′≤0。'],
      ['给任意尾段建立统一的界','绝对值至多为 M[g(t)+g(s)]+M∫<sub>s</sub><sup>t</sup>(−g′)=2Mg(s)。这个界与 t 无关，随 s→∞ 趋于 0。'],
      ['应用反常积分的柯西准则','所有足够远的尾段积分都可任意小，所以截断积分有有限极限。'])
  };

  const point=(x,y)=>({points:[[x,y]],type:'dots',color:'#08775b'});
  const guide=(a,b,c,d)=>({points:[[a,b],[c,d]],type:'dash',color:'#826899'});
  const graph=(a,b,f)=>Array.from({length:101},(_,i)=>{const x=a+(b-a)*i/100;return [x,f(x)];});
  const ticks=(...v)=>v.map(x=>[x,String(x)]);
  const nfmt=(x,k=3)=>x.toFixed(k);
  const diagrams={
    'riemann-sums':{
      title:'增加矩形数，比较左右端点和',
      intro:'紫线为 y=x²。绿色矩形取左端高度，浅紫色部分补到右端高度。',
      controls:[{id:'integral-rectangles',label:'等分段数 n',min:2,max:24,step:1,value:4}],
      metrics:['左端点和','右端点和','上下和的差'],
      graph([n]){
        const bands=Array.from({length:n},(_,i)=>{
          const x=i/n,z=(i+1)/n;
          return [{x:[x,z],y:[0,x*x],color:'#98dec3'},{x:[x,z],y:[x*x,z*z],color:'#d9c8fa'}];
        }).flat();
        return {x:[0,1],xTicks:[0,.25,.5,.75,1],unit:'x',y:[0,1.05],yTicks:ticks(0,.5,1),
          regions:bands,series:[{points:graph(0,1,x=>x*x)}],
          values:[nfmt((1-1/n)*(2-1/n)/6),nfmt((1+1/n)*(2+1/n)/6),nfmt(1/n)],
          note:'随着 n 增大，两组面积和的差 1/n 趋于 0，并共同逼近 1/3。'};
      }
    },
    'indefinite-substitution':{
      title:'变更积分常数，观察曲线怎样平移',
      intro:'紫线是 x²/2，绿线是 x²/2+C。移动 C，两条曲线在相同横坐标处的切线斜率相同。',
      controls:[{id:'integration-constant',label:'积分常数 C',min:-2,max:2,step:.25,value:1}],
      metrics:['基准原函数在 1 处','平移后的值','共同斜率'],
      graph([c]){
        const f=x=>x*x/2;
        return {x:[-2,2],xTicks:[-2,-1,0,1,2],unit:'x',y:[-2.15,4.15],yTicks:ticks(-2,0,2,4),
          series:[{points:graph(-2,2,f)},{points:graph(-2,2,x=>f(x)+c),color:'#08775b'},guide(1,f(1),1,f(1)+c),point(1,f(1)+c)],
          values:['0.50',nfmt(.5+c,2),'1'],note:'导数会消去常数。知道一个原函数后，其竖直平移给出同一个区间上的所有原函数。'};
      }
    },
    'definite-computation':{
      title:'改变积分上限，比较面积函数的斜率',
      intro:'被积函数 f(t)=2t−1，积分从 0 开始。紫线画累积积分 A(x)=x²−x，蓝线画它的斜率 A′(x)。',
      controls:[{id:'integral-upper',label:'上限 x',min:0,max:2,step:.05,value:.75}],
      metrics:['累积积分 A(x)','斜率 A′(x)','端点函数值 f(x)'],
      graph([x]){
        const f=t=>2*t-1, area=t=>t*t-t;
        return {x:[0,2],xTicks:[0,.5,1,1.5,2],unit:'上限 x',y:[-1.1,3.15],yTicks:ticks(-1,0,1,2,3),
          series:[{points:graph(0,2,area)},{points:graph(0,2,f),color:'#3455a3'},point(x,area(x)),point(x,f(x))],
          values:[nfmt(area(x)),nfmt(f(x)),nfmt(f(x))],note:'累积积分的值可为负，且可先减后增。它的变化方向由当前端点的 f(x) 决定。'};
      }
    },
    'integral-geometry':{
      title:'移动切片，观察两条曲线间的高度',
      intro:'蓝线画 y=x，紫线画 y=x²。竖线表示当前切片的高度 x−x²。',
      controls:[{id:'area-slice',label:'切片的横坐标 x',min:0,max:1,step:.05,value:.5}],
      metrics:['上边界','下边界','切片高度'],
      graph([x]){
        return {x:[0,1],xTicks:[0,.25,.5,.75,1],unit:'x',y:[0,1.04],yTicks:ticks(0,.5,1),
          series:[{points:graph(0,1,x=>x),color:'#3455a3'},{points:graph(0,1,x=>x*x)},
            {points:[[x,x*x],[x,x]],color:'#08775b'},point(x,x*x),point(x,x)],
          values:[nfmt(x),nfmt(x*x),nfmt(x-x*x)],note:'面积是所有切片高度的积分。单个切片的高度随 x 改变，总面积是 1/6。'};
      }
    },
    'improper-definition':{
      title:'把截断上限推远，比较两种尾部',
      intro:'紫线为 ∫₁ᵀ1/x dx，绿线为 ∫₁ᵀ1/x² dx。两种被积函数都趋于 0，累积值的行为却不同。',
      controls:[{id:'improper-cutoff',label:'截断上限 T',min:2,max:50,step:1,value:10}],
      metrics:['1/x 的截断积分','1/x² 的截断积分','1/x² 剩余尾部'],
      graph([t]){
        return {x:[1,50],xTicks:[1,10,25,50],unit:'截断上限 T',y:[0,4.05],yTicks:ticks(0,1,2,3,4),
          series:[guide(1,1,50,1),{points:graph(1,50,Math.log)},{points:graph(1,50,x=>1-1/x),color:'#08775b'},point(t,Math.log(t)),point(t,1-1/t)],
          values:[nfmt(Math.log(t)),nfmt(1-1/t),nfmt(1/t)],note:'第一组累积值为 ln T，无界。第二组为 1−1/T，向 1 收敛。'};
      }
    }
  };

  const applications=[
    {id:'energy-from-power',field:'engineering',discipline:'电力测量',title:'把功率读数累积成耗电量',
      copy:'电表每隔相同时间记录一次功率，如何由读数估计总能量？',
      equation:'E ≈ ∑P(tᵢ)Δt，连续模型为 E=∫P(t)dt',
      reasoning:'功率以千瓦记录，时间以小时计。每次读数乘持续时间就是一个矩形的面积。若功率连续，最大采样间隔缩小时，采样点的选择不会改变极限。',
      result:'教学模型 P(t)=2t kW，0≤t≤1 h，积分为 1 kWh。右端点估计略高，左端点估计略低。',
      check:['把 1 小时等分成 4 段，上下估计相差多少？','每段功率增量为 0.5 kW，乘段长 0.25 h 后相加得 0.5 kWh。'],
      topics:['riemann-sums','darboux-integrability'],source:source.riemann},
    {id:'calibration-envelope',field:'computing',discipline:'数据采样与误差界',title:'用每个时间段的读数范围夹住总量',
      copy:'只有测量范围时，可以给累计量提供一个可信的数学区间。',
      equation:'∑mᵢΔtᵢ ≤ ∫q(t)dt ≤ ∑MᵢΔtᵢ',
      reasoning:'每段有最小流量 mᵢ 和最大流量 Mᵢ。将它们乘以时长并分别相加，即为连续流量的上下 Darboux 和。',
      result:'若前、后两个 10 秒区间的流量分别在 [2,3]、[3,4] L/s 内，则总流量介于 50 与 70 L。',
      check:['若两段的流量范围宽度都缩到 0.5 L/s，总量区间有多宽？','总宽度为 (0.5+0.5)×10=10 L。'],
      topics:['riemann-sums','darboux-integrability'],source:source.darboux},
    {id:'recover-speed',field:'engineering',discipline:'运动学',title:'从加速度恢复速度，为什么还需要初速度',
      copy:'积分把变化率累积到速度。一个初始读数负责确定积分常数。',
      equation:'a(t)=2t，v(t)=t²+C',
      reasoning:'与加速度匹配的所有速度原函数都相差一个常数。若 v(0)=3 m/s，代入得 C=3。',
      result:'于是 2 秒时的速度是 7 m/s。同一加速度可以对应不同初速度和不同速度轨迹。',
      check:['若初速度为 5 m/s，2 秒时速度是多少？','积分常数变为 5，速度为 2²+5=9 m/s。'],
      topics:['indefinite-substitution','indefinite-techniques'],source:source.indefinite},
    {id:'current-accumulation',field:'engineering',discipline:'电路测量',title:'计算逐渐衰减的电流已通过多少电荷',
      copy:'从电流的指数模型中找原函数，用初始条件求累积电荷。',
      equation:'I(t)=2e<sup>−3t</sup>，Q(t)=2(1−e<sup>−3t</sup>)/3',
      reasoning:'电流是电荷对时间的导数。指数换元得到原函数 −2e<sup>−3t</sup>/3+C。由 Q(0)=0，得 C=2/3。',
      result:'这个理想模型中，累计电荷从零开始增长，并且始终低于 2/3 库仑。',
      check:['若电流模型多乘了一个 t，可以先尝试哪种方法？','可用分部积分，让多项式因子 t 求导，指数因子积分。'],
      topics:['indefinite-substitution','indefinite-techniques'],source:source.indefinite},
    {id:'weighted-concentration',field:'everyday',discipline:'环境监测',title:'按流量给浓度加权',
      copy:'当流水时快时慢，取样时应把通过的水量纳入平均。',
      equation:'流量加权平均 = ∫c(t)q(t)dt / ∫q(t)dt',
      reasoning:'分子累积溶质质量，分母累积水体积。在教学模型中，0≤t≤1，c(t)=2t+1，q(t)=t，积分分别为 7/6 与 1/2。',
      result:'平均浓度为 7/3，确实介于 1 与 3 之间。平均值可以由一个时刻的浓度值代表。',
      check:['哪个 t 的浓度等于加权平均？','解 2t+1=7/3，得 t=2/3。'],
      topics:['integral-properties','definite-computation'],source:source.properties},
    {id:'flow-and-total',field:'engineering',discipline:'过程测量',title:'由累计流量图读出当前流速',
      copy:'检测设备存下的是总通过量，如何从曲线读出连续模型中的当前流速？',
      equation:'V(t)=∫₀ᵗ q(s)ds，V′(t)=q(t)',
      reasoning:'在连续流量模型中，累计曲线的差商是短区间内的平均流量。基本定理保证该差商趋于当时的流量。',
      result:'若 q(t)=1+t L/s，V(t)=t+t²/2 L，第 2 秒累计 4 L，当前流速 3 L/s。',
      check:['若 0 到 2 秒的流量一直介于 1 和 3 L/s，总量有什么界？','积分保序性给出总量在 2 到 6 L 之间。'],
      topics:['definite-computation','integral-properties'],source:source.definite},
    {id:'tank-volume',field:'engineering',discipline:'容器设计',title:'由不同高度的截面估算容量',
      copy:'容器越高越宽时，不能用一个固定截面积代替所有高度。',
      equation:'V=∫₀ʰ πr(x)² dx',
      reasoning:'在理想圆锥中，半径随高度线性变化。设高度为 3 m，半径为 x/3 m，则截面积是 πx²/9。',
      result:'从 0 积到 3 得体积 π m³。若要估计侧面积，须改用圆周乘斜向的弧长微元。',
      check:['保持高度不变，横向半径全部翻倍，容量如何变？','截面积处处变为四倍，所以体积也变为四倍。'],
      topics:['integral-geometry','integral-length-physics'],source:source.application},
    {id:'water-pressure',field:'engineering',discipline:'静水力学',title:'为什么挡水板下方的条带受力更大',
      copy:'把矩形挡水板按深度切成水平条带，逐条累积受力。',
      equation:'dF=ρgy·w dy，F=ρgwH²/2',
      reasoning:'深度为 y 时，静水压强为 ρgy。宽为 w 的水平条带面积为 w dy，受力方向在理想竖直板上相同。',
      result:'在这个固定板宽的模型里，水深加倍会使单侧静水压力合力增为四倍。',
      check:['若板宽也同时减半，合力是原来的多少倍？','深度贡献四倍，宽度贡献一半，合力是两倍。'],
      topics:['integral-length-physics','integral-geometry'],source:source.application},
    {id:'residual-exposure',field:'engineering',discipline:'衰减模型与误差预算',title:'计算停止记录后还剩多少累积量',
      copy:'当信号虽趋于零却持续很久时，用反常积分判断尾部是否可忽略。',
      equation:'∫<sub>T</sub><sup>+∞</sup> x⁻²dx=1/T',
      reasoning:'累计量的误差是被省略的整个尾部。先积到有限的 U，再让 U→∞，就能把尾部写成 1/T。',
      result:'在这个归一化教学模型中，算到 T=100 时尾部等于 0.01。若要求严格小于 0.01，就要 T>100。',
      check:['若衰减只有 1/x，能否用同样方式保证有限尾部？','不能。它从任意 T 到无穷的积分都发散。'],
      topics:['improper-definition','integral-convergence-estimates'],source:source.improper},
    {id:'decaying-vibration',field:'computing',discipline:'信号分析',title:'区分振荡信号的净贡献和绝对累计',
      copy:'同一个振荡模型里，正负抵消与总振幅是两种不同的统计量。',
      equation:'∫₁<sup>+∞</sup>sin t/t dt 与 ∫₁<sup>+∞</sup>|sin t|/t dt',
      reasoning:'前者可用 Dirichlet 判别，因为正弦的积分有界、振幅按 1/t 衰减。后者消除了符号抵消，每个周期中有一段保持正的绝对振幅下界。',
      result:'净贡献收敛，绝对累计发散。比较两个量时必须明确是否要保留正负号。',
      check:['如果将振幅衰减换成 1/t²，绝对累计会怎样？','|sin t|/t²≤1/t²，由比较法得到绝对收敛。'],
      topics:['improper-definition','integral-convergence-estimates'],source:source.global}
  ];
  return {
    chapters:[
      {id:'8',section:'integral',title:'Riemann 积分与可积性',description:'从带标记的矩形和出发，用 Darboux 上下和判断可积性。',app:'energy-from-power',topics:[sums,darboux]},
      {id:'9',section:'integral',title:'原函数与不定积分',description:'用换元、分部积分、部分分式与有理化求原函数。',app:'recover-speed',topics:[substitution,parts]},
      {id:'10',section:'integral',title:'定积分的性质与计算',description:'掌握积分中值、不等式、微积分基本定理与变限求导。',app:'flow-and-total',topics:[properties,fundamental]},
      {id:'11',section:'integral',title:'定积分的几何与力学应用',description:'从典型截面和微元出发，求面积、体积、弧长、侧面积与功。',app:'tank-volume',topics:[geometry,mechanics]},
      {id:'12',section:'integral',title:'反常积分与整体估计',description:'分别检查无穷端和瑕点，分析敛散性、截断误差与数值近似。',app:'residual-exposure',topics:[improper,tests]}
    ],
    applications,proofs,diagrams
  };
})();
