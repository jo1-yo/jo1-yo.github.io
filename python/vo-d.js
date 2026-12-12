(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};
globalThis.VO_PROBS['vo-d'] = [
VQ('vd1', '中', 'CSV 校验：空值、外键、依赖环（四问）',
R`<p>公司把员工表导出成 CSV 文本，你要写一个检查器，把发现的问题以字符串列表返回。<b>行号从 1 开始，表头算第 1 行</b>（所以第一条数据在第 2 行）。多问的题：后面的问在前面的代码上扩展。</p>
<ul>
<li><b>第 1 问：表头</b>。表头里不能有空名字（去掉首尾空格后为空就算）。错误格式：<code>"line 1: empty header at column 2"</code>（列号从 1 开始）。</li>
<li><b>第 2 问：每行每个值都要有</b>。数据行里每一列的值（去掉首尾空格后）不能是空；行太短（少了几列）也算缺。错误格式：<code>"line 3: missing email"</code>，其中 email 是列名。表头名字为空的列跳过不查。如果一行的值比表头还多，报 <code>"line N: too many values"</code>。空行直接跳过，但它仍然占一个行号。</li>
<li><b>第 3 问：外键</b>。<code>validate(csv_text, fk=None)</code>，<code>fk</code> 是一对列名 <code>("manager_id", "employee_id")</code>：manager_id 这一列的每个值都必须出现在 employee_id 这一列里。找不到就报 <code>"line 4: manager_id 9 not found in employee_id"</code>。值本身是空的不在这里报（第 2 问已经报过）。如果 fk 里的列名不在表头里，报一条 <code>"line 1: unknown column x"</code>，并且不做外键检查。</li>
<li><b>第 4 问：依赖环</b>。另写 <code>has_cycle(deps)</code>：<code>deps</code> 是字典，<code>{"a": ["b"]}</code> 表示 a 依赖 b。有环（a 依赖 b、b 又依赖回 a，包括自己依赖自己）返回 <code>True</code>，否则 <code>False</code>。只出现在右边的名字也算节点。</li>
</ul>
<p>错误的顺序：先表头的错，再按行号从小到大；同一行里先“缺值”再“too many”再“外键”。没问题就返回空列表 <code>[]</code>。</p>
<p>例：<code>"id,name,email\n1,Ann,a@x.com\n2,,b@x.com\n3,Cy\n"</code> 得到 <code>["line 3: missing name", "line 4: missing email"]</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def validate(csv_text, fk=None):
    pass


def has_cycle(deps):
    pass
`,
R`check("全部正常", validate("id,name\n1,Ann\n2,Bob\n"), [])
check("空表头名", validate("id,,email\n1,Ann,a@x.com\n"), ["line 1: empty header at column 2"])
check("缺值和行太短", validate("id,name,email\n1,Ann,a@x.com\n2,,b@x.com\n3,Cy\n"), ["line 3: missing name", "line 4: missing email"])
check("只有空格算空", validate("a,b\n1, \n"), ["line 2: missing b"])
check("空行占行号", validate("a,b\n1,2\n\n3,\n"), ["line 4: missing b"])
check("值太多", validate("a,b\n1,2,3\n"), ["line 2: too many values"])
check("外键通过", validate("employee_id,manager_id\n1,1\n2,1\n", fk=("manager_id", "employee_id")), [])
check("外键找不到", validate("employee_id,manager_id\n1,1\n2,1\n3,9\n", fk=("manager_id", "employee_id")), ["line 4: manager_id 9 not found in employee_id"])
check("缺值加外键", validate("employee_id,name,manager_id\n1,Ann,1\n2,,7\n", fk=("manager_id", "employee_id")), ["line 3: missing name", "line 3: manager_id 7 not found in employee_id"])
check("外键列名不存在", validate("a,b\n1,2\n", fk=("x", "a")), ["line 1: unknown column x"])
check("有环", has_cycle({"a": ["b"], "b": ["c"], "c": ["a"]}), True)
check("自己依赖自己", has_cycle({"a": ["a"]}), True)
check("菱形无环", has_cycle({"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}), False)
check("只出现在右边的节点", has_cycle({"a": ["z"]}), False)
check("空图", has_cycle({}), False)
`,
['先别想环。第 1 问：用 csv.reader 读出所有行，第一行是表头，逐个看名字是不是空。再一行一行往上加规则。', '读：list(csv.reader(io.StringIO(csv_text)))；用 enumerate(rows, start=1) 拿行号；外键要先扫一遍把 parent 列的值收进 set，再第二遍检查；环检测用 DFS，节点有“正在走 / 走完了”两种状态。', 'def visit(node): 如果 state 是 "doing" 说明又走回了路上的点，返回 True；"done" 返回 False；否则标成 doing，递归所有 deps.get(node, [])，走完标 done。'],
R`import csv
import io

def validate(csv_text, fk=None):
    errors = []
    rows = list(csv.reader(io.StringIO(csv_text)))
    if not rows:
        return ["line 1: empty file"]
    header = [h.strip() for h in rows[0]]
    for i, name in enumerate(header):
        if name == "":
            errors.append(f"line 1: empty header at column {i + 1}")
    fk_ok = False
    ids = set()
    if fk is not None:
        child, parent = fk
        for col in fk:
            if col not in header:
                errors.append(f"line 1: unknown column {col}")
        if child in header and parent in header:
            fk_ok = True
            p = header.index(parent)
            for row in rows[1:]:
                if p < len(row) and row[p].strip() != "":
                    ids.add(row[p].strip())
    for line_no, row in enumerate(rows, start=1):
        if line_no == 1 or not row:
            continue
        for i, name in enumerate(header):
            if name == "":
                continue
            value = row[i].strip() if i < len(row) else ""
            if value == "":
                errors.append(f"line {line_no}: missing {name}")
        if len(row) > len(header):
            errors.append(f"line {line_no}: too many values")
        if fk_ok:
            c = header.index(child)
            value = row[c].strip() if c < len(row) else ""
            if value != "" and value not in ids:
                errors.append(f"line {line_no}: {child} {value} not found in {parent}")
    return errors


def has_cycle(deps):
    state = {}

    def visit(node):
        if state.get(node) == "doing":
            return True
        if state.get(node) == "done":
            return False
        state[node] = "doing"
        for nxt in deps.get(node, []):
            if visit(nxt):
                return True
        state[node] = "done"
        return False

    for node in deps:
        if visit(node):
            return True
    return False
`,
'前三问都是“一遍遍扫表”：外键要两遍（先收集 parent 的值，再检查 child），因为被引用的行可能在后面。环检测用 DFS 三色标记：没来过 / 正在走 / 走完了，走回“正在走”的点就是环。校验 O(行数 x 列数)，环检测 O(点数 + 边数)。',
[['依赖环不只要返回 True，还要把环上的节点打印出来。', '递归时多带一个 path 列表，发现 doing 的点时返回 path 里从它开始的那一段。'], ['把依赖排成可以执行的顺序（拓扑排序）。', '用 Kahn 算法：反复取入度为 0 的点；取不完说明有环。'], ['有多个外键对（manager_id 和 department_id）。', 'fk 改成列表，对每一对各做一遍检查。']]),

VQ('vd2', '中', '日志里的银行卡号打码（Luhn）',
R`<p>日志里可能泄露银行卡号，你要把它们打码。写两个函数：</p>
<ul>
<li><code>luhn_ok(digits)</code>：<code>digits</code> 是只含数字的字符串，通过 Luhn 校验返回 <code>True</code>。算法：从最右边开始数，<b>每隔一位</b>（右数第 2、4、6…位）乘 2，乘完大于 9 就减 9；把所有数字加起来，总和能被 10 整除就通过。</li>
<li><code>redact(line)</code>：在一行日志里找到 <b>13 到 19 位</b>的数字（数字之间可以夹<b>一个空格或一个连字符</b>，如 <code>4242 4242 4242 4242</code>、<code>4111-1111-1111-1111</code>），只有<b>通过 Luhn</b> 的才打码，不通过的原样保留。</li>
</ul>
<p>打码规则：把整段（含中间的空格和连字符）替换成 <code>*</code> 乘以（数字个数 - 4），再接上最后 4 位数字。也就是分隔符被去掉，星号数量等于被遮的数字个数。</p>
<p>例：<code>"card=4242 4242 4242 4242 ok"</code> 变成 <code>"card=************4242 ok"</code>（12 个星号）。数字长度不在 13–19 位的（如 5 位的 id、20 位的长串）不动。用 <code>re.sub</code> 加回调函数来写。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import re

def luhn_ok(digits):
    pass


def redact(line):
    pass
`,
R`check("Luhn 通过", luhn_ok("4242424242424242"), True)
check("Luhn 教科书例子", luhn_ok("79927398713"), True)
check("Luhn 不通过", luhn_ok("4242424242424241"), False)
check("带空格的卡号", redact("card=4242 4242 4242 4242 ok"), "card=************4242 ok")
check("带连字符", redact("pay 4111-1111-1111-1111 done"), "pay ************1111 done")
check("连续 15 位 Amex", redact("amex 378282246310005"), "amex ***********0005")
check("不通过 Luhn 原样保留", redact("card=4242 4242 4242 4241 ok"), "card=4242 4242 4242 4241 ok")
check("一行两张卡", redact("a=4242424242424242 b=4111111111111111"), "a=************4242 b=************1111")
check("短数字不动", redact("user id=12345 code=987654"), "user id=12345 code=987654")
check("20 位长串不动", redact("trace 12345678901234567890"), "trace 12345678901234567890")
check("没有数字", redact("hello world"), "hello world")
`,
['先只做 luhn_ok：从右往左看每一位，奇偶不一样的处理。再想怎么在文本里“找到一长串数字”。', '正则：一个数字，后面跟 12 到 18 次（可选的一个空格或连字符，加一个数字），两头加 \\b。re.sub 的第二个参数可以是函数，它收到 match 对象，返回替换文字。', 'def repl(m): digits = re.sub(r"\\D", "", m.group(0)); 通过 Luhn 就返回 "*" * (len(digits) - 4) + digits[-4:]，否则返回 m.group(0)。'],
R`import re

CARD_RE = re.compile(r"\b\d(?:[ -]?\d){12,18}\b")

def luhn_ok(digits):
    total = 0
    for i, ch in enumerate(reversed(digits)):
        d = int(ch)
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def redact(line):
    def repl(m):
        text = m.group(0)
        digits = re.sub(r"\D", "", text)
        if luhn_ok(digits):
            return "*" * (len(digits) - 4) + digits[-4:]
        return text

    return CARD_RE.sub(repl, line)
`,
'先用正则“宽松地找候选”，再用 Luhn “严格地确认”，这样才不会把订单号、时间戳误伤。两头的 \\b 保证不会从一个更长的数字串中间截一段出来。时间复杂度和行长度成正比。',
[['保留前 6 位和后 4 位（BIN + last4）。', '把 digits[-4:] 换成 digits[:6] 加中间的星号再加 digits[-4:]。'], ['保留原来的空格位置，只把数字换成 *。', '回调里遍历 text，数字换 *，其它字符原样；最后 4 位保留。'], ['一次处理多行日志文本。', 'text.splitlines() 后逐行 redact，再用换行连起来。']]),

VQ('vd3', '中', '校验 Webhook 签名',
R`<p>支付平台给你的服务器发 webhook 时，会在请求头里带一个签名，你要验证它真的来自平台、没被篡改、也不是很久以前的旧请求被人重放。</p>
<p>写 <code>verify(header, body, secret, now, tolerance=300)</code>，返回 <code>True</code> / <code>False</code>。</p>
<ul>
<li><code>header</code> 长这样：<code>"t=1700000000,v1=abc...,v1=def..."</code>，用逗号分段，每段是 <code>名字=值</code>。<code>t</code> 是时间戳（整数秒）；<code>v1</code> 是签名（十六进制），<b>可以出现多次</b>（密钥轮换时）；其它名字（如 <code>v0</code>）一律忽略，不能拿来当有效签名。</li>
<li>签名内容是字符串 <code>f"{t}.{body}"</code>（时间戳、一个点、请求体原文），用 HMAC-SHA256，密钥是 <code>secret</code>，结果转成十六进制字符串。</li>
<li>只要<b>任意一个</b> <code>v1</code> 和你算出的相等就通过。比较必须用 <code>hmac.compare_digest</code>（防止通过比较耗时猜出签名）。</li>
<li>如果 <code>now</code> 和 <code>t</code> 相差超过 <code>tolerance</code> 秒（前后都算，正好等于 tolerance 还算可以），拒绝。</li>
<li>没有 <code>t</code>、<code>t</code> 不是数字、或者一个 <code>v1</code> 都没有，返回 <code>False</code>。</li>
</ul>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import hashlib
import hmac

def verify(header, body, secret, now, tolerance=300):
    pass
`,
R`import hashlib
import hmac

def make_sig(t, body, secret):
    return hmac.new(secret.encode(), f"{t}.{body}".encode(), hashlib.sha256).hexdigest()

body = '{"id": "evt_1"}'
good = make_sig(1700000000, body, "whsec_test")
check("正确签名", verify(f"t=1700000000,v1={good}", body, "whsec_test", 1700000100), True)
check("密钥错", verify(f"t=1700000000,v1={good}", body, "whsec_other", 1700000100), False)
check("body 被改", verify(f"t=1700000000,v1={good}", body + " ", "whsec_test", 1700000100), False)
check("多个 v1 有一个对", verify(f"t=1700000000,v1={'0' * 64},v1={good}", body, "whsec_test", 1700000100), True)
check("多个 v1 都错", verify(f"t=1700000000,v1={'0' * 64},v1={'1' * 64}", body, "whsec_test", 1700000100), False)
check("v0 不算", verify(f"t=1700000000,v0={good}", body, "whsec_test", 1700000100), False)
check("v0 错加 v1 对", verify(f"t=1700000000,v0=abc,v1={good}", body, "whsec_test", 1700000100), True)
check("太旧", verify(f"t=1700000000,v1={good}", body, "whsec_test", 1700000400), False)
check("正好 300 秒", verify(f"t=1700000000,v1={good}", body, "whsec_test", 1700000300), True)
check("时间戳在未来太远", verify(f"t=1700000000,v1={good}", body, "whsec_test", 1699999000), False)
check("自定义 tolerance", verify(f"t=1700000000,v1={good}", body, "whsec_test", 1700000400, tolerance=600), True)
check("没有 t", verify(f"v1={good}", body, "whsec_test", 1700000100), False)
check("空 header", verify("", body, "whsec_test", 1700000100), False)
`,
['先把 header 拆成 t 和一堆 v1，别急着算签名。想清楚什么情况直接返回 False。', 'header.split(",") 分段，每段用 partition("=") 拆成名字和值。签名：hmac.new(密钥字节, 内容字节, hashlib.sha256).hexdigest()。比较用 hmac.compare_digest，两边都要先 .encode()。', 'for sig in signatures: if hmac.compare_digest(expected.encode(), sig.encode()): return True；循环后 return False。时间检查：abs(now - int(timestamp)) > tolerance。'],
R`import hashlib
import hmac

def verify(header, body, secret, now, tolerance=300):
    timestamp = None
    signatures = []
    for part in header.split(","):
        key, _, value = part.strip().partition("=")
        if key == "t":
            timestamp = value
        elif key == "v1":
            signatures.append(value)
    if timestamp is None or not timestamp.isdigit() or not signatures:
        return False
    if abs(now - int(timestamp)) > tolerance:
        return False
    signed = f"{timestamp}.{body}"
    expected = hmac.new(secret.encode(), signed.encode(), hashlib.sha256).hexdigest()
    for sig in signatures:
        if hmac.compare_digest(expected.encode(), sig.encode()):
            return True
    return False
`,
'三道防线：时间窗口防重放，HMAC 防篡改，compare_digest 防计时攻击。签名里包含时间戳，所以攻击者不能只改时间戳。先拆 header、先查时间、最后才算 HMAC，不合格的请求尽早拒绝。O(body 长度)。',
[['请求体很大，需要边读边算。', 'hmac.new(...) 之后多次 .update(块)，最后 hexdigest()。'], ['支持 SHA-512 或多种方案。', '把方案名和哈希函数放进字典，按 header 里出现的名字找。'], ['返回具体的失败原因而不是 False。', '把每个 return False 换成 raise ValueError("原因")，或返回 (False, 原因)。']]),

VQ('vd4', '中', '幂等的扣款处理器',
R`<p>网络不稳时客户端会重试请求，如果每次重试都扣一次钱就糟了。解决办法是<b>幂等键（idempotency key）</b>：同一个 key 的请求只真正执行一次。</p>
<p>写类 <code>IdempotentHandler</code>：</p>
<ul>
<li><code>IdempotentHandler(clock)</code>：<code>clock</code> 是一个不带参数的函数，调用它返回当前时间（秒）。类里有 <code>self.charges</code>，记录真正扣了几次款，从 0 开始。</li>
<li><code>create_charge(key, amount, currency)</code>：新 key 就扣一次款（<code>charges</code> 加 1），返回一个字典 <code>{"id": "ch_1", "amount": ..., "currency": ...}</code>（id 是 <code>"ch_"</code> 加上当前 <code>charges</code> 的数字），并把参数和结果存起来。</li>
<li><b>同一个 key 再来</b>，参数（amount 和 currency）相同：直接返回<b>第一次保存的结果</b>，不扣款。参数不同：抛 <code>ValueError("idempotency key reused with different parameters")</code>。</li>
<li>key 长度超过 255 个字符：抛 <code>ValueError("idempotency key too long")</code>，不扣款。</li>
<li>保存的结果只在 24 小时（86400 秒）内有效：从保存起算，经过的时间小于 86400 秒才算有效；等于或超过就当这个 key 没出现过，可以重新用（包括换参数），并重新扣款。</li>
</ul>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`class IdempotentHandler:
    def __init__(self, clock):
        self.clock = clock
        self.saved = {}
        self.charges = 0

    def create_charge(self, key, amount, currency):
        pass
`,
R`def msg(fn):
    try:
        fn()
    except ValueError as e:
        return str(e)
    return "no error"

t = [1000]
h = IdempotentHandler(lambda: t[0])
r1 = h.create_charge("k1", 500, "usd")
check("首次扣款", (r1["amount"], r1["currency"], h.charges), (500, "usd", 1))
check("重复 key 返回同一结果", h.create_charge("k1", 500, "usd"), r1)
check("不重复扣款", h.charges, 1)
check("不同 key 扣新款", (h.create_charge("k2", 500, "usd") == r1, h.charges), (False, 2))
check("金额不同报错", msg(lambda: h.create_charge("k1", 999, "usd")), "idempotency key reused with different parameters")
check("币种不同报错", msg(lambda: h.create_charge("k1", 500, "eur")), "idempotency key reused with different parameters")
check("报错不扣款", h.charges, 2)
check("key 255 字符可以", h.create_charge("a" * 255, 1, "usd")["amount"], 1)
check("key 256 字符报错", msg(lambda: h.create_charge("a" * 256, 1, "usd")), "idempotency key too long")
t[0] = 1000 + 86399
check("差一秒到期仍返回旧结果", h.create_charge("k1", 500, "usd"), r1)
t[0] = 1000 + 86400
r3 = h.create_charge("k1", 999, "eur")
check("到期后可换参数", (r3["amount"], r3["currency"], r3 == r1), (999, "eur", False))
check("到期后重新扣款", h.charges, 4)
`,
['先想清楚每个 key 要记住什么：当时的参数、结果、保存时间。用字典存。', 'create_charge 的顺序：先查 key 长度；取当前时间；如果 key 在字典里且没过期，就比参数：相同返回旧结果，不同抛错；其它情况才扣新款。', 'self.saved[key] = (params, result, now)；判断有效：now - created < 86400。'],
R`class IdempotentHandler:
    def __init__(self, clock):
        self.clock = clock
        self.saved = {}
        self.charges = 0

    def create_charge(self, key, amount, currency):
        if len(key) > 255:
            raise ValueError("idempotency key too long")
        now = self.clock()
        params = (amount, currency)
        if key in self.saved:
            old_params, old_result, created = self.saved[key]
            if now - created < 86400:
                if old_params != params:
                    raise ValueError("idempotency key reused with different parameters")
                return old_result
        self.charges += 1
        result = {"id": "ch_" + str(self.charges), "amount": amount, "currency": currency}
        self.saved[key] = (params, result, now)
        return result
`,
'核心是“先查记录再动手”：命中且有效就原样返回，这样重试多少次都只扣一次。过期的记录等于不存在，直接覆盖。把时钟当参数传进来，测试时就能用假时钟，不用真的等 24 小时。每次操作 O(1)。',
[['过期的记录一直占内存，要清理。', '每次调用时顺便删掉所有过期的 key，或者用 OrderedDict 从头部删。'], ['请求正在处理中时，另一个相同 key 的请求同时到达。', '多存一个状态 "in_progress"，第二个请求返回冲突错误。'], ['失败的扣款（抛异常）要不要保存？', '想清楚：只保存成功的，还是连失败也保存同样的错误。']]),

VQ('vd5', '中', '指数退避重试（full jitter）',
R`<p>调用外部服务偶尔会临时失败，这时应该<b>隔一会再试</b>，而且每次等得更久（指数退避），再加一点随机（jitter），免得一大堆客户端在同一时刻一起重试。</p>
<p>先定义异常：<code>class TransientError(Exception)</code>（表示“临时错误，可以重试”，已在代码里给出）。写：</p>
<p><code>retry(fn, max_attempts=5, base=0.5, cap=8.0, sleep=time.sleep, rng=random.random)</code></p>
<ul>
<li>调用 <code>fn()</code>（不带参数），成功就返回它的返回值。</li>
<li>只有抛 <code>TransientError</code> 才重试；抛<b>别的异常</b>立刻原样向外抛，不重试、不等待。</li>
<li>第 n 次失败后（n 从 0 开始数）等待 <code>min(cap, base * 2**n) * rng()</code> 秒，用传进来的 <code>sleep</code> 函数去等。<code>rng()</code> 返回 0 到 1 之间的小数。</li>
<li>一共最多尝试 <code>max_attempts</code> 次。最后一次也失败了，就<b>不再等待</b>，直接把这个 <code>TransientError</code> 抛出去。</li>
</ul>
<p>例：前 2 次失败第 3 次成功，<code>rng</code> 固定返回 1.0，则 sleep 依次收到 0.5 和 1.0。<code>sleep</code> 和 <code>rng</code> 做成参数，是为了测试时可以换成假的。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import random
import time

class TransientError(Exception):
    pass


def retry(fn, max_attempts=5, base=0.5, cap=8.0, sleep=time.sleep, rng=random.random):
    pass
`,
R`def make_flaky(fail_times, exc=TransientError):
    state = {"calls": 0}
    def fn():
        state["calls"] += 1
        if state["calls"] <= fail_times:
            raise exc("fail " + str(state["calls"]))
        return "ok"
    return fn, state

def run(fn, **kw):
    waits = []
    try:
        out = retry(fn, sleep=waits.append, **kw)
    except Exception as e:
        return ("raised", type(e).__name__, str(e), waits)
    return ("ok", out, waits)

fn, st = make_flaky(0)
check("一次成功不等待", run(fn, rng=lambda: 1.0), ("ok", "ok", []))
fn, st = make_flaky(2)
check("失败两次后成功", run(fn, rng=lambda: 1.0), ("ok", "ok", [0.5, 1.0]))
check("调用次数", st["calls"], 3)
fn, st = make_flaky(2)
check("jitter 乘 rng", run(fn, rng=lambda: 0.5), ("ok", "ok", [0.25, 0.5]))
fn, st = make_flaky(99)
check("用尽次数抛最后一个错", run(fn, max_attempts=3, rng=lambda: 1.0), ("raised", "TransientError", "fail 3", [0.5, 1.0]))
check("尝试了 3 次", st["calls"], 3)
fn, st = make_flaky(99)
check("cap 封顶", run(fn, base=0.5, cap=2.0, rng=lambda: 1.0), ("raised", "TransientError", "fail 5", [0.5, 1.0, 2.0, 2.0]))
fn, st = make_flaky(5, exc=ValueError)
check("别的异常立刻抛", run(fn, rng=lambda: 1.0), ("raised", "ValueError", "fail 1", []))
check("只调用一次", st["calls"], 1)
`,
['先写能工作的“尝试 max_attempts 次”的循环，再想等待时间和最后一次不等待。', '用 for attempt in range(max_attempts)，里面 try: return fn()，except TransientError: 处理。attempt 正好就是公式里的 n。', 'except 里：如果是最后一次（attempt == max_attempts - 1）就 raise；否则 sleep(min(cap, base * 2 ** attempt) * rng())。'],
R`import random
import time

class TransientError(Exception):
    pass


def retry(fn, max_attempts=5, base=0.5, cap=8.0, sleep=time.sleep, rng=random.random):
    for attempt in range(max_attempts):
        try:
            return fn()
        except TransientError:
            if attempt == max_attempts - 1:
                raise
            sleep(min(cap, base * 2 ** attempt) * rng())
`,
'只捕获 TransientError，别的异常（比如代码 bug）不该被吞掉重试。最后一次失败后再 sleep 毫无意义，所以直接 raise。cap 防止等待时间无限翻倍，jitter 让大家的重试时间错开。最多 max_attempts 次调用。',
[['总等待时间不能超过 deadline 秒。', '累计已等待时间，超了就抛错；或把 sleep 时间截到剩余时间。'], ['只对某些 HTTP 状态码（429、503）重试。', '抛出带 status 的异常，在 except 里判断 status 是否可重试。'], ['equal jitter：等待时间是一半固定加一半随机。', 'half = delay / 2，等待 half + half * rng()。']]),

VQ('vd6', '难', '解析布尔规则表达式',
R`<p>风控系统里的规则是一句字符串，如：</p>
<p><code>(merchant == "bob and sons" AND amount_over_limit) OR NOT is_trusted</code></p>
<p>写 <code>evaluate(expr, tx)</code>，<code>tx</code> 是一个字典（一笔交易的字段），返回 <code>True</code> / <code>False</code>。语法：</p>
<ul>
<li><b>比较</b>：<code>字段名 == "字符串"</code>，字符串用双引号包住，里面可以有空格、括号、甚至 <code>and</code> / <code>or</code> 这些词，都当普通文字。字段不存在时比较结果是 <code>False</code>。</li>
<li><b>布尔字段</b>：直接写字段名，如 <code>is_trusted</code>，取 <code>tx</code> 里的值；字段不存在当 <code>False</code>。字段名由字母、数字、下划线组成，不以数字开头（<code>ANDROID</code> 这种以 AND 开头的名字是普通字段名，只有<b>整个词</b>等于 AND / OR / NOT 才是关键字）。</li>
<li><b>运算</b>：<code>AND</code>、<code>OR</code>、<code>NOT</code>（只认大写），可以用括号嵌套。优先级：<code>NOT</code> 最高，其次 <code>AND</code>，最低 <code>OR</code>。同级从左到右。</li>
<li>语法写错（括号不配对、缺操作数、多余的字符、引号没闭合）抛 <code>ValueError</code>。</li>
</ul>
<p>建议分三步写：<b>分词</b>（字符串切成一个个“词”）→ <b>递归下降解析</b>（每个优先级一个函数，产出一棵小树）→ <b>求值</b>。例：<code>a OR b AND c</code> 读作 <code>a OR (b AND c)</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def evaluate(expr, tx):
    pass
`,
R`def raises(expr, tx):
    try:
        evaluate(expr, tx)
    except ValueError:
        return True
    return False

check("布尔字段", evaluate("is_trusted", {"is_trusted": True}), True)
check("缺失字段当 False", evaluate("flagged", {}), False)
check("NOT 缺失字段", evaluate("NOT flagged", {}), True)
check("字符串比较", evaluate('merchant == "acme"', {"merchant": "acme"}), True)
check("字符串里有 and", evaluate('merchant == "bob and sons"', {"merchant": "bob and sons"}), True)
check("字符串不相等", evaluate('merchant == "bob and sons"', {"merchant": "bob"}), False)
check("字符串里有括号", evaluate('name == "a (b)"', {"name": "a (b)"}), True)
check("AND 优先于 OR", evaluate("a OR b AND c", {"a": True, "b": False, "c": False}), True)
check("NOT 优先于 AND", evaluate("NOT a AND b", {"a": True, "b": False}), False)
check("括号改变顺序", evaluate("(a OR b) AND c", {"a": True, "c": False}), False)
check("括号后为真", evaluate("(a OR b) AND c", {"a": True, "c": True}), True)
check("双重 NOT", evaluate("NOT NOT a", {"a": True}), True)
check("嵌套括号", evaluate("NOT (a AND (b OR c))", {"a": True, "b": False, "c": True}), False)
check("关键字前缀是普通字段", evaluate("ANDROID", {"ANDROID": True}), True)
check("完整例子 1", evaluate('(merchant == "bob and sons" AND amount_over_limit) OR NOT is_trusted', {"merchant": "bob and sons", "amount_over_limit": True, "is_trusted": True}), True)
check("完整例子 2", evaluate('(merchant == "bob and sons" AND amount_over_limit) OR NOT is_trusted', {"merchant": "bob and sons", "amount_over_limit": False, "is_trusted": True}), False)
check("完整例子 3", evaluate('(merchant == "bob and sons" AND amount_over_limit) OR NOT is_trusted', {"merchant": "x"}), True)
check("缺操作数报错", raises("a AND", {"a": True}), True)
check("括号不配对报错", raises("(a OR b", {"a": True}), True)
check("多余的右括号报错", raises("a )", {"a": True}), True)
check("引号没闭合报错", raises('m == "abc', {"m": "abc"}), True)
`,
['不要想一口吃完。先把字符串切成词（括号、==、字符串、名字、AND/OR/NOT）。然后优先级最低的 OR 最先拆，最高的 NOT 最后拆。', '解析函数一层调一层：parse_or 调 parse_and，parse_and 调 parse_not，parse_not 调 parse_atom（括号里面又回到 parse_or）。每层用 while 循环吃掉自己的运算符。', 'def parse_or(self): node = self.parse_and(); while self.peek() == "OR": self.take("OR"); node = ("or", node, self.parse_and())。parse_and 同理，换成 AND 和 parse_not。'],
R`def tokenize(expr):
    tokens = []
    i = 0
    while i < len(expr):
        ch = expr[i]
        if ch.isspace():
            i += 1
        elif ch in "()":
            tokens.append((ch, ch))
            i += 1
        elif expr.startswith("==", i):
            tokens.append(("==", "=="))
            i += 2
        elif ch == '"':
            end = expr.find('"', i + 1)
            if end == -1:
                raise ValueError("unterminated string")
            tokens.append(("STR", expr[i + 1:end]))
            i = end + 1
        elif ch.isalpha() or ch == "_":
            j = i
            while j < len(expr) and (expr[j].isalnum() or expr[j] == "_"):
                j += 1
            word = expr[i:j]
            if word in ("AND", "OR", "NOT"):
                tokens.append((word, word))
            else:
                tokens.append(("NAME", word))
            i = j
        else:
            raise ValueError("bad character " + ch)
    return tokens


class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0

    def peek(self):
        if self.pos < len(self.tokens):
            return self.tokens[self.pos][0]
        return None

    def take(self, kind):
        if self.peek() != kind:
            raise ValueError("expected " + kind)
        value = self.tokens[self.pos][1]
        self.pos += 1
        return value

    def parse_or(self):
        node = self.parse_and()
        while self.peek() == "OR":
            self.take("OR")
            node = ("or", node, self.parse_and())
        return node

    def parse_and(self):
        node = self.parse_not()
        while self.peek() == "AND":
            self.take("AND")
            node = ("and", node, self.parse_not())
        return node

    def parse_not(self):
        if self.peek() == "NOT":
            self.take("NOT")
            return ("not", self.parse_not())
        return self.parse_atom()

    def parse_atom(self):
        if self.peek() == "(":
            self.take("(")
            node = self.parse_or()
            self.take(")")
            return node
        name = self.take("NAME")
        if self.peek() == "==":
            self.take("==")
            return ("cmp", name, self.take("STR"))
        return ("var", name)


def eval_node(node, tx):
    kind = node[0]
    if kind == "cmp":
        return tx.get(node[1]) == node[2]
    if kind == "var":
        return bool(tx.get(node[1], False))
    if kind == "not":
        return not eval_node(node[1], tx)
    if kind == "and":
        return eval_node(node[1], tx) and eval_node(node[2], tx)
    return eval_node(node[1], tx) or eval_node(node[2], tx)


def evaluate(expr, tx):
    parser = Parser(tokenize(expr))
    node = parser.parse_or()
    if parser.peek() is not None:
        raise ValueError("unexpected token")
    return eval_node(node, tx)
`,
'优先级靠“函数的调用层次”实现：越晚被调用的越先结合，所以最底层的 NOT 优先级最高，最顶层的 OR 最低。字符串在分词阶段就被整块吃掉，所以里面的 and 不会被误当运算符。分词、解析、求值各 O(n)。',
[['加比较运算符 != 和 >、<，右边可以是数字。', '分词多认几种符号和数字；cmp 节点多带一个运算符。'], ['加 IN 运算：country IN ("US", "CA")。', 'parse_atom 里在名字后面看到 IN，就读括号里一串字符串。'], ['把表达式先编译成树，对一万笔交易重复使用。', 'parse 只做一次，对每笔交易只调 eval_node。']]),
];
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {
  vd1: { intro: X`这题像“批改作业”：老师拿到一张表，要一行行检查有没有漏填、有没有填错，最后写出一张“问题清单”。最后一问是检查“谁依赖谁”会不会绕成一个圈（A 等 B，B 又等 A，谁也动不了）。`,
steps: [
[X`    errors = []`, X`先准备一个空列表，发现一个问题就往里放一句话，最后整个交出去。`],
[X`    rows = list(csv.reader(io.StringIO(csv_text)))`, X`CSV 就是用逗号隔开的文本。<code>io.StringIO</code> 把一大段字符串假装成一个“文件”，<code>csv.reader</code> 一行一行读它，每行变成一个小列表，如 <code>["2", "", "b@x.com"]</code>。外面套 <code>list(...)</code> 把所有行收进一个大列表。`],
[X`    header = [h.strip() for h in rows[0]]`, X`第一行是表头。<code>.strip()</code> 去掉两头的空格。方括号里这种写法叫“列表推导”：对每个 <code>h</code> 做 strip，收集成新列表。`],
[X`    for i, name in enumerate(header):
        if name == "":
            errors.append(f"line 1: empty header at column {i + 1}")`, X`<code>enumerate</code> 一边遍历一边给编号（从 0 开始）。名字是空的就记一条错误。<code>f"..."</code> 是 f-string：花括号里的东西会被算出来塞进文字里；编号从 0 开始，所以 <code>i + 1</code> 才是人说的“第几列”。`],
[X`    for line_no, row in enumerate(rows, start=1):
        if line_no == 1 or not row:
            continue`, X`再遍历所有行，<code>start=1</code> 让编号从 1 开始，正好是行号。第 1 行（表头）和空行（<code>not row</code>，空列表算“假”）直接 <code>continue</code>，意思是“跳过这一圈”。`],
[X`            value = row[i].strip() if i < len(row) else ""`, X`取这一列的值。如果这行太短，没有第 i 列，就当它是空字符串。这种 <code>A if 条件 else B</code> 是“一行版的 if”。`],
[X`            if value == "":
                errors.append(f"line {line_no}: missing {name}")`, X`值是空的，就记“第几行缺了哪一列”。`],
[X`            if value != "" and value not in ids:`, X`外键检查：值不是空，而且不在“被引用列的所有值”（<code>ids</code>）里，就是找不到。<code>ids</code> 是一个 set（集合），查有没有的速度很快。`],
[X`def has_cycle(deps):
    state = {}`, X`环检测。<code>state</code> 字典记每个点的状态：没来过（字典里没有）、"doing"（正在走的这条路上）、"done"（走完了，确认没问题）。`],
[X`        if state.get(node) == "doing":
            return True`, X`又走回了“正在走的路”上的点，说明转了一个圈，有环！`],
[X`        state[node] = "doing"
        for nxt in deps.get(node, []):
            if visit(nxt):
                return True
        state[node] = "done"
        return False`, X`标成“正在走”，把它依赖的每一个点都走一遍（<code>deps.get(node, [])</code>：没有记录就当空列表）。任何一条路发现环就一路返回 True；都走完了，标成 done。`],
[X`    for node in deps:
        if visit(node):
            return True
    return False`, X`图可能分成好几块，所以每个点都当一次起点。全都没发现环才返回 False。`]],
trap: X`行号从表头算起：第一条数据是第 2 行，别忘了 <code>start=1</code>。外键要先把整列的值收集完再检查，因为被引用的人可能排在后面。` },

  vd2: { intro: X`银行卡号有个“自检规则”叫 Luhn：随便乱敲的数字大概率通不过，真卡号才能通过。所以我们先用“正则”在文字里把像卡号的一长串数字圈出来，再用 Luhn 确认真伪，真的才打码。`,
steps: [
[X`CARD_RE = re.compile(r"\b\d(?:[ -]?\d){12,18}\b")`, X`正则就是“找文字的模板”。<code>\d</code> 是一个数字；<code>(?:[ -]?\d)</code> 是“可选的一个空格或连字符，再跟一个数字”；<code>{12,18}</code> 表示重复 12 到 18 次，加上开头那 1 个，共 13–19 位。<code>\b</code> 表示“词的边界”，保证不会从更长的数字串中间切一段。<code>re.compile</code> 先把模板准备好。`],
[X`    total = 0`, X`Luhn 的总和，从 0 开始。`],
[X`    for i, ch in enumerate(reversed(digits)):`, X`<code>reversed</code> 把数字串倒过来，因为规则是从最右边开始数。<code>i</code> 是编号（从 0 开始），<code>ch</code> 是这一位的字符。`],
[X`        d = int(ch)`, X`字符 "4" 变成数字 4，才能做乘法。`],
[X`        if i % 2 == 1:`, X`<code>%</code> 是取余数。<code>i % 2 == 1</code> 就是“编号是奇数”，也就是从右数的第 2、4、6… 位，这些要翻倍。`],
[X`            d *= 2
            if d > 9:
                d -= 9`, X`<code>d *= 2</code> 就是 <code>d = d * 2</code>。翻倍后超过 9 就减 9（等于把两位数的各位加起来）。`],
[X`        total += d`, X`把这一位加进总和。`],
[X`    return total % 10 == 0`, X`总和能被 10 整除就是真卡号。这一行直接返回 True 或 False。`],
[X`    def repl(m):`, X`在函数里再写一个小函数。<code>re.sub</code> 每找到一处卡号，就会把它（一个 match 对象 <code>m</code>）交给这个小函数，用它返回的文字去替换原文。`],
[X`        text = m.group(0)`, X`<code>m.group(0)</code> 是找到的整段原文，如 <code>"4242 4242 4242 4242"</code>。`],
[X`        digits = re.sub(r"\D", "", text)`, X`<code>\D</code> 表示“不是数字的字符”。把它们全替换成空，就得到纯数字串。`],
[X`            return "*" * (len(digits) - 4) + digits[-4:]`, X`<code>"*" * 12</code> 是 12 个星号。<code>digits[-4:]</code> 取最后 4 位。拼起来，空格自然就不见了。`],
[X`        return text`, X`没通过 Luhn：原文一个字都不改，还回去。`],
[X`    return CARD_RE.sub(repl, line)`, X`让模板去整行日志里找，每找到一处就调用 <code>repl</code> 替换，一行里有几张卡都能处理。`]],
trap: X`只看“像不像卡号”会误伤订单号和时间戳，必须再过 Luhn。还有：数字长度不在 13–19 的不能动，所以正则两头要有 <code>\b</code>。` },

  vd3: { intro: X`平台寄来一封信，信上盖了一个“防伪章”（签名）。你用只有你和平台知道的密钥，自己也盖一遍章，对得上才相信。再看寄信日期，太旧的信可能是别人偷来重发的，也不收。`,
steps: [
[X`    timestamp = None
    signatures = []`, X`准备两个“收纳盒”：一个放时间戳（先是 <code>None</code>，意思是“还没有”），一个放所有 v1 签名。`],
[X`    for part in header.split(","):`, X`<code>split(",")</code> 按逗号把 header 切成一段一段，如 <code>"t=1700000000"</code>。`],
[X`        key, _, value = part.strip().partition("=")`, X`<code>partition("=")</code> 在第一个等号处切成三份：前面、等号本身、后面。我们用 <code>key</code> 和 <code>value</code> 接前后两份，等号用 <code>_</code> 接住表示不要它。`],
[X`        if key == "t":
            timestamp = value
        elif key == "v1":
            signatures.append(value)`, X`名字是 t 就记下时间戳；是 v1 就放进签名列表；其它（比如 v0）不理它，直接忽略。`],
[X`    if timestamp is None or not timestamp.isdigit() or not signatures:
        return False`, X`没有时间戳、时间戳不是纯数字、或者一个签名都没有，直接拒绝。<code>isdigit()</code> 检查字符串是不是全是数字。`],
[X`    if abs(now - int(timestamp)) > tolerance:
        return False`, X`<code>abs</code> 是绝对值，所以过去太久和未来太远都算超时。超了就拒绝。`],
[X`    signed = f"{timestamp}.{body}"`, X`要盖章的内容：时间戳、一个点、请求体。这个格式是平台和你约定好的。`],
[X`    expected = hmac.new(secret.encode(), signed.encode(), hashlib.sha256).hexdigest()`, X`HMAC 是“用密钥盖章”的算法。<code>.encode()</code> 把文字变成字节（计算机算章只认字节）。<code>hexdigest()</code> 把结果变成一串十六进制文字，方便比较。`],
[X`    for sig in signatures:
        if hmac.compare_digest(expected.encode(), sig.encode()):
            return True
    return False`, X`逐个比对收到的签名，有一个对上就通过。比较用 <code>compare_digest</code>，不用 <code>==</code>：<code>==</code> 遇到第一个不同的字符就停，攻击者能靠“谁更快”一位一位猜出签名；<code>compare_digest</code> 不管对错用时一样。`]],
trap: X`v0 之类的别的方案要忽略，不能当成有效签名。时间差要用绝对值，否则“未来的时间戳”会被放过。` },

  vd4: { intro: X`想象你在饭店点单：服务员问“您点的是 12 号单吗？”。同一张单号你重复报多少次，厨房也只做一份。这就是幂等：同一个 key 重复请求，只真正扣一次钱，之后都返回第一次的结果。`,
steps: [
[X`class IdempotentHandler:
    def __init__(self, clock):`, X`<code>class</code> 是一个“带记忆的工具箱”。<code>__init__</code> 在创建时自动运行一次，用来做初始设置。<code>clock</code> 是一个函数，调用它就知道现在几点。`],
[X`        self.clock = clock
        self.saved = {}
        self.charges = 0`, X`<code>self.</code> 开头的变量是工具箱自己的“记忆”：时钟、一本小账本 <code>saved</code>（key 对应保存的内容）、已扣款次数。`],
[X`        if len(key) > 255:
            raise ValueError("idempotency key too long")`, X`key 太长就拒绝。<code>raise</code> 是“主动报错”，程序会在这里停下，把错误交给调用的人。`],
[X`        now = self.clock()`, X`问时钟现在几点。把时间放进一个变量，后面都用它，保证这次调用里前后一致。`],
[X`        params = (amount, currency)`, X`把金额和币种打包成一个元组（不能修改的小组合），方便一次比较两个。`],
[X`        if key in self.saved:
            old_params, old_result, created = self.saved[key]`, X`这个 key 以前来过吗？来过的话，把当时存的三样东西拆出来：参数、结果、保存时间。`],
[X`            if now - created < 86400:`, X`距离保存过了多少秒，小于 86400（24 小时）才算有效。过期的就当没来过，什么都不做，往下走去重新扣款。`],
[X`                if old_params != params:
                    raise ValueError("idempotency key reused with different parameters")
                return old_result`, X`有效期内：参数不一样，说明有人拿同一个 key 想做另一件事，报错；参数一样，就是重试，把第一次的结果原样还回去，并且不扣款。`],
[X`        self.charges += 1`, X`走到这里才是真的要扣款。次数加 1（<code>+= 1</code> 就是“自己加 1”）。`],
[X`        result = {"id": "ch_" + str(self.charges), "amount": amount, "currency": currency}`, X`造一个结果字典。<code>str(...)</code> 把数字变成文字，才能和 <code>"ch_"</code> 拼在一起。`],
[X`        self.saved[key] = (params, result, now)
        return result`, X`存进账本（如果是过期的旧记录，就被新的覆盖），再把结果交出去。`]],
trap: X`报错要发生在扣款之前，否则“报错了但钱已经扣了”。过期的判断是“小于 86400 才有效”，刚好 86400 秒就已经过期。` },

  vd5: { intro: X`打电话没人接，你不会每秒钟狂打一次。你会等 1 分钟再打，没通再等 2 分钟，再等 4 分钟……每次等得更久，还要加一点随机，免得大家同时打过去把对方挤垮。这就是“指数退避加随机”。`,
steps: [
[X`class TransientError(Exception):
    pass`, X`自己定义一种错误，名字叫“临时错误”。<code>(Exception)</code> 表示它是一种异常，<code>pass</code> 表示里面不用加别的东西。以后遇到可以重试的情况，就抛这种错。`],
[X`    for attempt in range(max_attempts):`, X`<code>range(5)</code> 依次给出 0、1、2、3、4。<code>attempt</code> 是第几次尝试，也正好是公式里的 n。`],
[X`        try:
            return fn()`, X`<code>try</code> 的意思是“试试看”。调用 <code>fn()</code>，成功了就用 <code>return</code> 把结果交出去，整个函数结束，不再重试。`],
[X`        except TransientError:`, X`如果刚才出了 TransientError 这种错，程序跳到这里处理。别的种类的错不会被这一行接住，会直接继续向外抛，正好符合“别的异常立刻抛”。`],
[X`            if attempt == max_attempts - 1:
                raise`, X`如果这已经是最后一次尝试，就不要再等了。单独一个 <code>raise</code> 的意思是“把刚才接住的那个错原样再抛出去”。`],
[X`            sleep(min(cap, base * 2 ** attempt) * rng())`, X`<code>2 ** attempt</code> 是 2 的 attempt 次方：1、2、4、8…… 乘以 base 就是 0.5、1、2、4……。<code>min(cap, ...)</code> 取较小的，等待时间最多不超过 cap。<code>rng()</code> 给 0 到 1 之间的随机小数，乘上去就是“随机等一部分”。最后交给 <code>sleep</code> 去等。`]],
trap: X`最后一次失败后不要再 sleep。还有，不要用 <code>except Exception</code>，那样连代码 bug 都会被当成临时错误重试。` },

  vd6: { intro: X`这题要教电脑“读懂”一句规则，就像小学生读算式：先做括号，再乘除后加减。我们分三步：先把句子切成一个个词（分词），再按优先级把词搭成一棵树（解析），最后从树上算出结果（求值）。`,
steps: [
[X`def tokenize(expr):
    tokens = []
    i = 0`, X`分词：<code>tokens</code> 放切好的词；<code>i</code> 是“现在读到第几个字符”的指针。每个词用一个二元组 (种类, 内容) 表示。`],
[X`    while i < len(expr):
        ch = expr[i]
        if ch.isspace():
            i += 1`, X`<code>while</code> 是“只要条件成立就一直做”。取出当前字符；是空白（空格等）就跳过，指针往后挪 1。`],
[X`        elif ch in "()":
            tokens.append((ch, ch))
            i += 1`, X`是左括号或右括号，就记成一个词，指针后移。`],
[X`        elif expr.startswith("==", i):`, X`从第 i 个字符开始，是不是 <code>==</code>？`],
[X`        elif ch == '"':
            end = expr.find('"', i + 1)`, X`遇到双引号，字符串开始了。往后找下一个双引号的位置，<code>find</code> 找不到会返回 -1。`],
[X`            tokens.append(("STR", expr[i + 1:end]))
            i = end + 1`, X`把两个引号中间的整块文字当作一个 STR 词（里面的 and、括号都不会被当成运算符！），指针跳到结束引号的后面。<code>expr[i + 1:end]</code> 是“切片”，取从 i+1 到 end 之前的部分。`],
[X`        elif ch.isalpha() or ch == "_":`, X`字母或下划线开头，是一个名字（字段名或 AND/OR/NOT）。`],
[X`            while j < len(expr) and (expr[j].isalnum() or expr[j] == "_"):
                j += 1
            word = expr[i:j]`, X`让 j 往后走，直到不是字母、数字、下划线为止，<code>expr[i:j]</code> 就是整个词。这样 ANDROID 会被整体读成一个名字，不会被误当成 AND。`],
[X`            if word in ("AND", "OR", "NOT"):
                tokens.append((word, word))
            else:
                tokens.append(("NAME", word))`, X`整个词正好是三个关键字之一，就是运算符；否则是普通名字。`],
[X`class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0`, X`解析器：拿着词的列表和一个“读到第几个词”的指针 <code>pos</code>。用类是为了让下面几个函数共享这个指针。`],
[X`    def peek(self):
        if self.pos < len(self.tokens):
            return self.tokens[self.pos][0]
        return None`, X`<code>peek</code> 是“偷看”：只看下一个词是什么种类，不挪指针。没有词了返回 <code>None</code>。`],
[X`    def take(self, kind):
        if self.peek() != kind:
            raise ValueError("expected " + kind)`, X`<code>take</code> 是“吃掉”：下一个词必须是我要的种类，不是就报语法错误。`],
[X`        value = self.tokens[self.pos][1]
        self.pos += 1
        return value`, X`取出词的内容，指针前进一格，把内容交出去。`],
[X`    def parse_or(self):
        node = self.parse_and()
        while self.peek() == "OR":
            self.take("OR")
            node = ("or", node, self.parse_and())
        return node`, X`最低优先级 OR：先读一个 AND 级别的东西，只要后面还有 OR，就吃掉它，再读一个，把两边拼成 ("or", 左, 右) 的小树。`],
[X`    def parse_and(self):
        node = self.parse_not()
        while self.peek() == "AND":
            self.take("AND")
            node = ("and", node, self.parse_not())
        return node`, X`AND 的结构和 OR 一样，只是它的两边由更高优先级的 NOT 级别提供。这就是 AND 先于 OR 结合的原因：<code>a OR b AND c</code> 里的 b AND c 会先被 parse_and 抓成一块。`],
[X`    def parse_not(self):
        if self.peek() == "NOT":
            self.take("NOT")
            return ("not", self.parse_not())
        return self.parse_atom()`, X`NOT 后面还可以接 NOT，所以它自己调用自己（递归）。没有 NOT 就往下读最基本的单元。`],
[X`    def parse_atom(self):
        if self.peek() == "(":
            self.take("(")
            node = self.parse_or()
            self.take(")")
            return node`, X`遇到左括号：里面是一个完整的表达式，所以回到最顶层的 parse_or 从头读，读完必须有右括号。这样括号可以套多少层都行。`],
[X`        name = self.take("NAME")
        if self.peek() == "==":
            self.take("==")
            return ("cmp", name, self.take("STR"))
        return ("var", name)`, X`否则一定是名字。后面跟着 <code>==</code> 就是“比较”，读出右边的字符串；否则就是单独一个布尔字段。`],
[X`def eval_node(node, tx):
    kind = node[0]
    if kind == "cmp":
        return tx.get(node[1]) == node[2]`, X`求值：看这个节点的种类。比较节点：<code>tx.get(名字)</code> 取字段的值，缺失时是 <code>None</code>，不会等于字符串，自然是 False。`],
[X`    if kind == "var":
        return bool(tx.get(node[1], False))`, X`布尔字段：缺失时用默认值 False。<code>bool(...)</code> 把值变成真假。`],
[X`    if kind == "and":
        return eval_node(node[1], tx) and eval_node(node[2], tx)
    return eval_node(node[1], tx) or eval_node(node[2], tx)`, X`AND、OR 就是先分别算出左右两边（递归），再用 Python 的 and、or 合起来。`],
[X`    parser = Parser(tokenize(expr))
    node = parser.parse_or()`, X`整合：先分词，交给解析器，从最低优先级的 parse_or 开始读，得到整棵树。`],
[X`    if parser.peek() is not None:
        raise ValueError("unexpected token")
    return eval_node(node, tx)`, X`读完了还剩词没吃（比如多出一个右括号），说明语法不对。没问题就拿树去求值。`]],
trap: X`最常见的错：把所有运算符放在同一层处理，优先级就乱了。还有，字符串必须在分词时整块吃掉，不然里面的 and 会被当成运算符。` },
});
})();
