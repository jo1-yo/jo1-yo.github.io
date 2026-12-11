// LeetCode 精选：题号和名字对应 LeetCode，题面是用自己的话改写的，原题以 LeetCode 为准。
const RL = String.raw;
const LQ = (id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants });

const LC_GROUPS = [
{ id: 'lc-hash', title: '哈希表：用空间换时间', why: '实际业务题里最常用：遍历一遍，字典里记着“之前看过什么”。',
  method: { name: '哈希表题', steps: ['问自己：处理当前这个元素时，我想知道“之前有没有出现过什么”？', '那个“什么”就是字典的 key，value 存你需要的信息（下标、次数、总和）', '遍历时先查字典，再把当前元素写进去（顺序不能反）', '想一下重复元素、空输入'], template: 'seen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen:\n        return [seen[need], i]\n    seen[x] = i' },
  problems: [
LQ('lc1', '易', 'LC 1 两数之和',
'<p>给整数列表 <code>nums</code> 和目标 <code>target</code>，保证恰好有一对不同位置的数加起来等于 target。返回这两个下标，小的在前。</p>',
RL`def two_sum(nums, target):
    pass
`,
RL`check("基础", two_sum([2, 7, 11, 15], 9), [0, 1])
check("不在开头", two_sum([3, 2, 4], 6), [1, 2])
check("重复数字", two_sum([3, 3], 6), [0, 1])
check("负数", two_sum([-1, -2, -3, -4], -6), [1, 3])
`,
['暴力是两层循环，O(n²)。想想能不能一遍就搞定。', '走到 x 时，要找的是 target - x，它之前出现过吗？用字典记 数字→下标。', 'if need in seen: return [seen[need], i]'],
RL`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
`,
'先查再写，所以 [3, 3] 不会自己和自己配对。时间 O(n)，空间 O(n)。',
[['可能有多组答案，返回全部。', '字典的 value 换成下标列表。'], ['输入已经排好序，空间要 O(1)。', '双指针，左右往中间夹。']]),
LQ('lc49', '中', 'LC 49 字母异位词分组',
'<p>字母完全相同、顺序不同的单词算一组（异位词）。把单词分组，返回列表的列表。组内顺序、组间顺序不限。</p>',
RL`def group_anagrams(words):
    pass
`,
RL`out = group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
check("分组", sorted(sorted(g) for g in out), [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]])
check("空串", group_anagrams([""]), [[""]])
check("空列表", group_anagrams([]), [])
`,
['同一组的单词有什么共同点？', '把字母排序后，异位词会变成同一个字符串，拿它当 key。', 'key = "".join(sorted(w))'],
RL`def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())
`,
'“找一个能代表一组的 key”是哈希表分组题的核心。',
[['单词很长，排序太慢。', '用 26 个字母的计数元组当 key。'], ['判断两个单词是不是异位词（LC 242）。', 'Counter(a) == Counter(b)']]),
LQ('lc347', '中', 'LC 347 出现次数最多的 k 个元素',
'<p>返回出现次数最多的 k 个数字。次数相同时，数值小的优先。（原题保证答案唯一，这里加了这条规则方便检查。）</p>',
RL`def top_k_frequent(nums, k):
    pass
`,
RL`check("基础", top_k_frequent([1, 1, 1, 2, 2, 3], 2), [1, 2])
check("一个", top_k_frequent([1], 1), [1])
check("次数相同", top_k_frequent([4, 4, 5, 5, 6], 2), [4, 5])
check("负数", top_k_frequent([-1, -1, 2, 2, 2, 3], 1), [2])
`,
['先数每个数字出现几次，再按次数排。', 'collections.Counter 数次数；sorted 的 key 用 (-次数, 数值)。', 'counts = Counter(nums)\nranked = sorted(counts, key=lambda x: (-counts[x], x))'],
RL`from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)
    ranked = sorted(counts, key=lambda x: (-counts[x], x))
    return ranked[:k]
`,
'排序是 O(m log m)，m 是不同数字个数。要 O(n log k) 可以用 heapq.nlargest。',
[['返回出现最多的单词（LC 692）。', '平局按字母序，写法几乎一样。'], ['数据流里随时回答 Top K。', '字典加堆，或维护有序结构。']]),
LQ('lc560', '难', 'LC 560 和为 K 的子数组',
'<p>数一数有多少个<b>连续</b>子数组，它们的元素和等于 k。数组里可能有负数。</p>',
RL`def subarray_sum(nums, k):
    pass
`,
RL`check("基础", subarray_sum([1, 1, 1], 2), 2)
check("两个", subarray_sum([1, 2, 3], 3), 2)
check("负数", subarray_sum([1, -1, 0], 0), 3)
check("没有", subarray_sum([5], 3), 0)
check("空", subarray_sum([], 0), 0)
`,
['暴力是枚举所有区间，O(n²)。有负数，不能用滑动窗口。', '前缀和：prefix[j] - prefix[i] = k，就意味着 i 到 j 这段的和是 k。走到 j 时，要数“之前有几个前缀和等于 prefix[j] - k”。', 'counts = {0: 1}  # 空前缀\nrunning += x\nres += counts.get(running - k, 0)\ncounts[running] = counts.get(running, 0) + 1'],
RL`def subarray_sum(nums, k):
    counts = {0: 1}
    running = res = 0
    for x in nums:
        running += x
        res += counts.get(running - k, 0)
        counts[running] = counts.get(running, 0) + 1
    return res
`,
'初始 {0: 1} 代表“什么都没取”的空前缀，漏了它会少数从开头开始的区间。这题的思路和账本对账很像：用累计值互相抵消。',
[['返回和为 k 的最长子数组长度（LC 325）。', '字典存第一次出现的下标。'], ['0 和 1 个数相同的最长子数组（LC 525）。', '把 0 当成 -1，再套一次。']]),
]},
{ id: 'lc-window', title: '双指针和滑动窗口', why: '限流、可疑交易这类“最近一段时间”的题，本质都是它。',
  method: { name: '滑动窗口题', steps: ['窗口 = [left, right]，right 每次向右走一步', '加入 right 位置的元素，更新窗口里的统计', '窗口不合法就一直收缩 left，同时把统计减回去', '每走一步，看看要不要更新答案'], template: 'left = 0\nfor right, x in enumerate(a):\n    add(x)\n    while not valid():\n        remove(a[left]); left += 1\n    best = max(best, right - left + 1)' },
  problems: [
LQ('lc125', '易', 'LC 125 验证回文串',
'<p>只看字母和数字，忽略大小写，判断字符串是不是回文。空串算回文。</p>',
RL`def is_palindrome(s):
    pass
`,
RL`check("经典", is_palindrome("A man, a plan, a canal: Panama"), True)
check("不是", is_palindrome("race a car"), False)
check("只有符号", is_palindrome(" ,. "), True)
check("数字", is_palindrome("0P"), False)
`,
['先去掉不需要的字符，统一大小写。', '清理完就比较它和它反过来是不是相等。', 'cleaned = [c.lower() for c in s if c.isalnum()]'],
RL`def is_palindrome(s):
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]
`,
'要空间 O(1) 就用左右两个指针，各自跳过非字母数字，往中间走。',
[['最多删掉一个字符还能不能是回文（LC 680）。', '遇到不等时，试试跳过左或右。'], ['最长回文子串（LC 5）。', '从每个中心向两边扩。']]),
LQ('lc121', '易', 'LC 121 买卖股票的最佳时机',
'<p><code>prices[i]</code> 是第 i 天的价格。只能先买后卖一次，最多能赚多少？赚不到就返回 0。</p>',
RL`def max_profit(prices):
    pass
`,
RL`check("基础", max_profit([7, 1, 5, 3, 6, 4]), 5)
check("一直跌", max_profit([7, 6, 4, 3, 1]), 0)
check("一天", max_profit([5]), 0)
check("空", max_profit([]), 0)
`,
['如果你在今天卖出，最划算的是在“今天之前最低价”那天买。', '一边走一边记住到目前为止的最低价。', 'low = min(low, p)\nbest = max(best, p - low)'],
RL`def max_profit(prices):
    low = float("inf")
    best = 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best
`,
'一遍扫描 O(n)。“边走边维护最小值”是很多题的基本动作。',
[['可以买卖任意多次（LC 122）。', '每段上涨都累加。'], ['卖出要交固定手续费。', '加一个“手里有 / 没有股票”的状态。']]),
LQ('lc3', '中', 'LC 3 无重复字符的最长子串',
'<p>返回字符串中，不含重复字符的最长<b>连续</b>子串的长度。</p>',
RL`def longest_unique(s):
    pass
`,
RL`check("基础", longest_unique("abcabcbb"), 3)
check("全一样", longest_unique("bbbbb"), 1)
check("中间", longest_unique("pwwkew"), 3)
check("空", longest_unique(""), 0)
check("回头", longest_unique("abba"), 2)
`,
['窗口里不能有重复字符。right 走进来一个已经在窗口里的字符，就要收缩 left。', '用字典记每个字符上次出现的下标，left 直接跳到它后面。', 'if c in last and last[c] >= left:\n    left = last[c] + 1'],
RL`def longest_unique(s):
    last = {}
    left = best = 0
    for right, c in enumerate(s):
        if c in last and last[c] >= left:
            left = last[c] + 1
        last[c] = right
        best = max(best, right - left + 1)
    return best
`,
'"abba" 是陷阱：最后的 a 上次出现在 left 前面，那个位置已经不在窗口里了，所以要判断 last[c] >= left。',
[['至多包含 k 种字符的最长子串（LC 340）。', '字典记次数，种类超过 k 就收缩。'], ['最小覆盖子串（LC 76）。', '统计“还缺几个”，满足后尽量收缩。']]),
LQ('lc209', '中', 'LC 209 长度最小的子数组',
'<p>数组里都是正整数。找长度最短的连续子数组，使它的和 ≥ target。返回长度，没有就返回 0。</p>',
RL`def min_subarray_len(target, nums):
    pass
`,
RL`check("基础", min_subarray_len(7, [2, 3, 1, 2, 4, 3]), 2)
check("整个数组", min_subarray_len(11, [1, 1, 1, 1, 1, 1, 1, 1]), 0)
check("一个就够", min_subarray_len(4, [1, 4, 4]), 1)
check("刚好全部", min_subarray_len(6, [1, 2, 3]), 3)
`,
['全是正数，窗口越大和越大，所以能用滑动窗口。', 'right 加入元素；只要和够了，就记录长度并收缩 left。', 'while total >= target:\n    best = min(best, right - left + 1)\n    total -= nums[left]; left += 1'],
RL`def min_subarray_len(target, nums):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best
`,
'和 LC 560 对比：这题全是正数才能收缩窗口；有负数就得用前缀和 + 字典。',
[['数组里有负数。', '滑动窗口失效，改用前缀和 + 单调队列。'], ['按金额算的窗口：最近 60 秒内交易总额。', '就是第 8 章的可疑交易题。']]),
]},
{ id: 'lc-stack', title: '栈和队列', why: '括号匹配、撤销、“找下一个更大”都靠栈。',
  method: { name: '栈题', steps: ['想：处理当前元素时，我要回头看“最近的一个未解决的”吗？是就用栈', '栈里存什么？下标比值更通用（能算距离）', '遇到能“解决”栈顶的元素，就一直弹栈', '循环结束后栈里剩的是没被解决的'], template: 'stack = []\nfor i, x in enumerate(a):\n    while stack and cond(a[stack[-1]], x):\n        j = stack.pop()\n        res[j] = i - j\n    stack.append(i)' },
  problems: [
LQ('lc20', '易', 'LC 20 有效的括号',
'<p>字符串只含 <code>()[]{}</code>。判断括号是否正确配对并正确嵌套。</p>',
RL`def is_valid(s):
    pass
`,
RL`check("基础", is_valid("()"), True)
check("三种", is_valid("()[]{}"), True)
check("交叉", is_valid("(]"), False)
check("嵌套", is_valid("{[()]}"), True)
check("乱序", is_valid("([)]"), False)
check("多一个开", is_valid("(("), False)
check("多一个关", is_valid("())"), False)
check("空", is_valid(""), True)
`,
['最后打开的括号，必须最先关闭。这是什么数据结构的特点？', '遇到开括号入栈；遇到关括号，看栈顶是不是对应的开括号。', 'pairs = {")": "(", "]": "[", "}": "{"}'],
RL`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            stack.append(c)
    return not stack
`,
'结束后栈必须是空的，否则有没关的括号。先判断“栈是不是空”再 pop，不然会报错。',
[['返回最少要加几个括号才合法（LC 921）。', '记录“还没配对的左括号数”。'], ['最长有效括号长度（LC 32）。', '栈里存下标。']]),
LQ('lc155', '中', 'LC 155 最小栈',
'<p>实现 <code>MinStack</code>：<code>push(x)</code>、<code>pop()</code>、<code>top()</code>、<code>get_min()</code>，四个操作都要 O(1)。</p>',
RL`class MinStack:
    pass
`,
RL`s = MinStack()
s.push(3); s.push(5); s.push(2)
check("最小", s.get_min(), 2)
check("栈顶", s.top(), 2)
s.pop()
check("弹出后最小", s.get_min(), 3)
check("弹出后栈顶", s.top(), 5)
s.push(3)
s.pop(); s.pop()
check("还剩", s.top(), 3)
check("最小还是", s.get_min(), 3)
`,
['每次都扫一遍找最小是 O(n)。想想：栈在某一刻的“最小值”会随着弹出变化吗？', '让每个位置都记着“到这里为止的最小值”。可以用两个栈，或者栈里存 (值, 当时最小值)。', 'self.items.append((x, min(x, 当前最小)))'],
RL`class MinStack:
    def __init__(self):
        self.items = []          # (值, 到这一层为止的最小值)

    def push(self, x):
        low = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, low))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def get_min(self):
        return self.items[-1][1]
`,
'每一层带着自己的“历史最小值”，弹掉那一层，最小值自动回到上一层的。',
[['再加一个 get_max。', '元组里多存一个最大值。'], ['用 O(1) 额外空间。', '存和最小值的差，更巧但难读，面试一般不用。']]),
LQ('lc739', '中', 'LC 739 每日温度',
'<p>给每天的温度列表，返回一个同样长的列表：第 i 天要再等几天才会遇到更高的温度，等不到填 0。</p>',
RL`def daily_temperatures(temps):
    pass
`,
RL`check("基础", daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0])
check("递增", daily_temperatures([30, 40, 50, 60]), [1, 1, 1, 0])
check("递减", daily_temperatures([60, 50, 40]), [0, 0, 0])
check("相同", daily_temperatures([50, 50]), [0, 0])
check("空", daily_temperatures([]), [])
`,
['暴力是每天往后找，O(n²)。想想：哪些天“还在等一个更高温度”？', '用栈存“还没等到更暖的那天”的下标。来了更高的温度，就把栈顶的这些天都解决掉。', 'while stack and temps[stack[-1]] < t:\n    j = stack.pop()\n    res[j] = i - j'],
RL`def daily_temperatures(temps):
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res
`,
'叫“单调栈”：栈里的温度从底到顶是不升的。每个下标最多进出一次，所以是 O(n)。',
[['找每个数右边第一个更大的数（LC 496/503）。', '同样的栈，存值而不是距离。'], ['柱状图中最大的矩形（LC 84）。', '栈里放升序的柱子。']]),
]},
{ id: 'lc-interval', title: '区间和排序', why: '账期、会议室、故障时间段，第 4 章合并区间的延伸。',
  method: { name: '区间题', steps: ['几乎总是先排序（按开始时间）', '再扫一遍，只和“上一段 / 最早结束的那段”比较', '重叠的条件：新的开始 < 旧的结束（首尾相接算不算要问清楚）'], template: 'for s, e in sorted(intervals):\n    if out and s <= out[-1][1]:\n        out[-1][1] = max(out[-1][1], e)\n    else:\n        out.append([s, e])' },
  problems: [
LQ('lc252', '易', 'LC 252 会议室',
'<p>给一堆会议的 <code>(开始, 结束)</code>，判断一个人能否全部参加（不能有时间重叠；一个结束时间等于另一个开始时间不算重叠）。</p>',
RL`def can_attend(meetings):
    pass
`,
RL`check("重叠", can_attend([(0, 30), (5, 10), (15, 20)]), False)
check("可以", can_attend([(7, 10), (2, 4)]), True)
check("首尾相接", can_attend([(1, 2), (2, 3)]), True)
check("空", can_attend([]), True)
`,
['不排序的话要两两比较。排序之后，只需要比较相邻的两场。', '按开始时间排序，每场的开始必须 ≥ 上一场的结束。', 'for prev, cur in zip(ms, ms[1:]):'],
RL`def can_attend(meetings):
    ms = sorted(meetings)
    for prev, cur in zip(ms, ms[1:]):
        if cur[0] < prev[1]:
            return False
    return True
`,
'zip(ms, ms[1:]) 是“看相邻两项”的惯用写法。',
[['返回所有重叠的会议对。', '内层再往后扫到开始 ≥ 结束为止。'], ['插入一个新区间并合并（LC 57）。', '分三段：前面不碰、中间合并、后面不碰。']]),
LQ('lc253', '难', 'LC 253 会议室 II',
'<p>给一堆会议，最少需要多少个会议室？一场的结束时间等于另一场的开始时间时，房间可以接着用。</p>',
RL`def min_rooms(meetings):
    pass
`,
RL`check("基础", min_rooms([(0, 30), (5, 10), (15, 20)]), 2)
check("不重叠", min_rooms([(7, 10), (2, 4)]), 1)
check("同时", min_rooms([(1, 5), (1, 5), (1, 5)]), 3)
check("首尾相接", min_rooms([(1, 2), (2, 3), (3, 4)]), 1)
check("空", min_rooms([]), 0)
`,
['其实在问：同一时刻最多有几场会议在进行。', '把开始时间和结束时间分别排序，像扫描线一样往前走：遇到开始 +1，遇到结束 -1。', '开始和结束同一时刻时，先处理结束（房间腾出来再用）。'],
RL`def min_rooms(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = best = 0
    j = 0
    for s in starts:
        while ends[j] <= s:
            j += 1
            rooms -= 1
        rooms += 1
        best = max(best, rooms)
    return best
`,
'也可以用最小堆存“各个房间的结束时间”。这一题和“同时在线人数”“并发请求峰值”是同一类。',
[['返回每场会议分到的房间号。', '用堆，同时存房间号。'], ['并发请求峰值是多少（日志里的开始和结束）。', '把事件拆成 (时间, ±1)，排序累加。']]),
]},
{ id: 'lc-design', title: '设计类题', why: 'Stripe 的“分关”题常出这种：先实现基本功能，再加规则。',
  method: { name: '设计题', steps: ['先问清接口：方法名、参数、返回什么、出错怎么办', '想清楚要记住什么，选好数据结构', '写最简单的一版，跑通例子', '再考虑容量、过期、并发'], template: 'class X:\n    def __init__(self, ...):\n        self.store = {}   # 或 OrderedDict / deque\n    def op(self, ...): ...' },
  problems: [
LQ('lc362', '中', 'LC 362 点击计数器',
'<p>实现 <code>HitCounter</code>：<code>hit(t)</code> 记录时间 t 秒有一次点击；<code>count(t)</code> 返回最近 300 秒内（满足 <code>t - 点击时间 &lt; 300</code>）的点击数。时间不会倒退。</p>',
RL`class HitCounter:
    pass
`,
RL`h = HitCounter()
h.hit(1); h.hit(2); h.hit(3)
check("三次", h.count(4), 3)
h.hit(300)
check("四次", h.count(300), 4)
check("第一次过期", h.count(301), 3)
check("全过期", h.count(1000), 0)
h.hit(1000); h.hit(1000)
check("同一秒多次", h.count(1000), 2)
`,
['这就是第 8 章的限流窗口。', '用 deque 存时间戳，count 时先扔掉过期的。', 'while q and t - q[0] >= 300: q.popleft()'],
RL`from collections import deque

class HitCounter:
    def __init__(self):
        self.q = deque()

    def hit(self, t):
        self.q.append(t)

    def count(self, t):
        while self.q and t - self.q[0] >= 300:
            self.q.popleft()
        return len(self.q)
`,
'点击很密集时，可以存 (秒, 次数) 对来压缩。',
[['每个用户一个计数器。', 'defaultdict(deque)'], ['每秒几十万次点击，内存放不下。', '按秒分桶，用 300 个桶的环形数组。']]),
LQ('lc146', '难', 'LC 146 LRU 缓存',
'<p>实现 <code>LRU(capacity)</code>：<code>get(key)</code> 返回值，不存在返回 -1，并把它标为“最近用过”；<code>put(key, value)</code> 写入或更新，容量满了就淘汰“最久没用”的那个。两个操作都要 O(1)。</p>',
RL`class LRU:
    pass
`,
RL`c = LRU(2)
c.put(1, 1); c.put(2, 2)
check("命中", c.get(1), 1)
c.put(3, 3)
check("2 被淘汰", c.get(2), -1)
c.put(4, 4)
check("1 被淘汰", c.get(1), -1)
check("3 还在", c.get(3), 3)
check("4 还在", c.get(4), 4)
c.put(4, 40)
check("更新", c.get(4), 40)
`,
['要同时做到“按 key 查”和“按使用顺序排”。', 'collections.OrderedDict 就是为此而生：move_to_end(key) 标为最新，popitem(last=False) 弹出最旧。', 'self.d.move_to_end(key)'],
RL`from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.cap = capacity
        self.d = OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]

    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)
`,
'面试官可能要你不用 OrderedDict，那就是“字典 + 双向链表”：字典指向链表节点，链表头尾放最旧最新。先写这个简单版，再说你知道底层是怎么回事。',
[['每个条目 60 秒后过期（TTL）。', '多存一个时间戳，读的时候检查。'], ['LFU 缓存（LC 460）。', '按使用次数分桶。']]),
]},
{ id: 'lc-graph', title: '搜索、二分和动态规划', why: '遇到不熟悉的题型就先想这三个。Stripe 里相对少见，但值得会一道。',
  method: { name: '搜索 / DP 题', steps: ['网格或图：DFS / BFS，用 visited 集合防止重复走', '有序数组找东西：二分，写清楚区间是开还是闭', '“最少”“最多”“有几种”：想想能不能由更小的子问题推出来（DP）', 'DP 先写出“dp[i] 代表什么”，再写转移，再想初始值'], template: 'def dfs(r, c):\n    if out_of_bounds or grid[r][c] != "1": return\n    grid[r][c] = "0"\n    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        dfs(r+dr, c+dc)' },
  problems: [
LQ('lc704', '易', 'LC 704 二分查找',
'<p>在升序且无重复的列表里找 target，返回下标，找不到返回 -1。要 O(log n)。</p>',
RL`def search(nums, target):
    pass
`,
RL`check("找到", search([-1, 0, 3, 5, 9, 12], 9), 4)
check("找不到", search([-1, 0, 3, 5, 9, 12], 2), -1)
check("一个", search([5], 5), 0)
check("开头", search([1, 2, 3], 1), 0)
check("结尾", search([1, 2, 3], 3), 2)
check("空", search([], 1), -1)
`,
['每次看中间那个，就能扔掉一半。', 'lo、hi 是都包含的闭区间，循环条件 lo <= hi。', 'mid = (lo + hi) // 2\nif nums[mid] < target: lo = mid + 1\nelse: hi = mid - 1'],
RL`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
'二分最容易错在边界。选定“闭区间”就坚持写 lo <= hi、mid ± 1。Python 里实际工作中直接用 bisect 模块。',
[['找第一个 ≥ target 的位置。', 'bisect_left 或把等于的情况归到 hi 一边。'], ['旋转过的有序数组（LC 33）。', '先判断哪一半是有序的。']]),
LQ('lc70', '易', 'LC 70 爬楼梯',
'<p>一次可以爬 1 或 2 级。爬到第 n 级有多少种不同的走法？</p>',
RL`def climb(n):
    pass
`,
RL`check("1", climb(1), 1)
check("2", climb(2), 2)
check("3", climb(3), 3)
check("5", climb(5), 8)
check("30", climb(30), 1346269)
`,
['最后一步要么是 1 级，要么是 2 级。', 'ways(n) = ways(n-1) + ways(n-2)，这就是斐波那契。', '用两个变量滚动，不用存整个数组。'],
RL`def climb(n):
    a, b = 1, 1           # 走到第 0 级、第 1 级的方法数
    for _ in range(n - 1):
        a, b = b, a + b
    return b
`,
'这是最简单的 DP：当前的答案只依赖前两个。关键是先说清“dp[i] 代表走到第 i 级的方法数”。',
[['一次可以走 1、2、3 级。', '加到三项。'], ['有些台阶坏了不能踩。', '坏台阶的方法数直接设成 0。']]),
LQ('lc322', '中', 'LC 322 零钱兑换',
'<p>给几种面额的硬币（每种数量不限）和一个金额 amount。最少要几枚硬币凑出来？凑不出来返回 -1。金额 0 需要 0 枚。</p>',
RL`def coin_change(coins, amount):
    pass
`,
RL`check("基础", coin_change([1, 2, 5], 11), 3)
check("凑不出", coin_change([2], 3), -1)
check("零", coin_change([1], 0), 0)
check("贪心会错", coin_change([1, 3, 4], 6), 2)
check("大面额", coin_change([186, 419, 83, 408], 6249), 20)
`,
['先别急着用大面额的，[1,3,4] 凑 6，贪心得 4+1+1 三枚，最优是 3+3 两枚。', 'dp[a] = 凑出金额 a 最少的硬币数。dp[a] = min(dp[a - c] + 1)，c 取每种面额。', 'dp = [0] + [inf] * amount'],
RL`def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1
`,
'时间 O(金额 × 面额数)。支付系统里的“找零”“拆分金额”就是这类问题，说出贪心为什么不行会加分。',
[['有多少种凑法（LC 518）。', '外层循环硬币，内层循环金额。'], ['最多能用 k 枚硬币。', 'dp 多一个维度。']]),
LQ('lc200', '中', 'LC 200 岛屿数量',
'<p>网格里 <code>"1"</code> 是陆地，<code>"0"</code> 是水。上下左右相连的陆地算一个岛。数一数有几个岛。输入是字符串列表，比如 <code>["110", "001"]</code>。</p>',
RL`def num_islands(grid):
    pass
`,
RL`check("基础", num_islands(["11000", "11000", "00100", "00011"]), 3)
check("一个", num_islands(["111", "010", "111"]), 1)
check("斜着不算连", num_islands(["10", "01"]), 2)
check("全水", num_islands(["000"]), 0)
check("空", num_islands([]), 0)
`,
['扫描每个格子，遇到没访问过的陆地，岛屿数 +1，然后把整座岛“淹掉”。', '淹岛可以用 DFS 或 BFS：把访问过的格子放进 seen 集合。', '用栈代替递归，避免岛很大时递归太深。'],
RL`def num_islands(grid):
    seen = set()
    rows = len(grid)
    cols = len(grid[0]) if grid else 0
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in seen:
                count += 1
                seen.add((r, c))
                stack = [(r, c)]
                while stack:
                    cr, cc = stack.pop()
                    for nr, nc in ((cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1)):
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1" and (nr, nc) not in seen:
                            seen.add((nr, nc))
                            stack.append((nr, nc))
    return count
`,
'每个格子最多进出一次，O(行 × 列)。“边界检查 + 没去过”这两个条件几乎所有网格题都要写。',
[['返回最大岛的面积（LC 695）。', '每座岛里数一数格子。'], ['可以斜着连（八个方向）。', '方向列表加到 8 个。']]),
]},
];

if (typeof module !== 'undefined') module.exports = { LC_GROUPS };
