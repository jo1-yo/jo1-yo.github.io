// 逐行解析：第 4-9 章和模拟考
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X2 = String.raw;
Object.assign(globalThis.EXPLAIN, {

// ───────── 第 4 章
p4a: { intro: X2`取最大的三个金额，从大到小。`,
steps: [
[X2`    return sorted(amounts, reverse=True)[:3]`, X2`<code>sorted</code> 排序，<code>reverse=True</code> 让它从大到小。<code>[:3]</code> 是切片，取前 3 个。不足 3 个时切片不会报错，有几个给几个。`]],
trap: X2`<code>amounts.sort()</code> 返回的是 None，别写 <code>return amounts.sort()</code>。` },

p4b: { intro: X2`商户排行榜：收入高的在前，收入一样按名字字母序，只要前 k 个名字。`,
steps: [
[X2`    ranked = sorted(rows, key=lambda r: (-r[1], r[0]))`, X2`给每一行做“号码牌”（负收入，名字）。负号让大的排前面；收入打平时比名字。`],
[X2`    return [name for name, _ in ranked[:k]]`, X2`先取前 k 行，再把每行拆成 name 和 _（不要的收入），只收集名字。`]] },

p4c: { intro: X2`合并重叠的时间段，比如 (1,3) 和 (2,4) 合成 (1,4)。先排好序，之后每段只需要和“上一段”比。`,
steps: [
[X2`    out = []`, X2`结果列表。`],
[X2`    for s, e in sorted(intervals):`, X2`按开始时间排好，每段拆成 s（开始）和 e（结束）。排序之后，重叠只可能和上一段发生。`],
[X2`        if out and s <= out[-1][1]:`, X2`结果非空，并且这段的开始 ≤ 上一段的结束？是就说明重叠或首尾相接。<code>out[-1]</code> 是最后一段，<code>[1]</code> 是它的结束。`],
[X2`            last_s, last_e = out[-1]`, X2`把上一段拆开拿出来。`],
[X2`            out[-1] = (last_s, max(last_e, e))`, X2`合并：开始不变，结束取两者较大的。用 max 是因为可能是“包含”，比如 (1,10) 和 (2,3)。`],
[X2`        else:`, X2`不重叠。`],
[X2`            out.append((s, e))`, X2`新开一段。`]] },

// ───────── 第 5 章
p5a: { intro: X2`每个人花了多少：典型的“按谁分组累加”。`,
steps: [
[X2`    out = {}`, X2`空字典，key 是人名，value 是总额。`],
[X2`    for who, amt in txs:`, X2`每条记录是（人名，金额）元组，直接拆成两个盒子。`],
[X2`        out[who] = out.get(who, 0) + amt`, X2`没见过的人当 0，加上金额再放回去。`],
[X2`    return out`, X2`循环结束后返回。`]] },

p5b: { intro: X2`网络重试会让同一笔请求来好几次。用 id 去重，只算第一次。这叫“幂等”。`,
steps: [
[X2`    seen = set()`, X2`签到表，记处理过的请求 id。`],
[X2`    for rid, who, amt in requests:`, X2`每条是（请求 id，用户，金额）。`],
[X2`        if rid in seen:`, X2`这个 id 见过吗？`],
[X2`            continue`, X2`见过就整条忽略。`],
[X2`        seen.add(rid)`, X2`没见过，先登记。`],
[X2`        out[who] = out.get(who, 0) + amt`, X2`再按人累加。`]],
trap: X2`Stripe 的 API 真有 idempotency key，面试时说一句很加分。` },

p5c: { intro: X2`多币种账本。字典里套字典：<code>bal[用户][币种]</code>。余额不够的转账整笔不做。`,
steps: [
[X2`    for src, dst, cur, amt in transfers:`, X2`每条转账：从谁、到谁、什么币种、多少钱。`],
[X2`        if src is not None:`, X2`from 是 None 表示充值，不用扣谁的钱。不是 None 才需要检查。`],
[X2`            if bal.get(src, {}).get(cur, 0) < amt:`, X2`安全地读余额：账户没有就当空字典，币种没有就当 0。不够就……`],
[X2`                continue`, X2`整笔忽略，什么都不改。`],
[X2`            bal[src][cur] -= amt`, X2`够了，扣钱。`],
[X2`        wallet = bal.setdefault(dst, {})`, X2`<code>setdefault</code>：收款人有账户就拿来，没有就新建一个空的并放进去。`],
[X2`        wallet[cur] = wallet.get(cur, 0) + amt`, X2`给收款人这个币种加钱。`]],
trap: X2`顺序是“先检查，再扣，再加”。检查没过的时候，一样都不能改。` },

// ───────── 第 6 章
p6a: { intro: X2`把 "id,user,amount" 一行解析成字典。`,
steps: [
[X2`    tx_id, user, amount = [p.strip() for p in line.split(",")]`, X2`按逗号切成三段，每段去掉两边空格，然后一次性拆给三个盒子。如果不是正好三段，这里会报错。`],
[X2`    return {"id": tx_id, "user": user, "amount": int(amount)}`, X2`做成字典，金额转成整数。`]] },

p6b: { intro: X2`多行文本，每行 "user,amount"。脏数据（空行、字段数不对、金额不是数字）直接跳过，其他按用户累加。`,
steps: [
[X2`    for line in text.splitlines():`, X2`<code>splitlines()</code> 把整段文字按换行切成一行一行。`],
[X2`        parts = [p.strip() for p in line.split(",")]`, X2`切开并清理空白。空行切完是只有一段 [""]。`],
[X2`        if len(parts) != 2 or not parts[1].isdigit():`, X2`段数不是 2，或者第二段不是纯数字，都是坏行。<code>isdigit()</code> 检查是不是全由数字组成。`],
[X2`            continue`, X2`跳过。`],
[X2`        user, amount = parts`, X2`合格了，拆开。`],
[X2`        out[user] = out.get(user, 0) + int(amount)`, X2`累加。`]] },

p6c: { intro: X2`对账：两张 CSV 表靠 invoice_id 连起来。每张发票先记“欠多少”，再用付款一笔笔减掉。`,
steps: [
[X2`def rows(text):`, X2`把重复的事抽成小函数：把文字变成能一行行读的表。`],
[X2`    return csv.DictReader(io.StringIO(text))`, X2`<code>StringIO</code> 把字符串假装成文件，<code>DictReader</code> 读 CSV，并用表头当 key，每行是一个字典。`],
[X2`    owed = {r["invoice_id"]: int(r["amount"]) for r in rows(invoices_csv)}`, X2`字典推导式：对每张发票，key 是发票号，value 是要付的金额。`],
[X2`    for p in rows(payments_csv):`, X2`逐笔看付款。`],
[X2`        if inv in owed:`, X2`付款指向不存在的发票就忽略（比如表里的 Z）。`],
[X2`            owed[inv] -= int(p["amount"])`, X2`欠款减去这笔付款。`],
[X2`    return {k: v for k, v in owed.items() if v > 0}`, X2`只留还欠钱的。多付（负数）和刚好付清（0）都不算欠。`]] },

// ───────── 第 7 章
p7a: { intro: X2`钱包：存钱、取钱，钱不够取款失败，且失败时不能扣任何东西。`,
steps: [
[X2`        self.balance = 0`, X2`这个钱包的余额，初始 0。`],
[X2`    def deposit(self, x):`, X2`存钱的方法。`],
[X2`        self.balance += x`, X2`余额加上 x。`],
[X2`        if x > self.balance:`, X2`要取的比余额多吗？`],
[X2`            return False`, X2`多就失败，直接结束，什么都没改。`],
[X2`        self.balance -= x`, X2`钱够，扣钱。`],
[X2`        return True`, X2`告诉调用方成功了。`]] },

p7b: { intro: X2`支付状态机：一笔支付只能按 created → authorized → captured 一步步走，不能乱跳，像红绿灯。`,
steps: [
[X2`        self.state = {}`, X2`字典：支付 id → 现在的状态。`],
[X2`    def _move(self, pid, src, dst):`, X2`通用动作：只有当前状态是 src 才能变成 dst。下划线开头表示“内部使用”。`],
[X2`        if self.state.get(pid) != src:`, X2`当前状态不对（包括这个 pid 根本不存在，get 返回 None）？`],
[X2`            return False`, X2`拒绝。`],
[X2`        self.state[pid] = dst`, X2`状态对，往前走一步。`],
[X2`        return self._move(pid, "created", "authorized")`, X2`授权就是“从 created 变成 authorized”，把规则交给 _move。`],
[X2`        return self._move(pid, "authorized", "captured")`, X2`扣款就是“从 authorized 变成 captured”。`]],
trap: X2`别给每个操作都重复写一遍检查，抽成 _move，以后加 refund 只要一行。` },

p7c: { intro: X2`订阅计费：订阅当天扣第一次，之后每 30 天一次，取消那天起不再扣。`,
steps: [
[X2`        self.subs[user] = {"price": price, "start": day, "end": None}`, X2`每个用户记三样：价格、开始日、取消日（还没取消就是 None）。`],
[X2`    def _due(self, sub, day):`, X2`单独写一个“这天该不该扣”的方法，规则变了只改这里。`],
[X2`        if day < sub["start"]:`, X2`订阅还没开始，不扣。`],
[X2`        if sub["end"] is not None and day >= sub["end"]:`, X2`已取消（取消日当天起不扣），不扣。判断 None 要用 <code>is not None</code>。`],
[X2`        return (day - sub["start"]) % 30 == 0`, X2`距离开始日正好是 30 的整数倍，才是扣款日。`],
[X2`        return [(u, s["price"]) for u, s in sorted(self.subs.items()) if self._due(s, day)]`, X2`按用户名排序，挑出当天该扣的，收集成（用户，价格）列表。`]] },

// ───────── 第 8 章
p8a: { intro: X2`数一数最近 10 秒内有几次。`,
steps: [
[X2`    return sum(1 for t in times if 0 <= now - t < 10)`, X2`对每个时间 t：如果 <code>0 <= now - t < 10</code>（过去了 0 到 9 秒，不含 10，也不含未来），就算 1。<code>sum</code> 把这些 1 加起来。Python 允许像数学那样连写不等式。`]] },

p8b: { intro: X2`限流器：每个用户在一个时间窗口内最多放行 limit 次。被拒绝的请求不占名额。`,
steps: [
[X2`        self.hits = defaultdict(deque)`, X2`每个用户一条队列，存“放行过的时间点”。<code>defaultdict(deque)</code> 保证没见过的用户自动得到一个空队列。`],
[X2`        q = self.hits[user]`, X2`拿到这个用户的队列。`],
[X2`        while q and now - q[0] >= self.window:`, X2`最老的那个已经过期了吗？`],
[X2`            q.popleft()`, X2`过期就从左边扔掉，一直扔到没有过期的。`],
[X2`        if len(q) >= self.limit:`, X2`剩下的数量已经到上限？`],
[X2`            return False`, X2`拒绝，并且不记录。`],
[X2`        q.append(now)`, X2`放行，记下这次的时间。`],
[X2`        return True`, X2`返回放行。`]],
trap: X2`顺序是：先扔过期的，再数，再决定。先数再扔会把已经过期的也算进去。` },

p8c: { intro: X2`可疑交易：同一张卡 60 秒内的交易总额超过 1000，就标记当前这笔。思路和限流一样，只是数的是“金额之和”。`,
steps: [
[X2`    windows = defaultdict(deque)`, X2`每张卡一条队列，存（时间，金额）。`],
[X2`    total = defaultdict(int)`, X2`每张卡当前窗口内的金额总和。<code>defaultdict(int)</code> 默认值是 0。`],
[X2`    for i, (t, card, amt) in enumerate(txs):`, X2`同时拿到下标 i，以及拆开的（时间，卡号，金额）。`],
[X2`        while q and t - q[0][0] >= 60:`, X2`<code>q[0][0]</code> 是最老那条的时间。过期了就……`],
[X2`            total[card] -= q.popleft()[1]`, X2`扔掉它，同时从总和里减去它的金额。这样不用每次重新加一遍。`],
[X2`        q.append((t, amt))`, X2`把当前这笔放进窗口。`],
[X2`        total[card] += amt`, X2`总和加上这笔。`],
[X2`        if total[card] > 1000:`, X2`超了就……`],
[X2`            out.append(i)`, X2`记下这笔的下标。`]] },

// ───────── 第 9 章
p9a: { intro: X2`找 bug：原来的代码从 1 开始循环，漏了第一个数；空列表时还会除以 0。修好以后其实一行 sum 就够。`,
steps: [
[X2`    if not nums:`, X2`列表是空的吗？<code>not</code> 把“空”变成真。`],
[X2`        return 0`, X2`空列表按题目要求返回 0，避免下面除以 0。`],
[X2`    return sum(nums) // len(nums)`, X2`<code>sum</code> 求和，<code>len</code> 是个数，整除得到向下取整的平均。`]],
trap: X2`找 bug 的方法：拿最小的输入 [5] 手动走一遍，立刻发现 range(1, ...) 漏掉了下标 0。` },

p9b: { intro: X2`两个经典 bug：默认参数用了 []（所有人共用同一个购物车），求和时用了 = 而不是 +=（每次覆盖）。`,
steps: [
[X2`def add_item(item, cart=None):`, X2`默认值写 None，不写 []。因为默认值只在定义函数时创建<b>一次</b>，之后每次调用都共用。`],
[X2`    if cart is None:`, X2`没传购物车吗？`],
[X2`        cart = []`, X2`那就在函数里新建一个，每次调用各自独立。`],
[X2`    cart.append(item)`, X2`放进去。`],
[X2`    return sum(price * qty for price, qty in cart)`, X2`每件商品价格乘数量，全部加起来。原来写 <code>result = price * qty</code> 每圈覆盖，只剩最后一件。`]] },

p9c: { intro: X2`分页拉取 + 失败重试。拆成两个小函数：一个负责“可靠地拿一页”，一个负责“翻页累加”。`,
steps: [
[X2`def get_page(fetch, cursor, tries=3):`, X2`拿一页，最多试 3 次。`],
[X2`    for attempt in range(tries):`, X2`尝试编号 0、1、2。`],
[X2`            return json.loads(fetch(cursor))`, X2`fetch 返回 JSON 文字，<code>loads</code> 变成字典，成功就直接返回。`],
[X2`        except ConnectionError:`, X2`只接住网络错误。`],
[X2`            if attempt == tries - 1:`, X2`已经是最后一次了？`],
[X2`                raise`, X2`<code>raise</code> 单独写是“原样再抛出去”，让调用方知道真的失败了。`],
[X2`    total, cursor = 0, None`, X2`累加盒子，和翻页位置（第一页传 None）。`],
[X2`    while True:`, X2`一直翻，直到没有下一页再 return。`],
[X2`        if not page["has_more"]:`, X2`没有更多了？`],
[X2`            return total`, X2`结束，交出总和。`],
[X2`        cursor = page["data"][-1]["id"]`, X2`还有的话，记下这页最后一条的 id，作为下一页的起点。`]] },

// ───────── 模拟考
m1a: { intro: X2`手续费 = 金额的 3%（向下取整）+ 30 分，金额不合法时为 0。`,
steps: [
[X2`    if amount <= 0:`, X2`先挡掉非法金额。`],
[X2`        return 0`, X2`直接返回 0。`],
[X2`    return amount * 3 // 100 + 30`, X2`先乘 3 再整除 100，最后加固定的 30。`]] },

m1b: { intro: X2`不同卡种费率不同。把费率放进字典，比一堆 if 清楚，也方便以后加新卡种。`,
steps: [
[X2`RATES = {"domestic": 3, "international": 4}`, X2`配置放在函数外面：卡种 → 百分比。`],
[X2`    for amount, kind in txs:`, X2`每条是（金额，卡种）。`],
[X2`        if kind not in RATES or amount <= 0:`, X2`卡种不认识，或金额不合法？`],
[X2`            continue`, X2`忽略。`],
[X2`        total += amount * RATES[kind] // 100 + 30`, X2`按这个卡种的百分比算，再加 30。`]] },

m1c: { intro: X2`综合题：解析 + 过滤 + 累加 + 排序 + 格式化输出。一步一步来。`,
steps: [
[X2`        parts = line.split(",")`, X2`一行切成三段：商户、金额、卡种。`],
[X2`        if len(parts) != 3 or not parts[1].isdigit() or parts[2] not in RATES:`, X2`三种坏行一起挡：段数不对、金额不是数字、卡种不认识。`],
[X2`        name, amount, kind = parts[0], int(parts[1]), parts[2]`, X2`把三段分别放进盒子，金额转成整数。`],
[X2`        totals[name] = totals.get(name, 0) + amount * RATES[kind] // 100 + 30`, X2`按商户累加每笔手续费。`],
[X2`    ranked = sorted(totals.items(), key=lambda r: (-r[1], r[0]))`, X2`手续费从高到低，打平按名字。<code>items()</code> 把字典变成（名字，费用）的列表。`],
[X2`    return [f"{n}: {v}" for n, v in ranked]`, X2`每行格式化成 "名字: 费用"。`]] },

m2a: { intro: X2`命令式账户系统第一关：DEPOSIT 存钱，WITHDRAW 取钱，不够就忽略。`,
steps: [
[X2`        op, user, amount = c.split()`, X2`<code>"DEPOSIT al 100".split()</code> 按空格切成三份，分别叫操作、用户、金额。`],
[X2`        amount = int(amount)`, X2`文字变数字。`],
[X2`        if op == "DEPOSIT":`, X2`存钱。`],
[X2`        elif op == "WITHDRAW" and bal.get(user, 0) >= amount:`, X2`取钱，并且余额够才执行。条件不满足就什么也不做。`]] },

m2b: { intro: X2`第二关加了 TRANSFER。命令长度不一样了，所以不能再固定拆成三份。`,
steps: [
[X2`        op, *users, amount = c.split()`, X2`<code>*users</code> 是“中间剩下的全收进列表”：第一个给 op，最后一个给 amount，中间的（1 个或 2 个人名）都进 users。`],
[X2`        elif bal.get(users[0], 0) >= amount:`, X2`取钱和转账都要先检查第一个人的余额够不够。`],
[X2`            bal[users[0]] -= amount`, X2`先扣付款人。`],
[X2`            if op == "TRANSFER":`, X2`是转账的话……`],
[X2`                bal[users[1]] = bal.get(users[1], 0) + amount`, X2`再给收款人加上。`]] },

m2c: { intro: X2`第三关：命令带 id，可以撤销（REVERT）。思路是：每条成功的命令都记下“对每个人余额的改变量”，撤销就是做相反的改变。`,
steps: [
[X2`    def apply(delta):`, X2`函数里面再定义函数：应用一组“余额变化”，如 <code>{al: -40, bo: +40}</code>。`],
[X2`        if any(bal.get(u, 0) + d < 0 for u, d in delta.items()):`, X2`<code>any</code>：只要有一个人变化后会变负，就……`],
[X2`            return False`, X2`整组都不应用。`],
[X2`        cid, op, *args = c.split()`, X2`第一段是命令 id，第二段是操作，剩下的是参数。`],
[X2`        if cid in seen:`, X2`id 重复就整条忽略。`],
[X2`            old = history.get(args[0])`, X2`撤销：找到被撤销那条命令当初的变化量。`],
[X2`            if old and apply({u: -d for u, d in old.items()}):`, X2`把每个变化量取反再应用；应用失败（会变负）就不撤销。`],
[X2`                del history[args[0]]`, X2`撤销成功后，从历史里删掉，这样同一条只能撤销一次。`],
[X2`            delta = {args[0]: -amount, args[1]: amount}`, X2`转账的变化量：付款人减，收款人加。`],
[X2`            history[cid] = delta`, X2`命令成功才记入历史。`]] },

m3a: { intro: X2`在支持某国家的路线里，挑费率最低的，打平按名字。`,
steps: [
[X2`    ok = [(fee, name) for name, c, fee in routes if c == country]`, X2`筛出支持该国家的路线，做成（费率，名字）。把费率放在前面，是为了后面直接比较。`],
[X2`    return min(ok)[1] if ok else None`, X2`<code>min</code> 比较元组：先比费率，打平比名字。取 <code>[1]</code> 就是名字。列表空（没有路线）就返回 None。`]] },

m3b: { intro: X2`每条路线有容量。按顺序处理订单，每单挑“还有容量里费率最低的”，用掉一个容量。`,
steps: [
[X2`    left = {name: cap for name, _, _, cap in routes}`, X2`字典记录每条路线还剩多少容量。`],
[X2`        ok = [(fee, name) for name, c, fee, _ in routes if c == country and left[name] > 0]`, X2`和上一关一样筛选，多了一个条件：容量还没用完。`],
[X2`        if not ok:`, X2`没有可用路线？`],
[X2`            out.append(None)`, X2`这单记为 None。`],
[X2`        left[name] -= 1`, X2`选中的路线容量减 1。`]] },

m3c: { intro: X2`最难一关：路线连续失败会被“熔断”停用一段时间。用到两个学过的东西：时间窗口（数失败次数）和挑最低费率。`,
steps: [
[X2`    fails = defaultdict(deque)`, X2`每条路线一条队列，存失败的时间点。`],
[X2`    down_until = defaultdict(int)`, X2`每条路线“停用到几秒”，默认 0 表示从没停用过。`],
[X2`            q.append(t)`, X2`记下这次失败。`],
[X2`            while t - q[0] >= 60:`, X2`把 60 秒以前的失败扔掉，只留窗口内的。`],
[X2`            if len(q) >= 3:`, X2`窗口内失败满 3 次，触发熔断。`],
[X2`                down_until[x] = t + 300`, X2`从现在起停用 300 秒。`],
[X2`                q.clear()`, X2`清空失败记录，重新开始数。`],
[X2`            ok = [(fee, n) for n, c, fee in routes if c == x and t >= down_until[n]]`, X2`来订单时，只考虑国家匹配、并且已经过了停用期的路线。`]] },

});
