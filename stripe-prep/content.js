// 课程内容。改题、加题只改这个文件。
const R = String.raw;

// 简写：一道题
const Q = (id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants });
// 简写：一道概念题（a 是正确选项下标，ref 是答错后回看的小节）
const C = (q, options, a, why, ref) => ({ q, options, a, why, ref });

const CHAPTERS = [
// ───────────────────────── 1
{
id: 'ch1', title: '变量和类型', sprint: '钱一律用整数“分”来存，不用小数。',
goal: '知道怎么把东西存起来、拿出来、拼成一句话。',
sections: [
['贴了标签的盒子', R`<p>变量就是一个<b>贴了名字的盒子</b>。<code>amount = 500</code> 读作“把 500 放进叫 amount 的盒子”。等号不是数学里的相等，是“放进去”。</p><pre>amount = 500
amount = amount + 200   # 先取出 500，加 200，放回去 → 700</pre>`],
['盒子里装的东西有种类', R`<p>四种最常见：</p><ul><li><code>int</code> 整数：<code>700</code></li><li><code>float</code> 小数：<code>7.5</code></li><li><code>str</code> 文字：<code>"usd"</code></li><li><code>bool</code> 对错：<code>True</code> / <code>False</code></li></ul><p>文字 <code>"700"</code> 和数字 <code>700</code> 不是一回事。用 <code>int("700")</code> 把文字变成数字，用 <code>str(700)</code> 反过来。</p>`],
['钱不能用小数', R`<p>电脑存小数有误差：<code>0.1 + 0.2</code> 得到 <code>0.30000000000000004</code>。Stripe 做支付，所以金额用<b>整数的“分”</b>：7 美元 = <code>700</code>。要拆成元和分时：</p><pre>cents = 705
cents // 100   # 7   整除：有几个整的 100
cents % 100    # 5   取余：剩下多少</pre>`],
['把变量塞进句子', R`<p>字符串前面加 <code>f</code>，大括号里就能放变量。<code>:02d</code> 表示“补零到两位”。</p><pre>name = "Jane"
f"hi {name}"          # 'hi Jane'
f"{7}.{5:02d}"        # '7.05'</pre>`],
],
anim: { title: '看盒子里的值怎么变', code: ['amount = 500', 'fee = 30', 'amount = amount - fee', 'dollars = amount // 100', 'cents = amount % 100'],
steps: [
[0, {amount: 500}, '造一个盒子 amount，放进 500。'],
[1, {amount: 500, fee: 30}, '再造一个盒子 fee。'],
[2, {amount: 470, fee: 30}, '先算右边 500 - 30，再放回 amount。旧的 500 没了。'],
[3, {amount: 470, fee: 30, dollars: 4}, '470 里有 4 个整的 100。'],
[4, {amount: 470, fee: 30, dollars: 4, cents: 70}, '拿走 400，剩 70。'],
]},
concepts: [
C('x = 3，然后 x = x + 1。x 现在是？', ['3', '4', '报错，x 不可能等于 x + 1'], 1, '等号是“放进去”：先算右边，再放进左边。', 0),
C('"5" + "3" 得到什么？', ['8', '"53"', '报错'], 1, '两边是文字，加号就是拼接。', 1),
C('730 % 100 是？', ['7', '30', '7.3'], 1, '% 是取余数。', 2),
],
method: { name: '换算和格式化题', steps: ['认清输入是什么类型（文字要先 int() 转数字）', '用整数计算，需要拆分就用 // 和 %', '最后一步才用 f-string 拼成要求的样子'], template: 'dollars, cents = divmod(total_cents, 100)\ntext = f"{dollars}.{cents:02d}"' },
problems: [
Q('p1a', '易', '算手续费后到账',
'<p>客户付了 <code>amount</code> 分，固定手续费 30 分。返回到账多少分。</p>',
R`def net(amount):
    # 在这里写
    pass
`,
R`check("net(500)", net(500), 470)
check("net(30)", net(30), 0)
`,
['到账 = 付的钱减掉手续费。', '用 return 把结果交出去。', 'return amount - ___'],
R`def net(amount):
    return amount - 30
`,
'函数先当作一个机器：塞进 amount，吐出 return 后面的东西。',
[['手续费改成参数传进来。', '多加一个参数 fee。'], ['到账不能是负数。', 'max(0, ...)']]),
Q('p1b', '中', '把分变成价格字符串',
'<p>输入整数分（≥ 0），返回像 <code>"$7.05"</code> 的字符串。</p>',
R`def format_price(cents):
    pass
`,
R`check("705", format_price(705), "$7.05")
check("5", format_price(5), "$0.05")
check("12000", format_price(12000), "$120.00")
`,
['先拆成“几元”和“剩几分”。', '用 // 100 和 % 100，分要补零到两位。', '"$" + f"{dollars}.{rest:02d}"'],
R`def format_price(cents):
    dollars = cents // 100
    rest = cents % 100
    return "$" + f"{dollars}.{rest:02d}"
`,
':02d 解决 5 分要写成 05 的问题。这是面试最常漏的边界。',
[['支持负数，输出 "-$7.05"。', '先记下正负号，用 abs() 算，最后拼回去。'], ['加千位逗号 "$1,200.00"。', 'f"{dollars:,}"']]),
Q('p1c', '难', '价格字符串变回分',
'<p>反过来：输入 <code>"$7.05"</code>、<code>"$7.5"</code> 或 <code>"$7"</code>，返回整数分。不许用 float。</p>',
R`def parse_price(text):
    pass
`,
R`check("$7.05", parse_price("$7.05"), 705)
check("$7.5", parse_price("$7.5"), 750)
check("$7", parse_price("$7"), 700)
check("$0.09", parse_price("$0.09"), 9)
`,
['先去掉 $，再按小数点切成两半。', 'text.partition(".") 就算没有小数点也不会出错。小数部分要在右边补零到两位。', 'whole, _, frac = text[1:].partition(".")\nfrac = frac.ljust(2, "0")'],
R`def parse_price(text):
    whole, _, frac = text.lstrip("$").partition(".")
    frac = frac.ljust(2, "0")      # "5" -> "50"，"" -> "00"
    return int(whole) * 100 + int(frac)
`,
'"7.5" 的 5 是 50 分不是 5 分，所以在右边补零。',
[['输入带逗号 "$1,200.50"。', '先 .replace(",", "")。'], ['输入不合法时返回 None。', '用 try / except ValueError。']]),
]},
// ───────────────────────── 2
{
id: 'ch2', title: '判断和循环', sprint: '循环 + 一个累加盒子，能解掉一半的题。',
goal: '让程序会做选择、会重复做事。',
sections: [
['if：岔路口', R`<p>像安检：符合条件走这边，否则走那边。<b>缩进</b>（行首的空格）决定哪些行属于这个分支。</p><pre>if amount > 1000:
    risk = "high"
elif amount > 100:
    risk = "medium"
else:
    risk = "low"</pre><p>比较相等用两个等号 <code>==</code>。</p>`],
['for：一个一个过', R`<p>像收银员把购物篮里的东西逐个扫码。</p><pre>total = 0
for price in [300, 500, 200]:
    total = total + price     # 也可以写 total += price</pre>`],
['range 和 while', R`<p><code>range(3)</code> 给出 0, 1, 2（不含 3）。<code>while 条件:</code> 是“只要条件还成立就继续”。</p>`],
['跳过和停下', R`<p><code>continue</code> 跳过这一个，看下一个。<code>break</code> 整个循环到此为止。</p>`],
],
anim: { title: '收银台：逐个累加', code: ['total = 0', 'for p in [300, -50, 200]:', '    if p < 0:', '        continue', '    total += p'],
steps: [
[0, {total: 0}, '先准备一个空的累加盒子。'],
[1, {total: 0, p: 300}, '拿第一个：300。'], [2, {total: 0, p: 300}, '300 < 0？不是。'], [4, {total: 300, p: 300}, '加进去。'],
[1, {total: 300, p: -50}, '拿第二个：-50。'], [2, {total: 300, p: -50}, '-50 < 0？是。'], [3, {total: 300, p: -50}, 'continue：跳过它。'],
[1, {total: 300, p: 200}, '拿第三个：200。'], [4, {total: 500, p: 200}, '加进去。列表走完，结果 500。'],
]},
concepts: [
C('list(range(3)) 是？', ['[1, 2, 3]', '[0, 1, 2]', '[0, 1, 2, 3]'], 1, '从 0 开始，不包含末尾。', 2),
C('判断 x 是否等于 5，应该写？', ['if x = 5:', 'if x == 5:', 'if x equals 5:'], 1, '一个等号是放进去，两个等号才是比较。', 0),
C('循环里 continue 的作用是？', ['结束整个循环', '跳过本次，继续下一个', '重新从头开始'], 1, '结束整个循环的是 break。', 3),
],
method: { name: '遍历累计题', steps: ['想清楚最后要返回什么，先建好那个“累加盒子”', 'for 逐个过输入', '先用 if + continue 过滤掉不要的', '更新累加盒子', '循环结束后 return（注意缩进在循环外面）'], template: 'total = 0\nfor x in items:\n    if not valid(x):\n        continue\n    total += x\nreturn total' },
problems: [
Q('p2a', '易', '成功交易总额',
'<p>输入一个整数列表，负数代表失败的记录。返回所有正数的和。</p>',
R`def total_success(amounts):
    pass
`,
R`check("混合", total_success([300, -50, 200]), 500)
check("空列表", total_success([]), 0)
check("全失败", total_success([-1, -2]), 0)
`,
['准备一个 total，一个个看。', 'for 循环里用 if a > 0。', 'total = 0\nfor a in amounts:\n    if a > 0: ...'],
R`def total_success(amounts):
    total = 0
    for a in amounts:
        if a > 0:
            total += a
    return total
`,
'空列表时循环一次都不跑，直接返回 0，边界自动处理了。',
[['返回成功笔数。', 'total += 1。'], ['返回最大的一笔。', '盒子换成 best，用 if a > best。']]),
Q('p2b', '中', '阶梯手续费',
'<p>每笔金额（分）：低于 1000 收 30 分；1000 到 9999 收 2%（向下取整）；10000 及以上收 1%（向下取整）。返回手续费总和。</p>',
R`def total_fee(amounts):
    pass
`,
R`check("小额", total_fee([500]), 30)
check("边界1000", total_fee([1000]), 20)
check("边界10000", total_fee([10000]), 100)
check("混合", total_fee([500, 2550, 20000]), 281)
`,
['每笔先判断属于哪一档。', 'if / elif / else，百分比用整数算：a * 2 // 100。', 'if a < 1000: ...\nelif a < 10000: ...\nelse: ...'],
R`def total_fee(amounts):
    total = 0
    for a in amounts:
        if a < 1000:
            total += 30
        elif a < 10000:
            total += a * 2 // 100
        else:
            total += a // 100
    return total
`,
'先乘后除，避免精度丢失。面试时主动说出 999 / 1000 / 10000 这几个边界。',
[['档位用列表配置，不写死在 if 里。', '[(1000, 0.. )] 存 (上限, 费率)，循环找第一个匹配。'], ['每月前 3 笔免手续费。', '用 enumerate 拿到序号。']]),
Q('p2c', '难', '余额什么时候变负',
'<p>从余额 0 开始按顺序处理变动。返回第一次让余额变成负数的那一步下标（从 0 开始）；从没变负返回 -1。</p>',
R`def first_overdraft(changes):
    pass
`,
R`check("第三步", first_overdraft([100, -50, -80, 500]), 2)
check("从不", first_overdraft([100, -100]), -1)
check("第一步", first_overdraft([-1]), 0)
check("空", first_overdraft([]), -1)
`,
['边走边记余额，一旦小于 0 就马上交答案。', 'for i, c in enumerate(changes) 同时拿到下标和值。循环里可以直接 return。', 'balance += c\nif balance < 0:\n    return i'],
R`def first_overdraft(changes):
    balance = 0
    for i, c in enumerate(changes):
        balance += c
        if balance < 0:
            return i
    return -1
`,
'return -1 一定要在循环外。写在循环里是新手最常见的 bug。',
[['返回余额最低时是多少。', '维护 lowest = min(lowest, balance)。'], ['变负的那笔直接拒绝，继续处理后面的。', 'if balance + c < 0: continue']]),
]},
// ───────────────────────── 3
{
id: 'ch3', title: '函数', sprint: '大题拆成几个小函数，每个只干一件事。面试官很看这个。',
goal: '把一段步骤打包起名，反复使用。',
sections: [
['函数是一台机器', R`<p>像榨汁机：放进水果（参数），出来果汁（返回值）。</p><pre>def double(x):      # x 是进料口
    return x * 2    # return 是出料口

y = double(21)      # 42</pre>`],
['return 和 print 不一样', R`<p><code>print</code> 只是把东西<b>喊出来给人看</b>。<code>return</code> 是把东西<b>交到你手里</b>，后面代码还能用。没写 return 的函数交给你的是 <code>None</code>（什么都没有）。</p>`],
['默认值', R`<pre>def fee(amount, rate=3):
    return amount * rate // 100

fee(1000)           # 30
fee(1000, rate=5)   # 50</pre>`],
['拆小', R`<p>一道大题 = 读输入 + 处理 + 拼输出。各写一个函数，出错时一眼知道是哪一段。</p>`],
],
anim: { title: '调用函数时发生了什么', code: ['def fee(amount):', '    f = amount * 3 // 100', '    return f', '', 'x = 1000', 'y = x - fee(x)'],
steps: [
[0, {}, 'def 只是记下这台机器怎么做，里面还没运行。'],
[4, {x: 1000}, '外面造了 x。'],
[5, {x: 1000}, '要算右边，先去调用 fee(x)。'],
[1, {x: 1000, 'fee 里面: amount': 1000, 'fee 里面: f': 30}, '机器内部有自己的盒子，amount 拿到 1000。'],
[2, {x: 1000, 'fee 里面: f': 30}, '把 30 交出去。'],
[5, {x: 1000, y: 970}, '内部的盒子全部丢掉，只留下交出来的 30。'],
]},
concepts: [
C('def f(x): print(x * 2)，那么 y = f(5) 之后 y 是？', ['10', 'None', '5'], 1, '它只 print 了，没有 return。', 1),
C('函数里面新建的变量，函数结束后外面能用吗？', ['能', '不能'], 1, '函数内部的盒子是临时的。', 0),
C('def g(a, b=2): return a * b，g(4) 是？', ['8', '4', '报错'], 0, 'b 没传就用默认值 2。', 2),
],
method: { name: '拆题法', steps: ['用一句话说出输入和输出', '写出函数名和参数（先不写内容）', '遇到“这一小步有点复杂”，就假装有个辅助函数能做', '回头把辅助函数写出来', '用题目给的例子手动走一遍'], template: 'def parse(line): ...\ndef is_valid(record): ...\ndef solve(lines):\n    records = [parse(l) for l in lines]\n    return sum(r["amount"] for r in records if is_valid(r))' },
problems: [
Q('p3a', '易', '货币判断',
'<p>写 <code>is_supported(code)</code>：货币代码是 usd、eur、cny 之一就返回 True，不分大小写。</p>',
R`def is_supported(code):
    pass
`,
R`check("usd", is_supported("usd"), True)
check("大写", is_supported("EUR"), True)
check("不支持", is_supported("xyz"), False)
`,
['先统一大小写。', '.lower() 然后用 in 检查在不在一组里。', 'return code.lower() in (...)'],
R`def is_supported(code):
    return code.lower() in ("usd", "eur", "cny")
`,
'in 的结果本身就是 True / False，不需要写 if。',
[['忽略前后空格。', '.strip()'], ['支持列表由参数传入。', 'def is_supported(code, allowed=...)']]),
Q('p3b', '中', '折扣再加税',
'<p>先按百分比打折，再对折后价加税，两步都向下取整。<code>checkout(price, discount=0, tax=0)</code>。</p>',
R`def checkout(price, discount=0, tax=0):
    pass
`,
R`check("原价", checkout(1000), 1000)
check("打九折", checkout(1000, discount=10), 900)
check("打折加税", checkout(1000, discount=10, tax=8), 972)
check("取整", checkout(999, discount=10), 899)
`,
['两步，每步算完得到一个整数。', '打折后 = price * (100 - discount) // 100。', 'after = ...\nreturn after * (100 + tax) // 100'],
R`def checkout(price, discount=0, tax=0):
    after = price * (100 - discount) // 100
    return after * (100 + tax) // 100
`,
'顺序影响结果。面试时要先问清楚“先打折还是先加税”。',
[['折扣可以是固定金额。', '加参数 discount_flat，再用 max(0, ...)。'], ['多个折扣依次叠加。', '传一个列表，循环应用。']]),
Q('p3c', '难', '校验卡号（Luhn）',
'<p>从右往左，每隔一位（第 2、4、6…位）乘 2，乘完大于 9 就减 9。所有位相加能被 10 整除则合法。输入可能带空格。</p>',
R`def luhn_ok(card):
    pass
`,
R`check("合法", luhn_ok("4242 4242 4242 4242"), True)
check("不合法", luhn_ok("4242 4242 4242 4241"), False)
check("短号", luhn_ok("18"), True)
`,
['拆三步：去空格、反过来、逐位处理。', 'reversed(digits) 配 enumerate，下标是奇数的位要翻倍。', 'for i, ch in enumerate(reversed(digits)):\n    d = int(ch)\n    if i % 2 == 1: ...'],
R`def luhn_ok(card):
    digits = card.replace(" ", "")
    total = 0
    for i, ch in enumerate(reversed(digits)):
        d = int(ch)
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0
`,
'反过来遍历后，“从右数第 2 位”就变成下标 1，规则一下就简单了。',
[['有非数字字符时返回 False。', '先 if not digits.isdigit()。'], ['给前 15 位，算出最后一位校验码。', '0 到 9 挨个试。']]),
]},
// ───────────────────────── 4
{
id: 'ch4', title: '列表和排序', sprint: 'sorted(items, key=lambda x: (-x[1], x[0])) 背下来。',
goal: '管理一排东西，按任意规则排顺序。',
sections: [
['列表是一排带编号的格子', R`<pre>q = ["a", "b", "c"]
q[0]        # 'a'    编号从 0 开始
q[-1]       # 'c'    -1 是最后一个
q.append("d")         # 加到末尾
len(q)      # 4</pre>`],
['切一段', R`<p><code>q[1:3]</code> 取下标 1、2（不含 3）。<code>q[:2]</code> 前两个，<code>q[-2:]</code> 后两个。</p>`],
['元组：封好口的小包裹', R`<p><code>("alice", 500)</code> 是元组，不能改。常用来表示一条记录。<code>name, amt = record</code> 一次拆开。</p>`],
['按规则排序', R`<p><code>key</code> 告诉 Python“拿什么来比”。想先按金额从大到小，打平再按名字：</p><pre>sorted(rows, key=lambda r: (-r[1], r[0]))</pre><p><code>lambda r: ...</code> 就是一个没有名字的小函数。负号让大的排前面。</p>`],
],
anim: { title: '排序时 Python 在比什么', code: ['rows = [("bo",300), ("al",500), ("cy",300)]', 'key = lambda r: (-r[1], r[0])', '# 给每行算出 key', 'rows = sorted(rows, key=key)'],
steps: [
[0, {rows: '[bo 300, al 500, cy 300]'}, '原始顺序。'],
[1, {rows: '[bo 300, al 500, cy 300]'}, '定规则：先比负的金额，再比名字。'],
[2, {'bo 的 key': '(-300, "bo")', 'al 的 key': '(-500, "al")', 'cy 的 key': '(-300, "cy")'}, '每行先换算成一张“号码牌”。'],
[3, {rows: '[al 500, bo 300, cy 300]'}, '-500 最小排第一。bo 和 cy 金额打平，比名字，b 在 c 前。'],
]},
concepts: [
C('a = [10, 20, 30]，a[1] 是？', ['10', '20', '30'], 1, '编号从 0 开始。', 0),
C('[1,2,3,4][1:3] 是？', ['[1,2,3]', '[2,3]', '[2,3,4]'], 1, '含头不含尾。', 1),
C('sorted(x) 和 x.sort() 的区别？', ['没区别', 'sorted 返回新列表，x.sort() 原地改且返回 None', 'sorted 只能排数字'], 1, '写 y = x.sort() 会得到 None。', 3),
],
method: { name: '排名 / Top-K 题', steps: ['问清楚：按什么排？打平怎么办？要几个？', '把数据整理成 (名字, 分数) 的列表', 'sorted + key 元组，降序的字段加负号', '用切片 [:k] 取前 k 个', '想一下 k 比总数大、空输入'], template: 'ranked = sorted(rows, key=lambda r: (-r[1], r[0]))\nreturn [name for name, _ in ranked[:k]]' },
problems: [
Q('p4a', '易', '最大的三笔',
'<p>返回最大的三个金额，从大到小。不足三个就全部返回。</p>',
R`def top3(amounts):
    pass
`,
R`check("正常", top3([5, 1, 9, 7, 3]), [9, 7, 5])
check("不足", top3([2]), [2])
`,
['先排好序再取前几个。', 'sorted(..., reverse=True) 然后切片。', 'return sorted(amounts, reverse=True)[:__]'],
R`def top3(amounts):
    return sorted(amounts, reverse=True)[:3]
`,
'切片超出长度不会报错，所以不用单独处理。',
[['最小的三笔。', '去掉 reverse。'], ['去重后的前三。', 'sorted(set(amounts), reverse=True)']]),
Q('p4b', '中', '商户排行榜',
'<p>输入 <code>[(商户名, 收入), ...]</code>，返回收入前 k 的商户名。收入相同按名字字母序。</p>',
R`def top_merchants(rows, k):
    pass
`,
R`rows = [("bo", 300), ("al", 500), ("cy", 300), ("di", 100)]
check("前三", top_merchants(rows, 3), ["al", "bo", "cy"])
check("k 太大", len(top_merchants(rows, 10)), 4)
`,
['两个排序条件放进一个元组。', 'key=lambda r: (-r[1], r[0])', 'ranked = sorted(rows, key=...)\nreturn [name for name, _ in ranked[:k]]'],
R`def top_merchants(rows, k):
    ranked = sorted(rows, key=lambda r: (-r[1], r[0]))
    return [name for name, _ in ranked[:k]]
`,
'[... for ... in ...] 叫列表推导：对每一项做点事，收集成新列表。',
[['同一商户出现多次，先合并收入。', '下一章的字典。'], ['并列名次全部带上。', '先找第 k 名的分数，再筛 >= 它的。']]),
Q('p4c', '难', '合并时间段',
'<p>服务器故障记录是 <code>[(开始, 结束), ...]</code>，可能重叠、乱序。合并重叠或首尾相接的，按开始时间返回。</p>',
R`def merge(intervals):
    pass
`,
R`check("重叠", merge([(5, 8), (1, 3), (2, 4)]), [(1, 4), (5, 8)])
check("相接", merge([(1, 2), (2, 3)]), [(1, 3)])
check("包含", merge([(1, 10), (2, 3)]), [(1, 10)])
check("空", merge([]), [])
`,
['先按开始时间排好，之后只需要和“上一段”比。', '维护结果列表 out。新段的开始 <= out[-1] 的结束，就把结束时间拉长，否则新开一段。', 'for s, e in sorted(intervals):\n    if out and s <= out[-1][1]:\n        ...\n    else:\n        out.append((s, e))'],
R`def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            last_s, last_e = out[-1]
            out[-1] = (last_s, max(last_e, e))
        else:
            out.append((s, e))
    return out
`,
'max 是为了处理“包含”的情况。排序 O(n log n)，扫描 O(n)。',
[['返回总故障时长。', 'sum(e - s for s, e in merge(x))'], ['找出两次故障之间的空档。', '合并后相邻两段的 (前结束, 后开始)。']]),
]},
// ───────────────────────── 5
{
id: 'ch5', title: '字典和集合', sprint: '“按谁分组统计” = 字典。这是 Stripe 题的主力工具。',
goal: '用名字直接找到东西。',
sections: [
['字典是带名牌的储物柜', R`<p>列表按编号找，字典按<b>名字（key）</b>找，而且一下就找到，不用挨个翻。</p><pre>bal = {"alice": 500}
bal["bob"] = 200      # 新开一个柜子
bal["alice"] += 100   # 改里面的东西
"carol" in bal        # False</pre>`],
['柜子还不存在怎么办', R`<p><code>bal.get("carol", 0)</code>：有就拿，没有就当 0。累加的标准写法：</p><pre>bal[name] = bal.get(name, 0) + amount</pre>`],
['遍历', R`<pre>for name, amt in bal.items():
    print(name, amt)</pre>`],
['集合：只认有没有', R`<p><code>seen = set()</code>，<code>seen.add(x)</code>，<code>x in seen</code>。像签到表，同一个人签两次也只算一个。用来<b>去重</b>。</p>`],
],
anim: { title: '分组累加', code: ['bal = {}', 'for who, amt in [("al",5), ("bo",2), ("al",3)]:', '    bal[who] = bal.get(who, 0) + amt'],
steps: [
[0, {bal: '{ }'}, '一排空柜子。'],
[1, {bal: '{ }', who: 'al', amt: 5}, '来了第一笔。'], [2, {bal: '{ al: 5 }', who: 'al', amt: 5}, '没有 al 的柜子，get 给 0，0 + 5。'],
[1, {bal: '{ al: 5 }', who: 'bo', amt: 2}, '第二笔。'], [2, {bal: '{ al: 5, bo: 2 }', who: 'bo', amt: 2}, '给 bo 开个新柜子。'],
[1, {bal: '{ al: 5, bo: 2 }', who: 'al', amt: 3}, '第三笔又是 al。'], [2, {bal: '{ al: 8, bo: 2 }', who: 'al', amt: 3}, '拿出 5，加 3，放回去。'],
]},
concepts: [
C('d = {"a": 1}，d["b"] 会怎样？', ['返回 0', '返回 None', '报 KeyError'], 2, '要安全地拿用 d.get("b", 0)。', 1),
C('len(set([1,1,2,2,3])) 是？', ['5', '3', '2'], 1, '集合会去重。', 3),
C('要判断一个 id 是否处理过，数据量很大，用什么最快？', ['列表', '集合', '字符串'], 1, '集合查找几乎不随数量变慢，列表要挨个翻。', 3),
],
method: { name: '分组统计 / 去重题', steps: ['确定 key 是什么（按人？按货币？）', '确定 value 存什么（总额？次数？一个列表？）', '要去重就加一个 seen 集合，放在循环最前面检查', '遍历，用 get 累加', '按题目要求整理输出（常常要排序）'], template: 'totals, seen = {}, set()\nfor tx_id, who, amt in txs:\n    if tx_id in seen:\n        continue\n    seen.add(tx_id)\n    totals[who] = totals.get(who, 0) + amt' },
problems: [
Q('p5a', '易', '每个人花了多少',
'<p>输入 <code>[(人名, 金额), ...]</code>，返回 <code>{人名: 总额}</code>。</p>',
R`def totals(txs):
    pass
`,
R`check("累加", totals([("al", 5), ("bo", 2), ("al", 3)]), {"al": 8, "bo": 2})
check("空", totals([]), {})
`,
['key 是人名，value 是总额。', '用 get(name, 0) 累加。', 'out[who] = out.get(who, 0) + ___'],
R`def totals(txs):
    out = {}
    for who, amt in txs:
        out[who] = out.get(who, 0) + amt
    return out
`,
'这四行是整门课里出现次数最多的代码。',
[['改成统计次数。', '+ 1。'], ['返回花得最多的人。', 'max(out, key=out.get)']]),
Q('p5b', '中', '幂等扣款',
'<p>网络重试会让同一笔请求发来多次。输入 <code>[(请求id, 用户, 金额), ...]</code>，相同请求 id 只算第一次。返回每个用户总额。</p>',
R`def charge(requests):
    pass
`,
R`reqs = [("r1", "al", 100), ("r2", "bo", 50), ("r1", "al", 100), ("r3", "al", 10)]
check("去重", charge(reqs), {"al": 110, "bo": 50})
`,
['需要记住哪些 id 见过了。', '一个 set 叫 seen，见过就 continue。', 'if rid in seen: continue\nseen.add(rid)'],
R`def charge(requests):
    seen = set()
    out = {}
    for rid, who, amt in requests:
        if rid in seen:
            continue
        seen.add(rid)
        out[who] = out.get(who, 0) + amt
    return out
`,
'“幂等”就是同一个操作做几次和做一次结果一样。Stripe API 真的有 idempotency key，面试时提一句很加分。',
[['同 id 但金额不同要报错。', 'seen 换成字典 {id: (用户, 金额)}。'], ['id 24 小时后过期。', '字典里存时间戳，超时视为新请求。']]),
Q('p5c', '难', '多币种账本',
'<p>输入 <code>[(from, to, 币种, 金额), ...]</code> 表示转账。from 为 None 表示充值。余额不够的转账整笔忽略。返回 <code>{用户: {币种: 余额}}</code>。</p>',
R`def ledger(transfers):
    pass
`,
R`t = [(None, "al", "usd", 100), ("al", "bo", "usd", 60), ("al", "bo", "usd", 60), (None, "al", "eur", 5)]
check("账本", ledger(t), {"al": {"usd": 40, "eur": 5}, "bo": {"usd": 60}})
check("空账户转账", ledger([("x", "y", "usd", 1)]), {})
`,
['字典里面套字典。先检查钱够不够，够了才动账。', 'bal.get(src, {}).get(cur, 0) 安全读余额。bal.setdefault(dst, {}) 没有就建。', 'if src is not None:\n    if 余额 < amt: continue\n    bal[src][cur] -= amt\nwallet = bal.setdefault(dst, {})'],
R`def ledger(transfers):
    bal = {}
    for src, dst, cur, amt in transfers:
        if src is not None:
            if bal.get(src, {}).get(cur, 0) < amt:
                continue
            bal[src][cur] -= amt
        wallet = bal.setdefault(dst, {})
        wallet[cur] = wallet.get(cur, 0) + amt
    return bal
`,
'顺序是“先检查，再扣，再加”。检查没过时什么都不能改。',
[['返回被拒绝的转账列表。', 'continue 之前 append 到 rejected。'], ['允许透支到某个额度。', '检查条件改成 余额 + 额度 < amt。']]),
]},
// ───────────────────────── 6
{
id: 'ch6', title: '读懂文本输入', sprint: 'line.strip().split(",")，然后做成字典。',
goal: '把一堆文字变成程序能处理的数据。面经里提得最多的一项。',
sections: [
['切开和粘上', R`<pre>"a,b,c".split(",")        # ['a', 'b', 'c']
"-".join(["a", "b"])      # 'a-b'
"  hi \n".strip()         # 'hi'
"x=1".split("=", 1)       # ['x', '1']  最多切一刀</pre>`],
['一行变一条记录', R`<pre>line = "tx1, al, 500"
tx_id, who, amt = [p.strip() for p in line.split(",")]
record = {"id": tx_id, "who": who, "amount": int(amt)}</pre>`],
['有表头的 CSV', R`<p>自带工具更稳，能处理引号里的逗号：</p><pre>import csv, io
for row in csv.DictReader(io.StringIO(text)):
    row["amount"]     # 按表头名字取，值是字符串</pre>`],
['脏数据', R`<p>真实输入会有空行、少字段、金额写成 abc。先检查，不合格就跳过，并<b>告诉面试官你是故意这么处理的</b>。</p>`],
],
anim: { title: '一行文字变成一条记录', code: ['line = " tx1, al ,500\\n"', 'line = line.strip()', 'parts = line.split(",")', 'parts = [p.strip() for p in parts]', 'amount = int(parts[2])'],
steps: [
[0, {line: '" tx1, al ,500\\n"'}, '原始输入，前后有空格和换行。'],
[1, {line: '"tx1, al ,500"'}, '剥掉两头的空白。'],
[2, {parts: '["tx1", " al ", "500"]'}, '按逗号切。注意 al 两边还有空格。'],
[3, {parts: '["tx1", "al", "500"]'}, '每一段再剥一次。'],
[4, {parts: '["tx1", "al", "500"]', amount: 500}, '"500" 是文字，转成数字才能加减。'],
]},
concepts: [
C('"a,,b".split(",") 是？', ["['a', 'b']", "['a', '', 'b']", '报错'], 1, '两个逗号之间是一个空字符串。', 0),
C('从 CSV 读出来的金额是什么类型？', ['int', 'float', 'str'], 2, '文本里读出来的一切都是字符串。', 2),
C('int("abc") 会怎样？', ['返回 0', '抛出 ValueError', '返回 None'], 1, '要用 try / except 接住。', 3),
],
method: { name: '解析题（先解析，后计算）', steps: ['看清格式：分隔符？有没有表头？可能有什么脏数据？问面试官', '写 parse_line，返回字典，不合法返回 None', '主函数里过滤掉 None', '在干净数据上做统计', '加一个脏数据的测试'], template: 'def parse_line(line):\n    parts = [p.strip() for p in line.split(",")]\n    if len(parts) != 3 or not parts[2].isdigit():\n        return None\n    return {"id": parts[0], "who": parts[1], "amount": int(parts[2])}' },
problems: [
Q('p6a', '易', '解析一行',
'<p>把 <code>"id,user,amount"</code> 格式的一行变成字典 <code>{"id":..., "user":..., "amount": int}</code>。字段两边可能有空格。</p>',
R`def parse(line):
    pass
`,
R`check("正常", parse(" tx1, al ,500\n"), {"id": "tx1", "user": "al", "amount": 500})
`,
['先切，再清理每一段。', 'split(",") 后对每段 strip()。', 'a, b, c = [p.strip() for p in line.split(",")]'],
R`def parse(line):
    tx_id, user, amount = [p.strip() for p in line.split(",")]
    return {"id": tx_id, "user": user, "amount": int(amount)}
`,
'解析单独成函数，格式变了只改这一处。',
[['分隔符换成 |。', 'split("|")'], ['格式是 "id=tx1;user=al"。', '先按 ; 切，每段再按 = 切。']]),
Q('p6b', '中', '跳过坏行的账单',
'<p>多行文本，每行 <code>user,amount</code>。忽略空行、字段数不对、金额不是非负整数的行。返回每个用户总额。</p>',
R`def bill(text):
    pass
`,
R`data = """al,100

bo,abc
al,50
oops
bo,7"""
check("脏数据", bill(data), {"al": 150, "bo": 7})
check("空文本", bill(""), {})
`,
['一行一行处理，不合格的 continue。', 'text.splitlines()，检查 len(parts) == 2 和 parts[1].isdigit()。', 'parts = [p.strip() for p in line.split(",")]\nif len(parts) != 2 or not parts[1].isdigit(): continue'],
R`def bill(text):
    out = {}
    for line in text.splitlines():
        parts = [p.strip() for p in line.split(",")]
        if len(parts) != 2 or not parts[1].isdigit():
            continue
        user, amount = parts
        out[user] = out.get(user, 0) + int(amount)
    return out
`,
'空行切完只有一段，也被长度检查挡掉了。',
[['同时返回坏行的行号。', 'enumerate(lines, start=1)'], ['金额可以是负数（退款）。', '用 try: int(x) except ValueError。']]),
Q('p6c', '难', '对账',
'<p>给两段带表头的 CSV。发票：<code>invoice_id,amount</code>；付款：<code>payment_id,invoice_id,amount</code>。返回还没付清的发票 <code>{invoice_id: 还欠多少}</code>。付款指向不存在的发票就忽略，多付不算欠。</p>',
R`import csv, io

def unpaid(invoices_csv, payments_csv):
    pass
`,
R`inv = """invoice_id,amount
A,100
B,200
C,50"""
pay = """payment_id,invoice_id,amount
p1,A,100
p2,B,80
p3,B,20
p4,Z,999
p5,C,70"""
check("对账", unpaid(inv, pay), {"B": 100})
`,
['先把发票做成“还欠多少”的字典，再用付款一笔笔去减。', 'csv.DictReader(io.StringIO(text)) 按表头取值。最后只保留 > 0 的。', 'owed = {r["invoice_id"]: int(r["amount"]) for r in csv.DictReader(io.StringIO(invoices_csv))}'],
R`import csv, io

def rows(text):
    return csv.DictReader(io.StringIO(text))

def unpaid(invoices_csv, payments_csv):
    owed = {r["invoice_id"]: int(r["amount"]) for r in rows(invoices_csv)}
    for p in rows(payments_csv):
        inv = p["invoice_id"]
        if inv in owed:
            owed[inv] -= int(p["amount"])
    return {k: v for k, v in owed.items() if v > 0}
`,
'两张表靠 invoice_id 连起来，字典就是连接的工具。',
[['付款没写 invoice_id，按金额匹配最早的发票。', '遍历发票找第一个金额相等的。'], ['返回多付的退款清单。', '筛 v < 0。']]),
]},
// ───────────────────────── 7
{
id: 'ch7', title: '类：带记忆的东西', sprint: '__init__ 里放状态（字典），每个操作是一个方法。',
goal: '做一个能记住自己状态的对象。分关题几乎都要用。',
sections: [
['图纸和房子', R`<p><code>class</code> 是图纸，按图纸造出来的叫对象。同一张图纸能造很多房子，每间里面的东西各放各的。</p>`],
['最小的类', R`<pre>class Account:
    def __init__(self):        # 造房子时自动运行
        self.balance = 0       # self. 开头的会一直记着

    def deposit(self, x):
        self.balance += x

a = Account()
a.deposit(100)
a.balance        # 100</pre><p><code>self</code> 就是“我自己这一间”。</p>`],
['失败怎么表达', R`<p>两种常见约定：返回 <code>False</code>，或 <code>raise ValueError("insufficient")</code>。照题目要求，没说就问。</p>`],
['状态机', R`<p>一笔支付只能按固定路线走：created → authorized → captured。像红绿灯，不能乱跳。用一个字典写出“从哪能到哪”。</p>`],
],
anim: { title: '两个账户各记各的', code: ['a = Account()', 'b = Account()', 'a.deposit(100)', 'b.deposit(5)', 'a.deposit(20)'],
steps: [
[0, {'a.balance': 0}, '按图纸造出 a。'], [1, {'a.balance': 0, 'b.balance': 0}, '再造一个 b。'],
[2, {'a.balance': 100, 'b.balance': 0}, '这里 self 就是 a。'], [3, {'a.balance': 100, 'b.balance': 5}, '这里 self 是 b。'],
[4, {'a.balance': 120, 'b.balance': 5}, '对象在两次调用之间记得之前的值。'],
]},
concepts: [
C('__init__ 什么时候运行？', ['定义类的时候', '每次创建对象的时候', '程序结束时'], 1, '它负责给新对象做初始化。', 1),
C('方法第一个参数 self 指的是？', ['类本身', '调用这个方法的那个对象', '上一个返回值'], 1, 'a.deposit(1) 里 self 就是 a。', 1),
C('在方法里写 balance = 5（没有 self.），对象会记住吗？', ['会', '不会'], 1, '那只是函数里的临时盒子。', 1),
],
method: { name: '设计类题', steps: ['列出需要支持的操作，每个变成一个方法', '问自己：要记住什么？放进 __init__（通常是一两个字典）', '先写最简单的方法', '每个方法先检查非法情况，再改状态', '下一关来了，尽量只加方法不重写'], template: 'class System:\n    def __init__(self):\n        self.items = {}\n\n    def create(self, key):\n        if key in self.items:\n            return False\n        self.items[key] = {"status": "created"}\n        return True' },
problems: [
Q('p7a', '易', '钱包',
'<p>实现 <code>Wallet</code>：<code>deposit(x)</code>；<code>withdraw(x)</code> 钱够就扣并返回 True，否则返回 False；属性 <code>balance</code>。</p>',
R`class Wallet:
    pass
`,
R`w = Wallet()
w.deposit(100)
check("够", w.withdraw(30), True)
check("余额", w.balance, 70)
check("不够", w.withdraw(100), False)
check("没扣", w.balance, 70)
`,
['要记住的只有余额。', '__init__ 里 self.balance = 0。withdraw 先判断。', 'def withdraw(self, x):\n    if x > self.balance: return False'],
R`class Wallet:
    def __init__(self):
        self.balance = 0

    def deposit(self, x):
        self.balance += x

    def withdraw(self, x):
        if x > self.balance:
            return False
        self.balance -= x
        return True
`,
'失败路径不能改任何状态。',
[['加交易历史。', 'self.history = []，每次 append。'], ['两个钱包互转。', 'def transfer(self, other, x)']]),
Q('p7b', '中', '支付状态机',
'<p><code>Payments</code>：<code>create(pid)</code> 状态 created；<code>authorize(pid)</code> 只能从 created；<code>capture(pid)</code> 只能从 authorized；<code>status(pid)</code>。操作成功返回 True，非法返回 False（重复 create、不存在的 pid 都算非法）。status 查不到返回 None。</p>',
R`class Payments:
    pass
`,
R`p = Payments()
check("创建", p.create("a"), True)
check("重复创建", p.create("a"), False)
check("跳步", p.capture("a"), False)
check("授权", p.authorize("a"), True)
check("扣款", p.capture("a"), True)
check("状态", p.status("a"), "captured")
check("不存在", p.authorize("zz"), False)
check("查不到", p.status("zz"), None)
`,
['只需要记每个 pid 现在在什么状态。', '写一个辅助方法 _move(pid, 从, 到)，两个操作都调它。', 'def _move(self, pid, src, dst):\n    if self.state.get(pid) != src: return False'],
R`class Payments:
    def __init__(self):
        self.state = {}

    def create(self, pid):
        if pid in self.state:
            return False
        self.state[pid] = "created"
        return True

    def _move(self, pid, src, dst):
        if self.state.get(pid) != src:
            return False
        self.state[pid] = dst
        return True

    def authorize(self, pid):
        return self._move(pid, "created", "authorized")

    def capture(self, pid):
        return self._move(pid, "authorized", "captured")

    def status(self, pid):
        return self.state.get(pid)
`,
'不存在的 pid，get 返回 None，不等于任何状态，自动被挡住。',
[['加 refund，只能从 captured。', '一行 _move。'], ['记录每笔支付的状态历史。', 'value 换成列表，当前状态是 [-1]。']]),
Q('p7c', '难', '订阅计费',
'<p><code>Billing</code>：<code>subscribe(user, price, day)</code>；<code>cancel(user, day)</code>；<code>invoice(day)</code> 返回当天该扣款的 <code>[(user, price)]</code>，按用户名排序。订阅当天扣第一次，之后每 30 天一次；取消当天起不再扣。</p>',
R`class Billing:
    pass
`,
R`b = Billing()
b.subscribe("bo", 500, 0)
b.subscribe("al", 900, 0)
check("首日", b.invoice(0), [("al", 900), ("bo", 500)])
check("非扣款日", b.invoice(15), [])
b.cancel("bo", 30)
check("取消后", b.invoice(30), [("al", 900)])
check("开始之前", b.invoice(-30), [])
`,
['每个用户记三样：价格、开始日、取消日。', '该扣款的条件：day >= start，且 (day - start) % 30 == 0，且没取消或 day < 取消日。', 'self.subs[user] = {"price": price, "start": day, "end": None}'],
R`class Billing:
    def __init__(self):
        self.subs = {}

    def subscribe(self, user, price, day):
        self.subs[user] = {"price": price, "start": day, "end": None}

    def cancel(self, user, day):
        if user in self.subs:
            self.subs[user]["end"] = day

    def _due(self, sub, day):
        if day < sub["start"]:
            return False
        if sub["end"] is not None and day >= sub["end"]:
            return False
        return (day - sub["start"]) % 30 == 0

    def invoice(self, day):
        return [(u, s["price"]) for u, s in sorted(self.subs.items()) if self._due(s, day)]
`,
'把“该不该扣”单独写成 _due，规则再加多少条都放这里。',
[['有 7 天免费试用。', '起算日改成 start + 7。'], ['中途换套餐，下个周期生效。', '多存一个 next_price。']]),
]},
// ───────────────────────── 8
{
id: 'ch8', title: '时间窗口和限流', sprint: '队列里存时间戳：先扔过期的，再数还剩几个。',
goal: '回答“最近 N 秒内发生了几次”。限流是经典题。',
sections: [
['为什么要限流', R`<p>像游乐园限制“每 10 秒最多进 3 个人”。API 也一样，防止一个用户刷爆服务器。</p>`],
['队列：排队的两头', R`<pre>from collections import deque
q = deque()
q.append(1)      # 从右边进
q[0]             # 看最老的
q.popleft()      # 从左边出</pre>`],
['滑动窗口', R`<p>每来一个请求：① 把超过窗口时间的老记录从左边扔掉；② 数剩下几个；③ 没满就放进去。</p><p>边界要问清：正好 10 秒前的那条算不算过期？本课规定：<code>now - t >= window</code> 就过期。</p>`],
['每个用户一条队', R`<p>字典套队列：<code>self.hits[user]</code>。<code>defaultdict(deque)</code> 让没见过的用户自动得到一个空队列。</p>`],
],
limiter: true,
anim: { title: '窗口 10 秒，最多 3 次', code: ['while q and now - q[0] >= 10:', '    q.popleft()', 'if len(q) < 3:', '    q.append(now)  # 放行', '# 否则拒绝'],
steps: [
[3, {now: 1, q: '[1]'}, '第 1 秒：队列空，放行。'], [3, {now: 2, q: '[1, 2]'}, '第 2 秒：放行。'], [3, {now: 3, q: '[1, 2, 3]'}, '第 3 秒：放行，满了。'],
[4, {now: 5, q: '[1, 2, 3]'}, '第 5 秒：已经 3 个，拒绝。'], [0, {now: 11, q: '[1, 2, 3]'}, '第 11 秒：11 - 1 = 10，最老的过期了。'],
[1, {now: 11, q: '[2, 3]'}, '从左边扔掉。'], [3, {now: 11, q: '[2, 3, 11]'}, '有空位，放行。'],
]},
concepts: [
C('deque 的 popleft() 拿走的是？', ['最新放进去的', '最早放进去的', '最大的'], 1, '右进左出，先进先出。', 1),
C('限流器拒绝的请求，要记进队列吗？（本课规则）', ['要', '不要'], 1, '记了的话，一直重试的用户永远进不来。要跟面试官确认。', 2),
C('defaultdict(deque) 访问不存在的 key 会？', ['报错', '自动建一个空 deque', '返回 None'], 1, '省掉判断是否存在。', 3),
],
method: { name: '时间窗口题', steps: ['问清：窗口多长？上限多少？边界算不算？时间戳是否递增？', '每个 key 一个 deque 存时间戳', '来一个请求：先 popleft 扔过期的', '判断数量，决定放行', '放行才 append'], template: 'q = self.hits[user]\nwhile q and now - q[0] >= self.window:\n    q.popleft()\nif len(q) >= self.limit:\n    return False\nq.append(now)\nreturn True' },
problems: [
Q('p8a', '易', '最近 10 秒几次',
'<p>给递增的时间戳列表和当前时间 <code>now</code>，返回满足 <code>now - t &lt; 10</code> 且 <code>t &lt;= now</code> 的个数。</p>',
R`def recent(times, now):
    pass
`,
R`check("部分", recent([1, 5, 11, 12], 12), 3)
check("边界", recent([2], 12), 0)
check("未来不算", recent([20], 12), 0)
`,
['一个个检查是否落在窗口里。', '条件写成 0 <= now - t < 10。', 'return sum(1 for t in times if ...)'],
R`def recent(times, now):
    return sum(1 for t in times if 0 <= now - t < 10)
`,
'Python 允许连写不等式。',
[['窗口长度做参数。', '多一个 window。'], ['数据极大且有序时更快的办法。', 'bisect 二分查找。']]),
Q('p8b', '中', '限流器',
'<p><code>Limiter(limit, window)</code>，<code>allow(user, now)</code> 返回是否放行。每个用户独立。now 递增。被拒绝的请求不占名额。</p>',
R`from collections import defaultdict, deque

class Limiter:
    pass
`,
R`l = Limiter(2, 10)
check("1", l.allow("a", 0), True)
check("2", l.allow("a", 1), True)
check("超限", l.allow("a", 2), False)
check("别的用户", l.allow("b", 2), True)
check("过期后", l.allow("a", 10), True)
check("又满了", l.allow("a", 10), False)
`,
['每个用户记最近放行的时间。', '先清过期，再比长度。', 'self.hits = defaultdict(deque)'],
R`from collections import defaultdict, deque

class Limiter:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window
        self.hits = defaultdict(deque)

    def allow(self, user, now):
        q = self.hits[user]
        while q and now - q[0] >= self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True
`,
'每个时间戳最多进一次出一次，平均 O(1)。内存最多是 用户数 × limit。',
[['不同用户不同额度。', '加字典 self.limits，get(user, 默认)。'], ['改成令牌桶。', '记 tokens 和上次时间，按经过时间补充。']]),
Q('p8c', '难', '可疑交易',
'<p>输入按时间排序的 <code>[(时间秒, 卡号, 金额)]</code>。同一张卡 60 秒内（<code>t - 老t &lt; 60</code>）的交易总额超过 1000 时，当前这笔标记为可疑。返回可疑交易的下标。</p>',
R`from collections import defaultdict, deque

def suspicious(txs):
    pass
`,
R`t = [(0, "A", 600), (10, "A", 500), (20, "B", 900), (65, "A", 100), (71, "A", 500)]
check("标记", suspicious(t), [1])
check("单笔超额", suspicious([(0, "A", 2000)]), [0])
`,
['和限流一样，只是数“金额之和”不是个数。', '队列存 (时间, 金额)，另外维护一个总和，进来就加，扔掉就减。', 'while q and t - q[0][0] >= 60:\n    total[card] -= q.popleft()[1]'],
R`from collections import defaultdict, deque

def suspicious(txs):
    windows = defaultdict(deque)
    total = defaultdict(int)
    out = []
    for i, (t, card, amt) in enumerate(txs):
        q = windows[card]
        while q and t - q[0][0] >= 60:
            total[card] -= q.popleft()[1]
        q.append((t, amt))
        total[card] += amt
        if total[card] > 1000:
            out.append(i)
    return out
`,
'维护一个滚动总和，不用每次重新 sum。',
[['同一张卡 60 秒内出现在两个国家。', '队列存国家，用字典计数。'], ['输入不按时间排序。', '先排序，但记住原下标。']]),
]},
// ───────────────────────── 9
{
id: 'ch9', title: '找 bug、异常和 JSON', sprint: '先复现，再看报错最后一行，打印中间值。不要瞎改。',
goal: '对应 Bug Squash 和 Integration 两种面试。',
sections: [
['报错信息从下往上读', R`<p>最后一行告诉你<b>错在哪类</b>（KeyError、TypeError…），上面几行告诉你<b>哪一行</b>。</p>`],
['找 bug 像看病', R`<p>① 复现：跑一下，看到症状。② 定位：在中间 print，找到第一个不对的值。③ 只改那一处。④ 再跑测试。全程把想法<b>说出来</b>。</p>`],
['接住错误', R`<pre>try:
    amount = int(text)
except ValueError:
    amount = 0</pre><p>只接你预料到的那种错。裸的 <code>except:</code> 会把真 bug 藏起来。</p>`],
['JSON 就是文字版的字典', R`<pre>import json
data = json.loads('{"data": [{"id": 1}], "has_more": false}')
data["data"][0]["id"]     # 1
json.dumps(data)          # 变回文字</pre><p>很多 API 分页返回：<code>has_more</code> 为真就带上最后一个 id 再请求下一页。</p>`],
],
anim: { title: '翻页拿完所有数据', code: ['items, cursor = [], None', 'while True:', '    page = fetch(cursor)', '    items += page["data"]', '    if not page["has_more"]:', '        break', '    cursor = items[-1]["id"]'],
steps: [
[0, {items: '[]', cursor: 'None'}, '准备一个篮子。'], [2, {cursor: 'None', page: 'data [1,2], has_more true'}, '要第一页。'],
[3, {items: '[1, 2]'}, '倒进篮子。'], [6, {items: '[1, 2]', cursor: 2}, '还有下一页，记住读到哪了。'],
[2, {cursor: 2, page: 'data [3], has_more false'}, '要第二页。'], [3, {items: '[1, 2, 3]'}, '倒进篮子。'], [5, {items: '[1, 2, 3]'}, '没有更多了，停。'],
]},
concepts: [
C('看到一长串报错，先看哪里？', ['第一行', '最后一行', '随便'], 1, '最后一行是错误类型和原因。', 0),
C('def f(x, seen=[]): 这种默认参数的问题是？', ['没问题', '多次调用共用同一个列表', '语法错误'], 1, '经典 bug。应写 seen=None，函数里再建。', 1),
C('json.loads 的作用是？', ['把字符串变成 Python 对象', '把对象变成字符串', '下载文件'], 0, 'loads = load string。', 3),
],
method: { name: 'Bug Squash 流程', steps: ['读测试，说出“期望什么、实际什么”', '运行复现', '从失败的断言往回追，打印中间值', '找到根因，说出来，再改', '重跑全部测试，确认没弄坏别的'], template: 'print(f"{x=} {y=}")   # f-string 里加 = 会连名字一起打印' },
problems: [
Q('p9a', '易', '修：平均值',
'<p>这个函数有 <b>两个</b> bug。修好它。空列表应返回 0。结果向下取整。</p>',
R`def average(nums):
    total = 0
    for i in range(1, len(nums)):
        total += nums[i]
    return total // len(nums)
`,
R`check("正常", average([10, 20, 30]), 20)
check("单个", average([5]), 5)
check("空", average([]), 0)
`,
['拿 [5] 手动走一遍。', '看循环从哪开始；再想空列表时除数是多少。', 'range 应从 0 开始；开头加 if not nums。'],
R`def average(nums):
    if not nums:
        return 0
    return sum(nums) // len(nums)
`,
'下标从 0 开始，原代码漏了第一个。空列表会除以零。',
[['求中位数。', '排序后取中间，偶数个取两个平均。'], ['忽略 None 值。', '先过滤。']]),
Q('p9b', '中', '修：购物车串台',
'<p>两个用户的购物车混在一起了，而且总价不对。找出原因。每个 item 是 <code>(价格, 数量)</code>。</p>',
R`def add_item(item, cart=[]):
    cart.append(item)
    return cart

def total(cart):
    result = 0
    for price, qty in cart:
        result = price * qty
    return result
`,
R`a = add_item((100, 2))
b = add_item((5, 1))
check("a 的车", a, [(100, 2)])
check("b 的车", b, [(5, 1)])
check("总价", total([(100, 2), (5, 3)]), 215)
`,
['两个症状对应两个函数各一个 bug。', '默认参数 [] 只创建一次；看 result 那一行是累加还是覆盖。', 'cart=None，函数里 if cart is None: cart = []'],
R`def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart

def total(cart):
    return sum(price * qty for price, qty in cart)
`,
'可变默认参数是 Python 面试出现率很高的坑。',
[['类变量被所有实例共享。', '把 items = [] 移进 __init__。'], ['循环里修改正在遍历的列表。', '遍历副本 list(x)。']]),
Q('p9c', '难', '分页拉取并统计',
'<p><code>fetch(cursor)</code> 返回 JSON 字符串：<code>{"data":[{"id":..,"status":..,"amount":..}], "has_more":..}</code>。第一次传 None，之后传上一页最后一个 id。返回所有 <code>status == "succeeded"</code> 的金额之和。fetch 可能抛 <code>ConnectionError</code>，每页最多试 3 次，仍失败就让异常抛出。</p>',
R`import json

def total_succeeded(fetch):
    pass
`,
R`PAGES = {None: [("c1", "succeeded", 100), ("c2", "failed", 50)], "c2": [("c3", "succeeded", 7)]}
def make(fail_times):
    left = [fail_times]
    def fetch(cursor):
        if left[0] > 0:
            left[0] -= 1
            raise ConnectionError("flaky")
        rows = [{"id": i, "status": s, "amount": a} for i, s, a in PAGES[cursor]]
        return json.dumps({"data": rows, "has_more": cursor is None})
    return fetch
check("正常", total_succeeded(make(0)), 107)
check("重试两次", total_succeeded(make(2)), 107)
def raises():
    try:
        total_succeeded(make(99))
    except ConnectionError:
        return True
    return False
check("一直失败就抛出", raises(), True)
`,
['分两个函数：一个负责“带重试地拿一页”，一个负责翻页累加。', '重试用 for attempt in range(3)，最后一次失败时 raise。翻页用 while True。', 'for attempt in range(3):\n    try:\n        return json.loads(fetch(cursor))\n    except ConnectionError:\n        if attempt == 2: raise'],
R`import json

def get_page(fetch, cursor, tries=3):
    for attempt in range(tries):
        try:
            return json.loads(fetch(cursor))
        except ConnectionError:
            if attempt == tries - 1:
                raise

def total_succeeded(fetch):
    total, cursor = 0, None
    while True:
        page = get_page(fetch, cursor)
        for c in page["data"]:
            if c["status"] == "succeeded":
                total += c["amount"]
        if not page["has_more"]:
            return total
        cursor = page["data"][-1]["id"]
`,
'真实项目里重试之间要等一会儿（指数退避），面试时说一句。',
[['按币种分开统计。', '累加器换成字典。'], ['遇到重复 id（翻页时数据变动）。', 'seen 集合。']]),
]},
];

const MOCKS = [
{ id: 'mock1', title: '模拟考 1：基础', minutes: 45, intro: '手续费计算器，分三关。后一关在前一关基础上扩展。',
parts: [
Q('m1a', '第 1 关', '单笔手续费',
'<p>手续费 = 金额的 3%（向下取整）+ 30 分。金额 ≤ 0 时手续费为 0。</p>',
R`def fee(amount):
    pass
`, R`check("1000", fee(1000), 60)
check("0", fee(0), 0)
check("取整", fee(99), 32)
`,
['先挡掉非法金额。', '整数算百分比。', 'amount * 3 // 100 + 30'],
R`def fee(amount):
    if amount <= 0:
        return 0
    return amount * 3 // 100 + 30
`, '', []),
Q('m1b', '第 2 关', '不同卡种',
'<p>输入 <code>[(金额, 卡种)]</code>。"domestic" 3% + 30；"international" 4% + 30；其他卡种忽略。返回总手续费。</p>',
R`def total_fee(txs):
    pass
`, R`check("混合", total_fee([(1000, "domestic"), (1000, "international"), (500, "???")]), 130)
check("负数", total_fee([(-5, "domestic")]), 0)
`,
['费率放进字典。', 'RATES.get(kind) 查不到是 None。', 'RATES = {"domestic": 3, "international": 4}'],
R`RATES = {"domestic": 3, "international": 4}

def total_fee(txs):
    total = 0
    for amount, kind in txs:
        if kind not in RATES or amount <= 0:
            continue
        total += amount * RATES[kind] // 100 + 30
    return total
`, '', []),
Q('m1c', '第 3 关', '按商户出报告',
'<p>每行 <code>"商户,金额,卡种"</code>。返回字符串列表 <code>"商户: 手续费"</code>，按手续费从高到低，打平按名字。坏行忽略。</p>',
R`def report(lines):
    pass
`, R`lines = ["b,1000,domestic", "a,1000,international", "bad line", "b,x,domestic", "c,1000,international"]
check("报告", report(lines), ["a: 70", "c: 70", "b: 60"])
`,
['解析、累加、排序，三步。', '字典累加后 sorted(items, key=lambda r: (-r[1], r[0]))', 'if len(parts) != 3 or not parts[1].isdigit(): continue'],
R`RATES = {"domestic": 3, "international": 4}

def report(lines):
    totals = {}
    for line in lines:
        parts = line.split(",")
        if len(parts) != 3 or not parts[1].isdigit() or parts[2] not in RATES:
            continue
        name, amount, kind = parts[0], int(parts[1]), parts[2]
        if amount <= 0:
            continue
        totals[name] = totals.get(name, 0) + amount * RATES[kind] // 100 + 30
    ranked = sorted(totals.items(), key=lambda r: (-r[1], r[0]))
    return [f"{n}: {v}" for n, v in ranked]
`, '', []),
]},
{ id: 'mock2', title: '模拟考 2：账户系统', minutes: 60, intro: '一个命令驱动的账户系统。每一关都是一个独立可运行的函数，建议复用你上一关的代码。',
parts: [
Q('m2a', '第 1 关', '处理存取命令',
'<p>命令列表：<code>"DEPOSIT al 100"</code>、<code>"WITHDRAW al 30"</code>。余额不够的取款忽略。返回 <code>{用户: 余额}</code>。</p>',
R`def run(commands):
    pass
`, R`check("基础", run(["DEPOSIT al 100", "WITHDRAW al 30", "WITHDRAW al 500", "DEPOSIT bo 5"]), {"al": 70, "bo": 5})
`, ['按空格切命令。', 'op, user, amount = c.split()', '先判断 op，再改字典。'],
R`def run(commands):
    bal = {}
    for c in commands:
        op, user, amount = c.split()
        amount = int(amount)
        if op == "DEPOSIT":
            bal[user] = bal.get(user, 0) + amount
        elif op == "WITHDRAW" and bal.get(user, 0) >= amount:
            bal[user] -= amount
    return bal
`, '', []),
Q('m2b', '第 2 关', '加上转账',
'<p>新增 <code>"TRANSFER al bo 20"</code>。余额不够则忽略。</p>',
R`def run(commands):
    pass
`, R`check("转账", run(["DEPOSIT al 100", "TRANSFER al bo 20", "TRANSFER bo al 999"]), {"al": 80, "bo": 20})
check("取款还能用", run(["DEPOSIT al 10", "WITHDRAW al 10"]), {"al": 0})
`, ['命令长度不一样了。', 'parts = c.split()，op = parts[0]，金额永远是 parts[-1]。', 'TRANSFER = 先扣一个，再加一个。'],
R`def run(commands):
    bal = {}
    for c in commands:
        op, *users, amount = c.split()
        amount = int(amount)
        if op == "DEPOSIT":
            bal[users[0]] = bal.get(users[0], 0) + amount
        elif bal.get(users[0], 0) >= amount:
            bal[users[0]] -= amount
            if op == "TRANSFER":
                bal[users[1]] = bal.get(users[1], 0) + amount
    return bal
`, '', []),
Q('m2c', '第 3 关', '撤销',
'<p>每条命令前面加 id：<code>"t1 DEPOSIT al 100"</code>。新增 <code>"t9 REVERT t1"</code>：撤销那条成功过的命令（只能撤一次；撤销后如果任何人余额会变负，则这次撤销忽略）。重复的命令 id 忽略。</p>',
R`def run(commands):
    pass
`, R`check("撤销转账", run(["t1 DEPOSIT al 100", "t2 TRANSFER al bo 40", "t3 REVERT t2"]), {"al": 100, "bo": 0})
check("只能撤一次", run(["t1 DEPOSIT al 100", "t2 REVERT t1", "t3 REVERT t1"]), {"al": 0})
check("会变负就忽略", run(["t1 DEPOSIT al 100", "t2 WITHDRAW al 80", "t3 REVERT t1"]), {"al": 20})
check("重复 id", run(["t1 DEPOSIT al 5", "t1 DEPOSIT al 5"]), {"al": 5})
`, ['把每条成功命令的“对每个人余额的改变”记下来。', '每条命令算出 delta = {用户: 变化}。撤销就是应用相反的 delta。', 'def apply(delta):\n    if any(bal.get(u, 0) + d < 0 for u, d in delta.items()): return False'],
R`def run(commands):
    bal, history, seen = {}, {}, set()

    def apply(delta):
        if any(bal.get(u, 0) + d < 0 for u, d in delta.items()):
            return False
        for u, d in delta.items():
            bal[u] = bal.get(u, 0) + d
        return True

    for c in commands:
        cid, op, *args = c.split()
        if cid in seen:
            continue
        seen.add(cid)
        if op == "REVERT":
            old = history.get(args[0])
            if old and apply({u: -d for u, d in old.items()}):
                del history[args[0]]
            continue
        amount = int(args[-1])
        if op == "DEPOSIT":
            delta = {args[0]: amount}
        elif op == "WITHDRAW":
            delta = {args[0]: -amount}
        else:
            delta = {args[0]: -amount, args[1]: amount}
        if apply(delta):
            history[cid] = delta
    return bal
`, '', []),
]},
{ id: 'mock3', title: '模拟考 3：支付路由', minutes: 60, intro: '难度最高。重点是读清规则，一关一关加。',
parts: [
Q('m3a', '第 1 关', '匹配路线',
'<p>路线 <code>[(名字, 国家, 费率)]</code>。<code>best(routes, country)</code> 返回支持该国家、费率最低的路线名，打平按名字；没有返回 None。</p>',
R`def best(routes, country):
    pass
`, R`r = [("b", "us", 3), ("a", "us", 3), ("c", "us", 5), ("d", "cn", 1)]
check("最低", best(r, "us"), "a")
check("没有", best(r, "fr"), None)
`, ['先筛，再挑最小。', 'min 也支持 key 元组。', 'ok = [(fee, name) for name, c, fee in routes if c == country]'],
R`def best(routes, country):
    ok = [(fee, name) for name, c, fee in routes if c == country]
    return min(ok)[1] if ok else None
`, '', []),
Q('m3b', '第 2 关', '每条路线有容量',
'<p>路线 <code>[(名字, 国家, 费率, 容量)]</code>。按顺序处理订单国家列表，每单走当前还有容量、费率最低的路线。返回每单的路线名（没有则 None）。</p>',
R`def assign(routes, orders):
    pass
`, R`r = [("a", "us", 3, 1), ("b", "us", 4, 2)]
check("容量用完", assign(r, ["us", "us", "us", "us", "cn"]), ["a", "b", "b", None, None])
`, ['要记每条路线还剩多少容量。', 'left = {name: cap}，筛的时候加条件 left[name] > 0。', '选中后 left[name] -= 1'],
R`def assign(routes, orders):
    left = {name: cap for name, _, _, cap in routes}
    out = []
    for country in orders:
        ok = [(fee, name) for name, c, fee, _ in routes if c == country and left[name] > 0]
        if not ok:
            out.append(None)
            continue
        name = min(ok)[1]
        left[name] -= 1
        out.append(name)
    return out
`, '', []),
Q('m3c', '第 3 关', '故障熔断',
'<p>事件按时间排序：<code>("order", t, 国家)</code> 或 <code>("fail", t, 路线名)</code>。某路线在 60 秒内（<code>t - 老t &lt; 60</code>）失败达到 3 次后，从第 3 次失败时刻起停用 300 秒（<code>t &lt; 停用到</code>）。路线是 <code>[(名字, 国家, 费率)]</code>。返回每个 order 分到的路线名或 None。</p>',
R`from collections import defaultdict, deque

def route(routes, events):
    pass
`, R`r = [("a", "us", 3), ("b", "us", 4)]
ev = [("order", 0, "us"), ("fail", 1, "a"), ("fail", 2, "a"), ("order", 3, "us"), ("fail", 4, "a"), ("order", 5, "us"), ("order", 303, "us"), ("order", 304, "us")]
check("熔断和恢复", route(r, ev), ["a", "a", "b", "b", "a"])
ev2 = [("fail", 0, "a"), ("fail", 1, "a"), ("fail", 100, "a"), ("order", 101, "us")]
check("分散的失败不熔断", route(r, ev2), ["a"])
`, ['两个已学过的东西：时间窗口 + 挑最低费率。', 'fails[name] 是 deque；down_until[name] 记停用到什么时候。', 'if len(q) >= 3:\n    down_until[x] = t + 300'],
R`from collections import defaultdict, deque

def route(routes, events):
    fails = defaultdict(deque)
    down_until = defaultdict(int)
    out = []
    for kind, t, x in events:
        if kind == "fail":
            q = fails[x]
            q.append(t)
            while t - q[0] >= 60:
                q.popleft()
            if len(q) >= 3:
                down_until[x] = t + 300
                q.clear()
        else:
            ok = [(fee, n) for n, c, fee in routes if c == x and t >= down_until[n]]
            out.append(min(ok)[1] if ok else None)
    return out
`, '', []),
]},
];

const EXTRAS = [
['100 台服务器共用一个限流器怎么办？', '内存不共享，需要一个公共存储（如 Redis）。聊：原子操作、公共存储挂了是放行还是拒绝。'],
['扣款请求超时了，不知道成功没有。怎么办？', '带同一个 idempotency key 重试。服务端按 key 返回第一次的结果。'],
['两个请求同时扣同一个余额，会发生什么？', '都读到旧余额，可能扣成负数。需要锁或数据库事务。用 threading.Lock 写一个版本。'],
['账单文件有 100GB，内存放不下。', '一行一行读（for line in file），只在内存里留汇总字典。汇总也放不下就按 key 分成多个文件。'],
['webhook 事件乱序到达（先收到 captured 后收到 authorized）。', '给状态排优先级，旧事件忽略；或先缓存，等前置事件到了再处理。'],
['实现一个能撤销、能重做的账本。', '两个栈：done 和 undone。新操作清空 undone。'],
['汇率换算：给若干汇率对，求任意两种货币的汇率。', '货币是点，汇率是边，从起点 BFS，一路相乘。这是少数会用到图的地方。'],
['让面试官 5 分钟看懂你的代码。', '挑一道做过的题，录音讲一遍：思路、边界、复杂度、下一步改进。'],
];

if (typeof module !== 'undefined') module.exports = { CHAPTERS, MOCKS, EXTRAS };
