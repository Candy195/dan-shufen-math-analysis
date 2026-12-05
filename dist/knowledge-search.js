"use strict";

const knowledgeAliases = {
  definition:['数列极限','ε-N','epsilon N','极限定义','极限唯一性'],
  arithmetic:['极限运算','四则运算','有理化','最高次项','极限的乘积'],
  infinitesimal:['夹逼定理','夹挤定理','无穷小','比值判别','几何衰减'],
  stolz:['Stolz-Cesàro','斯托尔兹','差分商','幂和极限','算术平均'],
  monotone:['单调有界定理','单调收敛','上确界','下确界','最小上界'],
  subsequence:['子序列','闭区间套','Bolzano-Weierstrass','波尔查诺魏尔斯特拉斯','奇偶子列'],
  cauchy:['柯西准则','Cauchy criterion','柯西数列','尾部差','基本数列'],
  limsup:['limsup','liminf','上下极限','上极限','下极限','尾部确界'],
  'function-limit':['函数极限','ε-δ','epsilon delta','Heine','海涅','单侧极限','左右极限'],
  'point-continuity':['连续函数','点连续','可去间断点','分段连续','等价无穷小','复合函数连续'],
  'derivative-definition':['差商','切线斜率','瞬时变化率','左右导数','单侧导数','线性近似'],
  'derivative-rules':['链式法则','复合求导','隐式对数求导','反函数求导','乘积法则','莱布尼茨公式'],
  'uniform-continuity':['一致连续','uniform continuity','Heine-Cantor','海涅康托尔','Lipschitz','利普希茨'],
  'interval-mean':['Rolle','罗尔定理','Lagrange','拉格朗日中值定理','Cauchy 中值定理','柯西中值定理','Darboux 定理','介值定理','零点定理'],
  'taylor-local':['Taylor','泰勒公式','麦克劳林','Maclaurin','Peano','佩亚诺余项','拉格朗日余项','洛必达','洛必达法则','L’Hôpital','未定式'],
  'curve-curvature':['曲率','曲率半径','曲率圆','密切圆','弧长参数','法向加速度','参数曲线','渐屈线'],
  'global-graph':['定性作图','渐近线','凹凸性','凸性','拐点','单调区间','分叉'],
  'global-optimization':['最优化','最大值','最小值','极值','Fermat','费马定理','Jensen','詹森不等式'],
  'riemann-sums':['黎曼和','黎曼积分','Riemann sum','矩形和','分割的模','有符号面积','定积分定义'],
  'darboux-integrability':['达布和','达布上和','达布下和','达布判别法','上和','下和','可积性','振幅','狄利克雷函数'],
  'indefinite-substitution':['不定积分','原函数','反导数','积分常数','换元积分','凑微分','第一类换元','第二类换元'],
  'indefinite-techniques':['不定积分','分部积分','integration by parts','部分分式','半角代换','万能代换','有理化'],
  'integral-properties':['积分中值定理','加权平均','Hölder','赫尔德不等式','Cauchy-Schwarz','柯西施瓦茨不等式','Jensen 不等式','闵可夫斯基不等式'],
  'definite-computation':['微积分基本定理','牛顿莱布尼茨','Newton-Leibniz','定积分换元','变限积分','变上限积分','可变积分限','对称积分'],
  'integral-geometry':['曲边面积','截面面积','圆盘法','垫片法','圆环法','旋转体积','极坐标面积'],
  'integral-length-physics':['弧长','侧面积','旋转曲面','静水压力','压强','变力做功','线密度'],
  'improper-definition':['反常积分','广义积分','improper integral','瑕积分','无穷积分','p 型积分','柯西主值'],
  'integral-convergence-estimates':['反常积分','积分敛散性','绝对收敛','条件收敛','比较判别法','极限比较','Dirichlet','狄利克雷判别法','梯形公式','截断误差']
};

function searchKey(value) {
  return String(value ?? '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
}

function makeKnowledgeIndex(lessons,chapters,methods,proofs) {
  return lessons.map(lesson=>{
    const chapter=chapters.find(c=>c.id===lesson.chapter);
    const method=methods.find(m=>m[0]===lesson.method);
    const aliases=(knowledgeAliases[lesson.id] || []).map(searchKey);
    const title=searchKey(lesson.title);
    const fields=[
      [title,9],...aliases.map(value=>[value,7]),
      ...(proofs[lesson.id] || []).map(proof=>[searchKey(proof.title),5]),
      [searchKey(method?.[1] || ''),4],[searchKey('第 '+chapter.id+' 章 '+chapter.title),3],
      [searchKey(lesson.summary),2],[searchKey(lesson.note),1]
    ];
    return {lesson,chapter,title,aliases,fields};
  });
}

function findKnowledge(index,query) {
  const terms=[...new Set(query.split(/\s+/u).map(searchKey).filter(Boolean))];
  if (!terms.length) return [];
  const phrase=searchKey(query);
  return index.map(entry=>{
    const scores=terms.map(term=>Math.max(0,...entry.fields.map(([field,weight])=>
      field===term?weight*3:field.startsWith(term)?weight*2:field.includes(term)?weight:0)));
    if (scores.includes(0)) return {entry,score:0};
    const boost=entry.title===phrase?45:entry.aliases.includes(phrase)?30:entry.title.includes(phrase)?14:0;
    return {entry,score:boost+scores.reduce((total,score)=>total+score,0)};
  }).filter(result=>result.score>0)
    .sort((a,b)=>b.score-a.score)
    .map(result=>result.entry);
}
