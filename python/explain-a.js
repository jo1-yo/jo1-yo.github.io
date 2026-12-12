// 逐行解析（当作完全没学过来讲）。每条：intro 一句话说这段在干嘛，steps 是 [代码, 解释]，trap 是最容易错的地方。
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {

b1: { intro: X`先想象有一排贴了名字的盒子。这段在算：客户付了 705 分，扣掉 30 分手续费，到账是几元几分。`,
steps: [
[X`amount = 705`, X`造一个叫 <code>amount</code> 的盒子，放进 705。钱用“分”存（7.05 美元就是 705），因为电脑存小数有误差。`],
[X`fee = 30`, X`再造一个盒子 <code>fee</code>，放手续费 30 分。`],
[X`net = amount - fee`, X`电脑先算右边：705 - 30 = 675，再把 675 放进新盒子 <code>net</code>。`],
[X`dollars = net // 100`, X`<code>//</code> 是“整除”，问的是：675 里面有几个整的 100？答案 6。`],
[X`cents = net % 100`, X`<code>%</code> 是“取余”：拿走 6 个 100 之后还剩多少？75。`],
[X`print(dollars, cents)`, X`<code>print</code> 把东西显示到屏幕上，这里会显示 <code>6 75</code>。`]],
trap: X`<code>=</code> 不是数学里的“等于”，是“把右边放进左边的盒子”。` },

b2: { intro: X`f-string 是把变量塞进句子的办法。这段还演示了怎么把 5 分钱写成“05”。`,
steps: [
[X`name = "Jane"`, X`双引号包起来的是文字（叫字符串 str）。`],
[X`print(f"hi {name}")`, X`字符串前面加个 <code>f</code>，里面的 <code>{name}</code> 会被换成盒子里的值，显示 <code>hi Jane</code>。`],
[X`print("$" + f"{dollars}.{cents:02d}")`, X`<code>:02d</code> 的意思是“当整数 d 显示，不够 2 位就在前面补 0”，所以 5 显示成 05。最前面的 <code>"$" +</code> 是把两段文字拼在一起。`]],
trap: X`金额显示忘了补零，7 元 5 分会显示成 7.5，这是面试里最常见的小失误。` },

b3: { intro: X`if 就是岔路口：条件成立走这边，不成立看下一个条件。这段按金额把风险分成高、中、低。`,
steps: [
[X`if amount > 1000:`, X`问：amount 比 1000 大吗？大就执行下面缩进的那一行。末尾的冒号别忘。`],
[X`    risk = "high"`, X`<b>缩进</b>（行首 4 个空格）表示“这行属于上面那个 if”。`],
[X`elif amount > 100:`, X`elif 是“否则如果”。只有上一个条件不成立才会问这一句。`],
[X`else:`, X`前面都不成立，就走这里。`],
[X`print(risk)`, X`这行顶格写，所以和 if 无关，不管走哪条路都会执行。`]],
trap: X`比较相等要写两个等号 <code>==</code>，一个等号是“放进盒子”。` },

b4: { intro: X`for 循环像收银员把购物篮里的东西一个个扫码。这段把正数加起来，负数（失败记录）跳过。`,
steps: [
[X`total = 0`, X`先准备一个空的累加盒子。`],
[X`for price in [300, -50, 200]:`, X`依次把列表里的每个数拿出来，叫它 <code>price</code>，每拿一个就执行一遍下面缩进的内容。`],
[X`    if price < 0:`, X`这个数是负的吗？`],
[X`        continue`, X`<code>continue</code> = 这个跳过，直接拿下一个。`],
[X`    total += price`, X`<code>+=</code> 是“加上去”，等于 <code>total = total + price</code>。`]],
trap: X`<code>print(total)</code> 要顶格写在循环外面，写进循环里会每一圈都打印一次。` },

b5: { intro: X`range 帮你数数，enumerate 让你同时拿到“第几个”和“是什么”。`,
steps: [
[X`for i in range(3):`, X`<code>range(3)</code> 会给出 0、1、2，<b>不含 3</b>。计算机数数从 0 开始。`],
[X`names = ["al", "bo", "cy"]`, X`方括号是列表，一排带编号的格子，编号从 0 开始。`],
[X`for i, name in enumerate(names):`, X`每圈同时拿两样东西：编号 <code>i</code> 和内容 <code>name</code>，第一圈是 0、al。`],
[X`    print(i, name)`, X`会依次显示 <code>0 al</code>、<code>1 bo</code>、<code>2 cy</code>。`]] },

b6: { intro: X`函数像一台机器：放进原料（参数），吐出成品（return 的东西）。`,
steps: [
[X`def fee(amount, rate=3):`, X`<code>def</code> 是“定义一台机器”，叫 fee，有两个进料口。<code>rate=3</code> 是默认值：不给就当 3。`],
[X`    return amount * rate // 100`, X`先乘后除（避免小数）。<code>return</code> 把结果交出去，函数到这里结束。`],
[X`print(fee(1000))`, X`只给了 amount，rate 用默认的 3：1000 × 3 // 100 = 30。`],
[X`print(fee(1000, rate=5))`, X`用名字指定 rate=5：1000 × 5 // 100 = 50。`]],
trap: X`<code>print</code> 只是显示，<code>return</code> 才是把结果交到你手里。函数忘了写 return，拿到的是 None（什么都没有）。` },

b7: { intro: X`列表是一排带编号的格子，最常用的几个操作。`,
steps: [
[X`items = [10, 20, 30]`, X`格子 0 里是 10，格子 1 里是 20，格子 2 里是 30。`],
[X`items.append(40)`, X`在末尾加一个 40，列表变成 4 个。`],
[X`print(items[0], items[-1])`, X`<code>[0]</code> 是第一个，<code>[-1]</code> 是最后一个，显示 <code>10 40</code>。`],
[X`print(items[1:3])`, X`切片：取编号 1、2（<b>含头不含尾</b>），显示 <code>[20, 30]</code>。`],
[X`print(len(items))`, X`<code>len</code> 是长度，4。`]] },

b8: { intro: X`排序时要告诉 Python“按什么比”。这段先按金额从大到小，金额一样再按名字。`,
steps: [
[X`rows = [("bo", 300), ("al", 500), ("cy", 300)]`, X`圆括号包着的是元组，一个封好口的小包裹，这里表示（名字，金额）。`],
[X`ranked = sorted(rows, key=lambda r: (-r[1], r[0]))`, X`<code>lambda r: ...</code> 是一个没名字的小函数：拿到一行 r，算出它的“号码牌”。号码牌是（负金额，名字）。金额前面加负号，是为了让大的排前面（-500 比 -300 小）。号码牌第一项相同就比第二项名字。`],
[X`names = [name for name, _ in ranked]`, X`列表推导式：对 ranked 里每一行，拆成 name 和 _（不要的金额），把 name 收集成新列表。`],
[X`print(names)`, X`结果 <code>['al', 'bo', 'cy']</code>。`]] },

b9: { intro: X`字典是带名牌的储物柜：按名字直接找。“按谁分组累加”几乎每道题都用。`,
steps: [
[X`totals = {}`, X`一排空柜子。`],
[X`for who, amt in [("al", 5), ("bo", 2), ("al", 3)]:`, X`每圈拿出一个（名字，金额）包裹并拆成两个盒子。`],
[X`    totals[who] = totals.get(who, 0) + amt`, X`<code>get(who, 0)</code>：这个人的柜子里有东西就拿出来，没有就当 0。加上这次的金额，再放回去。第一次见到某人会自动新开一个柜子。`],
[X`print(totals)`, X`显示 <code>{'al': 8, 'bo': 2}</code>。`]],
trap: X`直接写 <code>totals[who] += amt</code> 会报 KeyError，因为柜子还没开。` },

b10: { intro: X`集合像签到表：同一个人签两次也只算一个。用来判断“处理过没有”。`,
steps: [
[X`seen = set()`, X`一张空的签到表。注意空集合要写 <code>set()</code>，<code>{}</code> 是空字典。`],
[X`for rid in ["r1", "r2", "r1"]:`, X`三个请求 id，r1 来了两次（网络重试）。`],
[X`    if rid in seen:`, X`这个 id 在签到表上吗？`],
[X`        continue`, X`已经处理过，跳过。`],
[X`    seen.add(rid)`, X`第一次见，签到。`],
[X`    print("handle", rid)`, X`只会处理 r1 和 r2 各一次。`]],
trap: X`先检查、再 add，顺序反了就永远被当成“处理过”。` },

b11: { intro: X`把一行文字变成程序能用的数据，这是 Stripe 面经里出现最多的动作。`,
steps: [
[X`line = " tx1, al ,500\n"`, X`原始输入：前后有空格，末尾有换行 <code>\n</code>。`],
[X`parts = [p.strip() for p in line.strip().split(",")]`, X`从里往外读：<code>line.strip()</code> 去掉两头空白；<code>.split(",")</code> 按逗号切成三段；再对每段 <code>p.strip()</code> 去掉两边空格。`],
[X`record = {"id": parts[0], "user": parts[1], "amount": int(parts[2])}`, X`做成字典。<code>int(...)</code> 把文字 "500" 变成数字 500，不转的话没法加减。`],
[X`print(record)`, X`显示整条记录。`]],
trap: X`从文件、CSV 里读出来的一切都是字符串，金额一定要 int()。` },

b12: { intro: X`try / except 是“先试试，出错了就走备用方案”，不让程序直接崩掉。`,
steps: [
[X`text = "abc"`, X`一个不是数字的字符串。`],
[X`try:`, X`试着执行下面缩进的内容。`],
[X`    amount = int(text)`, X`"abc" 转不成数字，这里会抛出 ValueError。`],
[X`except ValueError:`, X`只接住 ValueError 这一种错，出了这种错就执行下面。`],
[X`    amount = 0`, X`备用方案：当 0 处理。`]],
trap: X`不要写裸的 <code>except:</code>，会把真正的 bug 也吞掉。` },

b13: { intro: X`类是图纸，对象是按图纸造出来的房子，每间房子各记各的东西。`,
steps: [
[X`class Wallet:`, X`画一张“钱包”的图纸。`],
[X`    def __init__(self):`, X`造新钱包时自动运行的函数。<code>self</code> 指“这一个钱包自己”。`],
[X`        self.balance = 0`, X`给这个钱包放一个盒子 balance，初始是 0。前面有 <code>self.</code> 才会被一直记住。`],
[X`    def deposit(self, x):`, X`方法：往这个钱包里存钱。调用时不用传 self，Python 会自动传。`],
[X`        self.balance += x`, X`把这个钱包的余额加上 x。`],
[X`w = Wallet()`, X`按图纸造一个钱包，名字叫 w。`],
[X`w.deposit(100)`, X`存 100，此时 self 就是 w。`],
[X`print(w.balance)`, X`显示 100。`]],
trap: X`在方法里写 <code>balance = 5</code>（没有 self.）只是临时盒子，方法结束就丢了。` },

b14: { intro: X`“最近一段时间发生了几次”的基础动作：把过期的从队头扔掉。`,
steps: [
[X`from collections import deque`, X`从工具箱 collections 里拿出 deque（双端队列）。`],
[X`q = deque([1, 2, 3])`, X`队列里存的是三次请求的时间点（第 1、2、3 秒）。`],
[X`now = 11`, X`现在是第 11 秒。`],
[X`while q and now - q[0] >= 10:`, X`<code>q[0]</code> 是最老的。只要队列不空，并且最老的那个已经过了 10 秒，就继续扔。<code>q and</code> 是先确认不空，空了去看 q[0] 会报错。`],
[X`    q.popleft()`, X`从左边（最老的一端）拿走一个。`],
[X`print(list(q))`, X`11 - 1 = 10，1 过期被扔；11 - 2 = 9 不过期，停。显示 <code>[2, 3]</code>。`]] },

b15: { intro: X`推导式是“一行完成遍历、筛选、收集”的简写。`,
steps: [
[X`nums = [1, 2, 3, 4]`, X`原始列表。`],
[X`squares = [n * n for n in nums if n % 2 == 0]`, X`读法：对 nums 里每个 n，如果 n 是偶数，就收集 n × n。<code>n % 2 == 0</code> 是“除以 2 余 0”。结果 <code>[4, 16]</code>。`],
[X`index = {n: n * n for n in nums}`, X`花括号加冒号就是字典推导式：每个 n 对应它的平方。`],
[X`print(squares, index)`, X`显示两个结果。`]] },

b16: { intro: X`JSON 是“文字版的字典”，API 返回的就是它。`,
steps: [
[X`import json`, X`引入处理 JSON 的工具。`],
[X`data = json.loads('{"data": [{"id": 1}], "has_more": false}')`, X`<code>loads</code>（load string）把一段 JSON 文字变成 Python 字典。注意 JSON 里的 <code>false</code> 会变成 Python 的 <code>False</code>。`],
[X`print(data["data"][0]["id"])`, X`一层层取：先取 "data"（一个列表），再取第 0 个，再取 "id"，得到 1。`],
[X`print(json.dumps(data))`, X`<code>dumps</code> 反过来，把字典变回文字。`]] },

// ───────── 第 1 章
p1a: { intro: X`最简单的函数：付的钱减掉固定手续费 30 分，就是到账金额。`,
steps: [
[X`def net(amount):`, X`定义机器 net，进料口 amount。`],
[X`    return amount - 30`, X`算出结果并交出去。500 进去，470 出来。`]],
trap: X`忘了 return，调用方拿到的是 None。` },

p1b: { intro: X`把整数“分”变成像 $7.05 的字符串。关键是 5 分钱要写成 05。`,
steps: [
[X`def format_price(cents):`, X`进料口 cents，是整数分。`],
[X`    dollars = cents // 100`, X`705 里有几个整 100？7 个，这是“元”。`],
[X`    rest = cents % 100`, X`拿走 700 后剩 5，这是“分”。`],
[X`    return "$" + f"{dollars}.{rest:02d}"`, X`<code>:02d</code> 把 5 补成 05。前面拼上 "$"，得到 <code>"$7.05"</code>。`]],
trap: X`不补零，5 分钱会变成 $0.5，看起来像 50 分。` },

p1c: { intro: X`反过来：把 "$7.5" 这样的字符串变回整数分，不许用小数。难点是 7.5 其实是 750 分，不是 705。`,
steps: [
[X`    whole, _, frac = text.lstrip("$").partition(".")`, X`<code>lstrip("$")</code> 去掉开头的 $。<code>partition(".")</code> 以小数点为界切成三份：点前、点本身、点后，拆成 whole、_（不要）、frac。没有小数点时 frac 是空字符串，不会报错。`],
[X`    frac = frac.ljust(2, "0")`, X`<code>ljust(2, "0")</code>：不到 2 位就在<b>右边</b>补 0。"5" 变成 "50"，"" 变成 "00"。`],
[X`    return int(whole) * 100 + int(frac)`, X`元数乘 100 再加分数，得到整数分。`]],
trap: X`在左边补零会把 7.5 错当成 7 元 5 分。` },

// ───────── 第 2 章
p2a: { intro: X`把所有成功（正数）交易加起来，失败的（负数）不算。`,
steps: [
[X`    total = 0`, X`累加盒子。空列表时一圈都不走，直接返回 0，所以空列表自动正确。`],
[X`    for a in amounts:`, X`逐个取出。`],
[X`        if a > 0:`, X`只要正数。`],
[X`            total += a`, X`加进去。`],
[X`    return total`, X`缩进和 for 对齐，说明在循环<b>结束后</b>才返回。`]],
trap: X`return 缩进多了一层，会在第一圈就返回。` },

p2b: { intro: X`阶梯手续费：金额不同，档位不同。每笔先判断属于哪一档，再累加。`,
steps: [
[X`        if a < 1000:`, X`小额：固定收 30 分。`],
[X`        elif a < 10000:`, X`走到这里说明 a ≥ 1000，所以只需要判断上限。`],
[X`            total += a * 2 // 100`, X`2%，先乘后整除（向下取整），避免小数。`],
[X`        else:`, X`10000 及以上。`],
[X`            total += a // 100`, X`1% 就是除以 100。`]],
trap: X`1000 和 10000 正好在边界，要用 <code><</code> 还是 <code><=</code>，面试时要主动说出来。` },

p2c: { intro: X`余额从 0 开始，一笔笔处理，找出第一次变负数的那一步。`,
steps: [
[X`    balance = 0`, X`当前余额。`],
[X`    for i, c in enumerate(changes):`, X`同时拿到第几步 i 和变动 c。`],
[X`        balance += c`, X`处理这一步。`],
[X`        if balance < 0:`, X`变负了吗？`],
[X`            return i`, X`变了就立刻交答案，函数在这里结束。`],
[X`    return -1`, X`整个循环走完都没变负。`]],
trap: X`<code>return -1</code> 要写在循环外面，写进循环里第一圈就返回了。` },

// ───────── 第 3 章
p3a: { intro: X`判断货币代码是否支持，不分大小写。`,
steps: [
[X`    return code.lower() in ("usd", "eur", "cny")`, X`<code>lower()</code> 先统一成小写。<code>in</code> 问“在不在这组里”，答案本身就是 True 或 False，不用再写 if。`]] },

p3b: { intro: X`先打折，再对折后价加税，两步都向下取整。`,
steps: [
[X`def checkout(price, discount=0, tax=0):`, X`discount 和 tax 是百分比，默认 0 表示不打折、不加税。`],
[X`    after = price * (100 - discount) // 100`, X`打九折就是乘 90 再除 100。`],
[X`    return after * (100 + tax) // 100`, X`加 8% 税就是乘 108 再除 100。`]],
trap: X`先打折还是先加税结果不同，面试时先问清楚。` },

p3c: { intro: X`Luhn 校验是信用卡号的“检查位”算法：从右往左每隔一位乘 2，超过 9 就减 9，总和能被 10 整除才合法。`,
steps: [
[X`    digits = card.replace(" ", "")`, X`去掉空格。`],
[X`    for i, ch in enumerate(reversed(digits)):`, X`<code>reversed</code> 把号码反过来，这样“从右数”就变成“从左数”，下标 i 从 0 开始。`],
[X`        d = int(ch)`, X`字符变数字。`],
[X`        if i % 2 == 1:`, X`下标是奇数，也就是从右数第 2、4、6 位。`],
[X`            d *= 2`, X`乘 2。`],
[X`            if d > 9:`, X`乘完大于 9 了吗？`],
[X`                d -= 9`, X`减 9（等价于把十位和个位相加）。`],
[X`        total += d`, X`累加。`],
[X`    return total % 10 == 0`, X`总和能被 10 整除就合法。`]] },

});
