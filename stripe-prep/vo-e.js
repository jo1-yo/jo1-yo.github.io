(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};
globalThis.VO_PROBS['vo-e'] = [
VQ('ve1', '易', 'Bug Squash：退款额度算错',
'<p><b>Bug Squash 轮</b>：别人写好的代码，有 bug，你要找到并修好。下面是退款模块：<code>total_refunded(refunds, order_id)</code> 算某个订单已经退了多少钱；<code>can_refund(order, refunds, amount)</code> 判断这次再退 <code>amount</code> 分钱是否允许（累计退款不能超过订单金额，<b>刚好退完是允许的</b>）。</p>' +
'<p>症状：</p><ul><li>订单 <code>o1</code> 金额 1000，已经退了 400 和 300（共 700），再申请退 400，居然返回 <code>True</code>，应该是 <code>False</code>。</li><li>订单 <code>o1</code> 金额 1000，退款记录是 <code>[o1 退 600, o2 退 1]</code>，再退 400，应该允许（刚好退完），却返回了 <code>False</code>。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b>退款记录是字典列表，例如 <code>{"order_id": "o1", "amount": 400}</code>；订单是 <code>{"id": "o1", "amount": 1000}</code>。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def total_refunded(refunds, order_id):
    total = 0
    for i in range(len(refunds) - 1):
        if refunds[i]["order_id"] == order_id:
            total += refunds[i]["amount"]
    return total


def can_refund(order, refunds, amount):
    already = total_refunded(refunds, order["id"])
    return already + amount < order["amount"]
`,
R`refunds = [
    {"order_id": "o1", "amount": 400},
    {"order_id": "o2", "amount": 999},
    {"order_id": "o1", "amount": 300},
]
order = {"id": "o1", "amount": 1000}
check("累计只算本订单", total_refunded(refunds, "o1"), 700)
check("只有一笔时也要算", total_refunded([{"order_id": "o1", "amount": 50}], "o1"), 50)
check("没有退款", total_refunded([], "o1"), 0)
check("最后一笔要算进去", total_refunded([{"order_id": "o1", "amount": 1}, {"order_id": "o1", "amount": 2}], "o1"), 3)
check("超额不允许", can_refund(order, refunds, 400), False)
check("超 1 分不允许", can_refund(order, refunds, 301), False)
check("刚好退完允许", can_refund(order, refunds, 300), True)
check("刚好退完(另一种)", can_refund({"id": "o1", "amount": 1000}, [{"order_id": "o1", "amount": 600}, {"order_id": "o2", "amount": 1}], 400), True)
check("别的订单不受影响", can_refund({"id": "o3", "amount": 500}, refunds, 500), True)
`,
['先看哪个现象：第一个症状是“允许了不该允许的退款”，说明算出来的“已退款”比真实值小。问题多半在 total_refunded，不在 can_refund 的判断。', '用最小例子复现：refunds 只放一笔 {"order_id": "o1", "amount": 50}，调用 total_refunded(refunds, "o1")，在函数里 print(i) 看循环到底走了哪几个 i。再看第二个症状：刚好退完被拒绝，盯住 can_refund 最后那个比较符号。', 'range(len(refunds) - 1) 少了最后一个下标（经典 off-by-one）；比较 already + amount 和 order["amount"] 时，“刚好相等”应该算允许，所以符号要带等号。'],
R`def total_refunded(refunds, order_id):
    total = 0
    for i in range(len(refunds)):
        if refunds[i]["order_id"] == order_id:
            total += refunds[i]["amount"]
    return total


def can_refund(order, refunds, amount):
    already = total_refunded(refunds, order["id"])
    return already + amount <= order["amount"]
`,
'bug 1：range(len(refunds) - 1) 漏掉最后一笔退款（off-by-one）；bug 2：边界用了 < 而不是 <=，刚好退完被拒。找 bug 时先写最小例子，再对照“边界”（第一个、最后一个、刚好相等）逐个检查。时间 O(n)。',
[['退款可以分很多次，但单次退款不能超过 5000 分。', '在 can_refund 里再加一个 amount <= 5000 的条件。'], ['不用下标，直接 for r in refunds。', '去掉 range 和 i，从根上避免 off-by-one。']]),

VQ('ve2', '易', 'Bug Squash：银行账户让汇总崩了',
'<p>支付汇总函数 <code>summarize(payments)</code>。每条 payment 是字典，<code>type</code> 要么是 <code>"card"</code>（有 <code>card</code> 字段，里面有 <code>brand</code>），要么是 <code>"bank_account"</code>（有 <code>bank_account</code> 字段，<b>没有</b> <code>card</code>）。<code>amount</code> 是整数分，金额未知时是 <code>None</code>。</p>' +
'<p>函数应返回：<code>brands</code>（每个卡品牌的笔数，只算 card）、<code>bank_count</code>（银行账户笔数）、<code>total</code>（已知金额之和）、<code>missing_amount</code>（金额未知的笔数，这些不加进 total）。</p>' +
'<p>症状：</p><ul><li>列表里混进一笔银行账户，直接抛 <code>KeyError</code>。</li><li>有一笔 <code>amount</code> 是 <code>None</code>，<code>missing_amount</code> 却是 0（应该是 1）。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b></p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def summarize(payments):
    brands = {}
    bank_count = 0
    total = 0
    missing = 0
    for p in payments:
        brand = p["card"]["brand"]
        brands[brand] = brands.get(brand, 0) + 1
        if p["type"] == "bank_account":
            bank_count += 1
        amount = p["amount"]
        if not amount:
            amount = 0
        total += amount
    return {"brands": brands, "bank_count": bank_count, "total": total, "missing_amount": missing}
`,
R`cards = [
    {"id": "p1", "type": "card", "amount": 500, "card": {"brand": "visa"}},
    {"id": "p2", "type": "card", "amount": 300, "card": {"brand": "visa"}},
    {"id": "p3", "type": "card", "amount": 200, "card": {"brand": "amex"}},
]
check("只有银行卡", summarize(cards), {"brands": {"visa": 2, "amex": 1}, "bank_count": 0, "total": 1000, "missing_amount": 0})
mixed = cards + [{"id": "p4", "type": "bank_account", "amount": 700, "bank_account": {"bank_name": "x"}}]
check("混进银行账户", summarize(mixed), {"brands": {"visa": 2, "amex": 1}, "bank_count": 1, "total": 1700, "missing_amount": 0})
unknown = [
    {"id": "p5", "type": "card", "amount": None, "card": {"brand": "visa"}},
    {"id": "p6", "type": "card", "amount": 0, "card": {"brand": "visa"}},
    {"id": "p7", "type": "card", "amount": 50, "card": {"brand": "visa"}},
]
check("金额未知和 0 要分开", summarize(unknown), {"brands": {"visa": 3}, "bank_count": 0, "total": 50, "missing_amount": 1})
check("空列表", summarize([]), {"brands": {}, "bank_count": 0, "total": 0, "missing_amount": 0})
check("银行账户金额未知", summarize([{"id": "p8", "type": "bank_account", "amount": None, "bank_account": {}}]), {"brands": {}, "bank_count": 1, "total": 0, "missing_amount": 1})
`,
['两个症状是两个独立的问题：一个是“字段不存在”（KeyError），一个是“None 被悄悄当成别的值”。先分开处理。', '用一条银行账户 payment 当最小例子调用 summarize，看报错的是哪一行（KeyError 会告诉你缺的 key 是什么）。再用 amount 为 None 的一条，在 amount 处 print(repr(amount))，看它后面经过了哪个 if。', '访问 p["card"]["brand"] 之前要先判断 p["type"] == "card"；判断金额缺失要用 amount is None，并且在这个分支里把 missing 加 1，不要再加进 total。'],
R`def summarize(payments):
    brands = {}
    bank_count = 0
    total = 0
    missing = 0
    for p in payments:
        if p["type"] == "card":
            brand = p["card"]["brand"]
            brands[brand] = brands.get(brand, 0) + 1
        elif p["type"] == "bank_account":
            bank_count += 1
        amount = p["amount"]
        if amount is None:
            missing += 1
        else:
            total += amount
    return {"brands": brands, "bank_count": bank_count, "total": total, "missing_amount": missing}
`,
'bug 1：不同 type 的数据结构不同，不能无条件读 card 字段，先看 type 再读对应字段。bug 2：None 表示“不知道”，0 表示“就是 0”，两者含义不同；判断 None 要写 is None，不要用 if not amount。时间 O(n)。',
[['再加一种 type "wallet"，字段 wallet.provider，按 provider 计数。', '多一个 elif 分支和一个字典。'], ['p 里可能连 type 字段都没有。', '用 p.get("type") 代替 p["type"]，并把未知类型计入 unknown。']]),

VQ('ve3', '中', 'Bug Squash：超时重试后重复扣款',
'<p>一个简化的账本 <code>Ledger</code>：<code>deposit(account, amount)</code> 充值，<code>charge(request_id, account, amount)</code> 扣款。扣款返回 <code>{"status": "ok", "balance": 余额}</code>，余额不够返回 <code>{"status": "insufficient_funds", "balance": 余额}</code>（余额刚好等于扣款金额是够的）。</p>' +
'<p>客户端会因为超时而<b>重试同一个请求</b>（<code>request_id</code> 相同）。同一个 <code>request_id</code> 无论重试多少次，只能扣一次，重试时直接返回第一次的结果。</p>' +
'<p>症状：</p><ul><li>账户有 100，用 <code>"r1"</code> 扣 30 得到余额 70；客户端超时后重试同样的 <code>"r1"</code>，余额变成了 40。</li><li>账户有 50，扣 50 被告知 <code>insufficient_funds</code>。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b></p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`class Ledger:
    def __init__(self):
        self.balances = {}
        self.responses = {}

    def deposit(self, account, amount):
        self.balances[account] = self.balances.get(account, 0) + amount

    def charge(self, request_id, account, amount):
        balance = self.balances.get(account, 0)
        if balance <= amount:
            result = {"status": "insufficient_funds", "balance": balance}
        else:
            self.balances[account] = balance - amount
            result = {"status": "ok", "balance": balance - amount}
        self.responses[request_id] = result
        return result
`,
R`led = Ledger()
led.deposit("a", 100)
check("第一次扣款", led.charge("r1", "a", 30), {"status": "ok", "balance": 70})
check("重试同一个请求，结果不变", led.charge("r1", "a", 30), {"status": "ok", "balance": 70})
check("重试后余额仍是 70", led.balances["a"], 70)
check("新请求正常扣", led.charge("r2", "a", 30), {"status": "ok", "balance": 40})
led2 = Ledger()
led2.deposit("b", 50)
check("刚好够用", led2.charge("r3", "b", 50), {"status": "ok", "balance": 0})
led3 = Ledger()
led3.deposit("c", 10)
check("余额不够", led3.charge("r4", "c", 20), {"status": "insufficient_funds", "balance": 10})
led3.deposit("c", 100)
check("失败的请求重试也返回原结果", led3.charge("r4", "c", 20), {"status": "insufficient_funds", "balance": 10})
check("换新 id 才会成功", led3.charge("r5", "c", 20), {"status": "ok", "balance": 90})
`,
['先看现象：重试一次余额就少了一次，说明“同一个请求”被处理了两次。想想：代码有没有任何地方在处理前先问“这个 request_id 之前处理过吗”？', '读 charge：self.responses 在最后被写入了，但有没有地方读它？用 print(self.responses) 在两次调用之间看一眼。第二个症状请用 balance 恰好等于 amount 的例子（比如 50 和 50）手算一遍 if 条件。', '在 charge 最开头加：if request_id in self.responses: return self.responses[request_id]。余额够不够的判断，刚好相等应该算够，所以条件是 balance < amount。'],
R`class Ledger:
    def __init__(self):
        self.balances = {}
        self.responses = {}

    def deposit(self, account, amount):
        self.balances[account] = self.balances.get(account, 0) + amount

    def charge(self, request_id, account, amount):
        if request_id in self.responses:
            return self.responses[request_id]
        balance = self.balances.get(account, 0)
        if balance < amount:
            result = {"status": "insufficient_funds", "balance": balance}
        else:
            self.balances[account] = balance - amount
            result = {"status": "ok", "balance": balance - amount}
        self.responses[request_id] = result
        return result
`,
'这就是 Stripe 的 Idempotency-Key：用唯一 id 记下第一次的结果，重复请求直接返回它，绝不重复执行副作用。注意“先查再做再存”的顺序。bug 2 是边界（<= 与 <）。时间 O(1)。',
[['同一个 request_id 但参数变了（金额不同）应该报错。', '多存一份请求参数，重复时对比，不一致就返回 {"status": "error"}。'], ['幂等记录要过期（比如只保留 24 小时）。', '存 (结果, 时间戳)，查之前先清理过期的。']]),

VQ('ve4', '中', 'Bug Squash：Webhook 投递总说成功了',
'<p><code>deliver_webhook(event, send, max_attempts=3)</code> 负责把事件投递给商户。<code>send(event)</code> 是发送函数，失败时抛异常，成功时正常返回。规则：</p>' +
'<ul><li>最多尝试 <code>max_attempts</code> 次，成功就立刻停止。</li><li>返回 <code>{"status": ..., "attempts": 实际尝试次数, "error": 最后一次错误的文字或 None}</code>。</li><li>某次成功：<code>status</code> 是 <code>"delivered"</code>；全部失败：<code>"failed"</code>，<code>error</code> 是最后一次异常的 <code>str(e)</code>。</li></ul>' +
'<p>症状：</p><ul><li>商户服务器宕机，<code>send</code> 每次都抛异常，结果函数还是返回 <code>"delivered"</code>。</li><li>前两次失败第三次成功，<code>attempts</code> 应该是 3，实际只返回了 1。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b></p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def deliver_webhook(event, send, max_attempts=3):
    attempts = 0
    last_error = None
    for _ in range(max_attempts):
        try:
            send(event)
            attempts += 1
            break
        except Exception as e:
            pass
    return {"status": "delivered", "attempts": attempts, "error": last_error}
`,
R`def make_send(fail_times):
    state = {"calls": 0}
    def send(event):
        state["calls"] += 1
        if state["calls"] <= fail_times:
            raise RuntimeError("boom")
    return send, state

send, state = make_send(0)
check("一次成功", deliver_webhook({"id": "e1"}, send), {"status": "delivered", "attempts": 1, "error": None})
send, state = make_send(2)
check("失败两次后成功", deliver_webhook({"id": "e2"}, send), {"status": "delivered", "attempts": 3, "error": None})
check("send 真的被调用了 3 次", state["calls"], 3)
send, state = make_send(99)
check("一直失败", deliver_webhook({"id": "e3"}, send), {"status": "failed", "attempts": 3, "error": "boom"})
check("一直失败时调用次数", state["calls"], 3)
send, state = make_send(99)
check("max_attempts=1", deliver_webhook({"id": "e4"}, send, max_attempts=1), {"status": "failed", "attempts": 1, "error": "boom"})
send, state = make_send(1)
check("成功后不再多发", deliver_webhook({"id": "e5"}, send, max_attempts=5)["attempts"], 2)
check("成功后调用次数", state["calls"], 2)
`,
['先看现象：send 一直抛异常，函数却说“delivered”。异常被谁接住了？接住之后做了什么？再看 return 那一行的 status 是怎么来的。', '用一个永远抛异常的假 send（def send(e): raise RuntimeError("boom")）调用函数，在 except 里 print("failed once") 看有没有走进去。再用“失败两次后成功”的假 send，打印每圈循环里的 attempts。', 'except 里的 pass 吞掉了错误：应该把 str(e) 存进 last_error。attempts += 1 要放到 try 之前（每次尝试都算）。成功时直接 return delivered，循环结束都没成功才 return failed。'],
R`def deliver_webhook(event, send, max_attempts=3):
    attempts = 0
    last_error = None
    for _ in range(max_attempts):
        attempts += 1
        try:
            send(event)
            return {"status": "delivered", "attempts": attempts, "error": None}
        except Exception as e:
            last_error = str(e)
    return {"status": "failed", "attempts": attempts, "error": last_error}
`,
'最危险的 bug 是 except 里 pass：错误被吞掉，调用方永远不知道失败。计数要在“尝试之前”加，这样成功和失败都算。真实系统还要加指数退避（等 1s、2s、4s）和死信队列，面试时可以口头提。时间 O(max_attempts)。',
[['只有 5xx 错误才重试，4xx 直接放弃。', '捕获异常后检查 e.status_code，4xx 就立刻返回 failed。'], ['每次重试前等待 2 的 attempts 次方秒。', '用传进来的 sleep(seconds) 函数（方便测试），不要直接 time.sleep。']]),

VQ('ve5', '中', 'Bug Squash：少了一分钱',
'<p>两个函数：<code>to_cents(amount)</code> 把美元金额（可能是 <code>float</code>，也可能是字符串 <code>"4.35"</code>）转成整数分；<code>total_fees(amounts)</code> 对每笔美元金额收手续费，返回<b>手续费总和（整数分）</b>。手续费规则：每笔 = <code>金额(分) × 2.9%</code>（四舍五入到整数分，0.5 向上进）再 + 30 分。<b>每笔先各自算成整数分，再相加。</b></p>' +
'<p>症状：</p><ul><li><code>to_cents(19.99)</code> 返回 1998，应该是 1999。</li><li>三笔 0.50 美元，手续费总和应该是 93 分，实际返回 94。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b>提示：钱不要用 float 算。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def to_cents(amount):
    return int(amount * 100)


def total_fees(amounts):
    total = 0.0
    for a in amounts:
        cents = to_cents(a)
        total += cents * 0.029 + 30
    return int(total)
`,
R`check("19.99", to_cents(19.99), 1999)
check("0.29", to_cents(0.29), 29)
check("0.57", to_cents(0.57), 57)
check("整数", to_cents(5), 500)
check("字符串", to_cents("4.35"), 435)
check("一笔 10 美元", total_fees([10]), 59)
check("一笔 19.99", total_fees([19.99]), 88)
check("三笔 0.50 每笔各自取整", total_fees([0.5, 0.5, 0.5]), 93)
check("大额加小额", total_fees([100, 0.5]), 351)
check("没有交易", total_fees([]), 0)
`,
['先看数字：19.99 乘 100 应该是 1999，却得到 1998，少的那一分是哪来的？第二个症状：每笔单独取整和“全加完再取整”结果可能不同。', '在 Python 里直接试：print(19.99 * 100)，会看到 1998.9999999999998；int() 是直接砍掉小数。再手算三笔 0.50：每笔手续费分别是多少？合起来和代码返回的差在哪？', '把 amount 先变成字符串再交给 Decimal：Decimal(str(amount)) * 100，再 int()。手续费用整数算：(cents * 29 + 500) // 1000 就是“2.9% 四舍五入”，每笔算完整数再加 30，累加用整数 total = 0。'],
R`from decimal import Decimal


def to_cents(amount):
    return int(Decimal(str(amount)) * 100)


def total_fees(amounts):
    total = 0
    for a in amounts:
        cents = to_cents(a)
        fee = (cents * 29 + 500) // 1000 + 30
        total += fee
    return total
`,
'float 在二进制里存不准 19.99，乘 100 后会得到 1998.99999，int() 再把小数砍掉。钱用整数分或 Decimal。bug 2：先累加小数再取整，和“每笔取整再累加”不是一回事；规则说每笔各自取整，就要在循环里取整。整数除法 (x * 29 + 500) // 1000 是“四舍五入”的整数写法。时间 O(n)。',
[['费率改成 2.9% + 30 分，但最高不超过 500 分。', '每笔 fee = min(fee, 500)。'], ['输入可能是 "1,234.50" 这样带千分位的字符串。', '先 replace(",", "") 再交给 Decimal。']]),

VQ('ve6', '中', 'Bug Squash：角色继承串数据还死循环',
'<p><code>all_roles(role, parents)</code> 返回一个角色拥有的<b>所有角色名</b>（包括它自己，以及通过继承得到的所有角色，递归继承，不重复），按字母排序成列表。<code>parents</code> 是字典：角色 → 它直接继承的角色列表。例如 <code>{"admin": ["editor"], "editor": ["viewer"], "viewer": []}</code>，<code>all_roles("admin", parents)</code> 应返回 <code>["admin", "editor", "viewer"]</code>。不在字典里的角色没有父角色。</p>' +
'<p>症状：</p><ul><li>先调用 <code>all_roles("admin", parents)</code>，再调用 <code>all_roles("viewer", parents)</code>，第二次的结果里居然有 admin 和 editor。</li><li>配置里有人写错了，<code>a</code> 继承 <code>b</code>，<code>b</code> 又继承 <code>a</code>，调用时直接崩溃（<code>RecursionError</code>）。</li></ul>' +
'<p><b>这份代码里有 2 个 bug，找到并修好。</b>调用时只会传两个参数。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def all_roles(role, parents, seen=[]):
    seen.append(role)
    for p in parents.get(role, []):
        all_roles(p, parents, seen)
    return sorted(set(seen))
`,
R`parents = {"admin": ["editor"], "editor": ["viewer"], "viewer": []}
check("admin", all_roles("admin", parents), ["admin", "editor", "viewer"])
check("第二次调用不能带上第一次的数据", all_roles("viewer", parents), ["viewer"])
check("第三次也一样", all_roles("editor", parents), ["editor", "viewer"])
check("没有登记的角色", all_roles("guest", parents), ["guest"])
cyc = {"a": ["b"], "b": ["a"]}
check("有环不能死循环", all_roles("a", cyc), ["a", "b"])
diamond = {"top": ["l", "r"], "l": ["base"], "r": ["base"]}
check("菱形继承不重复", all_roles("top", diamond), ["base", "l", "r", "top"])
self_loop = {"x": ["x"]}
check("自己继承自己", all_roles("x", self_loop), ["x"])
`,
['两个症状都和“记住走过哪些角色”有关。第一个是“上一次的记忆被带到下一次”，第二个是“走过的角色没有被拦住，又走一遍”。', '连续调用两次同一个函数，在函数开头 print(seen)，会发现第二次一进来 seen 就不是空的。再画一下 a→b→a 的递归调用链，想想哪里该停。', '默认参数 [] 只在定义函数时创建一次，所有调用共用，要改成 seen=None，进来再 if seen is None: seen = set()。递归之前先判断 if role in seen: 直接返回。'],
R`def all_roles(role, parents, seen=None):
    if seen is None:
        seen = set()
    if role in seen:
        return sorted(seen)
    seen.add(role)
    for p in parents.get(role, []):
        all_roles(p, parents, seen)
    return sorted(seen)
`,
'bug 1 是 Python 经典坑：可变默认参数（列表、字典）只创建一次，会在多次调用间共享，默认值要用 None。bug 2：递归遍历图一定要有“访问过”集合，否则有环就无限递归。用 set 还顺便解决了重复。时间 O(角色数 + 继承边数)。',
[['返回按“距离”排序：自己第一，直接父角色其次……', '改成 BFS（队列），记录层数。'], ['检测环：有环时抛 ValueError 而不是忽略。', '用“当前递归路径”集合，进入时加入，退出时移除，发现重复就抛错。']]),

VQ('ve7', '中', 'Integration：分页拉取全部数据并重试限流',
'<p><b>Integration 轮</b>：读文档调 API。这里不联网，用传进来的假函数 <code>fetch_page(cursor)</code> 模拟 API。它返回字典 <code>{"data": [条目...], "has_more": True/False, "next_cursor": "下一页的游标"}</code>（Stripe 的 starting_after 风格：每页最多 100 条，测试里用小页）。第一页的 <code>cursor</code> 传 <code>None</code>，之后传上一页返回的 <code>next_cursor</code>。</p>' +
'<p>写 <code>sync_all(fetch_page, max_attempts=3)</code>：拉完所有页，按顺序返回所有条目的列表。要求：</p>' +
'<ul><li><code>has_more</code> 为 <code>False</code> 时停止。</li><li>遇到限流（HTTP 429）时 <code>fetch_page</code> 会抛 <code>RateLimitError</code>。<b>每一页</b>最多尝试 <code>max_attempts</code> 次（含第一次），次数用完仍然限流，就把这个异常原样抛出。</li><li>别的异常（比如 <code>ValueError</code>）不要重试，直接抛出。</li><li>不要真的 sleep（真实代码里这里要等待并指数退避，面试时口头说明即可）。</li></ul>' +
'<p><code>RateLimitError</code> 已经在测试环境里定义好了，你的代码里直接用这个名字就行（不用 import，也不用自己定义）。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def sync_all(fetch_page, max_attempts=3):
    pass
`,
R`class RateLimitError(Exception):
    pass


def make_api(items, page_size, rate_limits=None):
    # rate_limits: 页游标 -> 这个页会连续限流几次
    rate_limits = dict(rate_limits or {})
    calls = []
    def fetch_page(cursor):
        calls.append(cursor)
        left = rate_limits.get(cursor, 0)
        if left > 0:
            rate_limits[cursor] = left - 1
            raise RateLimitError("429")
        start = 0 if cursor is None else int(cursor)
        data = items[start:start + page_size]
        end = start + page_size
        return {"data": data, "has_more": end < len(items), "next_cursor": str(end)}
    return fetch_page, calls

items = list(range(1, 8))
api, calls = make_api(items, 3)
check("拉完 7 条", sync_all(api), items)
check("游标依次是", calls, [None, "3", "6"])
api, calls = make_api([], 3)
check("空数据", sync_all(api), [])
check("空数据只调一次", calls, [None])
api, calls = make_api(items, 3, {"3": 2})
check("第二页限流两次后成功", sync_all(api), items)
check("总调用次数", len(calls), 5)

def run_fail(api, **kw):
    try:
        sync_all(api, **kw)
        return "no error"
    except RateLimitError:
        return "RateLimitError"
    except Exception as e:
        return type(e).__name__

api, calls = make_api(items, 3, {"3": 99})
check("一直限流就抛出", run_fail(api), "RateLimitError")
check("每页最多尝试 3 次", calls, [None, "3", "3", "3"])
api, calls = make_api(items, 3, {None: 1})
check("第一页限流一次也能过", sync_all(api), items)
def bad_api(cursor):
    raise ValueError("bad")
check("其他异常不重试", run_fail(bad_api), "ValueError")
api, calls = make_api(items, 3, {None: 99})
check("max_attempts=2", run_fail(api, max_attempts=2), "RateLimitError")
check("max_attempts=2 的调用次数", len(calls), 2)
`,
['拆成两件事：一件是“翻页”（一直拉直到 has_more 为 False），一件是“某一页限流时重试”。先别想重试，把翻页写对。', '翻页用 while True 循环：拉一页、把 data 接到总列表后面、看 has_more，还有就把 cursor 换成 next_cursor。重试单独写成一个小函数 fetch_with_retry(fetch_page, cursor, max_attempts)，里面自己数尝试次数。', '重试骨架：attempt = 0；while True: attempt += 1；try: return fetch_page(cursor)；except RateLimitError: 如果 attempt >= max_attempts 就 raise（单独一个 raise 会把原异常再抛出去）。'],
R`def fetch_with_retry(fetch_page, cursor, max_attempts):
    attempt = 0
    while True:
        attempt += 1
        try:
            return fetch_page(cursor)
        except RateLimitError:
            if attempt >= max_attempts:
                raise


def sync_all(fetch_page, max_attempts=3):
    items = []
    cursor = None
    while True:
        page = fetch_with_retry(fetch_page, cursor, max_attempts)
        items.extend(page["data"])
        if not page["has_more"]:
            return items
        cursor = page["next_cursor"]
`,
'把“重试”拆成独立小函数，翻页循环就很干净；except 只接 RateLimitError，别的异常自然冒出去，不会被误重试。用完次数时用单独的 raise 保留原始异常。时间 O(总条数)，空间 O(总条数)。',
[['429 响应里带 retry_after 秒数，重试前要等这么久。', '从异常里读 e.retry_after，传给注入进来的 sleep 函数。'], ['内存放不下全部数据，改成边拉边处理。', '把 sync_all 改成生成器，每页 yield 一批。']]),

VQ('ve8', '中', 'Integration：嵌套 JSON 的月度交易统计',
'<p>支付接口返回一段 JSON 字符串，形如：</p>' +
'<pre>{"transactions": [{"id": "t1", "created": "2024-01-15T10:00:00Z", "amount": 1200, "currency": "usd", "status": "succeeded", "customer": {"id": "c1", "country": "US"}}, ...]}</pre>' +
'<p>写 <code>monthly_stats(json_text)</code>，返回 <b>两个值</b> <code>(stats, skipped)</code>：</p>' +
'<ul><li><code>stats</code> 是字典：<code>{"2024-01": {"count": 成功笔数, "total": 成功金额总和, "by_country": {"US": 金额, ...}}, ...}</code>，月份取 <code>created</code> 的前 7 个字符（<code>YYYY-MM</code>）。</li><li><code>status</code> 不是 <code>"succeeded"</code> 的交易直接忽略，<b>不算</b>跳过。</li><li>状态是 <code>succeeded</code> 但缺少 <code>created</code>、<code>amount</code>、<code>customer.country</code> 任意一个，或者连 <code>status</code> 字段都没有，就跳过这条，<code>skipped</code> 加 1。</li><li>没有任何有效交易时，<code>stats</code> 是空字典。</li></ul>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`import json


def monthly_stats(json_text):
    pass
`,
R`import json

def tx(tid, created, amount, status, country):
    return {"id": tid, "created": created, "amount": amount, "currency": "usd", "status": status, "customer": {"id": "c_" + tid, "country": country}}

good = [
    tx("t1", "2024-01-15T10:00:00Z", 1200, "succeeded", "US"),
    tx("t2", "2024-01-20T10:00:00Z", 800, "succeeded", "US"),
    tx("t3", "2024-01-31T23:59:59Z", 500, "succeeded", "GB"),
    tx("t4", "2024-02-01T00:00:00Z", 300, "succeeded", "US"),
    tx("t5", "2024-01-10T10:00:00Z", 9999, "failed", "US"),
]
want = {
    "2024-01": {"count": 3, "total": 2500, "by_country": {"US": 2000, "GB": 500}},
    "2024-02": {"count": 1, "total": 300, "by_country": {"US": 300}},
}
check("基本统计", monthly_stats(json.dumps({"transactions": good})), (want, 0))
check("没有交易", monthly_stats(json.dumps({"transactions": []})), ({}, 0))
check("只有失败的", monthly_stats(json.dumps({"transactions": [tx("a", "2024-03-01T00:00:00Z", 5, "failed", "US")]})), ({}, 0))

no_amount = tx("b", "2024-01-05T00:00:00Z", 1, "succeeded", "US")
del no_amount["amount"]
no_country = tx("c", "2024-01-06T00:00:00Z", 1, "succeeded", "US")
del no_country["customer"]["country"]
no_customer = tx("d", "2024-01-07T00:00:00Z", 1, "succeeded", "US")
del no_customer["customer"]
no_created = tx("e", "2024-01-08T00:00:00Z", 1, "succeeded", "US")
del no_created["created"]
no_status = tx("f", "2024-01-09T00:00:00Z", 1, "succeeded", "US")
del no_status["status"]
failed_missing = tx("g", "2024-01-09T00:00:00Z", 1, "failed", "US")
del failed_missing["amount"]
mixed = [tx("ok", "2024-01-01T00:00:00Z", 100, "succeeded", "US"), no_amount, no_country, no_customer, no_created, no_status, failed_missing]
check("缺字段的被跳过并计数", monthly_stats(json.dumps({"transactions": mixed})), ({"2024-01": {"count": 1, "total": 100, "by_country": {"US": 100}}}, 5))
check("金额为 0 的成功交易也要算", monthly_stats(json.dumps({"transactions": [tx("z", "2024-05-01T00:00:00Z", 0, "succeeded", "FR")]})), ({"2024-05": {"count": 1, "total": 0, "by_country": {"FR": 0}}}, 0))
`,
['先别写代码，把需求拆成三个动作：解析 JSON、逐条判断（忽略 / 跳过 / 统计）、按月份累加。判断的顺序很关键，先想清楚 status 怎么处理。', '用 json.loads(json_text) 变成字典，data["transactions"] 是列表。取字段用 tx.get("amount")，缺字段得到 None 而不是 KeyError；customer 本身也可能没有，所以 tx.get("customer") or {} 再 get("country")。', '骨架：status = tx.get("status")；None → skipped += 1；不是 "succeeded" → continue；取 created/amount/country，有 None → skipped；month = created[:7]；字典里没有这个月就先建 {"count": 0, "total": 0, "by_country": {}}，再累加。判断缺失要用 is None，因为金额 0 是合法的。'],
R`import json


def monthly_stats(json_text):
    data = json.loads(json_text)
    stats = {}
    skipped = 0
    for tx in data["transactions"]:
        status = tx.get("status")
        if status is None:
            skipped += 1
            continue
        if status != "succeeded":
            continue
        created = tx.get("created")
        amount = tx.get("amount")
        customer = tx.get("customer") or {}
        country = customer.get("country")
        if created is None or amount is None or country is None:
            skipped += 1
            continue
        month = created[:7]
        if month not in stats:
            stats[month] = {"count": 0, "total": 0, "by_country": {}}
        m = stats[month]
        m["count"] += 1
        m["total"] += amount
        m["by_country"][country] = m["by_country"].get(country, 0) + amount
    return stats, skipped
`,
'处理脏数据的套路：.get() 取字段，缺失用 is None 判断（不要用 if not amount，会把 0 当缺失）；“忽略”和“跳过并计数”是两种不同的处理，要分清。ISO 日期字符串前 7 位就是 YYYY-MM。时间 O(n)。',
[['按货币分别统计，不能把 usd 和 eur 加在一起。', '把 key 改成 (month, currency) 或者在月份下再套一层 currency。'], ['created 可能是 Unix 时间戳整数。', '用 datetime.fromtimestamp(created, tz=timezone.utc).strftime("%Y-%m") 取月份。']]),

VQ('ve9', '难', 'Integration：JSON 响应转带校验的对象',
'<p>API 返回的一批 charge（扣款）JSON，你要把它们转成对象并校验。</p>' +
'<p><b>第 1 问</b>：用 <code>@dataclass</code> 定义 <code>Charge</code>，字段依次是 <code>id</code>、<code>amount</code>、<code>currency</code>、<code>paid</code>。再写 <code>from_json(d)</code>：把字典转成 <code>Charge</code>，按 <code>id</code>、<code>amount</code>、<code>currency</code>、<code>paid</code> 的顺序校验，遇到第一个问题就抛 <code>ValueError("charge.<字段名>: <原因>")</code>：</p>' +
'<ul><li>字段不存在：原因是 <code>missing</code>。</li><li><code>id</code>：必须是字符串（<code>must be a string</code>）且以 <code>"ch_"</code> 开头（<code>must start with ch_</code>）。</li><li><code>amount</code>：必须是整数，布尔值不算（<code>must be an integer</code>），且不能为负（<code>must be &gt;= 0</code>）。</li><li><code>currency</code>：必须是 3 位小写字母（<code>must be 3 lowercase letters</code>）。</li><li><code>paid</code>：必须是布尔值（<code>must be a boolean</code>）。</li><li>如果传进来的根本不是字典，抛 <code>ValueError("charge: must be an object")</code>。</li></ul>' +
'<p><b>第 2 问</b>：写 <code>parse_charges(json_text)</code>。<code>json_text</code> 形如 <code>{"data": [ {...}, {...} ]}</code>。返回 <code>(charges, errors)</code>：校验通过的放进 <code>charges</code>（保持原顺序），失败的不要让整批崩溃，而是在 <code>errors</code> 里加一条字符串 <code>"data[下标]: 错误信息"</code>，例如 <code>"data[1]: charge.amount: must be &gt;= 0"</code>。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`import json
import re
from dataclasses import dataclass


@dataclass
class Charge:
    id: str
    amount: int
    currency: str
    paid: bool


def from_json(d):
    pass


def parse_charges(json_text):
    pass
`,
R`def err(d):
    try:
        from_json(d)
        return None
    except ValueError as e:
        return str(e)

ok = {"id": "ch_1", "amount": 1500, "currency": "usd", "paid": True}
check("正常转换", from_json(ok), Charge("ch_1", 1500, "usd", True))
check("amount 为 0 合法", from_json({"id": "ch_2", "amount": 0, "currency": "eur", "paid": False}), Charge("ch_2", 0, "eur", False))
check("缺 id", err({"amount": 1, "currency": "usd", "paid": True}), "charge.id: missing")
check("缺 paid", err({"id": "ch_1", "amount": 1, "currency": "usd"}), "charge.paid: missing")
check("id 前缀不对", err({"id": "py_1", "amount": 1, "currency": "usd", "paid": True}), "charge.id: must start with ch_")
check("id 不是字符串", err({"id": 5, "amount": 1, "currency": "usd", "paid": True}), "charge.id: must be a string")
check("amount 是小数", err({"id": "ch_1", "amount": 1.5, "currency": "usd", "paid": True}), "charge.amount: must be an integer")
check("amount 是布尔", err({"id": "ch_1", "amount": True, "currency": "usd", "paid": True}), "charge.amount: must be an integer")
check("amount 是负数", err({"id": "ch_1", "amount": -1, "currency": "usd", "paid": True}), "charge.amount: must be >= 0")
check("货币大写", err({"id": "ch_1", "amount": 1, "currency": "USD", "paid": True}), "charge.currency: must be 3 lowercase letters")
check("货币太长", err({"id": "ch_1", "amount": 1, "currency": "usdd", "paid": True}), "charge.currency: must be 3 lowercase letters")
check("paid 是字符串", err({"id": "ch_1", "amount": 1, "currency": "usd", "paid": "yes"}), "charge.paid: must be a boolean")
check("不是字典", err([1, 2]), "charge: must be an object")
check("只报第一个问题", err({"id": "bad", "amount": -5, "currency": "X", "paid": 1}), "charge.id: must start with ch_")

text = json.dumps({"data": [
    ok,
    {"id": "ch_3", "amount": -10, "currency": "usd", "paid": True},
    {"id": "ch_4", "amount": 20, "currency": "gbp", "paid": False},
    {"id": "ch_5", "currency": "usd", "paid": True},
]})
check("部分失败不影响其他", parse_charges(text), ([Charge("ch_1", 1500, "usd", True), Charge("ch_4", 20, "gbp", False)], ["data[1]: charge.amount: must be >= 0", "data[3]: charge.amount: missing"]))
check("空数据", parse_charges('{"data": []}'), ([], []))
check("全部合法", parse_charges(json.dumps({"data": [ok]})), ([Charge("ch_1", 1500, "usd", True)], []))
`,
['拆成两层：from_json 负责“一个字典合不合法”，parse_charges 负责“一批里每个都试一遍，错了就记下来”。先把第 1 问做对，第 2 问几乎是套一个循环。', '校验的套路：先检查字段在不在（if field not in d），再检查类型，再检查取值范围，每一步不通过就 raise ValueError(f"charge.{field}: ...")。布尔值在 Python 里也是整数（isinstance(True, int) 为 True），所以检查整数用 type(x) is int。第 2 问用 try/except ValueError 包住 from_json，用 enumerate 拿下标。', '骨架：for field in ("id", "amount", "currency", "paid"): if field not in d: raise ValueError(...)；currency 用 re.fullmatch("[a-z]{3}", d["currency"])，不是字符串先判断类型；parse_charges 里 data = json.loads(json_text)["data"]，for i, item in enumerate(data): try: charges.append(from_json(item)) except ValueError as e: errors.append(f"data[{i}]: {e}")。'],
R`import json
import re
from dataclasses import dataclass


@dataclass
class Charge:
    id: str
    amount: int
    currency: str
    paid: bool


def from_json(d):
    if not isinstance(d, dict):
        raise ValueError("charge: must be an object")
    for field in ("id", "amount", "currency", "paid"):
        if field not in d:
            raise ValueError(f"charge.{field}: missing")
    if not isinstance(d["id"], str):
        raise ValueError("charge.id: must be a string")
    if not d["id"].startswith("ch_"):
        raise ValueError("charge.id: must start with ch_")
    if type(d["amount"]) is not int:
        raise ValueError("charge.amount: must be an integer")
    if d["amount"] < 0:
        raise ValueError("charge.amount: must be >= 0")
    if not isinstance(d["currency"], str) or not re.fullmatch("[a-z]{3}", d["currency"]):
        raise ValueError("charge.currency: must be 3 lowercase letters")
    if type(d["paid"]) is not bool:
        raise ValueError("charge.paid: must be a boolean")
    return Charge(d["id"], d["amount"], d["currency"], d["paid"])


def parse_charges(json_text):
    data = json.loads(json_text)["data"]
    charges = []
    errors = []
    for i, item in enumerate(data):
        try:
            charges.append(from_json(item))
        except ValueError as e:
            errors.append(f"data[{i}]: {e}")
    return charges, errors
`,
'外部数据永远不可信：先查有没有、再查类型、再查范围，错误信息带上字段名方便定位。注意 bool 是 int 的子类，所以用 type(x) is int。批量处理时一条坏数据不应该拖垮整批，用 try/except 逐条收集错误。时间 O(n)。',
[['再加一个字段 created（Unix 时间戳，必须是正整数）。', '字段元组里加 "created"，加一个范围检查。'], ['遇到错误时一次报出该条的所有问题，而不是只报第一个。', '把每个检查改成往 problems 列表里 append，最后用 "; ".join 合起来抛。']]),
];
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {
  ve1: { intro: X`<b>Bug Squash 的通用套路</b>：别一上来就改代码。像医生看病一样：1) 先<b>复现</b>：照症状自己调用一次，确认真的出错；2) 看<b>哪个测试挂了</b>，缩小范围到某个函数；3) <b>猜</b>原因，每个猜测都要能被验证；4) 加 <code>print</code> 或用最小例子验证猜测；5) <b>修</b>；6) 加一个回归测试，保证以后不会再坏。边做边把思路讲给面试官听。<br>这题：退款额度“已退多少”算少了，所以允许了超额退款。`,
  steps: [
  [X`    for i in range(len(refunds)):`, X`症状说“已退款算得比实际少”，所以先怀疑负责累加的循环。<code>range(len(refunds))</code> 会依次给出 0、1、2……直到“最后一个下标”。原来写的是 <code>len(refunds) - 1</code>，就会少走最后一圈，最后一笔退款被漏掉。这就叫 off-by-one（差一）。验证方法：只放一笔退款，在循环里 print(i)，发现一圈都没走。`],
  [X`        if refunds[i]["order_id"] == order_id:`, X`只有这笔退款属于我们要查的订单才计入，别的订单的退款不能混进来。`],
  [X`            total += refunds[i]["amount"]`, X`把这笔金额加进总数。`],
  [X`    already = total_refunded(refunds, order["id"])`, X`先拿到这个订单已经退了多少。这一行本身没毛病，但它依赖上面的函数，所以上面的 bug 会让它跟着出错。`],
  [X`    return already + amount <= order["amount"]`, X`已退 + 这次想退，只要不超过订单金额就允许，“刚好相等”也允许。原来写的是 <code><</code>，刚好退完会被拒绝。边界（相等、第一个、最后一个）永远是 bug 最爱藏的地方。`]],
  trap: X`修完一个 bug 别急着交卷：症状有两个，就要两个都验证。每个 bug 修完都跑一遍测试，看是不是只修好一半。` },

  ve2: { intro: X`<b>怎么找 bug</b>：先看报错信息（<code>KeyError: 'card'</code> 直接告诉你缺的是 card 这个 key），再找“是谁在读这个 key”。这题的数据有两种形状（card 和 bank_account），代码却假设所有数据都是 card。第二个症状是“没有的东西被悄悄当成别的东西”。`,
  steps: [
  [X`        if p["type"] == "card":`, X`先看这笔是什么类型，是 card 才去读 card 字段。原来代码无条件读 <code>p["card"]["brand"]</code>，遇到银行账户（根本没有 card 字段）就 KeyError。修法的思路：读字段之前，先确认字段存在的前提成立。`],
  [X`            brand = p["card"]["brand"]`, X`确认是 card 后，才拿出品牌。<code>p["card"]["brand"]</code> 是“先取 card，再从里面取 brand”。`],
  [X`            brands[brand] = brands.get(brand, 0) + 1`, X`<code>brands.get(brand, 0)</code> 是“查字典，没有就当 0”。这是在数每个品牌出现了几次。`],
  [X`        elif p["type"] == "bank_account":`, X`不是 card，再看是不是银行账户。<code>elif</code> 是“否则如果”。`],
  [X`            bank_count += 1`, X`银行账户只数个数，不碰 card 字段。`],
  [X`        if amount is None:`, X`<code>None</code> 是“不知道”，<code>0</code> 是“知道，就是 0”，完全不同。原来的 <code>if not amount</code> 会把两者混为一谈。判断“有没有”一定要用 <code>is None</code>。`],
  [X`            missing += 1`, X`金额未知，记一笔“缺失”，并且不要加进 total。原来代码把 None 偷偷当成 0 加进去，missing 永远是 0。`]],
  trap: X`<code>if not x</code> 对 0、空字符串、空列表、None 都成立，用它判断“有没有值”经常是 bug。想判断是不是 None，就写 <code>is None</code>。` },

  ve3: { intro: X`<b>幂等</b>（idempotent）：同一个操作做一次和做很多次，结果一样。想象电梯按钮：按十次和按一次一样，不会来十部电梯。网络超时后客户端会重发请求，服务端就要靠 <code>request_id</code> 认出“这是同一个请求”，不能再扣一次钱。`,
  steps: [
  [X`        if request_id in self.responses:`, X`处理任何事情之前，先翻本子：这个 request_id 以前处理过吗？原来的代码把结果记进了 <code>self.responses</code>，却从来没有读过它，等于记了白记。找 bug 时可以问一句：这个变量有人读吗？`],
  [X`            return self.responses[request_id]`, X`处理过了，就原样返回第一次的结果，什么也不改（不扣钱）。`],
  [X`        balance = self.balances.get(account, 0)`, X`没处理过，才往下走。先查余额，账户不存在就当 0。`],
  [X`        if balance < amount:`, X`余额小于要扣的钱才算不够。原来写成 <code><=</code>，余额刚好等于扣款额时会被误判成不够。手算一下 50 扣 50，就能发现。`],
  [X`            result = {"status": "insufficient_funds", "balance": balance}`, X`余额不够：不扣钱，返回失败结果。`],
  [X`            self.balances[account] = balance - amount`, X`余额够：扣钱，把新余额写回字典。`],
  [X`        self.responses[request_id] = result`, X`不管成功失败，都把结果存起来，这样同一个 request_id 再来时返回的永远是第一次的结果。`]],
  trap: X`“先查记录、再做事、最后存记录”的顺序不能乱。如果先做事后查记录，重复请求还是会做两遍。` },

  ve4: { intro: X`这题的坏味道一眼就能看出来：<code>except ...: pass</code>，意思是“出错了就当没看见”。错误被吞掉，函数自然永远说“成功”。找 bug 时用一个“一定会失败”的假函数去调用，看返回值。`,
  steps: [
  [X`    attempts = 0`, X`记录一共尝试了几次，一开始是 0。`],
  [X`    last_error = None`, X`记录最后一次的错误信息，一开始还没有错误，所以是 <code>None</code>。`],
  [X`    for _ in range(max_attempts):`, X`最多循环 max_attempts 圈。<code>_</code> 是“我不需要这个变量”的惯用名字。`],
  [X`        attempts += 1`, X`每圈一开始就把次数加 1，成功失败都算一次尝试。原来 attempts 只在成功时才加，失败了就没数上。`],
  [X`        try:`, X`<code>try</code>：试着做下面的事，出错了不要崩溃，转去 <code>except</code>。`],
  [X`            send(event)`, X`真正发送。失败会抛异常。`],
  [X`            return {"status": "delivered", "attempts": attempts, "error": None}`, X`发送成功，立刻返回 delivered，后面的重试都不用做了。原来代码是 break 之后无条件返回 delivered，所以全部失败也说成功。`],
  [X`        except Exception as e:`, X`捕获异常，<code>e</code> 就是那个错误对象。`],
  [X`            last_error = str(e)`, X`把错误变成文字记下来，不要 <code>pass</code>。<code>str(e)</code> 得到错误信息。`],
  [X`    return {"status": "failed", "attempts": attempts, "error": last_error}`, X`循环跑完都没成功，才会走到这里，返回 failed 和最后一次的错误。`]],
  trap: X`<code>except: pass</code> 是最危险的写法。至少要记录错误、或者重新抛出。` },

  ve5: { intro: X`计算机用二进制存小数，<code>19.99</code> 其实存成 19.989999999999998…，乘 100 后是 1998.9999999999998，<code>int()</code> 又把小数点后面全部砍掉，就少了一分钱。钱的规矩：用整数（分）或者 <code>Decimal</code>，别用 float 做计算。`,
  steps: [
  [X`from decimal import Decimal`, X`<code>Decimal</code> 是精确的十进制数，像人在纸上算数一样，不会有二进制的误差。`],
  [X`    return int(Decimal(str(amount)) * 100)`, X`先 <code>str(amount)</code> 把 19.99 变成文字 "19.99"，再交给 Decimal，这样得到的就是精确的 19.99（直接用 float 交给 Decimal 会把误差带进去）。乘 100 得到 1999.00，<code>int()</code> 变整数 1999。`],
  [X`    total = 0`, X`手续费总和，从整数 0 开始，不再用 0.0 这种小数。`],
  [X`    for a in amounts:`, X`一笔一笔处理。`],
  [X`        cents = to_cents(a)`, X`先把这笔美元金额变成整数分。`],
  [X`        fee = (cents * 29 + 500) // 1000 + 30`, X`2.9% 就是 cents × 29 ÷ 1000。想四舍五入到整数，先加 500（半个“1000”）再用 <code>//</code>（整数除法，直接丢掉小数部分）。最后加固定的 30 分。这一笔的手续费马上就是整数，不留小数尾巴。`],
  [X`        total += fee`, X`把这笔的整数手续费加进总数。规则是“每笔先取整再相加”，所以不能把小数一直累加到最后才取整，那样每笔的零头会攒成一分钱的差。`],
  [X`    return total`, X`返回整数分的总和。`]],
  trap: X`<code>Decimal(19.99)</code> 和 <code>Decimal("19.99")</code> 不一样：前者把 float 的误差原样带进去。一定要先 <code>str()</code>。` },

  ve6: { intro: X`这题藏着 Python 最著名的坑：<b>可变默认参数</b>。<code>def f(x, seen=[])</code> 里的 <code>[]</code> 只在“定义函数的那一刻”创建一次，之后每次调用都共用同一个列表，像一张所有人共用的便签纸，上一个人写的字下一个人还能看到。第二个坑：沿着“继承”往上走，如果 a 继承 b、b 又继承 a，就会转圈圈永远出不来，必须记住“走过谁”。`,
  steps: [
  [X`def all_roles(role, parents, seen=None):`, X`默认值改成 <code>None</code>（表示“没人给我”），不再用 <code>[]</code>。`],
  [X`    if seen is None:`, X`调用者没传 seen，说明这是第一次调用（最外层）。`],
  [X`        seen = set()`, X`这时才新建一个空集合。每次最外层调用都会得到一个全新的，不会串到上一次。<code>set</code> 是集合：自动去重，查“有没有”很快。`],
  [X`    if role in seen:`, X`这个角色已经走过了吗？有环或者菱形继承时，同一个角色会被碰到好几次。`],
  [X`        return sorted(seen)`, X`走过就别再往下走了，直接返回，这一句就是环的“刹车”。<code>sorted</code> 把集合排序成列表。`],
  [X`    seen.add(role)`, X`没走过，先记进集合。必须在往下递归之前记，否则 a→b→a 还是会转回来。`],
  [X`    for p in parents.get(role, []):`, X`遍历这个角色直接继承的角色，没登记的角色就当空列表。`],
  [X`        all_roles(p, parents, seen)`, X`递归：对父角色做同样的事，并把同一个 seen 传下去，大家共用一张记录表（这里是我们想要的共享）。`],
  [X`    return sorted(seen)`, X`全部走完，返回排好序的结果。`]],
  trap: X`函数的默认参数别用 <code>[]</code>、<code>{}</code>、<code>set()</code>，要用 <code>None</code>，在函数里面再新建。` },

  ve7: { intro: X`服务器一次只给一页数据，并告诉你“后面还有，下一页的书签是 xxx”。你要像翻书一样一页页翻到底，把所有内容拼起来。如果服务员说“太快了，请等等”（429 限流），就同一页再试几次。思路是把“翻页”和“重试”分开写。`,
  steps: [
  [X`def fetch_with_retry(fetch_page, cursor, max_attempts):`, X`单独写一个小函数：拉某一页，遇到限流自己重试。`],
  [X`    attempt = 0`, X`已经尝试了几次。`],
  [X`    while True:`, X`一直循环，直到成功返回或者抛出异常才会出去。`],
  [X`        attempt += 1`, X`这次是第几次尝试。`],
  [X`            return fetch_page(cursor)`, X`成功了就把这一页返回，函数结束。放在 <code>try</code> 里面。`],
  [X`        except RateLimitError:`, X`只接“被限流”这一种错误。别的错误不接，会直接冒出去，这正是题目要的：别的错误不重试。`],
  [X`            if attempt >= max_attempts:`, X`次数用完了吗？`],
  [X`                raise`, X`单独一个 <code>raise</code> 的意思是“把刚才那个错误原样再抛出去”。没用完次数就什么都不做，回到 <code>while</code> 开头再试。`],
  [X`def sync_all(fetch_page, max_attempts=3):`, X`主函数：拉完所有页。`],
  [X`    items = []`, X`用来装所有条目。`],
  [X`    cursor = None`, X`书签，第一页传 <code>None</code>。`],
  [X`        page = fetch_with_retry(fetch_page, cursor, max_attempts)`, X`拉当前这一页（带重试）。`],
  [X`        items.extend(page["data"])`, X`<code>extend</code> 是把另一个列表的所有元素接到后面（<code>append</code> 是放一个整体）。`],
  [X`        if not page["has_more"]:`, X`后面没有了吗？`],
  [X`            return items`, X`没有了，交出所有条目。`],
  [X`        cursor = page["next_cursor"]`, X`还有，换上新书签，回到循环开头拉下一页。`]],
  trap: X`重试次数要“每一页”各自重新数，不是整个任务共用一个计数。另外不要把所有异常都吞掉重试，只重试限流。` },

  ve8: { intro: X`接口返回一大段 JSON 文本，里面是一个交易列表，数据常常不干净（有的缺字段）。你要像会计一样：逐条看，失败的忽略，残缺的记一笔“跳过”，合格的按月份归到各自的小账本里。`,
  steps: [
  [X`    data = json.loads(json_text)`, X`<code>json.loads</code> 把 JSON 文字变成 Python 的字典和列表。`],
  [X`    stats = {}`, X`结果字典，月份 → 统计。`],
  [X`    skipped = 0`, X`被跳过的残缺交易数。`],
  [X`    for tx in data["transactions"]:`, X`逐条处理交易。`],
  [X`        status = tx.get("status")`, X`<code>.get("status")</code> 和 <code>["status"]</code> 的区别：字段不存在时，<code>.get</code> 给你 <code>None</code>，而方括号会直接报 KeyError。处理脏数据就用 <code>.get</code>。`],
  [X`        if status is None:`, X`连状态都没有，没法判断，算残缺。`],
  [X`            skipped += 1`, X`记一笔跳过。`],
  [X`            continue`, X`<code>continue</code>：结束这一圈，直接处理下一条。`],
  [X`        if status != "succeeded":`, X`状态不是成功（比如失败、待处理），按规则直接忽略，不算跳过。`],
  [X`        customer = tx.get("customer") or {}`, X`customer 本身也可能缺失。<code>x or {}</code> 的意思是：x 是 None 的话就用空字典，这样下一行的 <code>.get</code> 不会崩。`],
  [X`        country = customer.get("country")`, X`取国家。`],
  [X`        if created is None or amount is None or country is None:`, X`三个必要信息有任何一个缺，就是残缺。这里一定要写 <code>is None</code>，因为金额 0 是合法的，不能被当成缺失。`],
  [X`        month = created[:7]`, X`<code>[:7]</code> 是“取前 7 个字符”，"2024-01-15T..." 的前 7 位就是 "2024-01"。`],
  [X`        if month not in stats:`, X`这个月第一次出现吗？`],
  [X`            stats[month] = {"count": 0, "total": 0, "by_country": {}}`, X`第一次出现，先给这个月开一个空账本。`],
  [X`        m["count"] += 1`, X`笔数加 1。`],
  [X`        m["by_country"][country] = m["by_country"].get(country, 0) + amount`, X`这个国家的金额累加，没有就从 0 开始。`],
  [X`    return stats, skipped`, X`一次返回两个值（其实是一个“元组”），调用时可以写 <code>stats, skipped = monthly_stats(...)</code>。`]],
  trap: X`“忽略”和“跳过并计数”是两回事：失败的交易缺不缺字段都忽略；只有成功的交易缺字段才算跳过。` },

  ve9: { intro: X`外部数据不能直接信：别人返回的 JSON 可能缺字段、类型不对。像安检一样，一项一项检查：不合格就大声说明哪里不合格，合格才放进来变成 <code>Charge</code> 对象。批量处理时，一个人不合格不能让整个队伍都过不了。`,
  steps: [
  [X`@dataclass`, X`<code>@dataclass</code> 会自动帮这个类写好构造函数和“相等比较”，你只要列出字段。`],
  [X`class Charge:`, X`定义一个叫 Charge 的“模具”。`],
  [X`    amount: int`, X`冒号后面是类型提示，只是写给人看的，Python 不会强制检查，所以我们得自己写检查。`],
  [X`    if not isinstance(d, dict):`, X`<code>isinstance(x, 类型)</code> 判断 x 是不是这个类型。传进来的根本不是字典，后面都没法检查了。`],
  [X`    for field in ("id", "amount", "currency", "paid"):`, X`依次检查四个必须有的字段，顺序固定，这样“只报第一个问题”的结果是确定的。`],
  [X`            raise ValueError(f"charge.{field}: missing")`, X`<code>raise</code> 主动抛出错误。<code>f"...{field}..."</code> 是 f-string，花括号里的变量会被换成它的值。`],
  [X`    if not d["id"].startswith("ch_"):`, X`<code>startswith</code> 判断字符串是不是以某段开头。`],
  [X`    if type(d["amount"]) is not int:`, X`为什么不用 <code>isinstance</code>？因为 <code>True</code> 在 Python 里也算整数（<code>isinstance(True, int)</code> 是真的）。<code>type(x) is int</code> 只认真正的整数。`],
  [X`    if d["amount"] < 0:`, X`类型对了再检查范围：金额不能为负。`],
  [X`    if not isinstance(d["currency"], str) or not re.fullmatch("[a-z]{3}", d["currency"]):`, X`先看是不是字符串（用 <code>or</code>，前面成立就不再往后看，不会出错）。<code>re.fullmatch("[a-z]{3}", s)</code>：整个字符串必须正好是 3 个小写字母（<code>[a-z]</code> 一个小写字母，<code>{3}</code> 重复三次）。`],
  [X`    return Charge(d["id"], d["amount"], d["currency"], d["paid"])`, X`全部通过，造一个 Charge 对象交出去。`],
  [X`    data = json.loads(json_text)["data"]`, X`先把 JSON 文字变成字典，再取出 <code>"data"</code> 这个列表。`],
  [X`    for i, item in enumerate(data):`, X`<code>enumerate</code> 同时给下标 i 和元素 item，错误信息里要用下标。`],
  [X`            charges.append(from_json(item))`, X`转换成功，放进结果列表。放在 try 里面。`],
  [X`        except ValueError as e:`, X`只接 ValueError（我们自己抛的校验错误），这条坏数据不会拖垮其他的。`],
  [X`            errors.append(f"data[{i}]: {e}")`, X`记下是第几条、什么问题。<code>{e}</code> 会变成错误信息文字。`],
  [X`    return charges, errors`, X`返回两个列表：成功的和错误的。`]],
  trap: X`<code>isinstance(True, int)</code> 是 <code>True</code>，检查整数时别忘了排除布尔值。校验顺序要固定，错误信息才稳定。` },
});
})();
