// 逐行解析：LeetCode 和 Stripe 真题
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X3 = String.raw;
Object.assign(globalThis.EXPLAIN, {

// ───────── LeetCode
lc1: { intro: X3`在一堆数里找两个，加起来等于目标。笨办法是两层循环全配一遍；聪明办法是边走边记“我之前见过什么”。`,
steps: [
[X3`    seen = {}`, X3`字典：数字 → 它的下标。相当于一本“我见过谁”的小本子。`],
[X3`    for i, x in enumerate(nums):`, X3`每圈拿到下标 i 和数字 x。`],
[X3`        need = target - x`, X3`要凑成目标，我还需要一个多大的数？`],
[X3`        if need in seen:`, X3`这个数我之前见过吗？`],
[X3`            return [seen[need], i]`, X3`见过！把它的下标和我的下标一起交出去。`],
[X3`        seen[x] = i`, X3`没见过，把自己记进本子。`]],
trap: X3`先查再记。如果先记再查，[3] 凑 6 会拿自己和自己配对。` },

lc49: { intro: X3`字母一样、顺序不同的单词放一组。关键是找到一个“同组共用的标记”。`,
steps: [
[X3`        key = "".join(sorted(w))`, X3`把单词的字母排好序再粘起来，eat 和 tea 都会变成 "aet"。同一组的单词有同一个标记。`],
[X3`        groups.setdefault(key, []).append(w)`, X3`<code>setdefault(key, [])</code>：这个标记的小组已经存在就拿来，不存在就新建一个空列表。然后把单词放进去。`],
[X3`    return list(groups.values())`, X3`只要各个小组（values），不要标记。`]] },

lc347: { intro: X3`出现次数最多的前 k 个数字。先数次数，再按次数排序。`,
steps: [
[X3`    counts = Counter(nums)`, X3`<code>Counter</code> 是专门数数的字典：[1,1,1,2] 变成 {1: 3, 2: 1}。`],
[X3`    ranked = sorted(counts, key=lambda x: (-counts[x], x))`, X3`对字典排序，排的是 key（数字本身）。号码牌是（负次数，数字），次数多的排前面，次数一样小的数字优先。`],
[X3`    return ranked[:k]`, X3`取前 k 个。`]] },

lc560: { intro: X3`数一数有多少段连续子数组的和等于 k。技巧是“前缀和”：从开头加到现在的总和。如果之前某个位置的前缀和 = 现在的前缀和 - k，那它到现在这一段的和就正好是 k。`,
steps: [
[X3`    counts = {0: 1}`, X3`字典：某个前缀和出现过几次。一开始有一个“什么都没取”的前缀和 0。漏了它，从开头开始的那些段就会被漏掉。`],
[X3`    running = res = 0`, X3`<code>running</code> 是当前前缀和，<code>res</code> 是答案，都从 0 开始。`],
[X3`        running += x`, X3`加入当前这个数。`],
[X3`        res += counts.get(running - k, 0)`, X3`之前有几个前缀和等于 running - k，就有几段以当前位置结尾、和为 k 的子数组。`],
[X3`        counts[running] = counts.get(running, 0) + 1`, X3`把当前前缀和也记进去，留给以后用。`]],
trap: X3`有负数时滑动窗口会失效，只能用前缀和加字典。` },

lc125: { intro: X3`忽略标点和大小写，判断是不是回文（正着读反着读一样）。`,
steps: [
[X3`    cleaned = [c.lower() for c in s if c.isalnum()]`, X3`只保留字母和数字（<code>isalnum</code>），并统一成小写，收集成列表。`],
[X3`    return cleaned == cleaned[::-1]`, X3`<code>[::-1]</code> 是“反过来”。正着和反着一样就是回文。`]] },

lc121: { intro: X3`只能买一次卖一次，最多赚多少。想法：如果今天卖，最划算的是在“今天之前最便宜的那天”买。`,
steps: [
[X3`    low = float("inf")`, X3`到目前为止的最低价，一开始设成“无穷大”，这样任何价格都比它小。`],
[X3`    best = 0`, X3`目前最好的利润，赚不到就是 0。`],
[X3`        low = min(low, p)`, X3`今天的价格比之前的最低价还低吗？是就更新。`],
[X3`        best = max(best, p - low)`, X3`今天卖的利润是 p - low，和之前最好的比，取大的。`]] },

lc3: { intro: X3`找最长的“没有重复字母”的连续子串。用一个窗口 [left, right]，right 往右走，遇到重复就把 left 跳过去。`,
steps: [
[X3`    last = {}`, X3`字典：每个字母最后一次出现的位置。`],
[X3`    left = best = 0`, X3`窗口左边界和最长长度。`],
[X3`    for right, c in enumerate(s):`, X3`right 是窗口右边界，一格一格往右走。`],
[X3`        if c in last and last[c] >= left:`, X3`这个字母见过，并且上次出现的位置还在窗口里（≥ left）。第二个条件很重要：比如 abba，最后的 a 上次出现在窗口外面，不算重复。`],
[X3`            left = last[c] + 1`, X3`把 left 直接跳到那个重复字母的后面。`],
[X3`        last[c] = right`, X3`记下这个字母现在的位置。`],
[X3`        best = max(best, right - left + 1)`, X3`窗口长度是 right - left + 1，和最长的比。`]] },

lc209: { intro: X3`全是正数。找和 ≥ target 的最短连续子数组。窗口越大和越大，所以能用滑动窗口：够了就缩小。`,
steps: [
[X3`    left = total = 0`, X3`左边界，以及窗口内的和。`],
[X3`    best = float("inf")`, X3`最短长度，先设成无穷大。`],
[X3`        total += x`, X3`右边加入一个数。`],
[X3`        while total >= target:`, X3`只要和已经够了，就尽量缩短。`],
[X3`            best = min(best, right - left + 1)`, X3`记录当前窗口长度。`],
[X3`            total -= nums[left]`, X3`把左边的数拿出窗口。`],
[X3`            left += 1`, X3`左边界右移，然后回到 while 再看够不够。`],
[X3`    return 0 if best == float("inf") else best`, X3`一直没更新过就说明不存在，返回 0。`]] },

lc20: { intro: X3`括号配对。最后打开的括号必须最先关闭，这是“栈”（后进先出，像一摞盘子）的特点。`,
steps: [
[X3`    pairs = {")": "(", "]": "[", "}": "{"}`, X3`字典：每种关括号对应的开括号。`],
[X3`    stack = []`, X3`栈，存还没关闭的开括号。`],
[X3`        if c in pairs:`, X3`遇到的是关括号？`],
[X3`            if not stack or stack.pop() != pairs[c]:`, X3`栈是空的（没有可配对的）？或者拿出栈顶（最近的开括号）和它不是一对？<code>or</code> 左边成立时右边不会执行，所以不会对空栈 pop。`],
[X3`                return False`, X3`不合法。`],
[X3`            stack.append(c)`, X3`遇到开括号，放到栈顶。`],
[X3`    return not stack`, X3`最后栈必须是空的，否则还有没关的括号。`]] },

lc155: { intro: X3`最小栈：普通栈，但随时能 O(1) 知道当前最小值。办法是每一层都带着“到这一层为止的最小值”。`,
steps: [
[X3`        self.items = []`, X3`栈里每个元素是（值，到这一层为止的最小值）。`],
[X3`        low = min(x, self.items[-1][1]) if self.items else x`, X3`栈不空：新最小值是“新值”和“下面一层的最小值”里小的那个；栈空：最小值就是它自己。`],
[X3`        self.items.append((x, low))`, X3`把（值，当时的最小值）放上去。`],
[X3`        self.items.pop()`, X3`弹出顶层。下面一层自带它自己的最小值，自动恢复。`],
[X3`        return self.items[-1][0]`, X3`栈顶的值。`],
[X3`        return self.items[-1][1]`, X3`栈顶带着的最小值。`]] },

lc739: { intro: X3`每天温度，问每天要等几天才有更暖的。用“单调栈”：栈里放“还在等一个更暖日子”的那些天。`,
steps: [
[X3`    res = [0] * len(temps)`, X3`结果先全部填 0（等不到就是 0）。`],
[X3`    stack = []`, X3`栈里放下标，代表还没等到更暖天气的日子。`],
[X3`        while stack and temps[stack[-1]] < t:`, X3`今天比栈顶那天更暖，那天的等待就结束了，一直处理到栈顶比今天更暖为止。`],
[X3`            j = stack.pop()`, X3`取出那一天。`],
[X3`            res[j] = i - j`, X3`它等了 今天 - 那天 天。`],
[X3`        stack.append(i)`, X3`今天自己也开始等，入栈。`]] },

lc252: { intro: X3`一个人能不能参加所有会议。排好序之后，只要看相邻两场有没有重叠。`,
steps: [
[X3`    ms = sorted(meetings)`, X3`按开始时间排序。`],
[X3`    for prev, cur in zip(ms, ms[1:]):`, X3`<code>zip(ms, ms[1:])</code> 把列表和“去掉第一个的自己”并排拉链，每次拿到相邻的两场：前一场 prev 和后一场 cur。`],
[X3`        if cur[0] < prev[1]:`, X3`后一场的开始比前一场的结束早，就是重叠。等于不算重叠。`],
[X3`            return False`, X3`有一对重叠，就去不了全部。`],
[X3`    return True`, X3`全部检查完都没重叠。`]] },

lc253: { intro: X3`最少要几个会议室？其实是在问：同一时刻最多有几场会议在进行。把开始和结束分开排序，像扫描线一样往前走。`,
steps: [
[X3`    starts = sorted(s for s, _ in meetings)`, X3`所有开始时间，从早到晚。`],
[X3`    ends = sorted(e for _, e in meetings)`, X3`所有结束时间，从早到晚。`],
[X3`    for s in starts:`, X3`按顺序看每场会议的开始。`],
[X3`        while ends[j] <= s:`, X3`最早结束的那场，在这场开始之前（或同时）就结束了吗？结束了房间就空出来了。`],
[X3`            j += 1`, X3`这场结束的记录用掉了，看下一个结束时间。`],
[X3`            rooms -= 1`, X3`占用的房间少一个。`],
[X3`        rooms += 1`, X3`这场开始了，占一个房间。`],
[X3`        best = max(best, rooms)`, X3`记录同时占用房间数的最大值，这就是答案。`]] },

lc362: { intro: X3`最近 300 秒内的点击次数。这就是限流窗口，换了个名字。`,
steps: [
[X3`        self.q = deque()`, X3`队列存每次点击的时间。`],
[X3`        self.q.append(t)`, X3`点击一次，把时间放到队尾。`],
[X3`        while self.q and t - self.q[0] >= 300:`, X3`查询时，最老的点击已经过了 300 秒吗？`],
[X3`            self.q.popleft()`, X3`过期就从队头扔掉。`],
[X3`        return len(self.q)`, X3`剩下的就是窗口内的点击数。`]] },

lc146: { intro: X3`LRU 缓存：容量有限，满了就淘汰“最久没被用过”的那个。要同时做到“按 key 查”和“记住使用顺序”，Python 有现成的 OrderedDict（会记顺序的字典）。`,
steps: [
[X3`        self.d = OrderedDict()`, X3`越靠前越久没用，越靠后越是刚用过。`],
[X3`        if key not in self.d:`, X3`取值：不存在……`],
[X3`            return -1`, X3`按题目要求返回 -1。`],
[X3`        self.d.move_to_end(key)`, X3`存在就把它挪到最后，表示“刚刚用过”。`],
[X3`        self.d[key] = value`, X3`写入或更新。`],
[X3`        if len(self.d) > self.cap:`, X3`超过容量了？`],
[X3`            self.d.popitem(last=False)`, X3`<code>last=False</code> 弹出最前面的，也就是最久没用的。`]],
trap: X3`面试官可能让你不用 OrderedDict：那就是“字典 + 双向链表”，先写这个简单版，再说你知道底层是怎么回事。` },

lc704: { intro: X3`在排好序的列表里找数。每次看中间那个，一次扔掉一半。像猜 1 到 100 的数字游戏。`,
steps: [
[X3`    lo, hi = 0, len(nums) - 1`, X3`还可能存在答案的范围：从第一个到最后一个（闭区间，两头都包含）。`],
[X3`    while lo <= hi:`, X3`范围里还有东西就继续。`],
[X3`        mid = (lo + hi) // 2`, X3`取中间那个的下标。`],
[X3`        if nums[mid] == target:`, X3`正好找到。`],
[X3`            return mid`, X3`交出下标。`],
[X3`        if nums[mid] < target:`, X3`中间的比目标小，目标一定在右边。`],
[X3`            lo = mid + 1`, X3`左边界移到 mid 的右边。`],
[X3`            hi = mid - 1`, X3`否则目标在左边，右边界移到 mid 的左边。`],
[X3`    return -1`, X3`范围缩没了还没找到。`]],
trap: X3`二分最容易错边界：选了闭区间，就一直写 <code>lo <= hi</code> 和 <code>mid ± 1</code>。` },

lc70: { intro: X3`爬楼梯，一次 1 或 2 级。走到第 n 级的方法数 = 走到第 n-1 级的方法数 + 走到第 n-2 级的方法数（因为最后一步要么 1 级要么 2 级）。这就是斐波那契。`,
steps: [
[X3`    a, b = 1, 1`, X3`一次给两个盒子赋值：走到第 0 级有 1 种（不动），走到第 1 级有 1 种。`],
[X3`    for _ in range(n - 1):`, X3`往前推 n-1 次。<code>_</code> 表示“这个变量我不用”。`],
[X3`        a, b = b, a + b`, X3`同时更新：新的 a 是旧的 b，新的 b 是旧的 a + 旧的 b。`],
[X3`    return b`, X3`b 就是走到第 n 级的方法数。`]] },

lc322: { intro: X3`零钱兑换：最少几枚硬币凑出金额。不能贪心（总拿最大面额），例如 [1,3,4] 凑 6，贪心得 4+1+1 三枚，最优是 3+3 两枚。用 DP（动态规划）：先算小金额，再用小金额推大金额。`,
steps: [
[X3`    dp = [0] + [INF] * amount`, X3`<code>dp[a]</code> 表示凑出金额 a 最少要几枚。凑 0 元要 0 枚；其他先设成无穷大（还不知道怎么凑）。`],
[X3`    for a in range(1, amount + 1):`, X3`从小到大，依次算每个金额。`],
[X3`        for c in coins:`, X3`试每一种面额当“最后一枚”。`],
[X3`            if c <= a and dp[a - c] + 1 < dp[a]:`, X3`硬币不能比金额大；并且“凑 a - c 的最少枚数再加这 1 枚”比我现在记的更少。`],
[X3`                dp[a] = dp[a - c] + 1`, X3`更新。`],
[X3`    return dp[amount] if dp[amount] != INF else -1`, X3`还是无穷大说明凑不出来，返回 -1。`]] },

lc200: { intro: X3`数岛屿：上下左右连着的陆地算一个岛。扫描每个格子，遇到没去过的陆地，岛屿数 +1，并把整座岛“淹掉”（标记成去过）。`,
steps: [
[X3`    seen = set()`, X3`去过的格子（坐标）。`],
[X3`            if grid[r][c] == "1" and (r, c) not in seen:`, X3`这个格子是陆地，并且没去过：发现了一座新岛。`],
[X3`                count += 1`, X3`岛屿数加一。`],
[X3`                stack = [(r, c)]`, X3`栈里放“待探索的格子”，从这个格子出发。`],
[X3`                while stack:`, X3`还有格子没探索，就继续。`],
[X3`                    cr, cc = stack.pop()`, X3`取一个格子来探索。`],
[X3`                    for nr, nc in ((cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1)):`, X3`看它的下、上、右、左四个邻居。`],
[X3`                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1" and (nr, nc) not in seen:`, X3`邻居在网格里面、是陆地、没去过，三个条件同时满足才继续。网格题几乎都要写这三个检查。`],
[X3`                            seen.add((nr, nc))`, X3`标记去过，防止重复进栈。`],
[X3`                            stack.append((nr, nc))`, X3`放进待探索栈，这样整座岛都会被走遍。`]] },

// ───────── Stripe 真题
v1: { intro: X3`欺诈规则引擎：规则按顺序排好，每条规则是（动作，条件）。找到第一条命中的规则，按它的动作决定接受还是拒绝；一条都没命中就默认接受。条件有三种：字符串相等、单个布尔字段、两个布尔字段的 AND/OR。<br>下面的规则格式（元组加条件字符串）是我假设的，真题的输入格式以你拿到的为准，但“逐条匹配、先命中先生效”的结构是一样的。`,
steps: [
[X3`def matches(transaction, condition):`, X3`单独写一个“这条条件命中了吗”的函数，主流程会清楚很多。`],
[X3`    cond = condition.strip()[1:-1].strip()`, X3`条件长得像 <code>(merchant_name: "x")</code>。<code>[1:-1]</code> 是切掉第一个和最后一个字符（两边的括号），再去掉两头空格。`],
[X3`    m = re.fullmatch(r'(\w+):\s*"(.*)"', cond)`, X3`用正则判断是不是“字段名: "值"”的格式。<code>\w+</code> 是一串字母数字下划线，<code>(.*)</code> 是引号里的任意内容。括号把它们“抓”出来。`],
[X3`        return transaction.get(m.group(1)) == m.group(2)`, X3`抓到了：第 1 个括号是字段名，第 2 个是值。交易里这个字段的值等于它就命中。`],
[X3`    tokens = cond.split()`, X3`不是字符串格式，就是布尔格式。按空格切开。`],
[X3`    if len(tokens) == 1:`, X3`只有一个词，比如 <code>:known_stolen_card:</code>。`],
[X3`        return bool(transaction.get(tokens[0].strip(":")))`, X3`去掉两边冒号得到字段名，取出它的布尔值。字段不存在时当 False。`],
[X3`    left, op, right = tokens`, X3`三个词：左变量、AND 或 OR、右变量。`],
[X3`    return (a and b) if op == "AND" else (a or b)`, X3`AND 要两个都真，OR 有一个真就行。`],
[X3`def should_accept_transaction(transaction, rules):`, X3`主函数。`],
[X3`    for action, condition in rules:`, X3`严格按顺序一条条看。`],
[X3`            return action == "ACCEPT"`, X3`第一条命中的规则说了算：动作是 ACCEPT 就返回 True，BLOCK 就返回 False，然后马上结束。`],
[X3`    return True`, X3`循环走完都没命中，默认接受。`]],
trap: X3`第二问要求第一问继续能用，所以把“命中判断”抽成函数，加新条件类型时主流程不用动。` },

v2: { intro: X3`读一份 CSV 的交易，按交易类型算手续费，再输出一份新 CSV。第二问：支付手续费的费率要看 provider 和买家国家，查不到就用默认 2.1%。<br>具体费率我是假设的（真题里有固定规则），重点练的是：解析 CSV、查表、输出格式。`,
steps: [
[X3`DEFAULT_BPS = 210`, X3`bps 是“万分之几”：210 就是 2.1%。用整数存费率，避免小数误差。`],
[X3`RATES = {("visa", "US"): 190, ("visa", "GB"): 250, ("amex", "US"): 300}`, X3`字典的 key 可以是元组：（provider，国家）→ 费率。`],
[X3`def fee_for(row):`, X3`算一行的手续费。`],
[X3`        key = (row["payment_provider"], row["buyer_country"])`, X3`拼出查表的 key。`],
[X3`        bps = RATES.get(key, DEFAULT_BPS)`, X3`查得到就用，查不到回退到默认 2.1%。`],
[X3`        return int(row["amount"]) * bps // 10000`, X3`金额乘费率再除 10000，向下取整。`],
[X3`    for row in csv.DictReader(io.StringIO(text.strip())):`, X3`按表头读 CSV，每行一个字典。`],
[X3`        row = {k.strip(): v.strip() for k, v in row.items()}`, X3`把每个字段名和值两边的空格都去掉。`],
[X3`        out.append(f"{row['id']},{row['transaction_type']},{row['payment_provider']},{fee}")`, X3`拼成输出的一行。f-string 里面又用到引号，所以外面用双引号、里面的 key 用单引号。`],
[X3`    return "\n".join(out)`, X3`用换行把所有行粘成一个字符串。`]] },

v3: { intro: X3`商户之间有没有关联：共享任意一个属性值就算直接关联；第二问给不同属性不同权重，总分够门槛算匹配；第三问找“两跳”以内的关联商户。<br>核心工具是“倒排索引”：不是“商户 → 属性”，而是“（属性，值）→ 有这个值的所有商户”。`,
steps: [
[X3`    index = defaultdict(set)`, X3`每个（属性，值）对应一个商户集合。`],
[X3`            index[(field, value)].add(mid)`, X3`把这个商户登记到它每个属性对应的集合里。`],
[X3`        found |= index[(field, value)]`, X3`<code>|=</code> 是集合合并。把目标商户每个属性值对应的商户都并进来。`],
[X3`    found.discard(target)`, X3`目标自己不算。<code>discard</code> 删除不存在的元素也不会报错。`],
[X3`        score = sum(w for f, w in weights.items() if f in base and attrs.get(f) == base[f])`, X3`第二问：对每个有权重的字段，如果目标有这个字段、并且这个商户的值相同，就加上这个权重。`],
[X3`        if score >= threshold:`, X3`总分够门槛才算。`],
[X3`    first = direct_links(merchants, target, index)`, X3`第三问：先找一跳（直接关联）。`],
[X3`        result |= direct_links(merchants, mid, index)`, X3`再对每个一跳的商户，找它们的直接关联，合并进来，这就是两跳。`],
[X3`    result.discard(target)`, X3`最后去掉目标自己（两跳可能绕回来）。`]] },

v4: { intro: X3`读商户的 CSV：六个 KYC（身份核验）字段都非空才算 VERIFIED；没有商户名的行直接排除；第二问再检查描述符长度要 5 到 31，且不在黑名单里。<br>字段名是我假设的，真题里以题面为准，套路是“清洗 → 逐条应用规则”。`,
steps: [
[X3`    blocked = {b.lower() for b in blocked}`, X3`黑名单统一成小写集合，查起来快，也不怕大小写。`],
[X3`        row = {k.strip(): (v or "").strip() for k, v in row.items()}`, X3`去掉所有空白。<code>(v or "")</code> 是防止空列读出来是 None。`],
[X3`        name = row.get("business_name", "")`, X3`取商户名，没有这一列就当空串。`],
[X3`        if not name:`, X3`没有商户名……`],
[X3`            continue`, X3`整行排除，不输出。`],
[X3`        ok = all(row.get(f) for f in KYC_FIELDS)`, X3`<code>all</code>：六个字段每一个都有非空内容才为真。`],
[X3`        ok = ok and 5 <= len(desc) <= 31 and desc.lower() not in blocked`, X3`第二问：再叠加长度和黑名单两个条件。`],
[X3`        results.append(f"{name},{'VERIFIED' if ok else 'NOT VERIFIED'}")`, X3`按结果输出一行。`]] },

v5: { intro: X3`商户风险分模拟：交易和规则一一对应，按顺序处理。注意：题面里的示例输出，我按字面规则算出来是 91，不是题面写的 50，说明题面或我的理解有出入。所以这题练的是<b>结构</b>：解析字符串、两个计数字典、按顺序更新状态。`,
steps: [
[X3`    for line in merchants_list:`, X3`先把每个商户的初始分放进字典。`],
[X3`        mid, amount, cid, hour = tx.split(",")`, X3`交易一行拆成四段：商户、金额、客户、小时。`],
[X3`        min_amount, mult, add, penalty = (int(x) for x in rule.split(","))`, X3`规则拆成四个整数：金额阈值、乘数、加分、惩罚分。括号里是生成器，一次拆给四个盒子。`],
[X3`        if amount > min_amount:`, X3`金额超过阈值……`],
[X3`            score[mid] *= mult`, X3`商户当前分数乘以乘数。`],
[X3`        key = (mid, cid)`, X3`“这个客户给这个商户付了几次钱”的计数 key。`],
[X3`        per_customer[key] = per_customer.get(key, 0) + 1`, X3`计数加一，包含当前这笔。`],
[X3`        if per_customer[key] >= 3:`, X3`第 3 笔及以后，每笔都加一次“加分”。`],
[X3`        hkey = (mid, cid, hour)`, X3`再多一个维度：同一小时。`],
[X3`            if 12 <= hour <= 17:`, X3`同一小时第 3 笔及以后，下午时段加惩罚分。`],
[X3`            elif 9 <= hour <= 11 or 18 <= hour <= 21:`, X3`早上和傍晚时段减惩罚分。其他时段什么都不做。`],
[X3`    return [f"{mid},{score[mid]}" for mid in sorted(score)]`, X3`按商户 id 的字典序输出。`]] },

v6: { intro: X3`Jupyter 服务器负载均衡，一共五问，一层层加规则：最少连接数优先（并列选编号小的）；支持断开；同一个 object 必须去同一台；每台有容量上限；服务器关机时把连接按 id 顺序重新分配。`,
steps: [
[X3`    conns = [dict() for _ in range(num_targets)]`, X3`每台服务器一个字典：连接 id → （用户，object）。`],
[X3`    down = set()`, X3`已经关机的服务器。`],
[X3`    def active_target(obj):`, X3`找：这个 object 现在是不是在某台服务器上活跃？`],
[X3`            if any(o == obj for _, o in conns[t].values()):`, X3`这台服务器上有没有连接用的是这个 object？`],
[X3`    def connect(cid, user, obj):`, X3`建立一个新连接，把逻辑集中在一个函数里，因为关机后重新分配也要用。`],
[X3`        if t is None:`, X3`这个 object 还没活跃，可以自由选服务器。`],
[X3`            if not open_ts:`, X3`所有服务器都满了或关了：拒绝，不写日志。`],
[X3`            t = min(open_ts, key=lambda i: (len(conns[i]), i))`, X3`选连接数最少的，并列选编号最小的。`],
[X3`        elif len(conns[t]) >= max_conn:`, X3`object 已绑定在某台，但那台满了：只能拒绝。`],
[X3`        log.append(f"{cid},{user},{t + 1}")`, X3`写日志。编号从 1 开始，所以加 1。`],
[X3`            connect(*parts[1:])`, X3`<code>*</code> 把列表展开成三个参数。`],
[X3`                c.pop(parts[1], None)`, X3`断开：在每台服务器里找到这个连接并删除，找不到也不报错。`],
[X3`            down.add(t)`, X3`关机：先标记为关机，之后不会再被选中。`],
[X3`            evicted = sorted(conns[t].items())`, X3`被赶下线的连接，按连接 id 排好序。`],
[X3`            conns[t].clear()`, X3`先全部清掉。`],
[X3`                connect(cid, user, obj)`, X3`再一个个重新走一遍连接逻辑，新的连接会被写进日志。`]] },

});
