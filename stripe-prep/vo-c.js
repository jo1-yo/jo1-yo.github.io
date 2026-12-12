(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};
globalThis.VO_PROBS['vo-c'] = [
VQ('vc5', '易', 'Render a Task Tree from CSV Rows',
R`<p>有一批任务，每行是一个字符串 <code>"id,parent_id,title"</code>。<code>parent_id</code> 为空表示这是根任务（最顶层）。写 <code>render_tasks(rows)</code>，把它们渲染成缩进的树，返回字符串列表。</p>
<ul>
<li>每个任务一行：<code>"- "</code> 加标题；每深一层前面多 2 个空格。</li>
<li>同一层的兄弟按 id 从小到大排（id 是整数，按数字比较，2 排在 10 前面）。</li>
<li>父节点不存在的行，当作根任务处理。</li>
<li>标题里可能有逗号，只有前两个逗号是分隔符。</li>
</ul>
<p>例子：<code>["1,,Plan","2,1,Design","3,1,Build","4,3,Backend","5,,Ship"]</code> 返回<br>
<code>["- Plan", "  - Design", "  - Build", "    - Backend", "- Ship"]</code></p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def render_tasks(rows):
    pass
`,
R`check("基础", render_tasks(["1,,Plan","2,1,Design","3,1,Build","4,3,Backend","5,,Ship"]), ["- Plan", "  - Design", "  - Build", "    - Backend", "- Ship"])
check("输入乱序", render_tasks(["3,1,Build","1,,Plan","2,1,Design"]), ["- Plan", "  - Design", "  - Build"])
check("数字排序", render_tasks(["10,,Ten","2,,Two"]), ["- Two", "- Ten"])
check("孤儿当根", render_tasks(["5,99,Lost","1,,Root"]), ["- Root", "- Lost"])
check("标题有逗号", render_tasks(["1,,Buy milk, eggs"]), ["- Buy milk, eggs"])
check("空", render_tasks([]), [])
check("三层", render_tasks(["1,,A","2,1,B","3,2,C"]), ["- A", "  - B", "    - C"])
`,
['每个任务都要知道“它的孩子们是谁”。先想想怎么存这个关系。', '用字典 children：key 是父 id，value 是孩子 id 的列表（按 id 升序放进去）。根任务的父用 None 表示。然后从 None 开始往下走。', 'def show(parent, depth): for tid in children.get(parent, []): lines.append("  " * depth + "- " + titles[tid]); show(tid, depth + 1)'],
R`def render_tasks(rows):
    parents = {}
    titles = {}
    for row in rows:
        id_text, parent_text, title = row.split(",", 2)
        tid = int(id_text)
        titles[tid] = title
        parents[tid] = int(parent_text) if parent_text else None
    children = {}
    for tid in sorted(titles):
        p = parents[tid]
        if p is None or p not in titles or p == tid:
            p = None
        children.setdefault(p, []).append(tid)
    lines = []
    def show(parent, depth):
        for tid in children.get(parent, []):
            lines.append("  " * depth + "- " + titles[tid])
            show(tid, depth + 1)
    show(None, 0)
    return lines
`,
'先建“父 -> 孩子们”的字典，再用递归从根往下打印，depth 控制缩进。遍历 sorted(titles) 保证兄弟按 id 升序。边界：父不存在、父是自己都当根。时间 O(n log n)（排序）。',
[['输出带 id，例如 "- [3] Build"。', '拼字符串时多加 str(tid)。'], ['行尾加 "(done)" 标记完成的任务。', '多一个 done 集合，在 lines.append 时判断。']]),

VQ('vc7', '易', 'Time-Travel Key-Value Store with Deletions',
R`<p>写一个类 <code>TimeKV</code>，是一个“可以回到过去查询”的键值存储：</p>
<ul>
<li><code>put(key, value, t)</code>：在时刻 t 把 key 设为 value。</li>
<li><code>delete(key, t)</code>：在时刻 t 删除 key。</li>
<li><code>get(key, t)</code>：返回时刻 t（<b>含 t 本身</b>）这个 key 的值；key 不存在、还没写入、或者那时已被删除，返回 <code>None</code>。</li>
</ul>
<p>同一个 key 的时间戳严格递增（后来的操作时间更大），不同 key 之间不保证。删除之后可以再次 put。</p>
<p>例子：put("a",1,10)，put("a",2,20)，delete("a",30)。则 get("a",15)=1，get("a",20)=2，get("a",30)=None，get("a",5)=None。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`class TimeKV:
    def __init__(self):
        pass

    def put(self, key, value, t):
        pass

    def delete(self, key, t):
        pass

    def get(self, key, t):
        pass
`,
R`kv = TimeKV()
kv.put("a", 1, 10)
kv.put("a", 2, 20)
check("t 之前", kv.get("a", 5), None)
check("正好 t（含）", kv.get("a", 10), 1)
check("两次写之间", kv.get("a", 15), 1)
check("第二次写", kv.get("a", 20), 2)
check("很久以后", kv.get("a", 100), 2)
kv.delete("a", 30)
check("删除前一刻", kv.get("a", 29), 2)
check("删除那一刻", kv.get("a", 30), None)
kv.put("a", "z", 40)
check("删除后再写", kv.get("a", 35), None)
check("再写之后", kv.get("a", 40), "z")
check("回到过去仍然有效", kv.get("a", 12), 1)
check("没见过的 key", kv.get("nope", 10), None)
kv.put("n", 0, 1)
check("值是 0 不能当没有", kv.get("n", 1), 0)
`,
['每个 key 有一串“时间 -> 值”的历史。查询 t 就是在历史里找“不晚于 t 的最后一条”。', '每个 key 存两个列表：times 和 values（时间递增，所以 times 天然有序）。用 bisect.bisect_right(times, t) 找位置，减 1 就是那一条。删除就存一个特殊标记。', 'i = bisect.bisect_right(self.times[key], t); if i == 0: return None; value = self.values[key][i - 1]; if value is self.gone: return None'],
R`import bisect

class TimeKV:
    def __init__(self):
        self.times = {}
        self.values = {}
        self.gone = object()

    def put(self, key, value, t):
        self.times.setdefault(key, []).append(t)
        self.values.setdefault(key, []).append(value)

    def delete(self, key, t):
        self.put(key, self.gone, t)

    def get(self, key, t):
        if key not in self.times:
            return None
        i = bisect.bisect_right(self.times[key], t)
        if i == 0:
            return None
        value = self.values[key][i - 1]
        if value is self.gone:
            return None
        return value
`,
'时间递增所以 times 一直有序，可以二分：get 是 O(log n)，put/delete 是 O(1)。bisect_right 保证 t 正好等于某次写入时也包含它。删除用 object() 做标记，不会和任何真实的值混淆（包括 0、None、空字符串）。',
[['get(key, t) 只要“在 [t1, t2] 之间被改过几次”。', '用两次 bisect 相减。'], ['同一个 key 的时间戳不保证递增（乱序写入）。', '用 bisect.insort 插入，保持有序。']]),

VQ('vc11', '易', 'Time Slots from Weekly Working Hours',
R`<p>一个人每周有固定的工作时间，已经有一些预约。写 <code>free_slots(working_hours, booked, date_str)</code>，列出某一天所有还能预约的 30 分钟时间片的<b>起点</b>。</p>
<ul>
<li><code>working_hours</code>：字典，key 是星期几（0=周一 … 6=周日），value 是时间段列表，例如 <code>{0: [("09:00","12:00"),("13:00","17:00")]}</code>。没写的星期就是不上班。</li>
<li><code>booked</code>：已有预约列表，每个是 <code>(日期, "HH:MM", "HH:MM")</code>，比如 <code>("2024-06-03", "09:30", "10:30")</code>。</li>
<li><code>date_str</code>：<code>"YYYY-MM-DD"</code>。用 <code>datetime.date.fromisoformat(date_str).weekday()</code> 得到星期几。</li>
<li>时间片从每个时间段的开头开始，每 30 分钟一片；一片必须完整落在时间段里（9:00-10:15 只有 09:00、09:30 两片）。</li>
<li>只要和某个已有预约有重叠，这一片就不能用；首尾刚好相接（10:30 结束的预约和 10:30 开始的时间片）不算重叠。只看日期相同的预约。</li>
</ul>
<p>返回起点字符串列表，按时间从早到晚，如 <code>["09:00","09:30",...]</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import datetime

def free_slots(working_hours, booked, date_str):
    pass
`,
R`wh = {0: [("09:00", "12:00"), ("13:00", "17:00")], 1: [("10:00", "11:00")]}
full_monday = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"]
check("周一全空", free_slots(wh, [], "2024-06-03"), full_monday)
check("周二", free_slots(wh, [], "2024-06-04"), ["10:00", "10:30"])
check("周日不上班", free_slots(wh, [], "2024-06-09"), [])
check("一个预约", free_slots(wh, [("2024-06-03", "09:30", "10:30")], "2024-06-03"), ["09:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"])
check("预约不对齐", free_slots(wh, [("2024-06-03", "09:45", "10:15")], "2024-06-03")[:4], ["09:00", "10:30", "11:00", "11:30"])
check("别的日期的预约不影响", free_slots(wh, [("2024-06-10", "09:00", "17:00")], "2024-06-03"), full_monday)
check("时间段不是 30 分钟整数倍", free_slots({0: [("09:00", "10:15")]}, [], "2024-06-03"), ["09:00", "09:30", "10:00"][:2])
check("整天被订满", free_slots(wh, [("2024-06-04", "10:00", "11:00")], "2024-06-04"), [])
`,
['先把 "09:30" 这种字符串变成“从 0 点起的分钟数”，这样比大小、加 30 都是普通数学。', '步骤：算出星期几 -> 取当天的时间段 -> 每段里 m 从开头开始每次加 30，要求 m + 30 不超过结尾 -> 检查和当天每个预约是否重叠 -> 把分钟数变回 "HH:MM"。', '重叠判断：预约开始 < 片段结束 并且 片段开始 < 预约结束。 f"{m // 60:02d}:{m % 60:02d}" 能把分钟变回文字。'],
R`import datetime

def to_minutes(text):
    hour, minute = text.split(":")
    return int(hour) * 60 + int(minute)

def free_slots(working_hours, booked, date_str):
    weekday = datetime.date.fromisoformat(date_str).weekday()
    busy = []
    for day, start, end in booked:
        if day == date_str:
            busy.append((to_minutes(start), to_minutes(end)))
    result = []
    for start, end in working_hours.get(weekday, []):
        m = to_minutes(start)
        while m + 30 <= to_minutes(end):
            clash = False
            for b_start, b_end in busy:
                if b_start < m + 30 and m < b_end:
                    clash = True
            if not clash:
                result.append(f"{m // 60:02d}:{m % 60:02d}")
            m += 30
    return result
`,
'把时间都换成分钟数，之后全是整数运算。两段 [a,b) 和 [c,d) 重叠当且仅当 a < d 且 c < b，首尾相接不算。时间复杂度 O(时间片数 x 预约数)，面试规模足够。',
[['时间片长度作为参数 minutes。', '把 30 换成变量，注意 m + minutes。'], ['返回“空闲时间段”而不是 30 分钟片（合并相邻的空闲片）。', '先求出所有空闲片，再把相邻的连成一段。']]),

VQ('vc6', '中', 'RBAC Role Resolver',
R`<p>做一个角色权限（RBAC）小工具。角色可以继承：如果 <code>admin</code> 的 parent 是 <code>editor</code>，那 admin 拥有 editor 的全部权限，也就是说<b>拥有 admin 的人同时也拥有 editor 这个角色</b>（继续往上传递：editor 的 parent 是 viewer，则 viewer 也拥有）。</p>
<p>写类 <code>RoleResolver(parents, assignments)</code>：</p>
<ul>
<li><code>parents</code>：字典，<code>{角色: [它的 parent 角色, ...]}</code>，例如 <code>{"admin": ["editor"], "editor": ["viewer"]}</code>。没出现的角色没有 parent。</li>
<li><code>assignments</code>：列表，每个是 <code>(用户, 账户, 角色)</code>，表示用户在这个账户上被直接授予这个角色。</li>
</ul>
<p><b>第 1 问</b> <code>user_roles(user)</code>：返回该用户所有角色（跨所有账户，含继承来的），去重，排序后的列表。没有则 <code>[]</code>。</p>
<p><b>第 2 问</b> <code>users_for_account(account, role=None)</code>：返回在该账户上拥有（含继承）<code>role</code> 的用户，排序列表。<code>role</code> 为 None 时，返回在该账户上有任何角色的所有用户。</p>
<p><b>注意</b>：继承关系里可能有环（a 的 parent 是 b，b 的 parent 是 a），不能无限递归。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`class RoleResolver:
    def __init__(self, parents, assignments):
        pass

    def user_roles(self, user):
        pass

    def users_for_account(self, account, role=None):
        pass
`,
R`parents = {"admin": ["editor"], "editor": ["viewer"], "billing": ["viewer"]}
assignments = [("alice", "acme", "admin"), ("bob", "acme", "viewer"), ("bob", "zed", "billing"), ("carol", "zed", "editor")]
rr = RoleResolver(parents, assignments)
check("含继承", rr.user_roles("alice"), ["admin", "editor", "viewer"])
check("跨账户合并", rr.user_roles("bob"), ["billing", "viewer"])
check("没有的用户", rr.user_roles("dave"), [])
check("账户+角色（继承）", rr.users_for_account("acme", "viewer"), ["alice", "bob"])
check("账户+角色（只有 alice）", rr.users_for_account("acme", "editor"), ["alice"])
check("role 为 None", rr.users_for_account("acme"), ["alice", "bob"])
check("另一个账户", rr.users_for_account("zed", "viewer"), ["bob", "carol"])
check("没有的账户", rr.users_for_account("nope"), [])
cyc = RoleResolver({"a": ["b"], "b": ["a"]}, [("u", "x", "a")])
check("环不卡死", cyc.user_roles("u"), ["a", "b"])
check("环里查角色", cyc.users_for_account("x", "b"), ["u"])
`,
['“拥有 admin 就拥有 editor 和 viewer”：你需要一个小工具，给一个角色，找出它和它往上的所有角色。', '写一个 expand(role)：用一个 found 集合记录已经见过的角色，用 todo 列表当待办。弹出一个角色，见过就跳过（这样环不会死循环），没见过就加入 found 并把它的 parents 放进 todo。', 'while todo: r = todo.pop(); if r in found: continue; found.add(r); todo.extend(self.parents.get(r, []))'],
R`class RoleResolver:
    def __init__(self, parents, assignments):
        self.parents = parents
        self.assignments = assignments

    def expand(self, role):
        found = set()
        todo = [role]
        while todo:
            r = todo.pop()
            if r in found:
                continue
            found.add(r)
            todo.extend(self.parents.get(r, []))
        return found

    def user_roles(self, user):
        result = set()
        for u, account, role in self.assignments:
            if u == user:
                result |= self.expand(role)
        return sorted(result)

    def users_for_account(self, account, role=None):
        users = set()
        for u, acc, r in self.assignments:
            if acc != account:
                continue
            if role is None or role in self.expand(r):
                users.add(u)
        return sorted(users)
`,
'继承就是图上的“能走到哪些点”，用 found 集合记录走过的点，所以有环也不会死循环。每次查询最坏 O(授权数 x 角色数)，面试规模足够；数据很大时可以缓存 expand 的结果。',
[['要求反过来：某个角色“被哪些角色继承”。', '把 parents 反向建图，再从目标往下 expand。'], ['权限（permission）也要继承：角色带一组权限，查用户有哪些权限。', 'expand 之后把每个角色的权限集合合并。']]),

VQ('vc10', '中', 'HTTP Accept-Language Matching',
R`<p>浏览器会发一个 <code>Accept-Language</code> 头，告诉服务器它想要的语言和偏好程度，例如 <code>"fr-CA,fr;q=0.8,en;q=0.5,*;q=0.1"</code>。写 <code>accept_language(header, supported)</code>，返回服务器支持的、能满足客户端的语言列表，按客户端偏好排序。</p>
<ul>
<li>头用逗号分隔成多项，每项是 <code>语言</code> 或 <code>语言;q=数字</code>。没写 q 的默认为 1。项两边可能有空格。</li>
<li>按 q 从高到低处理；q 一样时保持头里原来的先后顺序。q 等于 0 表示“不要”，直接忽略这一项。</li>
<li>对每一项，先找<b>完全相等</b>的支持语言；再找<b>前缀</b>匹配：客户端 <code>fr</code> 匹配支持的 <code>fr-CA</code>、<code>fr-FR</code>；客户端 <code>fr-CA</code> 也匹配支持的 <code>fr</code>（连字符前面要完全一样，<code>f</code> 不匹配 <code>fr</code>）。</li>
<li><code>*</code> 是通配：匹配所有还没出现的支持语言（按 supported 里的顺序）。</li>
<li>比较时不区分大小写，但返回的是 supported 里原来的写法。结果不重复。同一项匹配到多个时，按 supported 里的顺序。</li>
</ul>
<p>例子：header 为 <code>"fr-CA,fr;q=0.8,en;q=0.5,*;q=0.1"</code>，supported 为 <code>["en","fr","de"]</code>，返回 <code>["fr","en","de"]</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def accept_language(header, supported):
    pass
`,
R`check("例子", accept_language("fr-CA,fr;q=0.8,en;q=0.5,*;q=0.1", ["en", "fr", "de"]), ["fr", "en", "de"])
check("客户端是前缀", accept_language("fr", ["fr-CA", "fr-FR", "en"]), ["fr-CA", "fr-FR"])
check("支持的是前缀", accept_language("fr-FR,en;q=0.9", ["fr-CA", "fr", "en"]), ["fr", "en"])
check("按 q 排序", accept_language("en;q=0.5,de;q=0.9", ["en", "de"]), ["de", "en"])
check("q 一样保持顺序", accept_language("en,de", ["de", "en"]), ["en", "de"])
check("q=0 忽略", accept_language("en,de;q=0", ["en", "de"]), ["en"])
check("不区分大小写", accept_language("EN-us", ["en-US"]), ["en-US"])
check("空头", accept_language("", ["en"]), [])
check("没有匹配", accept_language("ja", ["en", "fr"]), [])
check("完全相等优先", accept_language("fr", ["fr-CA", "fr"]), ["fr", "fr-CA"])
check("空格", accept_language(" en ; q=0.5 , de ", ["en", "de"]), ["de", "en"])
`,
['拆成两步：先把头解析成 (q, 语言) 的列表并排序；再按顺序逐项去 supported 里找匹配。', '解析：header.split(",") 得到每项，再 split(";") 分出语言和 q。排序用 entries.sort(key=lambda e: -e[0])（sort 是稳定的，q 相同时保持原顺序）。匹配：先一遍找相等，再一遍找前缀，通配最后加全部。', 'if low.startswith(lang + "-") or lang.startswith(low + "-"): add(s)'],
R`def accept_language(header, supported):
    entries = []
    for part in header.split(","):
        part = part.strip()
        if not part:
            continue
        pieces = part.split(";")
        lang = pieces[0].strip().lower()
        q = 1.0
        for extra in pieces[1:]:
            extra = extra.strip()
            if extra.startswith("q="):
                q = float(extra[2:])
        entries.append((q, lang))
    entries.sort(key=lambda e: -e[0])
    result = []
    def add(s):
        if s not in result:
            result.append(s)
    for q, lang in entries:
        if q <= 0:
            continue
        if lang == "*":
            for s in supported:
                add(s)
            continue
        for s in supported:
            if s.lower() == lang:
                add(s)
        for s in supported:
            low = s.lower()
            if low.startswith(lang + "-") or lang.startswith(low + "-"):
                add(s)
    return result
`,
'解析和匹配分开写最清楚。sort 是稳定排序，所以 q 相同时保持头里的顺序。前缀要带上连字符判断，否则 "f" 会错误地匹配 "fr"。时间 O(项数 x supported 数)。',
[['通配只在“没有别的匹配”时才用。', '先处理完所有非 * 项，最后再加 *。'], ['只返回最优的一个语言，没有匹配返回默认语言 "en"。', '返回 result[0] if result else "en"。']]),

VQ('vc8', '中', 'Sliding-Window Rate Limiter',
R`<p>写限流器。每个 key（比如用户）在最近 <code>window</code> 秒内最多通过 <code>limit</code> 次请求。</p>
<p><b>第 1 问</b> 类 <code>RateLimiter(limit, window)</code>，方法 <code>allow(key, t)</code>：t 是当前时间（秒，请求的时间不会倒退）。窗口是 <code>(t - window, t]</code>，即时间等于 <code>t - window</code> 的老请求已经过期。窗口里已经有 limit 次就拒绝，返回 <code>False</code>；否则记下这次请求，返回 <code>True</code>。被拒绝的请求不算次数。不同 key 互不影响。</p>
<p><b>第 2 问</b> 类 <code>EndpointRateLimiter(limits, window)</code>：<code>limits</code> 是 <code>{接口名: 限额}</code>，每个 (key, 接口) 单独计数。方法 <code>allow(key, t, endpoint)</code>：允许时返回 <code>0</code>（并记录）；被拒绝时返回还需要等待的秒数（向上取整的整数，等那么久之后重试就能通过）。没配置限额的接口不限流，返回 0。</p>
<p>例子（第 1 问，limit=2，window=10）：t=0、1 通过，t=2 拒绝，t=10 时 t=0 那次已过期，通过。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`class RateLimiter:
    def __init__(self, limit, window):
        pass

    def allow(self, key, t):
        pass

class EndpointRateLimiter:
    def __init__(self, limits, window):
        pass

    def allow(self, key, t, endpoint):
        pass
`,
R`rl = RateLimiter(2, 10)
check("第 1 问序列", [rl.allow("u", t) for t in [0, 1, 2, 9, 10, 11]], [True, True, False, False, True, True])
rl2 = RateLimiter(1, 5)
check("key 独立", [rl2.allow("a", 0), rl2.allow("b", 0), rl2.allow("a", 1)], [True, True, False])
rl3 = RateLimiter(1, 5)
check("正好过期", [rl3.allow("a", 0), rl3.allow("a", 4), rl3.allow("a", 5)], [True, False, True])
el = EndpointRateLimiter({"search": 2, "pay": 1}, 10)
check("pay 通过", el.allow("u", 0, "pay"), 0)
check("pay 被拒要等 7 秒", el.allow("u", 3, "pay"), 7)
check("接口独立", [el.allow("u", 1, "search"), el.allow("u", 2, "search")], [0, 0])
check("search 被拒要等 7 秒", el.allow("u", 4, "search"), 7)
check("别的用户不受影响", el.allow("v", 3, "pay"), 0)
check("被拒的不记录，到时间就能过", el.allow("u", 10, "pay"), 0)
check("没配置的接口", el.allow("u", 0, "other"), 0)
el2 = EndpointRateLimiter({"x": 1}, 10)
el2.allow("u", 0, "x")
check("向上取整", el2.allow("u", 2.5, "x"), 8)
`,
['窗口里的请求只关心“时间”。每个 key 存一个时间戳队列，老的在左边，新的在右边。', '每次来请求先把队列左边已经过期的（时间 <= t - window）弹掉，然后看剩下的个数：少于 limit 就放行并记录，否则拒绝。用 collections.deque 的 popleft。', '等待时间 = 最老那次 + window - t，用 math.ceil 向上取整。 if len(q) < limit: q.append(t); return 0'],
R`from collections import deque
import math

class RateLimiter:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window
        self.hits = {}

    def allow(self, key, t):
        q = self.hits.setdefault(key, deque())
        while q and q[0] <= t - self.window:
            q.popleft()
        if len(q) < self.limit:
            q.append(t)
            return True
        return False

class EndpointRateLimiter:
    def __init__(self, limits, window):
        self.limits = limits
        self.window = window
        self.hits = {}

    def allow(self, key, t, endpoint):
        if endpoint not in self.limits:
            return 0
        q = self.hits.setdefault((key, endpoint), deque())
        while q and q[0] <= t - self.window:
            q.popleft()
        if len(q) < self.limits[endpoint]:
            q.append(t)
            return 0
        return math.ceil(q[0] + self.window - t)
`,
'队列里只留窗口内的请求，每个请求最多进出一次，所以均摊 O(1)。被拒的请求不入队，否则一直被拒的人永远出不来。队列满时，最老那次过期（q[0] + window）就腾出一个位置，所以等待时间是它减去当前时间。',
[['固定窗口计数器（每个整点窗口重置）。', '用 t // window 当 key，只存计数。缺点是窗口边界能突发 2 倍。'], ['被拒绝的请求也要算次数（惩罚刷请求的人）。', '拒绝时也 q.append(t)，注意等待时间怎么变。']]),

VQ('vc3', '中', 'Cheapest Flights Within K Stops',
R`<p>给一批航班 <code>flights</code>，每个是 <code>(出发地, 目的地, 价格)</code>（单向）。写 <code>cheapest_flight(flights, src, dst, k)</code>：从 src 到 dst，最多中转 <code>k</code> 次（也就是最多坐 k + 1 段航班）的最低总价。到不了返回 <code>-1</code>。</p>
<p>例子：<code>[("A","B",100),("B","C",100),("A","C",500)]</code>，A 到 C：k=0 只能直飞，价格 500；k=1 可以经 B，价格 200。</p>
<p>提示：不是“最少花钱”就够了，还要限制段数，所以普通最短路不够用。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def cheapest_flight(flights, src, dst, k):
    pass
`,
R`f = [("A", "B", 100), ("B", "C", 100), ("A", "C", 500)]
check("k=0 只能直飞", cheapest_flight(f, "A", "C", 0), 500)
check("k=1 可以中转", cheapest_flight(f, "A", "C", 1), 200)
g = [("A", "B", 1), ("B", "C", 1), ("C", "D", 1)]
check("段数不够", cheapest_flight(g, "A", "D", 1), -1)
check("段数刚好", cheapest_flight(g, "A", "D", 2), 3)
h = [("A", "B", 10), ("B", "C", 10), ("C", "D", 10), ("A", "D", 100)]
check("便宜但多中转", [cheapest_flight(h, "A", "D", n) for n in [0, 1, 2]], [100, 100, 30])
check("到不了", cheapest_flight(f, "C", "A", 5), -1)
check("起点等于终点", cheapest_flight(f, "A", "A", 0), 0)
check("没有航班", cheapest_flight([], "A", "B", 3), -1)
`,
['限制“段数”，所以可以按“坐了几段”一轮一轮往外扩：第 1 轮只飞 1 段能到哪、多少钱，第 2 轮……', 'prices 字典记录“到每个城市的最低价”。每一轮从上一轮的结果出发，把每个航班试一遍（Bellman-Ford），一共做 k + 1 轮。', '关键：每轮要写进一份拷贝 new = dict(prices)，读的时候读旧的 prices，否则一轮里可能连坐好几段。'],
R`def cheapest_flight(flights, src, dst, k):
    inf = float("inf")
    prices = {src: 0}
    for _ in range(k + 1):
        new = dict(prices)
        for a, b, p in flights:
            if a in prices and prices[a] + p < new.get(b, inf):
                new[b] = prices[a] + p
        prices = new
    return prices.get(dst, -1)
`,
'每一轮相当于“多允许坐一段”，读旧结果、写新结果，所以第 n 轮后的价格恰好是“最多 n 段”的最低价。如果直接在 prices 上改，一轮里会连续坐多段，破坏限制。时间 O(k x 航班数)。',
[['返回具体路线而不仅是价格。', '再存一个 prev 字典记录从哪个城市来。'], ['限制改成“总时长不超过 T”。', '状态不再是段数，要重新设计。']]),

VQ('vc1', '中', 'Currency Conversion',
R`<p>给一批汇率，写 <code>convert(rates, amount, src, dst)</code>，把 amount 从 src 币种换成 dst 币种。<code>rates</code> 是字符串列表，<code>"USD:EUR:0.92"</code> 表示 1 USD = 0.92 EUR。</p>
<p>这题有三问，逐步放宽，最后只需要提交<b>第 3 问</b>的函数（它包含前两问的所有行为）：</p>
<ul>
<li><b>第 1 问</b>：只能用直接汇率。有 USD:EUR 时，也可以反过来换 EUR 到 USD，汇率是 1/rate。其它情况不可达。</li>
<li><b>第 2 问</b>：可以经过中间币种多次兑换（每个币种在一条路径里最多出现一次）。</li>
<li><b>第 3 问</b>：到目标有多条路径时，选乘积最大（换到的钱最多）的那条。</li>
</ul>
<p>不可达（或币种没出现过）返回 <code>None</code>。结果 <code>round(..., 4)</code>。同一币种换同一币种，结果就是 amount。如果同一个方向既有直接汇率又能由反向汇率推出，以直接给出的为准。</p>
<p>例子：<code>["USD:EUR:0.92","EUR:GBP:0.85"]</code>，100 USD 换 GBP = 100 x 0.92 x 0.85 = 78.2。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def convert(rates, amount, src, dst):
    pass
`,
R`rates = ["USD:EUR:0.92", "EUR:GBP:0.85", "USD:GBP:0.70", "GBP:JPY:190", "AAA:BBB:2"]
check("直接汇率", convert(rates, 100, "USD", "EUR"), 92.0)
check("反向汇率", convert(["USD:EUR:0.92"], 92, "EUR", "USD"), 100.0)
check("多跳", convert(["USD:EUR:0.92", "EUR:GBP:0.85"], 100, "USD", "GBP"), 78.2)
check("多条路径选最大", convert(rates, 100, "USD", "GBP"), 78.2)
check("反向多条选最大", convert(rates, 100, "GBP", "USD"), 142.8571)
check("再多跳", convert(rates, 10, "USD", "JPY"), 1485.8)
check("不可达", convert(rates, 1, "USD", "AAA"), None)
check("没见过的币种", convert(rates, 1, "USD", "XXX"), None)
check("同币种", convert(rates, 50, "USD", "USD"), 50.0)
check("四位小数", convert(["USD:EUR:0.333333"], 1, "USD", "EUR"), 0.3333)
check("直接汇率优先于反推", convert(["USD:EUR:0.5", "EUR:USD:3"], 10, "EUR", "USD"), 30.0)
`,
['把汇率看成一张图：币种是点，汇率是带数字的边（反向也要建一条，值是 1/rate）。', '用邻接表 graph[a][b] = rate。从 src 出发 DFS，带着“当前乘积”和“这条路径走过的点”（防止绕圈）。走到 dst 就和 best 比，留大的。', 'dfs(nxt, product * rate, visited) 之前 visited.add(nxt)，之后 visited.remove(nxt)（回溯），这样别的路径还能经过这个点。'],
R`def convert(rates, amount, src, dst):
    graph = {}
    for line in rates:
        a, b, r = line.split(":")
        r = float(r)
        graph.setdefault(a, {})
        graph.setdefault(b, {})
        graph[a][b] = r
        if a not in graph[b]:
            graph[b][a] = 1 / r
    if src not in graph or dst not in graph:
        return None
    best = None
    def dfs(cur, product, visited):
        nonlocal best
        if cur == dst:
            if best is None or product > best:
                best = product
            return
        for nxt, rate in graph[cur].items():
            if nxt not in visited:
                visited.add(nxt)
                dfs(nxt, product * rate, visited)
                visited.remove(nxt)
    dfs(src, 1.0, {src})
    if best is None:
        return None
    return round(amount * best, 4)
`,
'建图时反向边用 setdefault 风格的判断，保证直接给出的汇率不会被反推覆盖。DFS 枚举所有简单路径取乘积最大，最坏指数级，面试里币种不多时没问题；追求更快可以说“用 log 把乘积变成加法再用最短路思想”（但要处理套利环，见 vc2）。',
[['求最小乘积（最贵的换法）。', '把 product > best 改成 <。'], ['限制最多换 3 次。', 'dfs 多传一个 steps 参数。']]),

VQ('vc9', '中', 'Weighted Server Load Balancer with TTL',
R`<p>写一个带权重和会话粘性的负载均衡器：类 <code>LoadBalancer(servers, ttl)</code>。</p>
<ul>
<li><code>servers</code>：列表 <code>[(名字, 权重), ...]</code>，权重是正整数。列表里靠前的“编号小”。</li>
<li><code>route(session_id, t)</code>：返回处理这个请求的服务器名。t 是当前时间（秒，不会倒退）。</li>
<li><b>粘性</b>：一个 session 有“有效期”：有效期是它<b>最近一次请求</b>的时间 + ttl，每次请求都会刷新。t 小于有效期时，session 仍然有效，必须路由到同一台服务器。t 大于等于有效期，session 已过期，当作新 session 重新分配。</li>
<li><b>分配规则</b>：对每台服务器算 <code>当前有效 session 数 / 权重</code>，选最小的；并列选编号小的。“有效 session 数”不含这次请求的 session 自己，只数其它仍然有效的 session。</li>
</ul>
<p>例子：servers=[("a",1),("b",2)]，ttl=10。session s1 在 t=0 到 a（都是 0，并列选 a），s2 在 t=1 到 b（a 的 1/1 比 b 的 0/2 大），s3 在 t=2 到 b（1/1 比 1/2 大），s4 在 t=3 到 a（a 是 1/1，b 是 2/2，并列选 a）。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`class LoadBalancer:
    def __init__(self, servers, ttl):
        pass

    def route(self, session_id, t):
        pass
`,
R`lb = LoadBalancer([("a", 1), ("b", 2)], 10)
check("分配序列", [lb.route("s1", 0), lb.route("s2", 1), lb.route("s3", 2), lb.route("s4", 3)], ["a", "b", "b", "a"])
check("粘性", lb.route("s1", 5), "a")
check("粘性不受负载影响", lb.route("s2", 6), "b")
check("过期后重新分配", lb.route("s2", 40), "a")
check("过期后别人腾出空位", lb.route("s3", 40), "b")
lb2 = LoadBalancer([("a", 1), ("b", 1)], 5)
check("边界两个", [lb2.route("s1", 0), lb2.route("s2", 1)], ["a", "b"])
check("正好过期算过期", [lb2.route("s3", 6)], ["a"])
big = LoadBalancer([("big", 3), ("small", 1)], 100)
check("权重", [big.route("s" + str(i), 0) for i in range(1, 7)], ["big", "small", "big", "big", "big", "small"])
one = LoadBalancer([("only", 1)], 5)
check("单台", [one.route("x", 0), one.route("y", 1)], ["only", "only"])
`,
['需要记住每个 session：它在哪台服务器、什么时候过期。一个字典 sessions：id -> (服务器, 过期时间)。', 'route 先查 sessions：有而且 t < 过期时间，就还是那台。否则：数一数其它有效 session 在每台服务器上有几个，算 数量/权重，选最小，并列取列表里靠前的（只在严格更小时才替换）。', '无论哪种情况最后都要 self.sessions[session_id] = (server, t + self.ttl)，刷新有效期。'],
R`class LoadBalancer:
    def __init__(self, servers, ttl):
        self.servers = servers
        self.ttl = ttl
        self.sessions = {}

    def route(self, session_id, t):
        entry = self.sessions.get(session_id)
        if entry is not None and t < entry[1]:
            server = entry[0]
        else:
            counts = {}
            for name, weight in self.servers:
                counts[name] = 0
            for other, (srv, expires) in self.sessions.items():
                if other != session_id and t < expires:
                    counts[srv] += 1
            server = None
            best_load = None
            for name, weight in self.servers:
                load = counts[name] / weight
                if best_load is None or load < best_load:
                    server = name
                    best_load = load
        self.sessions[session_id] = (server, t + self.ttl)
        return server
`,
'分成“粘住”和“重新分配”两条路。重新分配时现场数有效 session，简单可靠；并列时用“严格小于才替换”自然保留编号小的。每次 O(session 数 + 服务器数)，数据大时可以维护计数并用堆清理过期项。',
[['过期不刷新（从第一次分配起算 ttl）。', '只在新分配时写 expires，粘住时不改。'], ['某台服务器宕机，session 要换台。', '多一个 down 集合，粘住前先判断。']]),

VQ('vc4', '难', 'Record Linkage / Merchant Clusters',
R`<p>有一批商户记录 <code>records = {商户id: {字段: 值}}</code>，比如 <code>{"m1": {"phone": "111", "email": "a@x"}}</code>。两个商户只要有<b>同一个字段名下的相同值</b>（比如 phone 都是 "111"），就算“相连”；相连具有传递性（A 连 B，B 连 C，则 A、B、C 同一组）。每个组就是一个连通分量。值是空字符串 <code>""</code> 的字段忽略。不同字段名下值相同（phone 是 "111"，fax 也是 "111"）不算相连。</p>
<p><b>第 1 问</b> <code>group_of(records, target)</code>：返回包含 target 的整个组（id 排序后的列表）。target 不存在返回 <code>[]</code>。</p>
<p><b>第 2 问</b> <code>largest_group_size(records)</code>：返回最大组的大小（欺诈团伙规模）。没有记录返回 0。</p>
<p><b>第 3 问</b> <code>risky_rings(records, risky)</code>：<code>risky</code> 是被标记为有风险的商户 id 的列表。一个组如果至少有 2 个商户，并且其中 risky 的占比 &gt;= 50%，就叫 risky ring。返回所有 risky ring（每个是排序后的 id 列表），按各组的第一个 id 升序排列。</p>
<p>需要一个公共函数 <code>find_groups(records)</code> 返回所有组（每组内排序，组之间按第一个 id 升序）。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def find_groups(records):
    pass

def group_of(records, target):
    pass

def largest_group_size(records):
    pass

def risky_rings(records, risky):
    pass
`,
R`recs = {
    "m1": {"phone": "111", "email": "a@x"},
    "m2": {"phone": "111", "addr": "1 Main"},
    "m3": {"addr": "1 Main", "email": "c@x"},
    "m4": {"phone": "222"},
    "m5": {"email": "e@x"},
    "m6": {"email": "e@x"},
    "m7": {"fax": "111"},
}
check("所有组", find_groups(recs), [["m1", "m2", "m3"], ["m4"], ["m5", "m6"], ["m7"]])
check("传递相连", group_of(recs, "m3"), ["m1", "m2", "m3"])
check("单独一个", group_of(recs, "m4"), ["m4"])
check("字段名不同不算", group_of(recs, "m7"), ["m7"])
check("不存在的商户", group_of(recs, "zz"), [])
check("最大组", largest_group_size(recs), 3)
check("没有记录", largest_group_size({}), 0)
check("空值不连", find_groups({"a": {"x": ""}, "b": {"x": ""}}), [["a"], ["b"]])
check("risky 占多数", risky_rings(recs, ["m1", "m2"]), [["m1", "m2", "m3"]])
check("正好 50%", risky_rings(recs, ["m5"]), [["m5", "m6"]])
check("不到 50% 且单人组不算", risky_rings(recs, ["m1", "m4", "m5"]), [["m5", "m6"]])
check("没有 risky", risky_rings(recs, []), [])
check("两个 ring 排序", risky_rings(recs, ["m6", "m3", "m2"]), [["m1", "m2", "m3"], ["m5", "m6"]])
`,
['要找“连起来的一堆”，就是连通分量。关键是怎么发现两个商户相连：看有没有 (字段, 值) 相同。', '用字典 owner 记录“某个 (字段, 值) 第一次是谁带来的”。遇到同样的 (字段, 值) 就把当前商户和 owner 合并（并查集 union-find：parent 字典，find 找组长）。最后按组长分组。', 'if key in owner: parent[find(m)] = find(owner[key]) else: owner[key] = m'],
R`def find_groups(records):
    parent = {m: m for m in records}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    owner = {}
    for m in sorted(records):
        for field, value in records[m].items():
            if value == "":
                continue
            key = (field, value)
            if key in owner:
                parent[find(m)] = find(owner[key])
            else:
                owner[key] = m
    groups = {}
    for m in records:
        groups.setdefault(find(m), []).append(m)
    result = [sorted(g) for g in groups.values()]
    result.sort()
    return result

def group_of(records, target):
    for g in find_groups(records):
        if target in g:
            return g
    return []

def largest_group_size(records):
    sizes = [len(g) for g in find_groups(records)]
    return max(sizes) if sizes else 0

def risky_rings(records, risky):
    rings = []
    for g in find_groups(records):
        n = sum(1 for m in g if m in risky)
        if len(g) >= 2 and n * 2 >= len(g):
            rings.append(g)
    return rings
`,
'并查集适合“不断合并、最后问谁和谁一组”。用 (字段, 值) 当桥，不需要两两比较所有商户。占比用 n * 2 >= len(g) 避免小数。时间近似 O(总字段数 x 阿克曼反函数 + 排序)。',
[['相似也算相连（比如手机号只差一位）。', '不能再靠字典精确匹配，要两两比较，或先分桶。'], ['返回每个组最可疑的那个商户（风险分最高）。', '在 risky_rings 里对组内取 max。']]),

VQ('vc2', '难', 'Arbitrage Detection',
R`<p>给一组汇率 <code>rates</code>，每个是 <code>(from, to, rate)</code>，表示 1 个 from 可以换 rate 个 to（单向）。写 <code>has_arbitrage(rates)</code>：是否存在一个换汇环路，绕一圈回到起点后钱变多（汇率乘积 &gt; 1）？返回 <code>True</code> / <code>False</code>。</p>
<p>例子：USD 到 EUR 0.90，EUR 到 GBP 0.85，GBP 到 USD 1.35，乘积 0.90 x 0.85 x 1.35 = 1.03275 &gt; 1，所以有套利，返回 True。</p>
<p>思路：乘积不好处理，取对数变成加法。乘积 &gt; 1 等价于 <code>-log(rate)</code> 之和 &lt; 0，即图里有<b>负权环</b>。用 Bellman-Ford 判断。浮点有误差：乘积刚好等于 1 的环（0.5 和 2.0）不能误报，所以只在改善超过 <code>1e-9</code> 时才算“变小”。图可能不连通，环可能在任何一个部分里。没有汇率返回 False。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import math

def has_arbitrage(rates):
    pass
`,
R`check("例子有套利", has_arbitrage([("USD", "EUR", 0.90), ("EUR", "GBP", 0.85), ("GBP", "USD", 1.35)]), True)
check("来回换亏钱", has_arbitrage([("USD", "EUR", 0.9), ("EUR", "USD", 1.1)]), False)
check("来回正好持平", has_arbitrage([("USD", "EUR", 0.5), ("EUR", "USD", 2.0)]), False)
check("0.1 和 10 持平", has_arbitrage([("A", "B", 0.1), ("B", "A", 10.0)]), False)
check("没有汇率", has_arbitrage([]), False)
check("只有一条边没有环", has_arbitrage([("A", "B", 5.0)]), False)
check("环在不连通的另一半", has_arbitrage([("X", "Y", 1.0), ("A", "B", 2.0), ("B", "C", 2.0), ("C", "A", 0.3)]), True)
check("四个币种的环", has_arbitrage([("A", "B", 2.0), ("B", "C", 3.0), ("C", "D", 0.5), ("D", "A", 0.4)]), True)
check("环乘积略小于 1", has_arbitrage([("A", "B", 2.0), ("B", "C", 3.0), ("C", "D", 0.5), ("D", "A", 0.3)]), False)
check("自己换自己赚钱", has_arbitrage([("A", "A", 1.1)]), True)
`,
['“绕一圈钱变多”是乘积 > 1。乘法的麻烦用 log 解决：把边权换成 -log(rate)，乘积 > 1 变成权重之和 < 0。', '图里有总和为负的环，Bellman-Ford 就会一直能“松弛”：所有点距离初始为 0（这样每个连通部分都能检查），最多 n 轮，如果第 n 轮还在变小，就有负环；中途某轮没变化就没有。', 'if dist[a] + w < dist[b] - 1e-9: dist[b] = dist[a] + w; changed = True'],
R`import math

def has_arbitrage(rates):
    if not rates:
        return False
    nodes = set()
    edges = []
    for a, b, r in rates:
        nodes.add(a)
        nodes.add(b)
        edges.append((a, b, -math.log(r)))
    dist = {n: 0.0 for n in nodes}
    for _ in range(len(nodes)):
        changed = False
        for a, b, w in edges:
            if dist[a] + w < dist[b] - 1e-9:
                dist[b] = dist[a] + w
                changed = True
        if not changed:
            return False
    return True
`,
'所有点从距离 0 开始相当于加了一个连向每个点的虚拟起点，所以不用挑起点，也不怕图不连通。没有负环时，最多 n - 1 轮就稳定，第 n 轮仍有变化说明有负环。epsilon 防止 0.5 x 2.0 这种刚好等于 1 的环因为浮点误差被误报。时间 O(n x m)。',
[['要把套利的那一圈也找出来。', '记录 prev 前驱，第 n 轮更新到的点沿 prev 回溯 n 步必在环上。'], ['每次换汇有手续费（每步乘 0.99）。', '把 rate 换成 rate * 0.99 再判断。']]),
];
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {
  vc5: { intro: X`每行是“编号, 爸爸的编号, 名字”，要打印成像文件夹一样的缩进树。想法：先给每个爸爸准备一份“孩子名单”，再从最顶层开始，一层一层往下读名单、往右缩进。`,
steps: [
[X`    parents = {}
    titles = {}`, X`两个空字典（字典就是“名字牌 -> 内容”的小本子）：<code>parents</code> 记每个任务的爸爸是谁，<code>titles</code> 记每个任务叫什么。`],
[X`    for row in rows:`, X`一行一行处理输入。<code>for</code> 就是“对列表里的每一项，做下面缩进的事”。`],
[X`        id_text, parent_text, title = row.split(",", 2)`, X`<code>split(",", 2)</code> 按逗号切开，最多切 2 刀，得到 3 块。所以标题里就算有逗号也不会被切坏。左边一次接 3 个变量叫“解包”。`],
[X`        tid = int(id_text)`, X`<code>int()</code> 把文字 "10" 变成数字 10，这样排序时 2 排在 10 前面（文字排序会把 "10" 排在 "2" 前面）。`],
[X`        titles[tid] = title`, X`记下这个编号叫什么。`],
[X`        parents[tid] = int(parent_text) if parent_text else None`, X`如果爸爸那一格不是空，就变成数字；是空就记成 <code>None</code>（意思是“没有”）。<code>A if 条件 else B</code> 是一行写完的“如果……就……否则……”。`],
[X`    children = {}`, X`准备“孩子名单”：爸爸的编号 -> 孩子们的编号列表。`],
[X`    for tid in sorted(titles):`, X`<code>sorted(titles)</code> 把所有编号从小到大排好。按这个顺序往名单里放，每个名单自然就是升序的。`],
[X`        if p is None or p not in titles or p == tid:`, X`三种情况都当“最顶层”：本来就没有爸爸、爸爸这个编号根本不存在、爸爸是自己。`],
[X`            p = None`, X`把爸爸改成 <code>None</code>，也就是挂到最顶层的名单下。`],
[X`        children.setdefault(p, []).append(tid)`, X`<code>setdefault(p, [])</code>：这个爸爸已经有名单就拿来用，没有就新建一个空名单。然后把自己加进去。`],
[X`    lines = []`, X`结果列表，一行一行往里放。`],
[X`    def show(parent, depth):`, X`在函数里再定义一个小函数：负责打印某个爸爸的所有孩子，<code>depth</code> 是现在第几层。`],
[X`        for tid in children.get(parent, []):`, X`取这个爸爸的孩子名单，<code>get</code> 找不到就给一个空列表（没有孩子，什么也不做）。`],
[X`            lines.append("  " * depth + "- " + titles[tid])`, X`<code>"  " * depth</code> 是两个空格重复 depth 次，就是缩进。再接上 <code>"- "</code> 和名字。`],
[X`            show(tid, depth + 1)`, X`马上去打印这个孩子自己的孩子们，层数加 1。这叫递归：函数里叫自己。`],
[X`    show(None, 0)`, X`从最顶层（爸爸是 <code>None</code>）开始，第 0 层。`],
[X`    return lines`, X`交出结果。`]],
trap: X`id 一定要先 <code>int()</code> 再排序，不然 "10" 会排在 "2" 前面。` },

  vc7: { intro: X`像一本日记：每个 key 都有一串“几点几分改成了什么”。查某个时间，就是翻到“不晚于那个时间的最后一条”。因为时间是从小到大写的，可以用二分（每次折半）快速翻到。`,
steps: [
[X`import bisect`, X`<code>bisect</code> 是标准库里“二分查找”的工具包，在已经排好序的列表里很快找到位置。`],
[X`        self.times = {}
        self.values = {}`, X`两本字典：<code>times</code> 记每个 key 的时间列表，<code>values</code> 记对应的值列表。两个列表的同一个位置是一对。`],
[X`        self.gone = object()`, X`造一个独一无二的“已删除”标记。<code>object()</code> 每次造出来的东西都不一样，所以不会和用户存的任何值混淆。`],
[X`        self.times.setdefault(key, []).append(t)`, X`<code>setdefault(key, [])</code>：key 已经有列表就拿来，没有就新建空列表，然后把时间放到最后。`],
[X`        self.values.setdefault(key, []).append(value)`, X`同样把值放到最后，保证和时间的位置对齐。`],
[X`        self.put(key, self.gone, t)`, X`删除就是“写入一个已删除标记”。偷懒复用 <code>put</code>。`],
[X`        if key not in self.times:`, X`这个 key 从没写过。`],
[X`            return None`, X`没有就返回 <code>None</code>。`],
[X`        i = bisect.bisect_right(self.times[key], t)`, X`<code>bisect_right</code>：在排好序的时间列表里，找出“比 t 大的第一个位置”。这个位置前面的所有时间都 <= t（包含正好等于 t）。`],
[X`        if i == 0:`, X`位置是 0，说明一个不晚于 t 的记录都没有（t 比最早的记录还早）。`],
[X`        value = self.values[key][i - 1]`, X`位置减 1，就是“不晚于 t 的最后一条”，取它的值。`],
[X`        if value is self.gone:`, X`那条记录是“删除标记”吗？<code>is</code> 是问“是不是同一个东西”。`],
[X`        return value`, X`返回找到的值。`]],
trap: X`用 <code>bisect_right</code> 而不是 <code>bisect_left</code>：t 正好等于某次写入时间时要包含它。另外别用 <code>if value:</code> 判断有没有，因为值 0 也是真实的值。` },

  vc11: { intro: X`把一天的上班时间切成一格一格 30 分钟的小格子，再把和已有预约撞上的格子划掉，剩下的就是能订的。技巧是把 "09:30" 变成“从零点起第几分钟”，之后加减比大小都是普通数学。`,
steps: [
[X`import datetime`, X`引入日期工具包，后面用它判断某个日期是星期几。`],
[X`def to_minutes(text):`, X`小工具：把 "09:30" 变成分钟数 570。`],
[X`    hour, minute = text.split(":")`, X`按冒号切开："09:30" 变成 "09" 和 "30" 两块。`],
[X`    return int(hour) * 60 + int(minute)`, X`<code>int("09")</code> 是数字 9。9 x 60 + 30 = 570 分钟。`],
[X`    weekday = datetime.date.fromisoformat(date_str).weekday()`, X`<code>fromisoformat</code> 把 "2024-06-03" 变成日期对象，<code>weekday()</code> 给出星期几：周一是 0，周日是 6。`],
[X`    busy = []`, X`准备一个列表，装“当天已经被占用的时间段”。`],
[X`    for day, start, end in booked:`, X`遍历每个预约。一个预约是三项，直接拆成 day、start、end 三个变量。`],
[X`        if day == date_str:`, X`只看日期相同的预约，别的日子的不影响今天。`],
[X`            busy.append((to_minutes(start), to_minutes(end)))`, X`把预约的起止时间换成分钟数，作为一对数放进 busy。`],
[X`    result = []`, X`结果列表。`],
[X`    for start, end in working_hours.get(weekday, []):`, X`取当天的上班时间段。<code>get(weekday, [])</code>：这个星期几没写，就当作空列表（不上班，自然什么也不出）。`],
[X`        m = to_minutes(start)`, X`<code>m</code> 是当前格子的起点（分钟数），从时间段开头开始。`],
[X`        while m + 30 <= to_minutes(end):`, X`<code>while</code> 是“条件成立就一直重复”。格子的终点 m + 30 不能超过时间段的结尾，所以 10:15 结尾时 10:00 的格子放不下。`],
[X`            clash = False`, X`先假设这格没撞上任何预约。`],
[X`            for b_start, b_end in busy:`, X`和每一个预约比一比。`],
[X`                if b_start < m + 30 and m < b_end:`, X`两段时间重叠的判断：预约在格子结束之前开始，并且格子在预约结束之前开始。刚好首尾相接不算（用的是小于，不是小于等于）。`],
[X`                    clash = True`, X`撞上了，做个记号。`],
[X`            if not clash:`, X`没有记号，说明这格能订。`],
[X`                result.append(f"{m // 60:02d}:{m % 60:02d}")`, X`f-string（字符串前面加 f，花括号里直接放算式）。<code>m // 60</code> 是整除得到小时，<code>m % 60</code> 是余数得到分钟，<code>:02d</code> 的意思是不足两位前面补 0，所以 9 变成 "09"。`],
[X`            m += 30`, X`移到下一格，起点加 30 分钟。别忘了这一行，否则会死循环。`],
[X`    return result`, X`交出所有能订的格子。`]],
trap: X`重叠判断用严格小于，这样 10:30 结束的预约不会挡掉 10:30 开始的格子。` },

  vc6: { intro: X`角色像“职位”：经理拥有员工的所有权限，所以“拥有经理”也就是“拥有员工”。我们要做的是：给一个角色，顺着“继承”的箭头一路往上找出所有角色。关键小心：箭头可能绕成圈，要记住走过的，不然会永远转圈。`,
steps: [
[X`        self.parents = parents
        self.assignments = assignments`, X`把输入存到 <code>self</code> 上（<code>self</code> 就是这个对象自己），其它方法才能用到。`],
[X`    def expand(self, role):`, X`小工具：给一个角色，返回它和它往上继承的全部角色。`],
[X`        found = set()`, X`<code>set</code>（集合）：不会有重复的“已经找到的角色”小盒子。`],
[X`        todo = [role]`, X`待办清单，一开始只有传进来的角色。`],
[X`        while todo:`, X`清单不空就继续干活（空列表算“假”）。`],
[X`            r = todo.pop()`, X`<code>pop()</code> 从清单末尾取走一个来处理。`],
[X`            if r in found:`, X`这个角色已经处理过了吗？`],
[X`                continue`, X`处理过就跳过，直接开始下一圈。这一步就是防止环：绕回来时发现已经见过，就不再往下走。`],
[X`            found.add(r)`, X`第一次见，记进已找到。`],
[X`            todo.extend(self.parents.get(r, []))`, X`把它的所有爸爸角色加进待办。<code>extend</code> 是把一个列表里的东西逐个加进去，<code>get(r, [])</code> 没有爸爸就是空列表。`],
[X`        return found`, X`返回找到的全部角色。`],
[X`        result = set()`, X`<code>user_roles</code> 里准备一个空集合装用户的所有角色。`],
[X`        for u, account, role in self.assignments:`, X`逐条看授权记录，每条是（用户，账户，角色）三项。`],
[X`            if u == user:`, X`只看这个用户的记录。`],
[X`                result |= self.expand(role)`, X`<code>|=</code> 是“把右边的集合并进左边”。把直接授予的角色和它继承来的都放进去。`],
[X`        return sorted(result)`, X`集合没有顺序，<code>sorted</code> 排成从小到大的列表。`],
[X`        users = set()`, X`<code>users_for_account</code>：装符合条件的用户。`],
[X`            if acc != account:`, X`不是这个账户的记录，不管它。`],
[X`            if role is None or role in self.expand(r):`, X`没指定角色就任何角色都算；指定了就看“这条授权展开后有没有这个角色”。`],
[X`                users.add(u)`, X`符合就把用户放进去（集合自动去重，同一个人多条记录也只算一次）。`]],
trap: X`忘了记录走过的角色，遇到 a 继承 b、b 继承 a 就会死循环。` },

  vc10: { intro: X`浏览器告诉服务器“我最喜欢法语，其次英语……”，每种语言后面可以带 q（喜欢程度，0 到 1，不写就是 1）。我们分两步做：先把这串话拆成“喜欢程度 + 语言”的清单并按程度排好，再一项一项去服务器支持的语言里找对得上的。`,
steps: [
[X`    entries = []`, X`装解析结果：每项是 (q, 语言)。`],
[X`    for part in header.split(","):`, X`头是用逗号分隔的，<code>split(",")</code> 切成一段一段。`],
[X`        part = part.strip()`, X`<code>strip()</code> 去掉两头的空格。`],
[X`        if not part:`, X`切出来是空的（比如整个头是空字符串）。`],
[X`            continue`, X`<code>continue</code>：跳过这一项，直接看下一项。`],
[X`        pieces = part.split(";")`, X`"fr;q=0.8" 再按分号切成 "fr" 和 "q=0.8"。`],
[X`        lang = pieces[0].strip().lower()`, X`第一块是语言。<code>lower()</code> 变小写，后面比较就不用管大小写了。`],
[X`        q = 1.0`, X`先假设喜欢程度是 1（没写 q 的默认值）。`],
[X`        for extra in pieces[1:]:`, X`<code>pieces[1:]</code> 是“从第二块开始的所有块”，看看有没有 q。`],
[X`            if extra.startswith("q="):`, X`<code>startswith</code> 判断是不是以 "q=" 开头。`],
[X`                q = float(extra[2:])`, X`<code>extra[2:]</code> 去掉前两个字符 "q="，剩下 "0.8"，<code>float</code> 把文字变成小数。`],
[X`        entries.append((q, lang))`, X`把这一项存起来。`],
[X`    entries.sort(key=lambda e: -e[0])`, X`按 q 从大到小排。<code>key</code> 规定排序看什么，<code>lambda e: -e[0]</code> 是一个一次性的小函数，取 q 的负数（负数从小到大，就是 q 从大到小）。<code>sort</code> 排序时，q 一样的保持原来的先后顺序。`],
[X`    def add(s):`, X`小工具：只在结果里还没有时才加入，避免重复。`],
[X`        if s not in result:`, X`<code>not in</code> 就是“不在里面”。`],
[X`            result.append(s)`, X`加进结果。`],
[X`    for q, lang in entries:`, X`按喜欢程度从高到低一项一项处理。`],
[X`        if q <= 0:`, X`q 是 0 表示“我不要这个语言”。`],
[X`        if lang == "*":`, X`星号是通配：“其它什么都行”。`],
[X`            for s in supported:
                add(s)`, X`把服务器支持的所有语言（还没加过的）按顺序都加进去。`],
[X`        for s in supported:
            if s.lower() == lang:`, X`先找完全相同的（都转成小写比较）。`],
[X`            low = s.lower()`, X`把支持的语言也变成小写，方便比较。`],
[X`            if low.startswith(lang + "-") or lang.startswith(low + "-"):`, X`再找前缀匹配：客户端 "fr" 能匹配 "fr-ca"（支持的以 "fr-" 开头），客户端 "fr-ca" 也能匹配支持的 "fr"。加上连字符是为了不让 "f" 误匹配 "fr"。`],
[X`    return result`, X`返回结果，已经是按偏好排好、不重复的。`]],
trap: X`前缀匹配一定要带上 "-"，否则 "en" 会误匹配 "english" 之类的。另外 q=0 要跳过。` },

  vc8: { intro: X`限流就像游乐场检票：最近 10 秒内最多放 2 个人进。办法是给每个人一个“进场时间”的队伍，新的排后面，老的在前面。有人来先把过期的老记录从前面请走，看剩下几个，没满就放行并记一笔。`,
steps: [
[X`from collections import deque`, X`<code>deque</code>（双端队列）两头都能很快增删的列表，我们要从左边请走过期的。`],
[X`        self.limit = limit
        self.window = window
        self.hits = {}`, X`记下限额、窗口长度，并准备字典 <code>hits</code>：每个 key 一个时间队列。`],
[X`        q = self.hits.setdefault(key, deque())`, X`取这个 key 的队列，没有就新建一个空队列（<code>setdefault</code>）。`],
[X`        while q and q[0] <= t - self.window:`, X`<code>q[0]</code> 是最老的一次。如果它不晚于 t - window，就过期了（窗口是左开右闭，等于边界也算过期）。<code>q and</code> 是先确认队列不空。`],
[X`            q.popleft()`, X`把最老的从左边请走。`],
[X`        if len(q) < self.limit:`, X`剩下的次数还没到限额吗？`],
[X`            q.append(t)`, X`没到：记下这次请求的时间（放到右边）。`],
[X`            return True`, X`放行。`],
[X`        return False`, X`满了：拒绝，而且没有记录，所以被拒绝的不占名额。`],
[X`class EndpointRateLimiter:`, X`第 2 问：每个 (用户, 接口) 单独计数，每个接口限额不同。`],
[X`        if endpoint not in self.limits:`, X`没配置限额的接口不限流。`],
[X`            return 0`, X`返回 0 表示“不用等，直接过”。`],
[X`        q = self.hits.setdefault((key, endpoint), deque())`, X`字典的 key 可以是一对 (用户, 接口)，这样每一对有自己的队列。`],
[X`        if len(q) < self.limits[endpoint]:`, X`这个接口自己的限额还没满。`],
[X`            return 0`, X`放行返回 0。上面一行已经做过过期清理，这里 <code>q.append(t)</code> 同样记录了这次请求。`],
[X`        return math.ceil(q[0] + self.window - t)`, X`被拒绝时要等多久？最老那次在 <code>q[0] + window</code> 时刻过期，腾出一个位置，所以再等 <code>q[0] + window - t</code> 秒。<code>math.ceil</code> 向上取整（2.5 变成 3）。`]],
trap: X`窗口边界：时间正好等于 t - window 的老请求已经过期，所以用 <code><=</code>。被拒绝的请求不要记进队列。` },

  vc3: { intro: X`出门旅行，最多允许中转 k 次。办法是一轮一轮来：第 1 轮算“坐 1 段航班能到哪里、最便宜多少钱”，第 2 轮在上一轮基础上再多坐一段……总共 k + 1 轮。`,
steps: [
[X`    inf = float("inf")`, X`<code>inf</code> 是“无穷大”，比任何价格都大，用来表示“还没到过”。`],
[X`    prices = {src: 0}`, X`字典：到每个城市的最低价。一开始只有出发地，价格 0。`],
[X`    for _ in range(k + 1):`, X`重复 k + 1 次（最多坐 k + 1 段）。<code>_</code> 是“这个变量我不用”的习惯写法。`],
[X`        new = dict(prices)`, X`复制一份。这轮的新结果写进复制品，读的时候读旧的。这样这一轮里最多多坐一段，不会连着坐好几段。`],
[X`        for a, b, p in flights:`, X`把每个航班（从 a 到 b，价格 p）都试一遍。`],
[X`            if a in prices and prices[a] + p < new.get(b, inf):`, X`起点 a 在上一轮已经能到，并且“到 a 的价格 + 这张票”比现在记录的到 b 更便宜吗？<code>new.get(b, inf)</code> 取不到就当无穷大。`],
[X`                new[b] = prices[a] + p`, X`更便宜，就更新。`],
[X`        prices = new`, X`这一轮结束，新结果变成“上一轮结果”。`],
[X`    return prices.get(dst, -1)`, X`到过目的地就返回价格，没到过返回 -1。`]],
trap: X`一定要用拷贝。如果直接在 <code>prices</code> 上更新，一轮里可能连坐好几段，限制就失效了。` },

  vc1: { intro: X`把币种想成城市，汇率是城市之间的路，沿着路走一步就乘一次汇率。问题就是“从 src 走到 dst，哪条路乘积最大”。办法：把所有路画成地图，然后从起点一条一条试，记下走到终点时最大的乘积。`,
steps: [
[X`    graph = {}`, X`地图：字典套字典，<code>graph["USD"]["EUR"]</code> 是 USD 到 EUR 的汇率。`],
[X`    for line in rates:`, X`处理每一行汇率文字。`],
[X`        a, b, r = line.split(":")`, X`"USD:EUR:0.92" 用冒号切开，分到 a、b、r 三个变量。`],
[X`        r = float(r)`, X`<code>float</code> 把文字 "0.92" 变成小数。`],
[X`        graph.setdefault(a, {})
        graph.setdefault(b, {})`, X`保证 a、b 在地图里都有位置（没有就先放一个空字典）。<code>setdefault</code>：有就不动，没有就新建。`],
[X`        graph[a][b] = r`, X`记下 a 到 b 的汇率。`],
[X`        if a not in graph[b]:`, X`b 到 a 有没有直接给出的汇率？没有才用反推。这样“直接给出的”优先。`],
[X`            graph[b][a] = 1 / r`, X`反方向的汇率是倒数。`],
[X`    if src not in graph or dst not in graph:`, X`起点或终点币种根本没出现过。`],
[X`        return None`, X`那就换不了，返回 <code>None</code>。`],
[X`    best = None`, X`记录目前找到的最大乘积，一开始还没有。`],
[X`    def dfs(cur, product, visited):`, X`DFS（深度优先）：站在 cur，已经乘到 product，visited 是这条路上走过的币种。`],
[X`        nonlocal best`, X`<code>nonlocal</code>：告诉 Python 我要改外面那层的 <code>best</code>，不是在里面新建一个。`],
[X`        if cur == dst:`, X`走到终点了。`],
[X`            if best is None or product > best:`, X`还没有记录，或者这条路乘积更大。`],
[X`                best = product`, X`更新最好成绩。`],
[X`            return`, X`到终点就不用再往下走了，返回。`],
[X`        for nxt, rate in graph[cur].items():`, X`<code>items()</code> 给出每个邻居和汇率。`],
[X`            if nxt not in visited:`, X`走过的不再走，避免绕圈。`],
[X`                visited.add(nxt)`, X`标记：这条路已经走过 nxt。`],
[X`                dfs(nxt, product * rate, visited)`, X`往前走一步：乘上汇率，继续找。函数里叫自己叫递归。`],
[X`                visited.remove(nxt)`, X`回来后把标记擦掉（回溯），这样其它路线还可以经过 nxt。`],
[X`    dfs(src, 1.0, {src})`, X`从起点出发，乘积从 1 开始，走过的集合里先放起点。`],
[X`    if best is None:`, X`一条路都没走通。`],
[X`    return round(amount * best, 4)`, X`金额乘最佳汇率，<code>round(x, 4)</code> 保留 4 位小数。`]],
trap: X`忘了回溯 <code>visited.remove</code>，会导致别的路线被误挡住，选不出最大的路径。` },

  vc9: { intro: X`像银行排队的叫号：同一个客人（session）一段时间内总是找同一个窗口（服务器），时间过了再重新分。重新分的时候看谁“最闲”：每个窗口的闲忙程度 = 正在服务的人数 / 窗口的能力（权重）。`,
steps: [
[X`        self.servers = servers
        self.ttl = ttl
        self.sessions = {}`, X`记下服务器列表、有效时长；<code>sessions</code> 字典：session 编号 -> (服务器, 过期时间)。`],
[X`        entry = self.sessions.get(session_id)`, X`查这个 session 以前有没有记录，没有就是 <code>None</code>。`],
[X`        if entry is not None and t < entry[1]:`, X`有记录，并且现在还没到过期时间（<code>entry[1]</code> 是过期时间）。`],
[X`            server = entry[0]`, X`粘住：还是原来那台。`],
[X`            counts = {}`, X`重新分配：先数每台服务器上现在有几个有效 session。`],
[X`            for name, weight in self.servers:
                counts[name] = 0`, X`每台服务器先从 0 开始数。`],
[X`            for other, (srv, expires) in self.sessions.items():`, X`看所有记录。一条记录拆成 session 编号 other、服务器 srv、过期时间 expires。`],
[X`                if other != session_id and t < expires:`, X`不是自己（自己要重新分，不算），并且还没过期。`],
[X`                    counts[srv] += 1`, X`这台服务器的人数加 1。`],
[X`            server = None`, X`先没有选中任何服务器。`],
[X`            best_load = None`, X`最小的负载，还没有。`],
[X`            for name, weight in self.servers:`, X`按列表顺序看每台服务器，靠前的编号小。`],
[X`                load = counts[name] / weight`, X`负载 = 人数 / 权重。权重大的服务器同样人数下显得更闲。`],
[X`                if best_load is None or load < best_load:`, X`第一台，或者比目前最闲的还要闲。注意是严格小于，并列时保留前面的（编号小的）。`],
[X`                    server = name
                    best_load = load`, X`更新选中的服务器和最小负载。`],
[X`        self.sessions[session_id] = (server, t + self.ttl)`, X`不管是粘住还是新分配，都记下（或刷新）：这台服务器，过期时间 = 现在 + ttl。`],
[X`        return server`, X`返回选中的服务器名。`]],
trap: X`数人数时要排除自己，并且已经过期的不能算。过期边界是 <code>t &lt; expires</code>，正好等于过期时间就算过期。` },

  vc4: { intro: X`每个商户是一个人，只要两个人有一个“相同的信息”（比如同一个电话）就算认识，认识的认识的也算一伙。要找出所有“一伙一伙”的人。办法是并查集：每个人一开始自己是自己的老大，发现两个人有相同信息，就让他们的老大合并。`,
steps: [
[X`    parent = {m: m for m in records}`, X`字典推导式：给每个商户一个“老大”，一开始每个人的老大是自己。<code>{k: v for ...}</code> 是一行造字典的写法。`],
[X`    def find(x):`, X`小函数：顺着老大链一路往上找，找到最终的老大。`],
[X`        while parent[x] != x:`, X`老大不是自己，说明上面还有人，继续往上。`],
[X`            parent[x] = parent[parent[x]]`, X`路径压缩：让 x 直接认“爷爷”做老大，下次找得更快。`],
[X`            x = parent[x]`, X`站到上一级，继续看。`],
[X`        return x`, X`找到最终老大了。`],
[X`    owner = {}`, X`记录“某个 (字段, 值) 最早是谁带来的”。`],
[X`    for m in sorted(records):`, X`按 id 顺序处理每个商户。`],
[X`        for field, value in records[m].items():`, X`看这个商户的每个字段，<code>items()</code> 同时给出字段名和值。`],
[X`            if value == "":`, X`空值不算信息。`],
[X`                continue`, X`跳过，看下一个字段。`],
[X`            key = (field, value)`, X`把“字段名 + 值”放一起当作一个整体（元组），这样 phone 的 111 和 fax 的 111 就不一样了。`],
[X`            if key in owner:`, X`这个信息以前有人带来过。`],
[X`                parent[find(m)] = find(owner[key])`, X`合并：让我的老大认对方的老大做老大，两伙人变成一伙。`],
[X`            else:`, X`以前没人有。`],
[X`                owner[key] = m`, X`我是第一个，记下来。`],
[X`    groups = {}`, X`最后把每个商户按老大分堆。`],
[X`    for m in records:`, X`每个商户……`],
[X`        groups.setdefault(find(m), []).append(m)`, X`……放进他老大的那一堆。<code>setdefault</code> 没有那一堆就先建一个。`],
[X`    result = [sorted(g) for g in groups.values()]`, X`列表推导：每一堆内部排好序。`],
[X`    result.sort()`, X`所有堆再排序，列表比较时先看第一个元素，所以就是按每堆最小的 id 排。`],
[X`    return result`, X`<code>find_groups</code> 完成。`],
[X`def group_of(records, target):`, X`第 1 问：找 target 所在的堆。`],
[X`        if target in g:`, X`逐堆检查 target 在不在里面。`],
[X`    return []`, X`每堆都没有，说明商户不存在。`],
[X`    sizes = [len(g) for g in find_groups(records)]`, X`第 2 问：每堆的大小组成一个列表。<code>len</code> 是长度。`],
[X`    return max(sizes) if sizes else 0`, X`<code>max</code> 取最大。没有任何堆（空列表）时 <code>max</code> 会报错，所以先判断，空就返回 0。`],
[X`        n = sum(1 for m in g if m in risky)`, X`第 3 问：数这一堆里有几个 risky。<code>sum(1 for ...)</code> 是“每满足一个就加 1”。`],
[X`        if len(g) >= 2 and n * 2 >= len(g):`, X`至少 2 个人，并且 risky 占一半以上。把“占比 >= 50%”写成 n 乘 2 >= 总数，避免小数。`],
[X`            rings.append(g)`, X`符合就收进结果。`]],
trap: X`(字段, 值) 要当成一个整体来比，只比值会把 phone 和 fax 的相同数字误连。` },

  vc2: { intro: X`套利就是“绕一圈换汇，钱变多了”。乘法不好处理，数学上取对数就把乘法变成加法。把每条汇率当作一条路，路长是 -log(rate)，钱变多的环路就是“绕一圈总长为负”的环。用 Bellman-Ford（一轮轮试着缩短路程的方法）检测：如果一直都能缩短，就有负环。`,
steps: [
[X`import math`, X`引入数学工具包，用来算对数 <code>math.log</code>。`],
[X`    if not rates:`, X`没有任何汇率。`],
[X`        return False`, X`没有环，肯定没有套利。（也避免后面节点数为 0 时误判。）`],
[X`    nodes = set()`, X`所有币种的集合。`],
[X`    edges = []`, X`所有边：(从, 到, 路长)。`],
[X`    for a, b, r in rates:`, X`处理每条汇率，拆成 a、b、r。`],
[X`        nodes.add(a)
        nodes.add(b)`, X`两个币种都登记（集合自动去重）。`],
[X`        edges.append((a, b, -math.log(r)))`, X`路长 = -log(r)。汇率大于 1 路长是负的（赚钱），小于 1 路长是正的（亏钱）。`],
[X`    dist = {n: 0.0 for n in nodes}`, X`给每个币种一个“距离”，全都先设 0。相当于每个币种都可以是起点，所以不管图分成几块都能查到。`],
[X`    for _ in range(len(nodes)):`, X`最多试币种个数那么多轮。没有负环的话，更早就稳定了。`],
[X`        changed = False`, X`这一轮有没有谁变短？先假设没有。`],
[X`        for a, b, w in edges:`, X`把每条边都试一遍。`],
[X`            if dist[a] + w < dist[b] - 1e-9:`, X`走 a 再走这条边，比现在记录的 b 的距离更短吗？减去 <code>1e-9</code>（十亿分之一）是容错：小数计算有微小误差，不这样做的话，乘积刚好是 1 的环可能被误报。`],
[X`                dist[b] = dist[a] + w`, X`更短，就更新。`],
[X`                changed = True`, X`记一笔：这一轮有变化。`],
[X`        if not changed:`, X`整轮都没变化，已经稳定。`],
[X`            return False`, X`稳定了就说明没有负环，没有套利。`],
[X`    return True`, X`每一轮都在变短，直到最后一轮还在变，说明永远缩不完，也就是有负环，有套利。`]],
trap: X`不要拿“乘积 == 1”或“距离 < 0”做精确比较，小数有误差；一定要用 epsilon 容错。` },
});
})();
