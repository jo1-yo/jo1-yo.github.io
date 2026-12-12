(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};
globalThis.VO_PROBS['vo-a'] = [
VQ('va1', '中', 'Shipping Cost Calculator（三问）',
'<p>面经原题还原：算一个订单的运费。订单长这样：<code>{"country": "US", "items": [{"product": "mouse", "quantity": 20}, ...]}</code>。价格单位都是分（整数）。</p>' +
'<p><b>第 1 问</b>：<code>total_flat(order, costs)</code>。<code>costs[国家][产品]</code> 是每件的单价（整数）。总运费 = 每件单价 × 数量，所有商品加起来。</p>' +
'<p><b>第 2 问</b>：<code>total_tiered(order, costs)</code>。现在 <code>costs[国家][产品]</code> 是一个档位列表，每个档位是 <code>{"min": 起始件数, "price": 每件价格}</code>，按 min 从小到大给。<b>每一件按它自己落在的档位计价</b>（像出租车分段计价）。</p>' +
'<pre>laptop 档位：{"min": 1, "price": 1000}, {"min": 3, "price": 900}\n5 个 laptop = 第1、2件各 1000 + 第3、4、5件各 900 = 4700</pre>' +
'<p>例子：US 订单 20 个 mouse（只有一档，550）+ 5 个 laptop。第 1 问（laptop 单价 1000）= 20*550 + 5*1000 = 16000；第 2 问 = 20*550 + 2*1000 + 3*900 = 15700。</p>' +
'<p><b>第 3 问</b>：<code>total_mixed(order, costs)</code>。档位多了一个可选字段 <code>"kind"</code>，默认是 incremental（和第 2 问一样）。如果某档是 <code>"kind": "fixed"</code>，它有 <code>"total"</code>（一口价）和 <code>"price"</code>（退回逐件计价时用的单价）：</p>' +
'<ul><li>如果该产品的<b>整单数量</b>落在这个 fixed 档里，整批就收 <code>total</code>，不再逐件算。</li><li>否则退回第 2 问的逐件累加（fixed 档里的件按它的 <code>price</code> 算）。</li></ul>' +
'<pre>keyboard 档位：{"min":1,"price":300}, {"min":10,"kind":"fixed","total":2500,"price":250}, {"min":21,"price":200}\n12 个 = 2500（落在 fixed 档）\n25 个 = 9*300 + 11*250 + 5*200 = 6450（不在 fixed 档，逐件累加）</pre>' +
'<p>数量为 0 的商品运费是 0。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def total_flat(order, costs):
    pass


def total_tiered(order, costs):
    pass


def total_mixed(order, costs):
    pass
`,
R`flat = {"US": {"mouse": 550, "laptop": 1000}, "UK": {"mouse": 600, "laptop": 1100}}
tiers = {"US": {
    "mouse": [{"min": 1, "price": 550}],
    "laptop": [{"min": 1, "price": 1000}, {"min": 3, "price": 900}],
    "keyboard": [{"min": 1, "price": 300}, {"min": 10, "kind": "fixed", "total": 2500, "price": 250}, {"min": 21, "price": 200}],
}}
def make(country, **qty):
    return {"country": country, "items": [{"product": p, "quantity": q} for p, q in qty.items()]}
big = make("US", mouse=20, laptop=5)
check("第1问 平铺", total_flat(big, flat), 16000)
check("第1问 另一个国家", total_flat(make("UK", mouse=2, laptop=1), flat), 2300)
check("第1问 没有商品", total_flat({"country": "US", "items": []}, flat), 0)
check("第2问 例子", total_tiered(big, tiers), 15700)
check("第2问 刚好在档位边界", total_tiered(make("US", laptop=2), tiers), 2000)
check("第2问 刚过边界", total_tiered(make("US", laptop=3), tiers), 2900)
check("第2问 数量0", total_tiered(make("US", mouse=0, laptop=1), tiers), 1000)
check("第3问 不涉及fixed时和第2问一样", total_mixed(big, tiers), 15700)
check("第3问 落在fixed档", total_mixed(make("US", keyboard=12), tiers), 2500)
check("第3问 fixed档的两端", [total_mixed(make("US", keyboard=n), tiers) for n in (9, 10, 20)], [2700, 2500, 2500])
check("第3问 超过fixed档退回累加", total_mixed(make("US", keyboard=25), tiers), 6450)
check("第3问 混合订单", total_mixed(make("US", mouse=20, laptop=5, keyboard=12), tiers), 18200)
`,
['先做第 1 问：遍历 items，每项取单价乘数量再累加。第 2、3 问可以先写一个“算一个产品多少钱”的小函数，再让订单函数去调用它。', '逐件计价按档位切段：第 i 档管 [min_i, 下一档 min - 1]，最后一档管到 qty。这一段里有 min(qty, end) - start + 1 件（小于等于 0 就跳过），乘该档 price。第 3 问先找出 qty 落在哪一档，是 fixed 就直接 return total。', 'for i, tier in enumerate(tiers): 算 start、end、count；count > 0 时 total += count * tier["price"]。第 3 问：找最后一个 tier["min"] <= qty 的档位，tier.get("kind") == "fixed" 就 return tier["total"]。'],
R`def total_flat(order, costs):
    prices = costs[order["country"]]
    total = 0
    for item in order["items"]:
        total += prices[item["product"]] * item["quantity"]
    return total


def product_cost_tiered(tiers, qty):
    total = 0
    for i, tier in enumerate(tiers):
        start = tier["min"]
        if i + 1 < len(tiers):
            end = tiers[i + 1]["min"] - 1
        else:
            end = qty
        count = min(qty, end) - start + 1
        if count > 0:
            total += count * tier["price"]
    return total


def total_tiered(order, costs):
    country_costs = costs[order["country"]]
    total = 0
    for item in order["items"]:
        total += product_cost_tiered(country_costs[item["product"]], item["quantity"])
    return total


def product_cost_mixed(tiers, qty):
    current = None
    for tier in tiers:
        if tier["min"] <= qty:
            current = tier
    if current is not None and current.get("kind") == "fixed":
        return current["total"]
    return product_cost_tiered(tiers, qty)


def total_mixed(order, costs):
    country_costs = costs[order["country"]]
    total = 0
    for item in order["items"]:
        total += product_cost_mixed(country_costs[item["product"]], item["quantity"])
    return total
`,
'核心是把“一个产品多少钱”抽成小函数，订单函数只负责累加；第 3 问只是在第 2 问外面包一层“先看是不是 fixed 档”。边界：count 可能是 0 或负数（数量没到这一档），要跳过；数量 0 自然得 0。时间 O(档位数) 每个产品。',
[['档位改成“整单所有产品合起来的件数”算。', '先把所有 quantity 加起来，再对总件数分档，按比例分摊。'], ['价格单位不是分，是带小数的美元。', '用 Decimal 或全部换成整数分，别用 float 累加。']]),

VQ('va2', '中', 'Shipping Route（最便宜路线）',
'<p>面经原题还原：输入是一个字符串，里面用逗号分隔若干条运输线路，每条格式 <code>SRC:DST:METHOD:COST</code>（起点国家、终点国家、快递公司、成本整数）。线路是<b>有方向</b>的。</p>' +
'<pre>inp = "US:UK:FedEx:5,UK:FR:DHL:2,US:FR:UPS:9"</pre>' +
'<p><b>第 1 问</b>：<code>shipping_cost(inp, src, dst, method)</code> 返回这条线路（src, dst, method 都对得上）的成本；没有就返回 <code>None</code>。例：<code>shipping_cost(inp, "US", "UK", "FedEx")</code> 是 5。</p>' +
'<p><b>第 2 问</b>：<code>shipping_route(inp, src, dst)</code>：可以直达，或者<b>最多经过一个中转国家</b>（每段可以换不同快递）。返回最便宜的 <code>(国家列表, 快递列表, 总成本)</code>。例：US 到 FR，直达 UPS 要 9，经 UK 走 FedEx 再 DHL 只要 7，所以返回 <code>(["US", "UK", "FR"], ["FedEx", "DHL"], 7)</code>。</p>' +
'<ul><li>到不了就返回 <code>None</code>。</li><li>成本相同时，经停少的优先（直达优先）。</li><li>同一对国家可能有多个快递，都要考虑。</li></ul>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def shipping_cost(inp, src, dst, method):
    pass


def shipping_route(inp, src, dst):
    pass
`,
R`inp = "US:UK:FedEx:5,UK:FR:DHL:2,US:FR:UPS:9"
check("第1问 找到", shipping_cost(inp, "US", "UK", "FedEx"), 5)
check("第1问 快递不对", shipping_cost(inp, "US", "UK", "DHL"), None)
check("第1问 方向反了", shipping_cost(inp, "UK", "US", "FedEx"), None)
check("第2问 中转更便宜", shipping_route(inp, "US", "FR"), (["US", "UK", "FR"], ["FedEx", "DHL"], 7))
check("第2问 直达", shipping_route(inp, "US", "UK"), (["US", "UK"], ["FedEx"], 5))
check("第2问 方向不通", shipping_route(inp, "FR", "US"), None)
check("第2问 同价取直达", shipping_route("US:FR:UPS:7,US:UK:FedEx:5,UK:FR:DHL:2", "US", "FR"), (["US", "FR"], ["UPS"], 7))
check("第2问 同一对国家多个快递", shipping_route("A:B:X:5,A:B:Y:3", "A", "B"), (["A", "B"], ["Y"], 3))
check("第2问 两次中转不算", shipping_route("A:B:x:1,B:C:x:1,C:D:x:1", "A", "D"), None)
check("第2问 中转时选便宜的快递", shipping_route("A:B:x:4,A:B:y:1,B:C:x:2,B:C:y:6", "A", "C"), (["A", "B", "C"], ["y", "x"], 3))
`,
['先写一个“把字符串拆成一条条线路”的小函数，第 1、2 问都要用。第 2 问把所有可行方案收集成一个列表，最后挑最小的。', '直达：线路的起点是 src、终点是 dst。中转：先找起点是 src 的线路（终点 b 不是 src 也不是 dst），再找起点是 b、终点是 dst 的线路，两段成本相加。', '候选存成元组 (总成本, 段数, 国家列表, 快递列表)，用 min(candidates) 一次挑出“成本最小，其次段数最少”的。'],
R`def parse_routes(inp):
    routes = []
    if inp == "":
        return routes
    for part in inp.split(","):
        src, dst, method, cost = part.split(":")
        routes.append((src, dst, method, int(cost)))
    return routes


def shipping_cost(inp, src, dst, method):
    for a, b, m, cost in parse_routes(inp):
        if a == src and b == dst and m == method:
            return cost
    return None


def shipping_route(inp, src, dst):
    routes = parse_routes(inp)
    candidates = []
    for a, b, m, cost in routes:
        if a == src and b == dst:
            candidates.append((cost, 1, [src, dst], [m]))
    for a, b, m1, cost1 in routes:
        if a != src or b == dst or b == src:
            continue
        for c, d, m2, cost2 in routes:
            if c == b and d == dst:
                candidates.append((cost1 + cost2, 2, [src, b, dst], [m1, m2]))
    if not candidates:
        return None
    cost, hops, path, methods = min(candidates)
    return (path, methods, cost)
`,
'把所有直达和一次中转的方案都列出来，再用元组比较挑最优，比边走边比简单。元组 min 先比成本，再比段数（直达 1 段在前）。时间 O(n²)，n 是线路条数，面试里够用；线路特别多时可以先按起点建字典。',
[['允许最多两次中转。', '改成 Dijkstra 或 BFS 带层数限制。'], ['成本相同时选快递名字字典序最小的。', '候选元组里把 methods 放在比较靠前的位置。']]),

VQ('va3', '中', 'Authorization Requests and Fraud Rules',
'<p>面经原题还原：模拟一个支付授权系统。每条请求是一行字符串 <code>"timestamp,unique_id,amount,card_number,merchant"</code>，行的顺序是乱的。写 <code>authorize(requests, rules=None)</code>，返回字符串列表。</p>' +
'<p><b>第 1 问</b>（不传 rules）：所有请求都通过。每条输出 <code>"timestamp id amount APPROVE"</code>（空格分隔），按 timestamp 从小到大排；timestamp 相同的保持输入里的先后顺序。</p>' +
'<p><b>第 2 问</b>：多了一个规则列表，每条规则是 <code>"time,field,value"</code>，field 只会是 <code>merchant</code> 或 <code>card_number</code>。规则<b>从 time 起（含）生效，一直有效，不回溯</b>。一个请求如果在它自己的 timestamp 这个时间点上，有任何已经生效的规则命中（对应字段等于 value），就输出 <code>REJECT</code>，否则 <code>APPROVE</code>。</p>' +
'<pre>rules = ["1,merchant,bobs_burgers", "20,card_number,4242111111111111"]\n时间 5 的 bobs_burgers 请求 -> REJECT\n时间 10 用 4242111111111111 的请求 -> APPROVE（卡规则 20 才生效）\n时间 20 用这张卡的请求 -> REJECT</pre>' +
'<p>输出里的 timestamp、id、amount 都原样输出（字符串）。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def authorize(requests, rules=None):
    pass
`,
R`reqs = ["10,r2,200,4242111111111111,cafe", "5,r1,100,4111111111111111,bobs_burgers", "20,r4,50,4242111111111111,cafe"]
check("第1问 按时间排序", authorize(reqs), ["5 r1 100 APPROVE", "10 r2 200 APPROVE", "20 r4 50 APPROVE"])
check("第1问 同时间保持输入顺序", authorize(["3,b,1,c1,m", "3,a,2,c2,m", "1,z,9,c3,m"]), ["1 z 9 APPROVE", "3 b 1 APPROVE", "3 a 2 APPROVE"])
check("第1问 空输入", authorize([]), [])
check("第1问 数字按大小排而不是按字符串", authorize(["10,b,1,c,m", "9,a,1,c,m"]), ["9 a 1 APPROVE", "10 b 1 APPROVE"])
rules = ["1,merchant,bobs_burgers", "20,card_number,4242111111111111"]
more = reqs + ["25,r3,300,4242111111111111,cafe", "30,r5,10,4000,bobs_burgers", "0,r0,5,4000,bobs_burgers"]
check("第2问 完整例子", authorize(more, rules), ["0 r0 5 APPROVE", "5 r1 100 REJECT", "10 r2 200 APPROVE", "20 r4 50 REJECT", "25 r3 300 REJECT", "30 r5 10 REJECT"])
check("第2问 规则不回溯", authorize(["10,a,1,4242111111111111,cafe"], rules), ["10 a 1 APPROVE"])
check("第2问 空规则", authorize(reqs, []), ["5 r1 100 APPROVE", "10 r2 200 APPROVE", "20 r4 50 APPROVE"])
`,
['每行 split(",") 拆开。要“按时间排序”，所以先把所有请求拆成元组放进列表，再 sort。想想 Python 的 sort 稳定吗？', '时间要按数字排，key=lambda p: int(p[0])。第 2 问：对每个请求，遍历所有规则，规则时间 <= 请求时间并且对应字段的值相等，就是 REJECT。', 'record = {"merchant": merchant, "card_number": card}；if t <= int(ts) and record[field] == value: status = "REJECT"'],
R`def authorize(requests, rules=None):
    rule_list = []
    for r in rules or []:
        t, field, value = r.split(",")
        rule_list.append((int(t), field, value))
    parsed = []
    for line in requests:
        ts, uid, amount, card, merchant = line.split(",")
        parsed.append((ts, uid, amount, card, merchant))
    parsed.sort(key=lambda p: int(p[0]))
    out = []
    for ts, uid, amount, card, merchant in parsed:
        record = {"merchant": merchant, "card_number": card}
        status = "APPROVE"
        for t, field, value in rule_list:
            if t <= int(ts) and record[field] == value:
                status = "REJECT"
        out.append(f"{ts} {uid} {amount} {status}")
    return out
`,
'Python 的 sort 是稳定的，所以同时间的请求自动保持输入顺序。把 field 名当字典的 key，就不用写一堆 if。规则只看 time <= 请求时间，天然“不回溯”。时间 O(n log n + n*m)。',
[['规则可以有结束时间（"time,field,value,end"）。', '判断改成 start <= t < end。'], ['规则很多，请求很多，要更快。', '按 field 分组把 value 放进集合，再按时间排序用指针推进。']]),

VQ('va4', '中', 'Brazil Receivables（两问）',
'<p>面经原题还原：处理巴西商户的“应收款”。输入是 CSV 文本，第一行是表头 <code>merchant_id,card_type,payout_date,amount</code>，后面每行一笔交易，amount 是整数。写 <code>summarize(txn_csv, contracts_csv=None)</code>，返回一个 CSV 字符串（行之间用 <code>\\n</code> 连接，末尾不用多加换行）。</p>' +
'<p><b>第 1 问</b>：按 <code>(merchant_id, card_type, payout_date)</code> 汇总金额。输出表头固定为 <code>id,card_type,payout_date,amount</code>，后面每组一行；<b>行的顺序不限</b>。</p>' +
'<pre>merchantA,Visa,2021-12-30 三笔合计 400\nmerchantB,MasterCard,2021-12-31 合计 300\n输出：\nid,card_type,payout_date,amount\nmerchantA,Visa,2021-12-30,400\nmerchantB,MasterCard,2021-12-31,300</pre>' +
'<p><b>第 2 问</b>：商户可以把某个 receivable（同一个 merchant_id, card_type, payout_date）的一部分或全部卖掉，这叫 contract。<code>contracts_csv</code> 的表头一样（<code>merchant_id,card_type,payout_date,amount</code>），amount 是卖掉的金额。一个 receivable 可以有多份 contract，输出金额要减去卖出的总和。contract 总额不会超过 receivable，单份也不为 0。<b>全部卖光的也要输出，金额是 0</b>。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def summarize(txn_csv, contracts_csv=None):
    pass
`,
R`HEAD = "merchant_id,card_type,payout_date,amount"
def body(out):
    lines = out.strip().split("\n")
    return lines[0], sorted(lines[1:])
txn = "\n".join([HEAD,
    "merchantA,Visa,2021-12-30,100",
    "merchantA,Visa,2021-12-30,150",
    "merchantB,MasterCard,2021-12-31,200",
    "merchantA,Visa,2021-12-30,150",
    "merchantB,MasterCard,2021-12-31,100"])
head, rows = body(summarize(txn))
check("第1问 表头", head, "id,card_type,payout_date,amount")
check("第1问 汇总", rows, ["merchantA,Visa,2021-12-30,400", "merchantB,MasterCard,2021-12-31,300"])
txn2 = "\n".join([HEAD, "m1,Visa,2022-01-01,10", "m1,Visa,2022-01-02,20", "m1,Master,2022-01-01,30", "m2,Visa,2022-01-01,40"])
check("第1问 日期、卡种、商户不同要分开", body(summarize(txn2))[1], ["m1,Master,2022-01-01,30", "m1,Visa,2022-01-01,10", "m1,Visa,2022-01-02,20", "m2,Visa,2022-01-01,40"])
check("第1问 只有表头", body(summarize(HEAD)), ("id,card_type,payout_date,amount", []))
con = "\n".join([HEAD, "merchantA,Visa,2021-12-30,100", "merchantA,Visa,2021-12-30,50", "merchantB,MasterCard,2021-12-31,300"])
check("第2问 多份contract、卖光仍输出0", body(summarize(txn, con))[1], ["merchantA,Visa,2021-12-30,250", "merchantB,MasterCard,2021-12-31,0"])
txn3 = txn + "\nmerchantC,Visa,2022-01-01,500"
check("第2问 没有contract的不变", body(summarize(txn3, con))[1], ["merchantA,Visa,2021-12-30,250", "merchantB,MasterCard,2021-12-31,0", "merchantC,Visa,2022-01-01,500"])
check("第2问 contracts只有表头", body(summarize(txn, HEAD))[1], ["merchantA,Visa,2021-12-30,400", "merchantB,MasterCard,2021-12-31,300"])
`,
['这是“分组求和”：用字典，key 是三个字段组成的元组，value 是累计金额。CSV 可以用标准库 csv.DictReader 读，它会按表头把每行变成字典。', 'DictReader 要一个“像文件的东西”，字符串用 io.StringIO(text) 包一下。读交易时 totals[key] += amount；读 contract 时 totals[key] -= amount。最后拼表头和每一行。', 'for row in csv.DictReader(io.StringIO(text)): key = (row["merchant_id"], row["card_type"], row["payout_date"])'],
R`import csv
import io


def read_rows(text):
    return list(csv.DictReader(io.StringIO(text.strip())))


def summarize(txn_csv, contracts_csv=None):
    totals = {}
    for row in read_rows(txn_csv):
        key = (row["merchant_id"], row["card_type"], row["payout_date"])
        totals[key] = totals.get(key, 0) + int(row["amount"])
    if contracts_csv:
        for row in read_rows(contracts_csv):
            key = (row["merchant_id"], row["card_type"], row["payout_date"])
            totals[key] = totals[key] - int(row["amount"])
    lines = ["id,card_type,payout_date,amount"]
    for (merchant, card, date), amount in totals.items():
        lines.append(f"{merchant},{card},{date},{amount}")
    return "\n".join(lines)
`,
'三元组当字典 key 是“多字段分组”的标准写法。减 contract 放在汇总之后，全部卖光的 key 还在字典里，所以自然输出 0。时间 O(行数)。',
[['contract 的 receivable 可能不存在，要报错。', '减之前先判断 key in totals。'], ['输出按 merchant、日期排序。', 'sorted(totals.items())。']]),

VQ('va5', '难', 'Sending Subscription Notifications（两问）',
'<p>面经原题还原：订阅服务要在固定日子给用户发邮件。写 <code>notifications(users, changes=None)</code>，返回字符串列表，每封邮件一行。<code>users</code> 是乱序列表，每项 <code>{"name": ..., "plan": ..., "created_day": 整数, "duration": 天数}</code>。</p>' +
'<p><b>第 1 问</b>：每个用户最多发三封：</p>' +
'<ul><li>开始日（<code>created_day</code>）：标签 <code>Welcome</code>。</li><li>到期前 15 天：标签 <code>Upcoming expiry</code>。如果这一天<b>早于</b>开始日就不发（等于开始日要发）。</li><li>到期日（<code>created_day + duration</code>）：标签 <code>Expired</code>。</li></ul>' +
'<p>输出格式 <code>"天: [标签] Subscription for NAME (PLAN)"</code>，按天从小到大；同一天先按用户在输入里的顺序，同一个用户同一天按 Welcome、Upcoming expiry、Expired 的顺序。</p>' +
'<pre>John 第0天创建 30天 Silver；Alice 第1天创建 15天 Gold\n0: [Welcome] Subscription for John (Silver)\n1: [Welcome] Subscription for Alice (Gold)\n1: [Upcoming expiry] Subscription for Alice (Gold)\n15: [Upcoming expiry] Subscription for John (Silver)\n16: [Expired] Subscription for Alice (Gold)\n30: [Expired] Subscription for John (Silver)</pre>' +
'<p><b>第 2 问</b>：<code>changes</code> 是套餐变更列表，每项 <code>(user_name, day, new_plan)</code>。每封邮件用<b>发信当天</b>的套餐（变更当天已经算新套餐）。变更当天还要额外立刻发一封 <code>[Updated]</code> 邮件，格式一样，括号里是新套餐。同一用户同一天，Updated 排在 Welcome 之后、Upcoming expiry 之前。名字不重复。</p>' +
'<pre>Alice 第5天升级到 Platinum：\n5: [Updated] Subscription for Alice (Platinum)\n她第16天的到期邮件：16: [Expired] Subscription for Alice (Platinum)</pre>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def notifications(users, changes=None):
    pass
`,
R`john = {"name": "John", "plan": "Silver", "created_day": 0, "duration": 30}
alice = {"name": "Alice", "plan": "Gold", "created_day": 1, "duration": 15}
base = ["0: [Welcome] Subscription for John (Silver)",
        "1: [Welcome] Subscription for Alice (Gold)",
        "1: [Upcoming expiry] Subscription for Alice (Gold)",
        "15: [Upcoming expiry] Subscription for John (Silver)",
        "16: [Expired] Subscription for Alice (Gold)",
        "30: [Expired] Subscription for John (Silver)"]
check("第1问 例子（乱序输入）", notifications([alice, john]), base)
bob = {"name": "Bob", "plan": "Free", "created_day": 3, "duration": 10}
check("第1问 提醒日早于开始日不发", notifications([bob]), ["3: [Welcome] Subscription for Bob (Free)", "13: [Expired] Subscription for Bob (Free)"])
zed = {"name": "Zed", "plan": "A", "created_day": 2, "duration": 40}
amy = {"name": "Amy", "plan": "B", "created_day": 2, "duration": 40}
check("第1问 同一天按输入顺序", notifications([zed, amy])[:2], ["2: [Welcome] Subscription for Zed (A)", "2: [Welcome] Subscription for Amy (B)"])
check("第1问 没有用户", notifications([]), [])
ch = [("Alice", 5, "Platinum")]
out = notifications([john, alice], ch)
check("第2问 完整例子", out, ["0: [Welcome] Subscription for John (Silver)",
        "1: [Welcome] Subscription for Alice (Gold)",
        "1: [Upcoming expiry] Subscription for Alice (Gold)",
        "5: [Updated] Subscription for Alice (Platinum)",
        "15: [Upcoming expiry] Subscription for John (Silver)",
        "16: [Expired] Subscription for Alice (Platinum)",
        "30: [Expired] Subscription for John (Silver)"])
check("第2问 变更当天的提醒用新套餐", notifications([john], [("John", 15, "Gold")])[1:3], ["15: [Updated] Subscription for John (Gold)", "15: [Upcoming expiry] Subscription for John (Gold)"])
check("第2问 空变更等于第1问", notifications([alice, john], []), base)
`,
['每封邮件都是一个“事件”：(哪天, 哪个用户, 同日顺序, 标签)。先把所有事件收集到一个列表，再排序，最后统一格式化成字符串。', '事件的排序键是 (day, 用户下标, 同日顺序编号)，用 enumerate 拿下标；Python 的 sort 稳定。套餐：格式化时才去查“到这一天为止最新的一次变更”，没有就用原套餐。', 'events.append((end - 15, idx, 2, "Upcoming expiry", user)) 要加 if end - 15 >= start；plan = user["plan"]，再遍历 changes：名字对、change_day <= day 就 plan = new_plan。'],
R`UPCOMING_DAYS = 15


def notifications(users, changes=None):
    if changes is None:
        changes = []
    changes = sorted(changes, key=lambda c: c[1])
    events = []
    for idx, user in enumerate(users):
        start = user["created_day"]
        end = start + user["duration"]
        events.append((start, idx, 0, "Welcome", user))
        if end - UPCOMING_DAYS >= start:
            events.append((end - UPCOMING_DAYS, idx, 2, "Upcoming expiry", user))
        events.append((end, idx, 3, "Expired", user))
    for name, day, new_plan in changes:
        for idx, user in enumerate(users):
            if user["name"] == name:
                events.append((day, idx, 1, "Updated", user))
    events.sort(key=lambda e: (e[0], e[1], e[2]))
    lines = []
    for day, idx, order, label, user in events:
        plan = user["plan"]
        for name, change_day, new_plan in changes:
            if name == user["name"] and change_day <= day:
                plan = new_plan
        lines.append(f"{day}: [{label}] Subscription for {user['name']} ({plan})")
    return lines
`,
'“先生成事件，再排序，再格式化”比边循环边输出清楚得多，新增一种邮件只要多加一种事件。套餐按发信日期现查，所以变更当天、变更之后的邮件自然是新套餐。边界：提醒日早于开始日不发；同日顺序靠排序键里的编号。时间 O(E log E + E*C)。',
[['再加一个“到期后 7 天”的 Win-back 邮件。', '多一种事件，编号放在 Expired 之后。'], ['套餐变更很多、用户很多，要更快。', '按用户分组变更，用 bisect 二分查“当天生效的套餐”。']]),

VQ('va6', '难', 'Brace Expansion（花括号展开）',
'<p>面经原题还原：像 shell 里的 <code>{a,b}</code> 一样，把花括号展开成多个字符串。</p>' +
'<p><b>第 1 问</b>：<code>brace_expand(pattern)</code> 返回展开后的字符串列表（<b>不去重不排序</b>，按规则顺序）。规则：</p>' +
'<ul><li>逗号分隔的选项各展开一份，前后缀拼到每个结果上：<code>"file.{c,h}"</code> 得 <code>["file.c", "file.h"]</code>。</li><li>多组花括号取笛卡尔积，<b>最左边的变化最慢</b>：<code>"{A,B}{1,2}"</code> 得 <code>A1, A2, B1, B2</code>。</li><li>空选项算一个：<code>"readme.txt{,.bak}"</code> 得 <code>readme.txt, readme.txt.bak</code>。</li><li>只有一个选项（没有逗号）的花括号不展开，原样保留：<code>"pre{mid}suf"</code> 返回 <code>["pre{mid}suf"]</code>。</li><li>没闭合的 <code>"hello-{world"</code> 原样返回 <code>["hello-{world"]</code>。</li></ul>' +
'<p>第 1 问里没有嵌套花括号。</p>' +
'<p><b>第 2 问</b>：<code>brace_expand_nested(pattern)</code> 支持嵌套：<code>"{a,{b,c}}d"</code> 得 <code>["ad", "bd", "cd"]</code>。结果要<b>去重并排序</b>。其他规则同第 1 问（单选项不展开、不闭合原样返回）。</p>' +
'<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>',
R`def brace_expand(pattern):
    pass


def brace_expand_nested(pattern):
    pass
`,
R`check("第1问 基础", brace_expand("file.{c,h}"), ["file.c", "file.h"])
check("第1问 笛卡尔积顺序", brace_expand("{A,B}{1,2}"), ["A1", "A2", "B1", "B2"])
check("第1问 空选项", brace_expand("readme.txt{,.bak}"), ["readme.txt", "readme.txt.bak"])
check("第1问 单选项不展开", brace_expand("pre{mid}suf"), ["pre{mid}suf"])
check("第1问 没闭合", brace_expand("hello-{world"), ["hello-{world"])
check("第1问 没有花括号", brace_expand("plain"), ["plain"])
check("第1问 单选项后面还有可展开的", brace_expand("a{b}c{d,e}"), ["a{b}cd", "a{b}ce"])
check("第1问 三选项带前后缀", brace_expand("x{1,2,3}y"), ["x1y", "x2y", "x3y"])
check("第2问 嵌套", brace_expand_nested("{a,{b,c}}d"), ["ad", "bd", "cd"])
check("第2问 去重", brace_expand_nested("{a,a}{b,b}"), ["ab"])
check("第2问 排序", brace_expand_nested("{B,A}{2,1}"), ["A1", "A2", "B1", "B2"])
check("第2问 两层嵌套", brace_expand_nested("{a,{b,{c,d}}}x"), ["ax", "bx", "cx", "dx"])
check("第2问 嵌套没闭合", brace_expand_nested("x{a,{b,c}"), ["x{a,{b,c}"])
check("第2问 单选项不展开", brace_expand_nested("pre{mid}suf"), ["pre{mid}suf"])
`,
['这题天然是递归：找到最左边的一组花括号，把它前面的、里面各选项、后面剩下的拆开；“后面剩下的”交给自己再展开一遍。', '第 1 问：找第一个 { 和它后面第一个 }，里面 split(",")。没有逗号就当普通文字，继续处理后面。第 2 问：找配对的 } 要数括号深度，split 逗号只能切“深度为 0”的那些。', 'for opt in options: for r in brace_expand(rest): results.append(prefix + opt + r)；第 2 问最后 return sorted(set(...))'],
R`def brace_expand(pattern):
    start = pattern.find("{")
    if start == -1:
        return [pattern]
    end = pattern.find("}", start)
    if end == -1:
        return [pattern]
    inner = pattern[start + 1:end]
    prefix = pattern[:start]
    rest = pattern[end + 1:]
    if "," not in inner:
        literal = pattern[:end + 1]
        return [literal + r for r in brace_expand(rest)]
    results = []
    for opt in inner.split(","):
        for r in brace_expand(rest):
            results.append(prefix + opt + r)
    return results


def split_top(text):
    parts = []
    depth = 0
    current = ""
    for ch in text:
        if ch == "," and depth == 0:
            parts.append(current)
            current = ""
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
        current += ch
    parts.append(current)
    return parts


def expand_all(pattern):
    start = pattern.find("{")
    if start == -1:
        return [pattern]
    depth = 0
    end = -1
    for i in range(start, len(pattern)):
        if pattern[i] == "{":
            depth += 1
        elif pattern[i] == "}":
            depth -= 1
            if depth == 0:
                end = i
                break
    if end == -1:
        return [pattern]
    prefix = pattern[:start]
    rest = pattern[end + 1:]
    parts = split_top(pattern[start + 1:end])
    results = []
    for part in parts:
        for a in expand_all(part):
            for r in expand_all(rest):
                if len(parts) == 1:
                    results.append(prefix + "{" + a + "}" + r)
                else:
                    results.append(prefix + a + r)
    return results


def brace_expand_nested(pattern):
    return sorted(set(expand_all(pattern)))
`,
'递归的想法：处理最左边一组，剩下的交给自己，层层拼起来；循环顺序“先选项、后剩余”就是“最左边变化最慢”。嵌套时必须数深度才能找到配对的 }，并且只在深度 0 的逗号处切。边界：没有花括号、没闭合、单选项、空选项。输出是指数级的，这是题目本身决定的。',
[['支持转义 \\{ 当普通字符。', '扫描时遇到反斜杠就跳过下一个字符，不计深度。'], ['支持数字范围 {1..3}。', '先判断 inner 是否形如 a..b，是就用 range 生成选项。']]),
];
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {
  va1: { intro: X`这题是算快递运费，一共三关，一关比一关复杂。你可以把它想成坐出租车：第一关是“每公里固定价”，第二关是“1 到 2 公里一个价、第 3 公里起便宜点”，第三关是“有时候商家直接说某个数量段打包价”。我们先写一个“算一个产品多少钱”的小函数，再让订单函数一个个商品累加。`,
  steps: [
  [X`    prices = costs[order["country"]]
    total = 0`, X`<code>costs</code> 是字典套字典：先用国家查出这个国家的价格表，再放进 <code>prices</code>。<code>total</code> 是“钱包”，从 0 开始往里加。`],
  [X`    for item in order["items"]:
        total += prices[item["product"]] * item["quantity"]
    return total`, X`<code>for</code> 一件件商品过一遍。每件商品用名字查单价，乘数量，再用 <code>+=</code> 加进总价（<code>total += x</code> 就是 <code>total = total + x</code>）。这就是第 1 问。`],
  [X`    for i, tier in enumerate(tiers):
        start = tier["min"]`, X`<code>enumerate</code> 一边拿档位 <code>tier</code>，一边拿它是第几个（<code>i</code>，从 0 数起）。<code>start</code> 是这一档从第几件开始。`],
  [X`        if i + 1 < len(tiers):
            end = tiers[i + 1]["min"] - 1
        else:
            end = qty`, X`这一档管到哪里？如果后面还有下一档，就管到“下一档开始的前一件”；如果这是最后一档，就一直管到买的最后一件（<code>qty</code>）。<code>len(tiers)</code> 是档位总数。`],
  [X`        count = min(qty, end) - start + 1
        if count > 0:
            total += count * tier["price"]`, X`这一档里实际有几件？买了 qty 件，档位只到 end，取两者小的（<code>min</code>），减去起点再加 1（1 到 2 是 2 件）。如果数量没走到这一档，count 会 ≤ 0，就跳过。有件数就乘这一档的单价。`],
  [X`        total += product_cost_tiered(country_costs[item["product"]], item["quantity"])`, X`第 2 问的订单函数：每个商品把“它的档位表”和“数量”交给上面的小函数，结果累加。`],
  [X`    current = None
    for tier in tiers:
        if tier["min"] <= qty:
            current = tier`, X`第 3 问：先找 qty 落在哪一档。档位从小到大，一路往后看，凡是起点不超过 qty 的，就记成“当前档”，最后留下的就是最后一个满足的。<code>None</code> 表示“还没有”。`],
  [X`    if current is not None and current.get("kind") == "fixed":
        return current["total"]
    return product_cost_tiered(tiers, qty)`, X`如果这一档是 fixed，整批就收一口价 <code>total</code>。<code>current.get("kind")</code> 是“查 kind，没有就给 None”，所以普通档位不会报错。不是 fixed 就老老实实用第 2 问的逐件累加。`]],
  trap: X`第 2 问不是“数量落在哪一档就整批按那一档价”，而是每一件各算各的。第 3 问 fixed 档边界（刚好 10 件、20 件）要测一测。` },

  va2: { intro: X`有一堆运输线路，像地图上的航线：从哪个国家到哪个国家，用哪家快递，花多少钱。第 1 问是查一条线路的价钱，第 2 问是找从 A 到 B 最便宜的走法（最多中转一次）。我们先把那串文字拆成一条条整整齐齐的线路，之后都在这个整齐的列表上做事。`,
  steps: [
  [X`    routes = []
    if inp == "":
        return routes`, X`准备一个空列表装线路。如果输入是空字符串，就直接返回空列表，免得后面拆出怪东西。`],
  [X`    for part in inp.split(","):
        src, dst, method, cost = part.split(":")
        routes.append((src, dst, method, int(cost)))`, X`<code>split(",")</code> 按逗号把大字符串切成一条条；每条再按冒号切成四块，一次赋给四个变量。<code>int(cost)</code> 把文字 "5" 变成数字 5。最后用 <code>append</code> 把一条线路（四个东西打包成元组）放进列表。`],
  [X`    for a, b, m, cost in parse_routes(inp):
        if a == src and b == dst and m == method:
            return cost
    return None`, X`第 1 问：一条条看，起点、终点、快递都对得上就把成本交出去。全看完都没有，返回 <code>None</code>（Python 里“什么都没有”）。`],
  [X`    for a, b, m, cost in routes:
        if a == src and b == dst:
            candidates.append((cost, 1, [src, dst], [m]))`, X`第 2 问：先收集直达方案。每个方案存成 (成本, 几段, 国家列表, 快递列表)。成本放最前面，这样后面比大小先比钱。`],
  [X`        if a != src or b == dst or b == src:
            continue`, X`找“第一段”：必须从 src 出发；中转站不能就是目的地（那是直达），也不能绕回起点。<code>continue</code> 的意思是“这条不要，直接看下一条”。`],
  [X`        for c, d, m2, cost2 in routes:
            if c == b and d == dst:
                candidates.append((cost1 + cost2, 2, [src, b, dst], [m1, m2]))`, X`对每个第一段，再找“第二段”：起点是中转站 b，终点是 dst。两段成本加起来，段数记 2。`],
  [X`    if not candidates:
        return None
    cost, hops, path, methods = min(candidates)
    return (path, methods, cost)`, X`一个方案都没有就是到不了，返回 None。否则 <code>min(candidates)</code> 在元组里挑最小的：先比成本，成本一样比段数（1 段直达就赢了）。再把它拆开，按题目要求的顺序返回。`]],
  trap: X`线路有方向，反过来不算。还有同一对国家可能有好几家快递，要都试，别只看第一家。` },

  va3: { intro: X`这题像银行的刷卡审核：一堆刷卡请求乱七八糟地涌进来，你要按时间先后整理好，并给每笔贴上通过或拒绝的章。拒绝的依据是“黑名单规则”，规则从某个时间起生效，之前的请求不受影响。`,
  steps: [
  [X`    rule_list = []
    for r in rules or []:
        t, field, value = r.split(",")
        rule_list.append((int(t), field, value))`, X`先把规则整理成 (时间数字, 字段名, 值)。<code>rules or []</code> 的意思是：如果没传规则（<code>None</code>），就用空列表，循环就不会报错。`],
  [X`    for line in requests:
        ts, uid, amount, card, merchant = line.split(",")
        parsed.append((ts, uid, amount, card, merchant))`, X`每条请求按逗号拆成五块。时间 <code>ts</code> 先留成文字，因为输出时要原样打印。`],
  [X`    parsed.sort(key=lambda p: int(p[0]))`, X`按时间排序。<code>key</code> 告诉 sort“拿什么来比”：<code>lambda p: int(p[0])</code> 是一个迷你函数，取每条的第 0 个东西转成数字。要转数字，不然 "10" 会排在 "9" 前面（文字是一位位比的）。同时间的会保持原来顺序，因为 Python 的排序是稳定的。`],
  [X`        record = {"merchant": merchant, "card_number": card}
        status = "APPROVE"`, X`把这个请求的两个可检查字段放进字典，这样规则里的字段名能直接当 key 查。默认先盖“通过”。`],
  [X`        for t, field, value in rule_list:
            if t <= int(ts) and record[field] == value:
                status = "REJECT"`, X`每条规则看一遍：规则已经生效（规则时间 <= 请求时间），并且请求对应字段的值等于规则的值，就改成拒绝。规则时间比请求晚，就不会命中，所以不会回溯。`],
  [X`        out.append(f"{ts} {uid} {amount} {status}")`, X`<code>f"..."</code> 叫 f-string：大括号里的变量会被换成它的值。拼成题目要求的一行。`],
  [X`    return out`, X`把整理好的所有行交回去。`]],
  trap: X`时间要转成数字再排序，规则生效的比较是 <code><=</code>（规则时间当天就生效）。` },

  va4: { intro: X`有一堆收款记录，你要按“商户 + 卡种 + 打款日”把金额合并。就像把一堆发票按客户和日期分到不同的盘子里，每个盘子里的钱加起来。第 2 问里商户把一部分应收款卖掉了，从对应盘子里扣掉就行。`,
  steps: [
  [X`import csv
import io`, X`引入两个标准工具：<code>csv</code> 会读 CSV 表格，<code>io</code> 能把一段文字假装成文件。`],
  [X`    return list(csv.DictReader(io.StringIO(text.strip())))`, X`<code>StringIO</code> 把字符串包成“假文件”，<code>DictReader</code> 读它：第一行当表头，后面每行变成一个字典，比如 <code>row["amount"]</code>。<code>strip()</code> 去掉首尾空白。外面套 <code>list</code> 变成列表方便遍历。`],
  [X`    totals = {}
    for row in read_rows(txn_csv):`, X`<code>totals</code> 是字典，记每个盘子（三个字段的组合）里有多少钱。然后一行行读交易。`],
  [X`        key = (row["merchant_id"], row["card_type"], row["payout_date"])`, X`用三个字段拼成一个元组当“盘子的名字”。元组可以当字典的 key，列表不行。`],
  [X`        totals[key] = totals.get(key, 0) + int(row["amount"])`, X`<code>totals.get(key, 0)</code>：盘子里已有的钱，没有这个盘子就当 0。加上这一笔（<code>int</code> 把文字变数字），再放回去。`],
  [X`    if contracts_csv:
        for row in read_rows(contracts_csv):`, X`第 2 问：传了 contract 文件才处理（没传是 None，空的也不处理）。逐行读。`],
  [X`            totals[key] = totals[key] - int(row["amount"])`, X`卖掉的钱从对应盘子里减掉。盘子不会因为减到 0 被删，所以卖光的也会输出 0。`],
  [X`    lines = ["id,card_type,payout_date,amount"]
    for (merchant, card, date), amount in totals.items():
        lines.append(f"{merchant},{card},{date},{amount}")
    return "\n".join(lines)`, X`先放表头行；然后遍历字典的每一项，把元组“拆开”成三个变量，用 f-string 拼成一行 CSV。最后用换行符把所有行粘成一个大字符串。`]],
  trap: X`表头输出的是 <code>id</code> 不是 <code>merchant_id</code>。减 contract 要在汇总之后做，别在汇总之前把 key 删掉。` },

  va5: { intro: X`订阅服务要在几个固定日子给用户发邮件：开始那天欢迎，到期前 15 天提醒，到期当天通知。思路是：先把所有“要发的邮件”都列出来（每封邮件是一个小记录），按日期排好队，最后一封封写成文字。就像先把全班的待办事项写在卡片上，再按日期排序。`,
  steps: [
  [X`UPCOMING_DAYS = 15`, X`把“提前 15 天”这个数字起个名字放在最上面，以后想改只改一处。`],
  [X`    changes = sorted(changes, key=lambda c: c[1])`, X`套餐变更按日期排好（每项的第 1 个东西是天）。<code>sorted</code> 返回排好的新列表。`],
  [X`        start = user["created_day"]
        end = start + user["duration"]`, X`开始日和到期日。到期日 = 开始日 + 时长。`],
  [X`        events.append((start, idx, 0, "Welcome", user))`, X`记一封欢迎邮件。事件是五个东西打包：(哪天, 第几个用户, 同日顺序, 标签, 用户)。同日顺序用 0、1、2、3 来表示谁先谁后。`],
  [X`        if end - UPCOMING_DAYS >= start:
            events.append((end - UPCOMING_DAYS, idx, 2, "Upcoming expiry", user))`, X`到期前 15 天的提醒，只有这一天不早于开始日才记。等于开始日也要发。`],
  [X`    for name, day, new_plan in changes:
        for idx, user in enumerate(users):
            if user["name"] == name:
                events.append((day, idx, 1, "Updated", user))`, X`第 2 问：每个套餐变更再加一封 Updated 邮件。先找到是哪个用户（按名字找）。顺序号 1，排在欢迎之后、提醒之前。`],
  [X`    events.sort(key=lambda e: (e[0], e[1], e[2]))`, X`按 (天, 用户下标, 同日顺序) 排序。<code>lambda e: (...)</code> 是迷你函数，返回一个元组当排序依据，先比第一个，一样再比第二个。这样同一天里谁先谁后就全满足了。`],
  [X`        plan = user["plan"]
        for name, change_day, new_plan in changes:
            if name == user["name"] and change_day <= day:
                plan = new_plan`, X`发信时才决定显示哪个套餐：先用原套餐，然后看这个用户在这一天（含）之前所有变更，依次覆盖，最后留下的就是当天的套餐。因为 changes 已按日期排好，后面的覆盖前面的。`],
  [X`        lines.append(f"{day}: [{label}] Subscription for {user['name']} ({plan})")`, X`f-string 把天、标签、名字、套餐拼成一行。注意里面的名字用单引号，因为外面已经用了双引号。`]],
  trap: X`提醒日如果早于开始日不能发；套餐不是存的，是“发信当天”才查。` },

  va6: { intro: X`花括号展开：<code>file.{c,h}</code> 变成 <code>file.c</code> 和 <code>file.h</code>。想法是“递归”：先处理最左边的一组花括号，右边剩下的一大块当成同一个问题，让函数自己去解决，再把结果拼起来。像拆俄罗斯套娃：每次拆开最外面一个，里面的交给同一个办法。`,
  steps: [
  [X`    start = pattern.find("{")
    if start == -1:
        return [pattern]`, X`<code>find</code> 找第一个 <code>{</code> 在哪（找不到返回 -1）。没有花括号，就没得展开，原样放进列表返回。`],
  [X`    end = pattern.find("}", start)
    if end == -1:
        return [pattern]`, X`从 start 往后找第一个 <code>}</code>。找不到就是没闭合，原样返回。`],
  [X`    inner = pattern[start + 1:end]
    prefix = pattern[:start]
    rest = pattern[end + 1:]`, X`切三块：花括号里面的 <code>inner</code>，前面的 <code>prefix</code>，后面剩下的 <code>rest</code>。<code>a[x:y]</code> 是取从 x 到 y 之前的那一段。`],
  [X`    if "," not in inner:
        literal = pattern[:end + 1]
        return [literal + r for r in brace_expand(rest)]`, X`里面没有逗号，说明只有一个选项，这组花括号当普通文字保留。但后面可能还有能展开的，所以对 rest 再调用自己，把每个结果前面接上这段原文。方括号里的写法叫列表推导，是一个简写的循环。`],
  [X`    for opt in inner.split(","):
        for r in brace_expand(rest):
            results.append(prefix + opt + r)`, X`有逗号：<code>split(",")</code> 切出每个选项（空选项就是空字符串）。外层循环是选项，内层是后面剩余部分的每个结果。外层是最左边的，所以它变化最慢，正好符合 A1, A2, B1, B2。`],
  [X`def split_top(text):`, X`第 2 问要处理嵌套，需要新工具：只在“最外层”的逗号处切开。比如 <code>a,{b,c}</code> 只该切成 a 和 {b,c} 两块。`],
  [X`        if ch == "," and depth == 0:
            parts.append(current)
            current = ""
            continue`, X`<code>depth</code> 记现在在几层花括号里。深度是 0 的逗号才是分隔符：把攒好的 <code>current</code> 放进列表，清空重新攒。`],
  [X`        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
        current += ch`, X`遇到 <code>{</code> 深一层，遇到 <code>}</code> 浅一层，每个字符都攒进 current。`],
  [X`    for i in range(start, len(pattern)):
        if pattern[i] == "{":
            depth += 1
        elif pattern[i] == "}":
            depth -= 1
            if depth == 0:
                end = i
                break`, X`找和第一个 <code>{</code> 配成对的 <code>}</code>：数深度，回到 0 就是配对的那个。<code>break</code> 是立刻跳出循环。一直没回到 0，<code>end</code> 还是 -1，说明没闭合。`],
  [X`    parts = split_top(pattern[start + 1:end])`, X`把花括号里面按最外层逗号切成几个选项。`],
  [X`        for a in expand_all(part):
            for r in expand_all(rest):`, X`每个选项本身也可能带花括号，所以先递归展开它（这就是嵌套），再和后面的展开结果配对。`],
  [X`    return sorted(set(expand_all(pattern)))`, X`<code>set</code> 去掉重复，<code>sorted</code> 排序，满足第 2 问“去重并排序”。`]],
  trap: X`单选项 <code>{mid}</code> 不展开，但后面还可能有要展开的，所以不能直接返回整个 pattern。嵌套时只能数深度配对，不能用“第一个 }”。` },
});
})();
