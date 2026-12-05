// Years are the calendar years in which the papers were sat.
const cmcExpandedPractice = [
  {
    edition:11, year:2019, stage:'初赛', group:'非数学类', problem:'一（1）', lesson:'function-limit', key:'nested-equivalents', title:'拆开复合函数的等价无穷小',
    prompt:'求 lim<sub>x→0</sub>ln(eˣ+sin(x²))/arctan(2x)。',
    hint:'把对数的真数写成 1+u，再比较 u 中两项的阶。',
    solution:[['检查定义域','对数的底内 eˣ+sin(x²) 在零附近趋于 1，所以在足够小的邻域内为正。'],['识别主项','令 u=eˣ−1+sin(x²)，则 u/x→1，因为 (eˣ−1)/x→1、sin(x²)/x→0。由 ln(1+u)/u→1，分子除以 x 趋于 1。'],['比较分母','arctan(2x)/x→2，故原比值趋于 1/2。']],
    variant:{prompt:'求 x→0 时 ln(1+sin x+e<sup>x²</sup>−1)/arctan(3x) 的极限。',solution:[['比较括号内的增量','增量 u=sin x+e<sup>x²</sup>−1，u/x→1。'],['用等价量收尾','ln(1+u)/u→1，而 arctan(3x)/x→3，故极限为 1/3。']]}
  },
  {
    edition:11, year:2019, stage:'初赛', group:'非数学类', problem:'一（3）', lesson:'definite-computation', key:'recognize-quotient-derivative', title:'在定积分中识别商的导数',
    prompt:'计算 ∫<sub>0</sub><sup>π/2</sup> eˣ(2+cos x+sin x)/(2+cos x)² dx。',
    hint:'把 eˣ 和 2+cos x 分别看成一个商的分子与分母。',
    solution:[['核对分母','2+cos x 在给定区间始终为正，所以可以在全区间求商的导数。'],['写出原函数','(eˣ/(2+cos x))′=eˣ/(2+cos x)+eˣsin x/(2+cos x)²，通分恰是题中被积函数。'],['代入积分上下限','由 Newton–Leibniz 公式，积分为 e<sup>π/2</sup>/2−1/3。']],
    variant:{prompt:'求 ∫₀¹eˣx/(1+x)² dx。',solution:[['验证一个商','(eˣ/(1+x))′=eˣ/(1+x)−eˣ/(1+x)²=eˣx/(1+x)²。'],['计算上下限之差','原积分为 e/2−1。']]}
  },
  {
    edition:10, year:2019, stage:'决赛', group:'非数学类', problem:'二', lesson:'stolz', key:'cubic-iteration-rate', title:'从三次递推误差推断收敛速度',
    prompt:'设 0&lt;a₁&lt;1，aₙ₊₁=aₙ−aₙ³/4。证明 aₙ→0，再求 lim<sub>n→∞</sub>naₙ²。',
    hint:'对 1/aₙ² 作相邻差。',
    solution:[['证明递减到零','aₙ₊₁=aₙ(1−aₙ²/4)∈(0,aₙ)，所以有极限 L≥0。递推取极限得 L³=0。'],['算倒数差','令 u=aₙ²/4，(1/aₙ₊₁²)−(1/aₙ²)=(1/aₙ²)[(1−u)⁻²−1]。方括号为 u(2−u)/(1−u)²，故差趋于 1/2。'],['应用 Stolz 定理','用 n 作分母得到 (1/aₙ²)/n→1/2。取倒数即 naₙ²→2。']],
    variant:{prompt:'改为 0&lt;a₁&lt;1，aₙ₊₁=aₙ−aₙ³/8，求 naₙ² 的极限。',solution:[['先收敛','递推保证正值递减，固定点条件给出极限 0。'],['再求速度','将前一差商计算中的 u 改为 aₙ²/8，得到倒数平方的相邻差趋于 1/4，由 Stolz 得极限 4。']]}
  },
  {
    edition:11, year:2021, stage:'决赛', group:'数学类低年级组', problem:'一（1）', lesson:'riemann-sums', key:'moving-product', title:'从移动区间的乘积提取极限',
    prompt:'求 lim<sub>n→∞</sub>(∏<sub>k=n</sub><sup>2n−1</sup> k)<sup>1/n</sup>sin(2/n)。',
    hint:'先从 n 个因子中提出 n，再对余下的几何平均值取对数。',
    solution:[['提取主要尺度','原式等于 [n sin(2/n)]·(∏<sub>k=n</sub><sup>2n−1</sup>k/n)<sup>1/n</sup>，第一因子趋于 2。'],['计算对数平均','第二因子的对数是 (1/n)∑ln(k/n)，即 ln t 在 [1,2] 的左端点黎曼和，趋于 ∫₁²ln t dt=2ln 2−1。'],['合并极限','几何平均值趋于 e<sup>2ln 2−1</sup>=4/e，故原极限为 8/e。']],
    variant:{prompt:'求 lim<sub>n→∞</sub>(∏<sub>k=1</sub><sup>n</sup>(1+k/n))<sup>1/n</sup>。',solution:[['取对数','对数是 (1/n)∑ln(1+k/n)，对应 [0,1] 上的右端点和。'],['确定极限','其极限为 ∫₀¹ln(1+t)dt=2ln 2−1，恢复指数后为 4/e。']]}
  },
  {
    edition:11, year:2021, stage:'决赛', group:'数学类低年级组', problem:'一（2）', lesson:'indefinite-techniques', key:'boundary-second-derivative', title:'无需知道函数式也能算积分',
    prompt:'设 f∈C²[0,3]，已知 f(0)=2 且 3f′(3)−f(3)=4。求 ∫₀¹x f″(3x)dx。',
    hint:'换元 t=3x，再对 t f″(t) 分部积分。',
    solution:[['换元','令 t=3x，原积分等于 (1/9)∫₀³t f″(t)dt。'],['分部积分','∫₀³t f″(t)dt=[t f′(t)]₀³−∫₀³f′(t)dt=3f′(3)−f(3)+f(0)。'],['代入已知数据','括号为 4+2=6，故原积分为 2/3。']],
    variant:{prompt:'若 f∈C²[0,2]、f(0)=1，且 2f′(2)−f(2)=7，求 ∫₀¹x f″(2x)dx。',solution:[['变换积分','t=2x 得 (1/4)∫₀²t f″(t)dt。'],['取端点','分部积分结果为 [2f′(2)−f(2)+f(0)]/4=2。']]}
  },
  {
    edition:11, year:2021, stage:'决赛', group:'非数学类', problem:'一（1）', lesson:'function-limit', key:'fixed-power-product', title:'拆开由三角幂构成的连乘极限',
    prompt:'对固定正整数 m，求 x→0 时 ∏<sub>k=1</sub><sup>m</sup>[1−(cos x)<sup>2k</sup>]/x<sup>2m</sup> 的极限。',
    hint:'令 y=cos²x，按 (1−yᵏ)/(1−y) 逐项拆因子。',
    solution:[['按因子拆分','将分母 x<sup>2m</sup> 平分为 m 个 x²，每个因子写成 [(1−yᵏ)/(1−y)]·[(1−y)/x²]。'],['分别取极限','第一项是 1+y+⋯+y<sup>k−1</sup>→k，第二项为 (sin x/x)²→1。'],['合并有限个因子','m 固定，乘积的极限为 1·2·⋯·m=m!。']],
    variant:{prompt:'求 lim<sub>x→0</sub>[1−(cos x)⁶][1−(cos x)⁸]/x⁴。',solution:[['识别指标','以 y=cos²x 写成 1−y³、1−y⁴，两项分别除以 x²。'],['相乘','两项依次趋于 3、4，原极限为 12。']]}
  },
  {
    edition:11, year:2021, stage:'决赛', group:'非数学类', problem:'一（2）', lesson:'curve-curvature', key:'implicit-tangent-shift', title:'不用解出隐函数也能写出切线',
    prompt:'曲线由 y+arctan(y−x)=2x 确定。求它在原点的切线与法线。',
    hint:'把 y 视为 x 的函数，两侧求导后再代入原点。',
    solution:[['检查原点附近','令 u=y−x，方程化为 u+arctan u=x。左边是一元严格递增函数，在 u=0 处导数为 2，故由反函数求导可知 u 和 y 均可导。'],['隐式求导','有 y′+(y′−1)/[1+(y−x)²]=2。代入原点得到 2y′−1=2，故 y′=3/2。'],['写出方程','切线是 y=(3/2)x。法线的斜率为 −2/3，故法线是 y=−(2/3)x。']],
    variant:{prompt:'曲线 y+2arctan(y−x)=3x 在原点的切线斜率是多少？',solution:[['验证可求导','令 u=y−x，方程化为 u+2arctan u=2x，左边在 u=0 处导数为 3，可由一元反函数求导。'],['代点','两侧求导后在原点得到 y′+2(y′−1)=3，故斜率为 5/3。']]}
  },
  {
    edition:11, year:2021, stage:'决赛', group:'非数学类', problem:'一（5）', lesson:'integral-properties', key:'recover-from-square-zero', title:'把积分等式配成一个平方',
    prompt:'设 f∈C¹[0,1]、f(0)=f(1)=0，且 ∫₀¹[(f′(x))²−4f(x)]dx=−1/3。求 f。',
    hint:'考虑 (f′(x)+2x−1)²，并对其交叉项分部积分。',
    solution:[['处理交叉项','由端点为零，∫₀¹2(2x−1)f′(x)dx=−4∫₀¹f(x)dx。'],['积成平方','又 ∫₀¹(2x−1)²dx=1/3，所以条件等价于 ∫₀¹[f′(x)+2x−1]²dx=0。平方连续且非负，必须处处为零。'],['求函数与核对','所以 f′=1−2x，结合 f(0)=0 得 f(x)=x−x²。它也满足 f(1)=0，配方可立即核对积分等式。']],
    variant:{prompt:'设 f∈C¹[0,1]、两端为零，且 ∫₀¹[(f′)²−8f]dx=−4/3。求 f。',solution:[['调整平方中的权重','将 f′ 与 4x−2 配方，交叉项积分为 −8∫f，常数平方积分是 4/3。'],['积分为零','从而 f′+4x−2≡0，结合 f(0)=0 得 f(x)=2x−2x²，且右端也为零。']]}
  },
  {
    edition:12, year:2021, stage:'决赛', group:'非数学类', problem:'一（1）', lesson:'riemann-sums', key:'weighted-sine-riemann', title:'把带正弦的权重和变成定积分',
    prompt:'求 lim<sub>n→∞</sub>(1/n)∑<sub>k=1</sub><sup>n</sup>(k/n)sin(πk/n)。',
    hint:'先从求和中留出 1/n，再看 [0,1] 上的右端点取样。',
    solution:[['识别函数与分割','设 g(x)=x sin(πx)。题中的和是步长为 1/n 的等分右端点黎曼和。'],['通过连续性','g 在 [0,1] 连续，所以这些和趋于 ∫₀¹x sin(πx)dx。'],['算积分','取原函数 −x cos(πx)/π+sin(πx)/π²，代入端点便得 1/π。']],
    variant:{prompt:'求 lim<sub>n→∞</sub>(1/n)∑<sub>k=1</sub><sup>n</sup>(k/n)cos(πk/n)。',solution:[['写为定积分','连续函数 x cos(πx) 的右端点和趋于其在 [0,1] 的积分。'],['分部积分','原函数是 x sin(πx)/π+cos(πx)/π²，于是极限为 −2/π²。']]}
  },
  {
    edition:12, year:2021, stage:'决赛', group:'非数学类', problem:'二', lesson:'taylor-local', key:'paired-rational-product', title:'用展开式跟踪有限个分式相乘',
    prompt:'固定正整数 m。令 P(x)=∏<sub>k=1</sub><sup>m</sup>(1+kx)/(1−kx)。求 lim<sub>x→0</sub>[P(x)−1−m(m+1)x]/x²。',
    hint:'零附近各因子为正。先取对数，再从 ln(1+kx)−ln(1−kx) 中消去偶次项。',
    solution:[['计算对数主项','对固定 k，ln(1+kx)−ln(1−kx)=2kx+O(x³)。m 固定，故 ln P(x)=m(m+1)x+O(x³)。'],['还原指数','令 A=m(m+1)。由 eᵘ=1+u+u²/2+O(u³)，P(x)=1+Ax+(A²/2)x²+O(x³)。'],['提取极限','原差除以 x² 后趋于 A²/2，即 m²(m+1)²/2。']],
    variant:{prompt:'对 P(x)=(1+x)(1+2x)/[(1−x)(1−2x)]，求 x→0 时 [P(x)−1−6x]/x² 的极限。',solution:[['求对数','两个因子取对数的线性系数分别为 2、4，二次项消去，故 ln P=6x+O(x³)。'],['恢复二次项','指数展开给出 P=1+6x+18x²+O(x³)，所求极限为 18。']]}
  },
  {
    edition:12, year:2020, stage:'初赛', group:'非数学类', problem:'一（2）', lesson:'derivative-rules', key:'product-nth-derivative', title:'高阶求导时只让有限项留下',
    prompt:'设 f(x)=x²e²ˣ，求 f 的 n 阶导数以及 f 的 n 阶导数在 0 处的值，其中 n≥2。',
    hint:'用 Leibniz 公式，x² 的三阶及更高阶导数都为零。',
    solution:[['列出有效项','在 n 阶 Leibniz 公式中，只需考虑有 0、1、2 次导数落在 x² 上的三项。'],['写通式','结果为 e²ˣ[2ⁿx²+n·2ⁿx+n(n−1)·2ⁿ⁻²]。其中第三项来自组合数乘上 (x²)″=2。'],['计算指定点','代 x=0，得到 n(n−1)·2ⁿ⁻²。']],
    variant:{prompt:'求 g(x)=(x−1)³eˣ 的 n 阶导数在 1 处的值，其中 n≥3。',solution:[['找唯一贡献','在 1 处，(x−1)³ 的 0 至 2 阶导数为零，三阶为 6，更高阶为零。'],['利用组合系数','仅留下 C(n,3)·6e，等于 n(n−1)(n−2)e。']]}
  },
  {
    edition:13, year:2021, stage:'初赛', group:'非数学类', problem:'一（3）', lesson:'definite-computation', key:'weighted-integral-small-window', title:'用局部连续性估计变上限积分',
    prompt:'设 f 在 0 附近连续且 f(0)≠0。求 x→0⁺ 时 [∫₀ˣ(x−t)² f(t)dt]/[x²∫₀ˣf(t)dt]。',
    hint:'令 t=xu。连续性给出 f(xu) 在 0≤u≤1 上一致趋近 f(0)。',
    solution:[['统一积分区间','换元后分子是 x³∫₀¹(1−u)²f(xu)du，分母是 x³∫₀¹f(xu)du。'],['控制函数值的误差','由 f 在 0 连续，对任意 ε>0，当 x 足够小时，对所有 0≤u≤1 有 |f(xu)−f(0)|&lt;ε。因此除去 x³ 后两项分别趋于 f(0)/3 和 f(0)。'],['取比值','因 f(0) 非零，第二个积分在足够小的邻域内不为零，故比值趋于 1/3。']],
    variant:{prompt:'设 f 满足同样的连续性条件。求 x→0⁺ 时 [∫₀ˣt(x−t)f(t)dt]/[x²∫₀ˣf(t)dt]。',solution:[['换成固定区间','令 t=xu，两边约去 x³ 后，分子的权重变为 u(1−u)。'],['取极限','f(xu) 一致趋向 f(0)，分子趋于 f(0)∫₀¹u(1−u)du=f(0)/6，分母趋于 f(0)，故结果为 1/6。']]}
  },
  {
    edition:13, year:2023, stage:'决赛', group:'数学类低年级组', problem:'一（1）', lesson:'taylor-local', key:'implicit-series-coefficients', title:'隐式等式里的二阶与三阶系数',
    prompt:'设 y(x)→0，当 x→0 时满足 y+y²=e²ˣ−1−2x。求常数 A、B，使 y=Ax²+Bx³+o(x³)。',
    hint:'先由 y(1+y) 确认 y 的阶，再判断 y² 会从哪一阶起产生影响。',
    solution:[['确定阶数','右边是 O(x²)，而 1+y→1，因此 y=O(x²)。'],['判断平方项','所以 y²=O(x⁴)=o(x³)，解到三阶时可将 y² 纳入余项。'],['读出系数','e²ˣ−1−2x=2x²+(4/3)x³+O(x⁴)，故 A=2、B=4/3。']],
    variant:{prompt:'若 y→0 且 y+y²=1−cos(2x)，求 y 的四阶展开。',solution:[['确定领先项','右端为 2x²−(2/3)x⁴+O(x⁶)，故 y=2x²+o(x²)。'],['补上平方的贡献','y²=4x⁴+o(x⁴)，从等式右端减去它，得 y=2x²−(14/3)x⁴+o(x⁴)。']]}
  },
  {
    edition:13, year:2023, stage:'决赛', group:'非数学类', problem:'一（3）', lesson:'indefinite-substitution', key:'secant-root-substitution', title:'用正割换元处理根式积分',
    prompt:'当 x>2 时，求 ∫ dx/[x√(x²−4)]，并计算在 x=2√2 至 4 上的定积分。',
    hint:'令 x=2sec θ 并明确 θ 的取值范围，根号才可以化为 2tan θ。',
    solution:[['选择换元范围','取 θ∈(0,π/2)，则 x=2sec θ、√(x²−4)=2tan θ、dx=2sec θtan θ dθ。'],['约去根式','原积分化成 (1/2)∫dθ，所以原函数是 (1/2)arccos(2/x)+C。'],['换算端点','x=2√2、4 分别对应 θ=π/4、π/3，故定积分为 (π/3−π/4)/2=π/24。']],
    variant:{prompt:'设 a>0，求 ∫ dx/[x√(x²−a²)] 在 x>a 上的原函数。',solution:[['正割换元','令 x=a sec θ、0&lt;θ&lt;π/2，约去 sec θtan θ 后积分化成 (1/a)∫dθ。'],['回代','由 cos θ=a/x，结果是 (1/a)arccos(a/x)+C。']]}
  },
  {
    edition:13, year:2023, stage:'决赛', group:'非数学类', problem:'一（4）', lesson:'curve-curvature', key:'parametric-curvature', title:'从参数曲线的速度和加速度求曲率',
    prompt:'求参数曲线 x(t)=t²、y(t)=t³ 在 t=1 对应点的曲率，并写出该点的切线。',
    hint:'使用参数曲线的曲率公式，分子是 |x′y″−y′x″|。',
    solution:[['计算速度与二阶导数','t=1 时 x′=2、y′=3、x″=2、y″=6。速度非零。'],['代入曲率公式','分子 |2·6−3·2|=6，分母 (2²+3²)<sup>3/2</sup>=13√13，故 κ=6/(13√13)。'],['求切线','曲线上点为 (1,1)，切线斜率 y′/x′=3/2，方程 y−1=(3/2)(x−1)。']],
    variant:{prompt:'对参数曲线 x(t)=t、y(t)=t²，计算 t=1 处的曲率。',solution:[['算速度与行列式','x′=1、y′=2、x″=0、y″=2，速度平方为 5，行列式为 2。'],['求曲率','按公式得 κ=2/(5√5)。']]}
  },
  {
    edition:14, year:2022, stage:'初赛', group:'非数学类', problem:'一（2）', lesson:'point-continuity', key:'jump-under-composition', title:'内函数怎样穿越外函数的跳点',
    prompt:'设 H(t)=0（t≤0），H(t)=1（t>0）。求 H((x−1)²(x+2)) 的全部间断点，并区分跳跃间断点与可去间断点。',
    hint:'找内函数的零点，并检查各零点的左右符号。',
    solution:[['找候选点','内函数只在 x=−2 和 x=1 等于零，其他点附近保持稳定符号，因此复合函数在其他点局部恒定。'],['分析变号点','过 x=−2 时 x+2 从负变正，平方项正，因此左极限是 0、右极限是 1，属于跳跃间断。'],['分析不变号的零点','在 x=1 附近，除了该点外内函数为正，两边极限都是 1，函数在该点却是 H(0)=0，故是可去间断。']],
    variant:{prompt:'沿用 H，求 H((x−2)(x+1)²) 的间断点类型。',solution:[['分析一次根','x=2 两侧分别负、正，出现从 0 到 1 的跳跃间断。'],['检查二次根','在 x=−1 附近，x−2 为负，复合函数包括该点在内恒为 0，故连续。']]}
  },
  {
    edition:14, year:2022, stage:'初赛', group:'数学 A 类', problem:'六', lesson:'uniform-continuity', key:'periodic-forcing-kernel', title:'无界区间上的变限积分是否一致连续',
    prompt:'对 F(x)=∫₁ˣsin t/t dt（x≥1），直接用定义证明 F 在 [1,+∞) 上一致连续。进一步说明 F(x) 有有限极限。',
    hint:'两点距离用积分绝对值控制。无穷端的收敛还可通过分部积分消去振荡。',
    solution:[['统一控制函数差','对 1≤x≤y，|F(y)−F(x)|≤∫ₓʸ|sin t|/t dt≤y−x，所以可选 δ=ε，与位置无关。'],['分部积分','∫₁ˣsin t/t dt=[−cos t/t]₁ˣ−∫₁ˣcos t/t²dt。'],['检查无穷端','−cos x/x→0，且 |cos t|/t²≤1/t²，后一个积分绝对收敛，故 F 有有限极限。']],
    variant:{prompt:'设 G(x)=∫₁ˣcos t/√t dt（x≥1）。证明 G 一致连续且在无穷处有有限极限。',solution:[['一致连续','y≥x≥1 时积分差的绝对值至多 y−x。'],['有限极限','分部积分得 G(x)=[sin t/√t]₁ˣ+(1/2)∫₁ˣsin t/t<sup>3/2</sup>dt。边界项有极限，后一个积分绝对收敛。']]}
  },
  {
    edition:14, year:2023, stage:'决赛', group:'数学类低年级组', problem:'一（4）', lesson:'definite-computation', key:'differentiate-moving-kernel', title:'变上限积分里还有参数时怎样求导',
    prompt:'设 f 在 [0,1] 上连续。令 H(x)=∫₀ˣ(x−t)² f(t)dt。证明 H″(x)=2∫₀ˣf(t)dt，并求 H 的三阶导数。',
    hint:'展开 (x−t)² 为三项，再对各项使用乘积法则和微积分基本定理。',
    solution:[['拆成三个变上限积分','设 Fⱼ(x)=∫₀ˣtʲ f(t)dt，j=0,1,2。则 H=x²F₀−2xF₁+F₂，且 Fⱼ′=xʲf(x)。'],['利用项间抵消','求导得到 H′=2xF₀−2F₁，因为 x²f−2x²f+x²f=0。再求导得 H″=2F₀，另两项 2xf 与 −2xf 也抵消。'],['再求一阶','H‴=2F₀′=2f(x)。这些导数在 (0,1) 上成立，并连续延伸至端点。']],
    variant:{prompt:'设 f 连续，K(x)=∫₀ˣ(x−t)f(t)dt，求 K′ 和 K″。',solution:[['先展开','写 K=xF₀−F₁，其中 Fⱼ=∫₀ˣtʲ f(t)dt。'],['求导后消去边界项','K′=F₀+xf−xf=F₀，故 K″=f。']]}
  },
  {
    edition:14, year:2023, stage:'决赛', group:'非数学类', problem:'一（2）', lesson:'improper-definition', key:'exponential-moment', title:'分部积分递推求指数尾部的矩',
    prompt:'设 a>0，计算 ∫₀∞x⁴e<sup>−ax</sup>dx，并单独说明反常积分为什么收敛。',
    hint:'在有限区间先分部积分，取极限时验证 xᵏe⁻ᵃˣ→0。',
    solution:[['控制尾部','x⁴e<sup>−ax/2</sup> 在 [0,∞) 上有界，因为指数增长快过固定幂。因此 x⁴e<sup>−ax</sup>≤Ce<sup>−ax/2</sup>，无穷端收敛。零端被积函数连续。'],['在有限区间计算','设 Iₖ=∫₀∞xᵏe<sup>−ax</sup>dx。对 k≥1，在 [0,R] 分部积分，再令 R→∞，边界项 Rᵏe<sup>−aR</sup>→0，得 Iₖ=(k/a)Iₖ₋₁。'],['代入基项','I₀=1/a，因此 I₄=(4·3·2·1)/a⁵=24/a⁵。']],
    variant:{prompt:'计算 ∫₀∞x²e⁻³ˣdx，并说明为什么能丢掉无穷处的边界项。',solution:[['收敛与边界','x²e⁻³ˣ 可用常数倍 e<sup>−3x/2</sup> 控制，且 x²e⁻³ˣ、xe⁻³ˣ 均趋于 0。'],['代入递推','两次分部积分给出 (2/3)(1/3)∫₀∞e⁻³ˣdx=2/27。']]}
  },
  {
    edition:14, year:2022, stage:'初赛', group:'数学 A 类', problem:'五', lesson:'darboux-integrability', key:'shifted-grid-jump', title:'平移采样网格，跳点会改变定积分吗',
    prompt:'在 [0,1] 上令 f(x)=1（x&lt;1/3），f(x)=4（x≥1/3）。证明无论每段取样点如何选，n 等分的黎曼和与 3 的差的绝对值不超过 3/n。',
    hint:'只找那些可能同时含有两种函数值的小区间。',
    solution:[['计算积分','只有一个跳点，取包含它的一个很短区间即可使上下和差任意小，所以可积。积分为 1/3+4·2/3=3。'],['计算上下和差','只有从左侧接触或跨过 1/3 的一个等分小区间可能有非零振幅，其振幅为 3。故上、下和之差至多 3/n。'],['将采样和夹住','定积分和任意采样和都夹在这组上下和之间，所以两者之差的绝对值不超过 3/n。']],
    variant:{prompt:'阶梯函数 f 只在 1/4 和 3/4 跳变，三个常值依次为 0、2、1（跳点取右侧值）。求定积分，并给出 n 等分任意采样的误差上界。',solution:[['求积分','三个区间长度依次为 1/4、1/2、1/4，所以积分是 5/4。'],['逐跳点控制','第一处振幅至多贡献 2/n，第二处至多 1/n，即使二者在同一区间，振幅也不超过两次改变量之和。故误差至多 3/n。']]}
  },
  {
    edition:15, year:2023, stage:'初赛', group:'数学 A 类', problem:'六', lesson:'monotone', key:'smaller-invariant-bound', title:'给指数迭代找一个更紧的不变上界',
    prompt:'令 a=√2、x₁=√2、xₙ₊₁=a<sup>xₙ</sup>。证明数列收敛，并求其极限。',
    hint:'4 是不动点，但也有更小的不动点。先以 2 作上界。',
    solution:[['建立上界','由于 a²=2，若 xₙ&lt;2，则 xₙ₊₁&lt;2；初值满足，所以所有项小于 2。'],['验证单调','x₂>a=x₁，且映射 t↦aᵗ 递增，故数列递增，由单调有界得极限 L∈[a,2]。'],['定位不动点','令 h(t)=ln t−t ln a。h′(t)=1/t−ln a≥(1−ln 2)/2>0 对 a≤t≤2 成立，且 h(2)=0。L=aᴸ 等价于 h(L)=0，所以 L=2。']],
    variant:{prompt:'仍令 xₙ₊₁=(√2)<sup>xₙ</sup>，把初值改为 x₁=3。证明数列趋于 2。',solution:[['验证区间与方向','2&lt;x₁≤3，且 a³=2√2&lt;3，所以迭代递减并始终大于 2。'],['排除其余不动点','h(t)=ln t−t ln a 在 [2,3] 严格凹，h(2)=0，h(3)>0，所以对 2&lt;t≤3 有 h(t)>0。故 [2,3] 唯一不动点是 2。']]}
  },
  {
    edition:15, year:2023, stage:'初赛', group:'非数学 A 类', problem:'一（1）', lesson:'function-limit', key:'two-radicals-at-point', title:'两个根式都消失时怎样有理化',
    prompt:'求 lim<sub>x→2</sub>[√(x³+8)−4]/[3−√(x³+1)]。',
    hint:'分子分母各乘自己的共轭，然后约去同一个差式。',
    solution:[['消去第一个根式差','分子等于 (x³−8)/[√(x³+8)+4]。'],['消去第二个根式差','分母等于 (8−x³)/[3+√(x³+1)]。在 x≠2 且靠近 2 时可约去 x³−8。'],['取连续函数的极限','化简成 −[3+√(x³+1)]/[√(x³+8)+4]，代 x=2 得 −3/4。']],
    variant:{prompt:'求 x→1 时 [√(x²+3)−2]/[√(x²+8)−3] 的极限。',solution:[['分别有理化','两个分子差均变为 x²−1 除以各自的根式和。'],['约去共同项','约分后取极限，得到 (3+3)/(2+2)=3/2。']]}
  },
  {
    edition:15, year:2023, stage:'初赛', group:'非数学 A 类', problem:'一（3）', lesson:'derivative-rules', key:'partial-fractions-high-derivative', title:'先拆部分分式，再求任意阶导数',
    prompt:'设 f(x)=1/[(2−x)(4−x)]。求 f 的 n 阶导数在 x=0 的值，其中 n≥0。',
    hint:'把 f 改写成两个单极点的差，分别提取高阶导数。',
    solution:[['拆解分母','通分可验证 f=(1/2)[1/(2−x)−1/(4−x)]。'],['对单极点求导','对任意常数 a，(a−x)⁻¹ 的 n 阶导数是 n!/(a−x)<sup>n+1</sup>，归纳时链式法则的两个负号相消。'],['代点','故 f 的 n 阶导数在 0 等于 (n!/2)(2<sup>−n−1</sup>−4<sup>−n−1</sup>)。']],
    variant:{prompt:'求 g(x)=1/[(1−x)(3−x)] 的 n 阶导数在 0 的值。',solution:[['拆分','g=(1/2)[1/(1−x)−1/(3−x)]。'],['求导并代点','按单极点公式，得 (n!/2)(1−3<sup>−n−1</sup>)。']]}
  },
  {
    edition:15, year:2024, stage:'决赛', group:'数学类低年级组', problem:'四', lesson:'integral-properties', key:'distance-and-weighted-square', title:'积分差值怎样产生可量化的平方下界',
    prompt:'设 f、g 在 [0,1] 连续，g>0，且 ∫₀¹f=∫₀¹g=2。记 d=∫₀¹|f−g|。证明 ∫₀¹f²/g≥2+d²/2。',
    hint:'把 f²/g 展开成 g、2(f−g) 和一个平方项。对 d 再用带权 Cauchy–Schwarz。',
    solution:[['分离平方项','展开 f²/g=g+2(f−g)+(f−g)²/g。中间项的积分为零，所以 ∫ f²/g=2+∫(f−g)²/g。'],['用权重控制 d','写 |f−g|=[|f−g|/√g]√g。因 g 连续且有正下界，两个因子都连续，可用 Cauchy–Schwarz。'],['合并','d²≤(∫(f−g)²/g)(∫g)=2∫(f−g)²/g。代回即得所求下界。']],
    variant:{prompt:'设 f 在 [0,1] 连续且 ∫₀¹f=1，证明 ∫₀¹f²≥1+(∫₀¹|f−1|)²。',solution:[['展开','∫ f²=1+∫(f−1)²，因为 ∫(f−1)=0。'],['用积分不等式','Cauchy–Schwarz 给出 (∫|f−1|)²≤∫(f−1)²·∫1=∫(f−1)²，代回即得。']]}
  },
  {
    edition:15, year:2024, stage:'决赛', group:'非数学类', problem:'一（1）', lesson:'point-continuity', key:'glue-with-continuity', title:'拼接两段函数，什么时候连续',
    prompt:'令 f(x)=eˣ(2x−3cos x)（x>0），f(x)=x²+bx+c（x≤0）。求 f 在 0 连续时 c 的值，并判断此时 b 是否受限制。',
    hint:'比较 0 的左右极限，并看 f(0) 属于哪一段。',
    solution:[['左极限与点值','多项式段包含 0，左极限与 f(0) 都是 c。'],['右极限','指数和三角函数连续，所以右极限是 e⁰(0−3cos 0)=−3。'],['比较','左右极限与点值全相等当且仅当 c=−3。bx 在 x→0 时趋零，所以连续性不约束 b。']],
    variant:{prompt:'令 f(x)=(sin x)/x（x>0），f(x)=a+bx²（x≤0）。求 f 在 0 连续的全部 a、b。',solution:[['左侧与点值','两者都等于 a。'],['右侧','sin x/x→1，故 a=1，b 为任意实数。']]}
  },
  {
    edition:16, year:2024, stage:'初赛', group:'数学 A 类', problem:'六（1）', lesson:'cauchy', key:'arbitrary-contractions', title:'任意次序复合，怎样用柯西准则判收敛',
    prompt:'设 T₁(x)=x/3+1、T₂(x)=x/4−1。在 [−2,2] 上任取 x，并任意选 iₖ∈{1,2}。证明 Fₙ(x)=T<sub>i₁</sub>∘⋯∘T<sub>iₙ</sub>(x) 收敛，且对同一选取序列，极限与 x 无关。',
    hint:'证明两个映射都把区间送回自身，再估计最外面的 n 次复合对后续差值的缩小程度。',
    solution:[['验证区间不变','T₁([−2,2])=[1/3,5/3]，T₂([−2,2])=[−3/2,−1/2]，均包含在 [−2,2] 中。两者都把距离缩小到原来的至多 1/3。'],['对任意两项作差','若 m>n，把 Fₘ 写成 Fₙ 作用在后面 m−n 次复合的值 y。y、x 都在 [−2,2]，故 |Fₘ(x)−Fₙ(x)|≤4·3⁻ⁿ。由柯西准则知收敛。'],['比较不同初值','|Fₙ(x)−Fₙ(z)|≤3⁻ⁿ|x−z|→0，因此对同一选取次序，初值不影响极限。']],
    variant:{prompt:'若 |vₖ|≤1、Tₖ(x)=x/2+vₖ，设 x∈[−2,2]。证明 T₁∘⋯∘Tₙ(x) 收敛，并给出从第 n 项到极限的误差上界。',solution:[['统一缩放','任意 Tₖ 都保持区间并缩小距离为一半，任意 m>n 的两项差不超过 4·2⁻ⁿ。'],['得收敛和误差','柯西准则给出极限 L，再令 m→∞ 得 |L−T₁∘⋯∘Tₙ(x)|≤4·2⁻ⁿ。']]}
  },
  {
    edition:16, year:2024, stage:'初赛', group:'非数学 A 类', problem:'一（1）', lesson:'indefinite-techniques', key:'log-by-parts', title:'对含平方的对数作分部积分',
    prompt:'求 ∫ln(4+x²)dx 的通式。',
    hint:'取 u=ln(4+x²)、dv=dx，然后将 x²/(4+x²) 拆开。',
    solution:[['分部积分','有 ∫ln(4+x²)dx=x ln(4+x²)−2∫x²/(4+x²) dx。'],['拆去常数项','x²/(4+x²)=1−4/(4+x²)。所以余项等于 −2x+8∫dx/(4+x²)。'],['求原函数','∫dx/(4+x²)=(1/2)arctan(x/2)+C，故总结果为 x ln(4+x²)−2x+4arctan(x/2)+C。']],
    variant:{prompt:'设 a>0，计算 ∫ln(a²+x²)dx。',solution:[['分部积分并拆分','先得 x ln(a²+x²)−2∫x²/(a²+x²)dx，再写 x²/(a²+x²)=1−a²/(a²+x²)。'],['换元','令 t=x/a，剩余积分化为反正切，得 x ln(a²+x²)−2x+2a arctan(x/a)+C。']]}
  },
  {
    edition:16, year:2025, stage:'决赛', group:'数学类低年级组', problem:'四（1）', lesson:'subsequence', key:'subsequence-fixed-point', title:'用相邻差和子列逼近唯一不动点',
    prompt:'设 T:[0,1]→[0,1] 连续，且只有一个不动点 p。若 xₙ₊₁=T(xₙ)、x₀∈[0,1]，并且 xₙ₊₁−xₙ→0，证明 xₙ→p。',
    hint:'找任意一条收敛子列，同时看它的下一个下标组成的序列。',
    solution:[['识别聚点','若 x<sub>nⱼ</sub>→q，由相邻差趋零，x<sub>nⱼ+1</sub>→q。连续性又给出 x<sub>nⱼ+1</sub>=T(x<sub>nⱼ</sub>)→T(q)，所以 T(q)=q。'],['用唯一性','任意收敛子列的极限都是 p，因为 T 没有其他不动点。'],['从子列回到整体','假设 xₙ 不趋于 p，则存在 ε>0 和无穷多个项与 p 的距离至少 ε。从这些有界项取收敛子列，极限与 p 距离仍至少 ε，矛盾。']],
    variant:{prompt:'设 T、p、xₙ 同上，改为已知 |xₙ₊₁−xₙ|≤1/√n（n≥1）。若某个聚点 q 满足 q≠p，会产生什么矛盾？',solution:[['对聚点取子列','选 x<sub>nⱼ</sub>→q。误差上界给出相邻子列也趋于 q。'],['利用连续性','相邻子列同时趋于 T(q)，故 q 是不动点，只能 q=p，与假设矛盾。']]}
  },
  {
    edition:12, year:2021, stage:'决赛', group:'数学类高年级组', problem:'一（2）', lesson:'integral-convergence-estimates', key:'rapid-growth-sum-over-integral', title:'比较快速增长的和与积分',
    prompt:'令 Aₙ=∑<sub>k=1</sub><sup>n</sup>e<sup>2k²</sup>/k，Bₙ=∫₀ⁿe<sup>2t²</sup>dt。求 Aₙ/Bₙ 的极限。',
    hint:'和式由最后一项主导。积分与 e<sup>2x²</sup>/(4x) 比较，再用洛必达法则。',
    solution:[['估计和式的前几项','前 n−1 项至多为 (n−1)e<sup>2(n−1)²</sup>，除以最后一项 e<sup>2n²</sup>/n 得上界 n(n−1)e<sup>−4n+2</sup>→0，故 Aₙ∼e<sup>2n²</sup>/n。'],['比较增长的积分','令 B(x)=∫₀ˣe<sup>2t²</sup>dt、D(x)=e<sup>2x²</sup>/(4x)。两者趋于无穷，且 D′(x)=e<sup>2x²</sup>[1−1/(4x²)]，充分大时非零。洛必达给出 B(x)/D(x)→1。'],['拼合尺度','Bₙ∼e<sup>2n²</sup>/(4n)，故 Aₙ/Bₙ→4。']],
    variant:{prompt:'证明 ∫₀ˣe<sup>t²</sup>dt∼e<sup>x²</sup>/(2x) 当 x→+∞。',solution:[['比较发散的两个量','分子至少等于 x，分母也趋于 +∞。'],['应用洛必达','分子导数为 e<sup>x²</sup>，分母导数为 e<sup>x²</sup>[1−1/(2x²)]，比值趋于 1。']]}
  },
  {
    edition:16, year:2025, stage:'决赛', group:'非数学 A 类', problem:'一（1）', lesson:'point-continuity', key:'root-argument-continuity', title:'根号改变等价量的阶时怎样拼接',
    prompt:'对 a≠0，设 x>0 时 f(x)=[1−cos√(5x)]/(ax)，x≤0 时 f(x)=b+sin x。求 f 在 0 连续时 ab 的值。',
    hint:'1−cos u∼u²/2，取 u=√(5x)。',
    solution:[['右侧化简','当 x→0⁺ 时，[1−cos√(5x)]/(5x)→1/2，故 f 的右极限为 5/(2a)。'],['左侧与点值','当 x→0⁻ 时 b+sin x→b，且 f(0)=b。'],['匹配','连续等价于 b=5/(2a)，即 ab=5/2。']],
    variant:{prompt:'若右段改为 sin²√(2x)/(ax)，左段仍为 b+sin x，连续时 ab 等于多少？',solution:[['算右极限','sin²u/u²→1，取 u=√(2x) 得右极限为 2/a。'],['代入连续条件','要求 b=2/a，故 ab=2。']]}
  },
  {
    edition:16, year:2025, stage:'决赛', group:'非数学 A 类', problem:'一（2）', lesson:'definition', key:'root-recurrence-epsilon', title:'解出递推后，用 ε–N 给出收敛阈值',
    prompt:'设 a₁=1，且 √aₙ₊₁−√aₙ=2。求 aₙ/n² 的极限，并按 ε–N 定义给出阈值。',
    hint:'平方根组成等差数列，将归一化误差化成 1/n 的式子。',
    solution:[['解递推','逐项相加得 √aₙ=1+2(n−1)=2n−1，所以 aₙ/n²=(2−1/n)²。'],['估计与候选值的距离','|aₙ/n²−4|=4/n−1/n²≤4/n。'],['写出定义中的阈值','任给 ε>0，取 N=⌈4/ε⌉。若 n>N，则 4/n&lt;ε，所以 aₙ/n²→4。']],
    variant:{prompt:'若 √a₁=2 且 √aₙ₊₁−√aₙ=3，证明 aₙ/n²→9，并给出 ε–N 阈值。',solution:[['写出通式','√aₙ=3n−1，所以比值为 (3−1/n)²。'],['找误差界','差的绝对值为 6/n−1/n²≤6/n。取 N=⌈6/ε⌉，即可由定义得到极限。']]}
  },
  {
    edition:16, year:2025, stage:'决赛', group:'非数学 A 类', problem:'二', lesson:'derivative-definition', key:'cancel-before-difference-quotient', title:'先消去低阶项，再判断零点可导',
    prompt:'当 x≠0 时令 F(x)=[ln(1+x²)−2(√(1+x²)−1)]/x³，令 F(0)=0。判断 F 在 0 是否可导并求导数。',
    hint:'从 F′(0) 的差商出发，分母是 x⁴，分子应保留到四阶。',
    solution:[['写差商','因为 F(0)=0，F′(0) 是分子除以 x⁴ 的极限。'],['统一展开变量','设 u=x²。ln(1+u)=u−u²/2+o(u²)，2(√(1+u)−1)=u−u²/4+o(u²)。两者相减是 −u²/4+o(u²)。'],['得出导数','u²=x⁴，差商趋于 −1/4，故可导，且 F′(0)=−1/4。']],
    variant:{prompt:'设 H(x)=[e<sup>x²</sup>−1−x²]/x³（x≠0），H(0)=0。求 H′(0)。',solution:[['写差商分母','H′(0) 的差商为 [e<sup>x²</sup>−1−x²]/x⁴。'],['展开并取极限','eᵘ−1−u=u²/2+o(u²)。取 u=x²，得导数 1/2。']]}
  },
  {
    edition:17, year:2025, stage:'初赛', group:'非数学 A 类', problem:'一（1）', lesson:'taylor-local', key:'matching-cubic-coefficient', title:'用泰勒主项反求参数',
    prompt:'设 f(x)=ln(1+x)−x+x²/2−(x/3)(1−cos x)。求实数 a≠0，使 f(x)/(ax³)→1。',
    hint:'分子中一阶、二阶都已消掉，再比较两个三阶项。',
    solution:[['计算对数留下的项','ln(1+x)−x+x²/2=x³/3+o(x³)。'],['计算乘积的三阶项','1−cos x=x²/2+o(x²)，于是 (x/3)(1−cos x)=x³/6+o(x³)。'],['匹配主项','因此 f(x)=x³/6+o(x³)，比值趋于 1/(6a)。让它等于 1 得 a=1/6。']],
    variant:{prompt:'令 g(x)=eˣ−1−x−x²/2−(x/4)(1−cos x)。求使 g(x)/(bx³)→1 的 b。',solution:[['求两项的主项','指数剩余项三阶系数为 1/6，而三角乘积的三阶系数为 1/8。'],['比较系数','剩余系数为 1/24，故 b=1/24。']]}
  },
  {
    edition:17, year:2025, stage:'初赛', group:'非数学 A 类', problem:'二', lesson:'derivative-definition', key:'determine-function-from-slope', title:'从零点的差商还原函数中的未知量',
    prompt:'设 f 在 ℝ 上连续、在 0 可导，并满足 f(x)=x²+2x·lim<sub>t→0</sub>f(t)/t−x∫₀¹f(t)dt。求 f。',
    hint:'先代入 x=0，把极限认成 f′(0)。然后对表达式分别求斜率和积分。',
    solution:[['设两个常数','代 x=0 得 f(0)=0。记 A=f′(0)=lim f(t)/t、B=∫₀¹f，则 f(x)=x²+(2A−B)x。'],['联立约束','由差商 A=2A−B，即 A=B。积分给出 B=1/3+(2A−B)/2，所以 A=B=2/3。'],['回代核对','因此 f(x)=x²+(2/3)x。其导数在 0 为 2/3，积分也为 2/3，确实满足题设。']],
    variant:{prompt:'若 f(0)=0，且 f(x)=x³−x f′(0)+x∫₀¹f(t)dt，求该函数。',solution:[['设 A=f′(0)、B=∫₀¹f','由表达式在 0 的差商 A=−A+B，故 B=2A。'],['代入积分','B=1/4+(−A+B)/2=1/4+A/2，解得 A=1/6、B=1/3，因此 f(x)=x³+x/6。']]}
  },
  {
    edition:17, year:2026, stage:'决赛', group:'数学类低年级组', problem:'一（2）', record:'据公开转录', lesson:'global-optimization', key:'sum-extrema-growing-interval', title:'移动区间上的最大值与最小值相加',
    prompt:'令 p(x)=x³+x²。在 [−R,R] 上记其最大值为 M(R)，最小值为 m(R)。求 R→∞ 时 [M(R)+m(R)]/R² 的极限。',
    hint:'先列出不随 R 变化的驻点，再比较两个不断远移的端点。',
    solution:[['列全候选','p′(x)=x(3x+2)，内点驻点为 0 和 −2/3，函数值分别是 0 和 4/27。'],['比较端点','R≥1 时 p(R)=R³+R²≥2，p(−R)=−R³+R²≤0。所以全局最大在 R，最小可在 −R 取到。'],['看相消后的主项','和为 2R²，所求极限为 2。']],
    variant:{prompt:'令 p(x)=2x³−x²，在 [−R,R] 上比较最大值 M(R)、最小值 m(R)，求 [M(R)+m(R)]/R² 的极限。',solution:[['找驻点','p′=2x(3x−1)，有限驻点为 0、1/3，值分别是 0、−1/27。'],['远处由端点取到','R≥1 时 p(R)≥1、p(−R)≤−3，覆盖所有驻点值。相加为 −2R²，故极限 −2。']]}
  },
  {
    edition:17, year:2026, stage:'决赛', group:'非数学 A 类', problem:'二（2）', record:'据公开转录', lesson:'curve-curvature', key:'normal-to-log-composite', title:'沿着复合函数求导，再写法线',
    prompt:'设 f(x)=ln x+1/x（x>0），记 y=ln(2x+f(x))。求 y 的图像在 x=1 处的法线。',
    hint:'先算内层函数在 x=1 的值和导数，注意法线斜率是切线斜率的负倒数。',
    solution:[['确认点与定义域','f(1)=1，故内层在此处为 3，在附近保持为正。曲线点为 (1,ln 3)。'],['计算切线斜率','f′(x)=1/x−1/x²，故 f′(1)=0。链式法则给 y′(1)=(2+f′(1))/(2+f(1))=2/3。'],['写法线','法线斜率为 −3/2，所以方程为 y−ln 3=−(3/2)(x−1)。']],
    variant:{prompt:'取同一个 f，改为 y=ln(3x+2f(x))。求 x=1 处法线。',solution:[['求点和斜率','内层值为 5，内层导数为 3+2f′(1)=3，故点为 (1,ln5)、切线斜率 3/5。'],['写法线','y−ln5=−(5/3)(x−1)。']]}
  },
  {
    edition:16, year:2025, stage:'决赛', group:'非数学 A 类', problem:'一（5）', lesson:'infinitesimal', key:'balanced-power-sum-orders', title:'让两组幂和的增长次数正好抵消',
    prompt:'记 Aₙ=1²+2²+⋯+n²，Bₙ=1³+2³+⋯+n³。求 Aₙ⁴/Bₙ³ 的极限，并说明为什么这些幂次能得到非零有限极限。',
    hint:'先分别写出 Aₙ 和 Bₙ 的等价表达式，再比较整体的 n 次幂。',
    solution:[['从有限和公式求主项','Aₙ=n(n+1)(2n+1)/6∼n³/3；Bₙ=[n(n+1)/2]²∼n⁴/4。'],['比较幂次','Aₙ⁴ 的主项为 n¹²/3⁴，Bₙ³ 的主项为 n¹²/4³。指数都是 12，所以增长次数正好抵消。'],['求比值','剩余系数之比是 4³/3⁴=64/81。']],
    variant:{prompt:'若 Aₙ=∑k²、Cₙ=∑k⁴（均从 1 到 n），求 Aₙ⁵/Cₙ³ 的极限。',solution:[['估计第四次幂和','由于 x⁴ 递增，∫₀ⁿx⁴dx≤Cₙ≤∫₁ⁿ⁺¹x⁴dx，故 Cₙ∼n⁵/5。'],['比较归一化常数','Aₙ∼n³/3，两边幂次都产生 n¹⁵，极限为 5³/3⁵=125/243。']]}
  },
  {
    edition:17, year:2025, stage:'初赛', group:'数学 A 类', problem:'六（1）', lesson:'limsup', key:'alternating-density-blocks', title:'用分块密度构造两个极限端点',
    prompt:'令 A 为落在某个区间 [4ʲ,2·4ʲ)（j=0,1,2,…）中的正整数集合。记 pₙ 为 1 到 n 中属于 A 的比例。求 limsup pₙ 与 liminf pₙ。',
    hint:'每个连续入选块内比例不减，空白块内比例不增。只需检查每块的两种端点。',
    solution:[['观察块内单调性','若 n+1∈A，pₙ₊₁=(npₙ+1)/(n+1)≥pₙ。若 n+1∉A，pₙ₊₁=npₙ/(n+1)≤pₙ。'],['计算端点','截至第 j 个入选块结束，入选总数为 ∑<sub>i=0</sub><sup>j</sup>4ⁱ=(4<sup>j+1</sup>−1)/3。此时 n=2·4ʲ−1，比例趋向 2/3。接下来的空白块结束时 n=4<sup>j+1</sup>−1，比例正好为 1/3。'],['识别上下极限','两类端点给出子列极限，每个足够大的 n 又被邻近端点的比例夹住。因此上极限 2/3、下极限 1/3。']],
    variant:{prompt:'若入选区间改成 [9ʲ,3·9ʲ)，求比例的上下极限。',solution:[['累计入选数','每个块长度是 2·9ʲ，累计为 (9<sup>j+1</sup>−1)/4。'],['比较端点','入选块末尾 n=3·9ʲ−1，比例趋于 3/4；空白块末尾 n=9<sup>j+1</sup>−1，比例等于 1/4。块内比例单调，所以这就是上下极限。']]}
  },
  {
    edition:17, year:2026, stage:'决赛', group:'非数学 A 类', problem:'六（2）', record:'据公开转录', lesson:'interval-mean', key:'positive-roots-by-rolle', title:'利用 Rolle 定理限制幂函数组合的正根数',
    prompt:'设 0&lt;p&lt;q，a、b、c 不全为零。证明 a+b xᵖ+c xᑫ 在 x>0 上至多有两个不同零点。',
    hint:'求导后提出 x<sup>p−1</sup>，剩余部分是一个幂函数和常数之和。',
    solution:[['观察导数','f′(x)=x<sup>p−1</sup>[bp+cq x<sup>q−p</sup>]，第一个因子恒正。'],['限制导数的零点','c≠0 时括号严格单调，至多一根。c=0、b≠0 时括号是非零常数；b=c=0 时 f 直接为非零常数。'],['用 Rolle 定理排除三根','若 f 有三个不同的正零点，在相邻零点间分别用 Rolle 定理，f′ 便至少有两个不同零点，与前面矛盾。']],
    variant:{prompt:'仍设 0&lt;p&lt;q，a、b、c 不全为零。若 a+b xᵖ+c xᑫ 有两个不同的正零点，证明其导数在两根之间恰有一个零点。',solution:[['存在性','两根之间连续可导，由 Rolle 定理存在一个导数零点。'],['唯一性','导数写成 x<sup>p−1</sup>[bp+cq x<sup>q−p</sup>]。有两个根的 f 不可能是常数，括号要么严格单调、要么为非零常数，所以导数至多有一根。']]}
  },
  {
    edition:18, year:2026, stage:'初赛', group:'非数学 A 类', problem:'一（1）', lesson:'taylor-local', key:'difference-of-two-singular-terms', title:'两个发散项相减后为什么有有限极限',
    prompt:'求 lim<sub>x→0</sub>[1/(x sin 2x)−1/(2x²)]。',
    hint:'先通分，再展开 2x−sin 2x。',
    solution:[['消去共用的发散尺度','通分得 (2x−sin 2x)/(2x² sin 2x)。'],['保留分子的三阶项','sin 2x=2x−(4/3)x³+o(x³)，故分子为 (4/3)x³+o(x³)。'],['取比值','分母 2x² sin 2x∼4x³，极限为 1/3。']],
    variant:{prompt:'求 x→0 时 1/(x tan x)−1/x² 的极限。',solution:[['通分','原式等于 (x−tan x)/(x² tan x)。'],['看三阶差','由 tan x=x+x³/3+o(x³)，分子等价于 −x³/3，分母等价于 x³，故极限为 −1/3。']]}
  },
  {
    edition:18, year:2026, stage:'初赛', group:'非数学 A 类', problem:'一（2）', lesson:'derivative-definition', key:'piecewise-continuous-derivative', title:'分别检查拼接点的值和斜率',
    prompt:'令 x≥0 时 f(x)=eˣ(cos x+2sin x)，x&lt;0 时 f(x)=ax²+bx+c。求 f 在 ℝ 上连续可导时的全部 (a,b,c)。',
    hint:'可导先要求函数值吻合，再令左右差商给出同一个斜率。',
    solution:[['检查连续性','右段在 0 取值 1，而左段极限为 c，所以必须 c=1。'],['检查两侧导数','在 c=1 的前提下，左差商趋于 b。右段求导为 eˣ(3cos x+sin x)，在 0 取值 3。故需要 b=3。'],['验证充分性','当 b=3、c=1 时，左右导数都趋于共同值 3，导数在 0 连续。二次项不影响零点值与斜率，故 a 任意。']],
    variant:{prompt:'同一个分段函数若要求在 ℝ 上二阶连续可导，求 a、b、c。',solution:[['保留一阶条件','右段在 0 的值和斜率是 1、3，所以 c=1、b=3。'],['匹配二阶导数','右段二阶导数为 eˣ(4cos x−2sin x)，在 0 为 4；左段二阶导数是 2a，故 a=2。两侧二阶导数连续延伸到该共同值。']]}
  },
  {
    edition:18, year:2026, stage:'初赛', group:'非数学 A 类', problem:'一（5）', lesson:'riemann-sums', key:'root-trigonometric-riemann', title:'根号里的三角函数需要把积分分两段',
    prompt:'求 lim<sub>n→∞</sub>(1/n)∑<sub>k=1</sub><sup>2n</sup>√(1+cos(kπ/n))。',
    hint:'网格宽度是 π/n；半角公式后会出现绝对值。',
    solution:[['恢复网格宽度','1/n=(π/n)/π，原和是 [0,2π] 上连续函数 g(t)=√(1+cos t) 的右端点黎曼和除以 π。'],['按符号取绝对值','g(t)=√2|cos(t/2)|，余弦在 t=π 处变号。'],['计算积分','令 u=t/2，得 ∫<sub>0</sub><sup>2π</sup>|cos(t/2)|dt=2∫<sub>0</sub><sup>π</sup>|cos u|du=4。因此极限为 4√2/π。']],
    variant:{prompt:'将根号中的 cos(kπ/n) 改为 −cos(kπ/n)，其余保持不变，求极限。',solution:[['换成右端点和','极限是 (1/π)∫<sub>0</sub><sup>2π</sup>√(1−cos t)dt。'],['半角计算','在 [0,2π] 上 sin(t/2)≥0，根式化成 √2 sin(t/2)，积分是 4√2，故极限仍为 4√2/π。']]}
  },
  {
    edition:18, year:2026, stage:'初赛', group:'非数学 A 类', problem:'四', lesson:'integral-length-physics', key:'sphere-cap-area-by-revolution', title:'用旋转侧面积积分计算球冠',
    prompt:'两个单位球的球心分别为 (0,0,0) 和 (d,0,0)，其中 0&lt;d&lt;2。求第一个球的球面落在第二个球内的面积。',
    hint:'将第二个球的内点条件与第一个球的球面方程相减，求出球冠沿 x 轴的起点。',
    solution:[['确定球冠所在范围','第一个球面满足 x²+y²+z²=1。球面点到另一球心的距离平方为 1−2dx+d²，要求它不超过 1，因此 x≥d/2。'],['使用旋转侧面积公式','截线半径为 r(x)=√(1−x²)。对于 d/2≤x&lt;1，r′=−x/√(1−x²)，故 r(x)√(1+(r′)²)=1。'],['计算截断极限','面积为 lim<sub>b→1⁻</sub>2π∫<sub>d/2</sub><sup>b</sup>1 dx=2π(1−d/2)。旋转曲线末端是单点，不增加面积。']],
    variant:{prompt:'两个单位球的球心距为 1。求两个球的公共体积。',solution:[['找到截面','公共部分是两个对称球冠。若取第一个球且 x≥1/2，它的截面圆盘更小，因此直接用其半径 √(1−x²) 计算这一半。'],['积截面积','总体积为 2π∫<sub>1/2</sub><sup>1</sup>(1−x²)dx=5π/12。']]}
  },
  {
    edition:18, year:2026, stage:'初赛', group:'非数学 A 类', problem:'五（1）', lesson:'interval-mean', key:'bounded-monotone-derivative', title:'用中值定理排除全实轴的非恒定凸函数',
    prompt:'设 f 在 ℝ 上可导且有上界，并且 f′ 单调不减。证明 f 是常数。',
    hint:'假设在某点导数为正，就向右考察。若为负，就向左考察。',
    solution:[['排除正导数','若 f′(x₀)=c>0，对任意 x>x₀，由中值定理和 f′ 不减，f(x)−f(x₀)=f′(ξ)(x−x₀)≥c(x−x₀)，与 f 有上界矛盾。'],['排除负导数','若 f′(x₀)=−c&lt;0，对任意 x&lt;x₀，中值定理给 f(x₀)−f(x)=f′(ξ)(x₀−x)≤−c(x₀−x)，故 f(x) 会随 x→−∞ 超过任意上界。'],['得到常数','所以 f′ 处处为零。再对任意闭区间使用中值定理，得到两端函数值相等。']],
    variant:{prompt:'设 f∈C²(ℝ) 且 f 有界。证明存在 ξ∈ℝ 使 f″(ξ)=0。',solution:[['假设处处非零','f″ 连续，如果没有零点，就始终同号。'],['利用全轴有界','若 f″>0，f′ 严格递增，而 f 有上界，套用前面的论证得 f 必为常数，矛盾。若 f″&lt;0，对 −f 作同样处理。']]}
  },
  {
    edition:17, year:2025, stage:'初赛', group:'数学 A 类', problem:'六（1）', lesson:'arithmetic', key:'counting-limit-arithmetic', title:'在不同长度的区间上合并计数比例',
    prompt:'设 A 是正整数集的子集，记 Bₙ 为 1 到 n 中属于 A 的整数个数。若 Bₙ/n→p，令 Cₙ=B₃ₙ−Bₙ。求 (Cₙ+B₂ₙ)/(Cₙ+n) 的极限。',
    hint:'分子分母同除以 n，把 B₃ₙ/n 和 B₂ₙ/n 分别写成 B₃ₙ/(3n)、B₂ₙ/(2n) 的倍数。',
    solution:[['使用下标子列','由 Bₙ/n→p，沿下标 3n 与 2n 取子列仍趋于 p。因此 B₃ₙ/n→3p，B₂ₙ/n→2p。'],['计算区间计数的极限','Cₙ/n=B₃ₙ/n−Bₙ/n→2p，故 (Cₙ+B₂ₙ)/n→4p。'],['检查除法条件','(Cₙ+n)/n→2p+1。p 是比例的极限，p≥0，分母极限非零，所以原比值趋于 4p/(2p+1)。']],
    variant:{prompt:'若 Bₙ/n→p，令 Dₙ=B₄ₙ−Bₙ，求 (Dₙ−B₂ₙ)/(Dₙ+2n) 的极限。',solution:[['先计算各自的尺度','Dₙ/n→4p−p=3p，B₂ₙ/n→2p。'],['使用商的极限','分子除以 n 趋于 p，分母除以 n 趋于 3p+2>0，故比值趋于 p/(3p+2)。']]}
  }
];
