// 面经题库：分组信息（知识点、方法论）+ 你贴的 6 道 OA 真题（v1–v6）。
// 其余题在 vo-a.js … vo-e.js 里，id 前缀 va / vb / vc / vd / ve。
// 面经来源：网上候选人的公开报告（voprep、FastPrep、PracHub、Blind 等），题面全部用自己的话改写。规则里没公开的细节由我补齐，页面上会标注。
(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};

// 把 assert 形式的自测改成页面用的 check(...)
const conv = t => { let n = 0; return t.split('\n').map(l => {
  if (!l.startsWith('assert ')) return l;
  n++; const e = l.slice(7), m = e.match(/^(.*) is (True|False)$/);
  if (m) return `check("case ${n}", ${m[1]}, ${m[2]})`;
  const i = e.lastIndexOf(' == ');
  return `check("case ${n}", ${e.slice(0, i)}, ${e.slice(i + 4)})`;
}).join('\n'); };

const NOTE = '<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>';
const SPEC = {
v1: ['中', '<p>交易是一个字典。规则是一个列表，按顺序检查，每条规则是 <code>(动作, 条件)</code>，动作是 <code>"ACCEPT"</code> 或 <code>"BLOCK"</code>。<b>第一条命中的规则</b>决定结果；一条都没命中，默认接受。写 <code>should_accept_transaction(transaction, rules)</code>，接受返回 True，拒绝返回 False。</p><ul><li>第 1 问：条件形如 <code>\'(merchant_name: "Bob")\'</code>，意思是这个字符串字段等于这个值。</li><li>第 2 问：条件还可以是 <code>"(:large_amount:)"</code>（这个布尔字段为真），或 <code>"(:a: AND :b:)"</code>、<code>"(:a: OR :b:)"</code>。字段不存在当 False。</li></ul>' + NOTE,
  'import re\n\ndef matches(transaction, condition):\n    pass\n\ndef should_accept_transaction(transaction, rules):\n    pass\n',
  ['把“这条条件命中了吗”单独写成一个函数 matches，主函数只负责按顺序找第一条命中的。', '条件字符串先去掉最外层括号。字符串条件可以用正则 re.fullmatch(r\'(\\w+):\\s*"(.*)"\', 文本) 抓出字段名和值；否则按空格 split，一个词是单个布尔字段，三个词是 左 AND/OR 右。', 'for action, condition in rules:\n    if matches(transaction, condition):\n        return action == "ACCEPT"\nreturn True'],
  '规则顺序很重要，所以是“找到第一条命中就 return”。把命中判断抽成函数，第二问加新条件类型时主流程不用改。',
  [['第 3 问：条件可以嵌套括号。', '这时要写一个小解析器，见“校验、解析、工程化”里的 Parse Boolean Rule Expressions。'], ['字符串里本身含有 AND 这个词怎么办？', '先识别带引号的字符串，再处理 AND/OR。']]],
v2: ['中', '<p>输入是一段 CSV 文本，列：<code>id,transaction_type,amount,payment_provider,buyer_country</code>（字段两边可能有空格）。输出是新的 CSV 文本，表头 <code>id,transaction_type,payment_provider,fee</code>，每行一笔交易的手续费（整数分）。</p><ul><li>第 1 问：payment 的手续费 = 金额 × 2.1%（向下取整）；refund 是 0；dispute 固定 1500。</li><li>第 2 问：payment 的费率看（provider, 买家国家）：visa+US 1.9%，visa+GB 2.5%，amex+US 3.0%，查不到仍是 2.1%。</li></ul><p>用整数“万分之几”（bps）算，比如 2.1% = 210，fee = amount * bps // 10000。</p>' + NOTE,
  'import csv, io\n\ndef calculate_fees(text):\n    pass\n',
  ['先把“一行 → 手续费”写成函数 fee_for(row)，再写读 CSV 和拼输出。', 'csv.DictReader(io.StringIO(text.strip())) 按表头读成字典；每个字段 strip；费率放在字典里，key 是 (provider, country) 元组，用 .get(key, 默认值)。', 'bps = RATES.get((row["payment_provider"], row["buyer_country"]), DEFAULT_BPS)\nreturn int(row["amount"]) * bps // 10000'],
  '金额用整数，费率用 bps，避免小数误差。表驱动（字典查表）比一堆 if 好扩展。',
  [['新增一种交易类型 chargeback。', '只改 fee_for。'], ['按 provider 的月累计量打折。', '先扫一遍统计，再算。']]],
v3: ['中', '<p>商户 <code>merchants</code> 是字典：商户 id → 属性字典（如 city、mcc、owner）。三问：</p><ul><li>第 1 问 <code>direct_links</code>：和目标商户<b>至少有一个属性值相同</b>的所有商户（不含它自己）。先写 <code>build_index</code> 建一个“（字段, 值）→ 商户集合”的倒排索引。</li><li>第 2 问 <code>weighted_matches(merchants, target, weights, threshold)</code>：每个字段有权重，相同的字段权重相加，总分 ≥ 阈值才算。</li><li>第 3 问 <code>two_hop</code>：直接关联的，再加上“它们的直接关联”，两跳以内（不含目标自己）。</li></ul>返回集合 set。' + NOTE,
  'from collections import defaultdict\n\ndef build_index(merchants):\n    pass\n\ndef direct_links(merchants, target, index):\n    pass\n\ndef weighted_matches(merchants, target, weights, threshold):\n    pass\n\ndef two_hop(merchants, target, index):\n    pass\n',
  ['不要对每对商户两两比较。反过来想：每个“（字段, 值）”下面站着哪些商户？', 'defaultdict(set)，index[(field, value)].add(mid)。直接关联 = 目标每个属性对应的集合合并起来，再去掉自己。', 'found = set()\nfor field, value in merchants[target].items():\n    found |= index[(field, value)]\nfound.discard(target)'],
  '倒排索引把“找相同”变成“按 key 查”。两跳就是把直接关联这个函数再用一次。',
  [['三跳、N 跳。', 'BFS 一层层往外扩，用 visited。'], ['返回按得分从高到低排序。', '用字典存分数，sorted(key=...)。']]],
v4: ['中', '<p>输入是商户 CSV，列：<code>business_name,legal_name,tax_id,address,owner_name,owner_dob,bank_account,statement_descriptor</code>。写 <code>verify(text, blocked=())</code>，每行返回 <code>"商户名,VERIFIED"</code> 或 <code>"商户名,NOT VERIFIED"</code>，组成列表。</p><ul><li>每个字段先去掉两边空格；<b>没有商户名的行直接排除</b>（不输出）。</li><li>第 1 问：六个 KYC 字段（legal_name 到 bank_account）全部非空才是 VERIFIED。</li><li>第 2 问：还要求 statement_descriptor 长度在 5 到 31 之间，并且不在黑名单里（不分大小写）。</li></ul>' + NOTE,
  'import csv, io\n\ndef verify(text, blocked=()):\n    pass\n',
  ['“清洗”和“判断”分开：先把每行的空格去掉、跳过没有商户名的行，再判断。', 'csv.DictReader 读；all(row.get(f) for f in KYC_FIELDS) 判断六个字段都有内容；黑名单先统一成小写集合。', 'ok = all(row.get(f) for f in KYC_FIELDS)\nok = ok and 5 <= len(desc) <= 31 and desc.lower() not in blocked'],
  '链式比较 5 <= x <= 31 是 Python 的特色。表头里每个字段名也要 strip。',
  [['再加一个字段：税号必须是 9 位数字。', '多一个条件，用 re.fullmatch 或 isdigit。'], ['输出每个失败原因。', '收集失败字段名，用逗号拼起来。']]],
v5: ['难', '<p>三个列表按位置一一对应：<code>transactions_list</code> 的每项是 <code>"商户,金额,客户,小时"</code>；<code>rules_list</code> 的每项是 <code>"金额阈值,乘数,加分,惩罚分"</code>（第 i 笔交易用第 i 条规则）；<code>merchants_list</code> 的每项是 <code>"商户,初始分"</code>。按顺序处理每笔交易：</p><ol><li>金额 &gt; 阈值：该商户分数 × 乘数。</li><li>这位客户对这个商户的累计笔数（含当前）≥ 3：分数 + 加分（每笔都加）。</li><li>这位客户在同一小时对这个商户的笔数（含当前）≥ 3：小时在 12–17 加惩罚分，在 9–11 或 18–21 减惩罚分，其它小时不变。</li></ol><p>返回按商户 id 排序的 <code>"商户,分数"</code> 列表。</p><p class="sub">注意：网上的示例输出我按这些规则算不出来（我算出 91，题面写 50），说明规则我理解得可能和原题有出入。这题练的是结构：解析字符串、两个计数字典、按顺序更新。</p>',
  'def fraud_scores(transactions_list, rules_list, merchants_list):\n    pass\n',
  ['先把输入全部拆成数字，再按顺序循环。你需要记住两种“出现次数”。', '用字典计数：key 是 (商户, 客户) 和 (商户, 客户, 小时)，每笔先 +1 再判断。zip(transactions, rules) 同时遍历。', 'per_customer[key] = per_customer.get(key, 0) + 1\nif per_customer[key] >= 3:\n    score[mid] += add'],
  '计数字典 + 严格按题面顺序更新。先加一再判断，所以“第 3 笔”那笔本身也算。',
  [['改成“最近一小时内”的滑动窗口。', '存时间戳队列，见第 8 章。'], ['输出里同时给出被惩罚的次数。', '多开一个计数字典。']]],
v6: ['难', '<p>实现 <code>route_requests(num_targets, max_conn, requests)</code>：有 <code>num_targets</code> 台服务器，每台最多 <code>max_conn</code> 个连接。<code>requests</code> 是字符串列表，每条是下面之一：</p><ul><li><code>"CONNECT,连接id,用户,object"</code>：选<b>连接数最少</b>的服务器，并列选编号小的。成功就在日志里加一行 <code>"连接id,用户,服务器编号"</code>（编号从 1 开始）。</li><li><code>"DISCONNECT,连接id"</code>：断开这个连接。</li><li>同一个 object 已经在某台服务器上活跃，新连接必须去同一台。</li><li>服务器满了（或关机了）无法接收时，拒绝，不写日志。</li><li><code>"SHUTDOWN,服务器编号"</code>：这台关机。上面的连接按连接 id 排序，依次用上面同样的规则重新分配，新位置写进日志。</li></ul><p>返回日志列表。</p>' + NOTE,
  'def route_requests(num_targets, max_conn, requests):\n    pass\n',
  ['把“怎么连接一个请求”写成一个函数，因为 SHUTDOWN 之后要重新走一遍同样的逻辑。', '每台服务器一个字典：连接 id → (用户, object)。找 object 是否活跃：遍历所有服务器的连接。选服务器：min(open_ts, key=lambda i: (len(conns[i]), i))。', 'def connect(cid, user, obj):\n    t = active_target(obj)\n    if t is None:\n        ... # 在没满、没关机的服务器里选最少连接的\n    elif len(conns[t]) >= max_conn:\n        return\n    conns[t][cid] = (user, obj)\n    log.append(f"{cid},{user},{t + 1}")'],
  '这是 OA 里最长的一题，五问一层层加规则。关键是把“连接”这个动作抽成函数，之后的每一问都只是在函数里多一个 if。',
  [['按权重分配而不是按最少连接。', '把比较的 key 换成 连接数/权重。'], ['SHUTDOWN 之后再 RESTORE 一台。', '把它从 down 里移出来。']]],
};
const EXTRA = {
v2: 'H = "id,transaction_type,amount,payment_provider,buyer_country\\n"\ncheck("amex US 3%", calculate_fees(H + "t1,payment,10000,amex,US"), "id,transaction_type,payment_provider,fee\\nt1,payment,amex,300")\ncheck("向下取整", calculate_fees(H + "t2,payment,999,visa,GB"), "id,transaction_type,payment_provider,fee\\nt2,payment,visa,24")\ncheck("只有表头", calculate_fees(H), "id,transaction_type,payment_provider,fee")',
v4: 'h = "business_name,legal_name,tax_id,address,owner_name,owner_dob,bank_account,statement_descriptor\\n"\ncheck("descriptor 31 位刚好可以", verify(h + "A,A,1,2,3,4,5," + "x" * 31 + "\\n"), ["A,VERIFIED"])\ncheck("descriptor 32 位太长", verify(h + "A,A,1,2,3,4,5," + "x" * 32 + "\\n"), ["A,NOT VERIFIED"])\ncheck("descriptor 太短", verify(h + "B,B,1,2,3,4,5,abcd\\n"), ["B,NOT VERIFIED"])\ncheck("只有表头", verify(h), [])',
v5: 'check("只乘不加", fraud_scores(["m1,500,c1,10"], ["100,3,1,1"], ["m1,10"]), ["m1,30"])\ncheck("下午同小时第 3 笔加惩罚", fraud_scores(["m1,1,c1,13"] * 3, ["100,2,0,5"] * 3, ["m1,10"]), ["m1,15"])\ncheck("上午同小时第 3 笔减惩罚", fraud_scores(["m1,1,c1,10"] * 3, ["100,2,0,5"] * 3, ["m1,10"]), ["m1,5"])\ncheck("凌晨不变", fraud_scores(["m1,1,c1,3"] * 3, ["100,2,0,5"] * 3, ["m1,10"]), ["m1,10"])',
};
globalThis.VO_PROBS['vo-0'] = TYPE_VO.map(v => {
  const [lv, task, starter, hints, walk, variants] = SPEC[v.id];
  return VQ(v.id, lv, v.title, task, starter, conv(v.test) + (EXTRA[v.id] ? '\n' + EXTRA[v.id] : ''), hints, v.code, walk, variants);
});

// 分组：标题、一句话说明、知识点（先看这个）、方法论（也会进 Cheatsheet）
globalThis.VO_META = [
{ id: 'vo-0', title: 'Stripe OA 真题（你贴的 6 题）', why: '这 6 题来自 voprep 上的 Stripe 真题报告。一道题分好几问，后一问在前一问的代码上加功能。',
  points: [
    ['OA 长题怎么读', '先把所有问都读完，再写第一问。把代码写成小函数（比如“这条规则命中了吗”），后面几问才好加东西，而不是推倒重写。'],
    ['输入基本都是字符串', 'CSV 文本、"a,b,c" 这样的行。套路：split 成字段 → strip 空格 → int 转数字。读 CSV 用 csv.DictReader(io.StringIO(text))。'],
    ['先命中先生效', '规则列表按顺序检查：循环里一命中就 return，循环外写默认值。']],
  method: { name: 'OA 多问长题', steps: ['读完所有问，圈出每一问新增的规则', '输入先清洗成干净的数据结构（字典、元组列表）', '每个规则写成一个小函数', '用题面例子手算一遍，再写代码对照', '每问写完先跑通，再进下一问'], template: 'def parse(line):\n    ...\n\ndef rule_a(item): ...\ndef rule_b(item): ...\n\ndef solve(inputs):\n    items = [parse(x) for x in inputs]\n    for item in items:\n        ...' } },
{ id: 'vo-a', title: '面经原题还原', why: '网上被多次报告的 Stripe 题：运费、运输路线、授权与欺诈规则、应收账款、订阅通知、花括号展开。',
  points: [
    ['多问递进', '第 2、3 问通常是在第 1 问上加一条规则。先写最直白的版本，再让它能容纳新规则（多一个参数、多一层循环）。'],
    ['排序与稳定性', '“按时间排序，同一时间保持输入顺序”：sorted 是稳定的，直接 sorted(rows, key=时间) 就行。'],
    ['先画例子', '例子里的数字就是你的测试。把例子抄成 check，边写边对。']],
  method: { name: '面经业务题', steps: ['用自己的话复述每一问，找出输入格式和输出格式', '把例子抄成测试', '先写能过第 1 问的最短代码', '一问一问往上加，每次都重跑所有测试', '收尾：空输入、重复、顺序'], template: 'def solve(data):\n    rows = parse(data)\n    result = []\n    for row in sorted(rows, key=...):\n        result.append(...)\n    return result' } },
{ id: 'vo-b', title: '账务与支付', why: '账户余额、对账、退款、手续费、分期付款：Stripe 的核心业务。金额一律用整数分。',
  points: [
    ['金额用整数', '永远用“分”的整数，不要用 float（19.99 * 100 会变成 1998.9999）。按比例算手续费用整数乘除：amount * 29 // 1000。'],
    ['事件流 + 状态', '账务题几乎都是“一串事件，按顺序改状态”：字典存每个账户/发票当前状态，循环里按事件类型更新。'],
    ['拒绝也要有记录', '题目常要求“拒绝非法操作并告诉我哪些被拒绝”：返回 (结果, 被拒绝列表)。']],
  method: { name: '账务题', steps: ['确定“状态”是什么：每个账户的余额？每张发票的状态？', '确定“事件”有几种，每种怎么改状态', '先按时间排序（如果输入可能乱序）', '改状态之前先检查是否合法，不合法就记下来并跳过', '金额全部用整数分'], template: 'balances = {}\nrejected = []\nfor i, (src, dst, amount) in enumerate(events):\n    if balances.get(src, 0) < amount:\n        rejected.append(i)\n        continue\n    balances[src] = balances.get(src, 0) - amount\n    balances[dst] = balances.get(dst, 0) + amount' } },
{ id: 'vo-c', title: '图与数据结构', why: '汇率换算是图，关联商户是连通分量，限流是队列，键值存储是二分：把业务问题认成数据结构。',
  points: [
    ['图 = 字典套列表', 'graph[a] = [(b, 权重), ...]。找路径用 DFS/BFS，带着“到这里的累计值”和 visited 集合。'],
    ['并查集 / 连通分量', '“共享任意属性就算相连，求一组”：用并查集或 DFS 把相连的圈成一组。'],
    ['二分查找历史值', '同一个 key 的值按时间追加，查“某时刻的值”用 bisect 在时间列表里二分。']],
  method: { name: '图与数据结构题', steps: ['名词认成结构：币种=节点，汇率=边，商户=节点，共享属性=边', '建图（邻接表）', '选遍历方式：要最短/最少 → BFS；任意路径/累计乘积 → DFS', '用 visited 防止绕圈', '写完用小例子手跑一遍'], template: 'from collections import defaultdict, deque\ngraph = defaultdict(list)\nfor a, b, w in edges:\n    graph[a].append((b, w))\n    graph[b].append((a, w))\n\nseen = {start}\nq = deque([start])\nwhile q:\n    cur = q.popleft()\n    for nxt, w in graph[cur]:\n        if nxt not in seen:\n            seen.add(nxt)\n            q.append(nxt)' } },
{ id: 'vo-d', title: '校验、解析、工程化', why: 'Stripe 最爱的一类：CSV 校验、卡号打码、Webhook 签名、幂等、重试、规则表达式。强调边界和可读性。',
  points: [
    ['校验 = 一条条规则 + 收集错误', '不要遇到第一个错误就停，常见要求是返回所有错误（带行号）。规则写成小函数，循环里依次调用。'],
    ['幂等（idempotency）', '同一个请求发两次，效果只算一次：用 key 存第一次的结果，第二次直接返回。'],
    ['重试 + 退避', '失败后等一会再试，每次等的时间翻倍（指数退避），再乘一个随机数避免大家同时重试。测试时把 sleep 和随机函数当参数传进去。']],
  method: { name: '校验与工程化题', steps: ['列出所有规则，一条规则一个小函数', '遍历数据，对每条数据跑所有规则，收集错误（带行号）', '把外部依赖（时间、随机数、sleep）当参数传入，方便测试', '写边界：空输入、缺字段、重复', '说出你的设计取舍（为什么这样处理错误）'], template: 'def validate(rows):\n    errors = []\n    for lineno, row in enumerate(rows, start=2):\n        for rule in RULES:\n            msg = rule(row)\n            if msg:\n                errors.append(f"line {lineno}: {msg}")\n    return errors' } },
{ id: 'vo-e', title: 'Bug Squash 与 Integration', why: 'Stripe onsite 的两个特殊轮次。Bug Squash：在别人的代码里找 bug 并修好。Integration：读文档调 API，解析 JSON、分页、重试。',
  points: [
    ['Bug Squash 套路（边做边讲）', '1 先跑测试，看哪个挂了 → 2 读报错和失败信息，缩小范围 → 3 说出假设 → 4 加 print 或用小例子验证 → 5 修 → 6 加一个回归测试。不要上来就乱改。'],
    ['常见 bug 类型', 'off-by-one、读字典不检查 key、浮点误差、吞掉异常、没有幂等检查、可变默认参数、递归没有终止条件。'],
    ['Integration 套路', '先小步：调一个接口、打印返回、再解析、再分页、最后加错误处理（429 / 超时重试）。一次只加一层。']],
  method: { name: 'Bug Squash / Integration', steps: ['先复现：跑出失败的那个例子', '二分缩小范围：加 print 看变量', '说出假设再验证，不要乱改', '修完重跑全部测试', '补一个能抓住这个 bug 的测试', 'Integration：一步一步加功能，每步都跑通'], template: 'def fetch_all(fetch_page):\n    items, cursor = [], None\n    while True:\n        page = fetch_page(cursor)\n        items.extend(page["data"])\n        if not page["has_more"]:\n            return items\n        cursor = page["next_cursor"]' } },
];

// 把题挂到分组上。其它文件（vo-a…vo-e）先于本文件加载。
globalThis.VO_GROUPS = VO_META.map(m => ({ ...m, problems: globalThis.VO_PROBS[m.id] || [] })).filter(g => g.problems.length);
})();
