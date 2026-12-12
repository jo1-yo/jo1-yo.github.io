// 打字练习的文本。基础题和 Stripe 题在这里写，课内题、LeetCode、模拟考直接取它们的参考解答。
const RT = String.raw;

// 去掉注释（打字练习不敲中文注释），去掉行尾空格
function cleanCode(code) {
  return code.split('\n')
    .filter(l => !/^\s*#/.test(l))
    .map(l => l.replace(/\s+#.*$/, '').replace(/\s+$/, ''))
    .join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const TYPE_BASIC = [
{ id: 'b1', title: '变量和运算', desc: '整数分拆成元和分', code: RT`amount = 705
fee = 30
net = amount - fee
dollars = net // 100
cents = net % 100
print(dollars, cents)` },
{ id: 'b2', title: 'f-string', desc: '把变量塞进句子，补零', code: RT`name = "Jane"
dollars = 7
cents = 5
print(f"hi {name}")
print("$" + f"{dollars}.{cents:02d}")` },
{ id: 'b3', title: 'if / elif / else', desc: '按金额分档', code: RT`amount = 1500
if amount > 1000:
    risk = "high"
elif amount > 100:
    risk = "medium"
else:
    risk = "low"
print(risk)` },
{ id: 'b4', title: 'for 循环累加', desc: '跳过负数', code: RT`total = 0
for price in [300, -50, 200]:
    if price < 0:
        continue
    total += price
print(total)` },
{ id: 'b5', title: 'range 和 enumerate', desc: '下标和值一起拿', code: RT`for i in range(3):
    print(i)

names = ["al", "bo", "cy"]
for i, name in enumerate(names):
    print(i, name)` },
{ id: 'b6', title: '函数和默认参数', desc: 'def、return、默认值', code: RT`def fee(amount, rate=3):
    return amount * rate // 100

print(fee(1000))
print(fee(1000, rate=5))` },
{ id: 'b7', title: '列表操作', desc: 'append、下标、切片', code: RT`items = [10, 20, 30]
items.append(40)
print(items[0], items[-1])
print(items[1:3])
print(len(items))` },
{ id: 'b8', title: '排序', desc: 'sorted 加 key', code: RT`rows = [("bo", 300), ("al", 500), ("cy", 300)]
ranked = sorted(rows, key=lambda r: (-r[1], r[0]))
names = [name for name, _ in ranked]
print(names)` },
{ id: 'b9', title: '字典累加', desc: '分组统计的标准写法', code: RT`totals = {}
for who, amt in [("al", 5), ("bo", 2), ("al", 3)]:
    totals[who] = totals.get(who, 0) + amt
print(totals)` },
{ id: 'b10', title: '集合去重', desc: 'seen 集合', code: RT`seen = set()
for rid in ["r1", "r2", "r1"]:
    if rid in seen:
        continue
    seen.add(rid)
    print("handle", rid)` },
{ id: 'b11', title: '解析一行', desc: 'strip、split、int', code: RT`line = " tx1, al ,500\n"
parts = [p.strip() for p in line.strip().split(",")]
record = {"id": parts[0], "user": parts[1], "amount": int(parts[2])}
print(record)` },
{ id: 'b12', title: 'try / except', desc: '接住转换错误', code: RT`text = "abc"
try:
    amount = int(text)
except ValueError:
    amount = 0
print(amount)` },
{ id: 'b13', title: '一个小类', desc: '__init__ 和方法', code: RT`class Wallet:
    def __init__(self):
        self.balance = 0

    def deposit(self, x):
        self.balance += x

w = Wallet()
w.deposit(100)
print(w.balance)` },
{ id: 'b14', title: 'deque 时间窗口', desc: '扔掉过期的', code: RT`from collections import deque

q = deque([1, 2, 3])
now = 11
while q and now - q[0] >= 10:
    q.popleft()
print(list(q))` },
{ id: 'b15', title: '推导式', desc: '列表和字典', code: RT`nums = [1, 2, 3, 4]
squares = [n * n for n in nums if n % 2 == 0]
index = {n: n * n for n in nums}
print(squares, index)` },
{ id: 'b16', title: 'JSON', desc: '字符串和字典互转', code: RT`import json

data = json.loads('{"data": [{"id": 1}], "has_more": false}')
print(data["data"][0]["id"])
print(json.dumps(data))` },
];

// Stripe 真题（来自网上的面经，规则里没给全的数字是我假设的，test 是本地自测用的，页面不显示）
const TYPE_VO = [
{ id: 'v1', title: 'Fraud Rule Engine', desc: '按顺序匹配规则：字符串相等、布尔、AND / OR，没命中默认接受', code: RT`import re

def matches(transaction, condition):
    cond = condition.strip()[1:-1].strip()
    m = re.fullmatch(r'(\w+):\s*"(.*)"', cond)
    if m:
        return transaction.get(m.group(1)) == m.group(2)
    tokens = cond.split()
    if len(tokens) == 1:
        return bool(transaction.get(tokens[0].strip(":")))
    left, op, right = tokens
    a = bool(transaction.get(left.strip(":")))
    b = bool(transaction.get(right.strip(":")))
    return (a and b) if op == "AND" else (a or b)

def should_accept_transaction(transaction, rules):
    for action, condition in rules:
        if matches(transaction, condition):
            return action == "ACCEPT"
    return True`,
test: RT`tx = {"merchant_name": "Not A Fraudster", "card_brand": "visa", "large_amount": True, "from_different_country": False, "known_stolen_card": False}
assert should_accept_transaction(tx, [("BLOCK", '(merchant_name: "Not A Fraudster")')]) is False
assert should_accept_transaction(tx, [("BLOCK", '(merchant_name: "Other")')]) is True
assert should_accept_transaction(tx, []) is True
assert should_accept_transaction(tx, [("BLOCK", "(:known_stolen_card:)"), ("ACCEPT", '(card_brand: "visa")'), ("BLOCK", '(merchant_name: "Not A Fraudster")')]) is True
assert should_accept_transaction(tx, [("BLOCK", "(:large_amount: AND :from_different_country:)")]) is True
assert should_accept_transaction(tx, [("BLOCK", "(:large_amount: OR :from_different_country:)")]) is False
` },
{ id: 'v2', title: 'CSV 交易手续费', desc: '解析 CSV，按交易类型和 provider / 国家算手续费，再输出 CSV（具体费率是假设的）', code: RT`import csv, io

DEFAULT_BPS = 210
RATES = {("visa", "US"): 190, ("visa", "GB"): 250, ("amex", "US"): 300}
DISPUTE_FEE = 1500

def fee_for(row):
    kind = row["transaction_type"]
    if kind == "payment":
        key = (row["payment_provider"], row["buyer_country"])
        bps = RATES.get(key, DEFAULT_BPS)
        return int(row["amount"]) * bps // 10000
    if kind == "dispute":
        return DISPUTE_FEE
    return 0

def calculate_fees(text):
    out = ["id,transaction_type,payment_provider,fee"]
    for row in csv.DictReader(io.StringIO(text.strip())):
        row = {k.strip(): v.strip() for k, v in row.items()}
        fee = fee_for(row)
        out.append(f"{row['id']},{row['transaction_type']},{row['payment_provider']},{fee}")
    return "\n".join(out)`,
test: RT`text = """id,transaction_type,amount,payment_provider,buyer_country
t1,payment,10000,visa,US
t2,payment,10000,visa,FR
t3,refund,500,visa,US
t4,dispute,10000, amex ,US"""
assert calculate_fees(text) == "id,transaction_type,payment_provider,fee\nt1,payment,visa,190\nt2,payment,visa,210\nt3,refund,visa,0\nt4,dispute,amex,1500"
` },
{ id: 'v3', title: '按属性找商户', desc: '共享属性、加权匹配、两跳间接关联；用倒排索引', code: RT`from collections import defaultdict

def build_index(merchants):
    index = defaultdict(set)
    for mid, attrs in merchants.items():
        for field, value in attrs.items():
            index[(field, value)].add(mid)
    return index

def direct_links(merchants, target, index):
    found = set()
    for field, value in merchants[target].items():
        found |= index[(field, value)]
    found.discard(target)
    return found

def weighted_matches(merchants, target, weights, threshold):
    base = merchants[target]
    result = set()
    for mid, attrs in merchants.items():
        if mid == target:
            continue
        score = sum(w for f, w in weights.items() if f in base and attrs.get(f) == base[f])
        if score >= threshold:
            result.add(mid)
    return result

def two_hop(merchants, target, index):
    first = direct_links(merchants, target, index)
    result = set(first)
    for mid in first:
        result |= direct_links(merchants, mid, index)
    result.discard(target)
    return result`,
test: RT`merchants = {
    "a": {"city": "NYC", "mcc": "5812", "owner": "x"},
    "b": {"city": "NYC", "mcc": "5411", "owner": "y"},
    "c": {"city": "SF", "mcc": "5411", "owner": "z"},
    "d": {"city": "LA", "mcc": "0000", "owner": "z"},
    "e": {"city": "TX", "mcc": "1111", "owner": "q"},
}
idx = build_index(merchants)
assert direct_links(merchants, "a", idx) == {"b"}
assert direct_links(merchants, "e", idx) == set()
assert weighted_matches(merchants, "b", {"city": 2, "mcc": 3, "owner": 1}, 2) == {"a", "c"}
assert weighted_matches(merchants, "b", {"city": 2, "mcc": 3, "owner": 1}, 3) == {"c"}
assert weighted_matches(merchants, "b", {"city": 2, "mcc": 3, "owner": 1}, 4) == set()
assert two_hop(merchants, "a", idx) == {"b", "c"}
assert two_hop(merchants, "b", idx) == {"a", "c", "d"}
` },
{ id: 'v4', title: 'Business Verification', desc: '读 CSV，六个 KYC 字段都非空才 VERIFIED，再检查 descriptor 长度和黑名单（字段名是假设的）', code: RT`import csv, io

KYC_FIELDS = ["legal_name", "tax_id", "address", "owner_name", "owner_dob", "bank_account"]

def verify(text, blocked=()):
    blocked = {b.lower() for b in blocked}
    results = []
    for row in csv.DictReader(io.StringIO(text)):
        row = {k.strip(): (v or "").strip() for k, v in row.items()}
        name = row.get("business_name", "")
        if not name:
            continue
        ok = all(row.get(f) for f in KYC_FIELDS)
        desc = row.get("statement_descriptor", "")
        ok = ok and 5 <= len(desc) <= 31 and desc.lower() not in blocked
        results.append(f"{name},{'VERIFIED' if ok else 'NOT VERIFIED'}")
    return results`,
test: RT`head = "business_name,legal_name,tax_id,address,owner_name,owner_dob,bank_account,statement_descriptor\n"
text = head + "Acme, Acme LLC ,123,1 Main St,Bob,1990-01-01,111,ACME SHOP\n"
text += "NoDesc,NoDesc LLC,123,1 Main St,Bob,1990-01-01,111,abc\n"
text += ",Ghost,1,2,3,4,5,GHOST CO\n"
text += "Missing,Missing LLC,,1 Main St,Bob,1990-01-01,111,MISSING INC\n"
text += "Blocked,Blocked LLC,1,2,3,4,5,SCAM SHOP\n"
assert verify(text, blocked=["scam shop"]) == ["Acme,VERIFIED", "NoDesc,NOT VERIFIED", "Missing,NOT VERIFIED", "Blocked,NOT VERIFIED"]
` },
{ id: 'v5', title: 'Fraud Score 模拟', desc: '商户风险分：乘数、累计加分、同小时处罚。题面示例和规则对不上（我算出 91，题面写 50），练的是结构', code: RT`def fraud_scores(transactions_list, rules_list, merchants_list):
    score = {}
    for line in merchants_list:
        mid, base = line.split(",")
        score[mid] = int(base)
    per_customer = {}
    per_hour = {}
    for tx, rule in zip(transactions_list, rules_list):
        mid, amount, cid, hour = tx.split(",")
        amount, hour = int(amount), int(hour)
        min_amount, mult, add, penalty = (int(x) for x in rule.split(","))
        if amount > min_amount:
            score[mid] *= mult
        key = (mid, cid)
        per_customer[key] = per_customer.get(key, 0) + 1
        if per_customer[key] >= 3:
            score[mid] += add
        hkey = (mid, cid, hour)
        per_hour[hkey] = per_hour.get(hkey, 0) + 1
        if per_hour[hkey] >= 3:
            if 12 <= hour <= 17:
                score[mid] += penalty
            elif 9 <= hour <= 11 or 18 <= hour <= 21:
                score[mid] -= penalty
    return [f"{mid},{score[mid]}" for mid in sorted(score)]`,
test: RT`T = ["m1,1200,c1,10", "m1,500,c1,10", "m2,2400,c1,15", "m1,800,c1,16", "m1,1000,c2,17", "m1,1400,c1,10"]
R = ["1000,2,8,15", "1400,5,3,19", "2300,3,17,3", "1800,2,9,6", "1000,4,8,2", "1200,3,11,7"]
assert fraud_scores(T, R, ["m1,10", "m2,20"]) == ["m1,91", "m2,60"]
assert fraud_scores(["m1,50,c1,12"], ["100,2,1,1"], ["m1,7"]) == ["m1,7"]
` },
{ id: 'v6', title: 'Jupyter 负载均衡', desc: 'CONNECT / DISCONNECT / SHUTDOWN；最少连接、同 object 同 target、容量上限、关机重新路由', code: RT`def route_requests(num_targets, max_conn, requests):
    conns = [dict() for _ in range(num_targets)]
    down = set()
    log = []

    def active_target(obj):
        for t in range(num_targets):
            if any(o == obj for _, o in conns[t].values()):
                return t
        return None

    def connect(cid, user, obj):
        t = active_target(obj)
        if t is None:
            open_ts = [i for i in range(num_targets)
                       if i not in down and len(conns[i]) < max_conn]
            if not open_ts:
                return
            t = min(open_ts, key=lambda i: (len(conns[i]), i))
        elif len(conns[t]) >= max_conn:
            return
        conns[t][cid] = (user, obj)
        log.append(f"{cid},{user},{t + 1}")

    for line in requests:
        parts = line.split(",")
        if parts[0] == "CONNECT":
            connect(*parts[1:])
        elif parts[0] == "DISCONNECT":
            for c in conns:
                c.pop(parts[1], None)
        elif parts[0] == "SHUTDOWN":
            t = int(parts[1]) - 1
            down.add(t)
            evicted = sorted(conns[t].items())
            conns[t].clear()
            for cid, (user, obj) in evicted:
                connect(cid, user, obj)
    return log`,
test: RT`assert route_requests(2, 5, ["CONNECT,conn1,userA,obj1", "CONNECT,conn2,userB,obj2"]) == ["conn1,userA,1", "conn2,userB,2"]
assert route_requests(2, 5, ["CONNECT,c1,a,o1", "CONNECT,c2,b,o2", "DISCONNECT,c1", "CONNECT,c3,c,o3"]) == ["c1,a,1", "c2,b,2", "c3,c,1"]
assert route_requests(3, 5, ["CONNECT,c1,a,o1", "CONNECT,c2,b,o2", "CONNECT,c3,c,o1"]) == ["c1,a,1", "c2,b,2", "c3,c,1"]
assert route_requests(2, 1, ["CONNECT,c1,a,o1", "CONNECT,c2,b,o2", "CONNECT,c3,c,o3"]) == ["c1,a,1", "c2,b,2"]
assert route_requests(2, 1, ["CONNECT,c1,a,o1", "CONNECT,c2,b,o1"]) == ["c1,a,1"]
assert route_requests(2, 5, ["CONNECT,conn1,userA,obj1", "CONNECT,conn2,userB,obj2", "SHUTDOWN,1", "CONNECT,conn3,userC,obj3"]) == ["conn1,userA,1", "conn2,userB,2", "conn1,userA,2", "conn3,userC,2"]
assert route_requests(3, 5, ["CONNECT,c2,b,o2", "CONNECT,c1,a,o1", "CONNECT,c3,c,o3", "SHUTDOWN,1"]) == ["c2,b,1", "c1,a,2", "c3,c,3", "c2,b,2"]
` },
];

if (typeof module !== 'undefined') module.exports = { cleanCode, TYPE_BASIC, TYPE_VO };
