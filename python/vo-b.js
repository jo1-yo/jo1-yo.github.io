(() => {
const R = String.raw;
globalThis.VQ = globalThis.VQ || ((id, level, title, task, starter, tests, hints, solution, walk, variants) =>
  ({ id, level, title, task, starter, tests, hints, solution, walk, variants }));
globalThis.VO_PROBS = globalThis.VO_PROBS || {};
globalThis.VO_PROBS['vo-b'] = [

VQ('vb7', '易', '合并重叠的账期（Merge Billing Periods）',
R`<p>订阅账期用整数天表示，<code>(start, end)</code> 是<b>闭区间</b>（start 和 end 两天都算）。把重叠的、以及<b>相邻</b>的（前一个 end + 1 == 后一个 start）区间合并，返回排好序、数量最少的区间列表（元素是元组）。</p>
<p><b>第 1 问</b>：<code>merge_periods(periods)</code>，输入 <code>[(1,3),(2,6),(8,10)]</code>，输出 <code>[(1,6),(8,10)]</code>。<code>(1,2)</code> 和 <code>(3,4)</code> 相邻，要合并成 <code>(1,4)</code>；<code>(1,2)</code> 和 <code>(4,5)</code> 中间隔了第 3 天，不合并。输入可能是乱序的，空列表返回 <code>[]</code>。</p>
<p><b>第 2 问</b>：<code>merge_with_amount(periods)</code>，每个区间多带一个金额（整数分）：<code>(start, end, amount)</code>。合并后金额<b>相加</b>。例：<code>[(1,3,100),(2,5,50),(7,8,20)]</code> 得到 <code>[(1,5,150),(7,8,20)]</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def merge_periods(periods):
    pass


def merge_with_amount(periods):
    pass
`,
R`check("重叠", merge_periods([(1, 3), (2, 6), (8, 10), (15, 18)]), [(1, 6), (8, 10), (15, 18)])
check("相邻要合并", merge_periods([(1, 2), (3, 4)]), [(1, 4)])
check("隔一天不合并", merge_periods([(1, 2), (4, 5)]), [(1, 2), (4, 5)])
check("乱序", merge_periods([(8, 10), (1, 3), (2, 6)]), [(1, 6), (8, 10)])
check("包含", merge_periods([(1, 10), (2, 3)]), [(1, 10)])
check("空", merge_periods([]), [])
check("单个", merge_periods([(5, 5)]), [(5, 5)])
check("金额相加", merge_with_amount([(1, 3, 100), (2, 5, 50), (7, 8, 20)]), [(1, 5, 150), (7, 8, 20)])
check("乱序加相邻", merge_with_amount([(3, 4, 10), (1, 2, 5), (5, 6, 1)]), [(1, 6, 16)])
check("包含的金额也加", merge_with_amount([(1, 10, 100), (2, 3, 7)]), [(1, 10, 107)])
`,
['先想：如果区间是按 start 从小到大排好的，那“能不能和前一个合并”只需要看最后一个已合并的区间。', '用 sorted(periods) 排序，再准备一个空列表 merged。每个新区间和 merged 的最后一个比：start <= 最后一个的 end + 1 就合并，否则新开一个。', 'if merged and start <= merged[-1][1] + 1:  merged[-1][1] = max(merged[-1][1], end)。注意 merged 里要放列表（可修改），最后再转成元组。'],
R`def merge_periods(periods):
    merged = []
    for start, end in sorted(periods):
        if merged and start <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return [tuple(p) for p in merged]


def merge_with_amount(periods):
    merged = []
    for start, end, amount in sorted(periods):
        if merged and start <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], end)
            merged[-1][2] += amount
        else:
            merged.append([start, end, amount])
    return [tuple(p) for p in merged]
`,
'排序后只需要和“最后一个已合并区间”比较；end 取 max 是因为新区间可能被完全包含（比如 (1,10) 和 (2,3)）。相邻判定是 start <= end + 1（整数天）。时间 O(n log n)，瓶颈是排序。',
[['区间是左闭右开 [start, end)。', '相邻判定变成 start <= 上一个 end，不用 +1。'], ['合并后还要返回每个区间由哪些原区间组成。', '多存一个 ids 列表，合并时 extend。']]),

VQ('vb2', '易', '交易流水 → 每个用户余额（Transaction Log）',
R`<p>输入是一个字符串列表，每行是 CSV：<code>"timestamp,user_id,type,amount"</code>。<code>type</code> 只能是 <code>credit</code>（入账，加钱）或 <code>debit</code>（出账，扣钱），<code>amount</code> 是正整数（分）。行可能乱序，要<b>先按 timestamp 从小到大处理</b>；timestamp 相同时按输入顺序。</p>
<p><b>第 1 问</b>：返回每个用户的最终余额 <code>{user_id: 余额}</code>。</p>
<p><b>第 2 问</b>：找出“任何时刻余额曾经小于 0”的用户（按排序后的处理顺序，每处理完一行检查一次），返回按字母排序的列表。</p>
<p><b>第 3 问</b>：格式错误的行要跳过，并记下它的<b>行号</b>（从 1 开始，是它在输入列表里的位置）。以下都算错误：字段不是 4 个、user_id 为空、timestamp 不是非负整数、type 不是 credit/debit、amount 不是大于 0 的整数、空行。</p>
<p>函数 <code>parse_ledger(lines)</code> 一次返回三样：<code>(balances, negative_users, bad_line_numbers)</code>。</p>
<p>例：<code>["2,a,debit,30", "1,a,credit,100"]</code> 返回 <code>({"a": 70}, [], [])</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def parse_ledger(lines):
    pass
`,
R`check("基础乱序", parse_ledger(["2,alice,debit,30", "1,alice,credit,100", "3,bob,credit,50"]), ({"alice": 70, "bob": 50}, [], []))
check("先扣后加会负", parse_ledger(["2,a,credit,50", "1,a,debit,10"]), ({"a": 40}, ["a"], []))
check("曾经为负后来回正", parse_ledger(["1,a,credit,5", "2,b,debit,1", "3,b,credit,1"]), ({"a": 5, "b": 0}, ["b"], []))
check("同时间按输入顺序", parse_ledger(["1,a,debit,5", "1,a,credit,5"]), ({"a": 0}, ["a"], []))
check("坏行", parse_ledger(["1,a,credit,100", "oops", "2,a,refund,5", "3,a,debit,x", "4,a,credit,0", "5,a,debit,40", " ", "6,a,credit,5,9"]), ({"a": 60}, [], [2, 3, 4, 5, 7, 8]))
check("空输入", parse_ledger([]), ({}, [], []))
check("负用户排序", parse_ledger(["1,zed,debit,1", "2,amy,debit,1"]), ({"zed": -1, "amy": -1}, ["amy", "zed"], []))
`,
['先把每行拆成字段并检查合法性，合法的行存起来，不合法的记行号；然后排序；最后按顺序累加余额。', '用 enumerate(lines, 1) 拿行号；line.split(",") 拆字段；rows.append((int(ts), n, ...)) 存 (时间, 行号, ...)，这样 rows.sort() 会先按时间、时间相同再按行号排。', 'delta = amt if kind == "credit" else -amt；每次更新余额后 if balances[user] < 0: negative.add(user)。'],
R`def parse_ledger(lines):
    rows = []
    bad = []
    for n, line in enumerate(lines, 1):
        parts = [p.strip() for p in line.split(",")]
        if len(parts) != 4:
            bad.append(n)
            continue
        ts, user, kind, amt = parts
        if not user or kind not in ("credit", "debit"):
            bad.append(n)
            continue
        if not ts.isdigit() or not amt.isdigit() or int(amt) == 0:
            bad.append(n)
            continue
        rows.append((int(ts), n, user, kind, int(amt)))
    rows.sort()
    balances = {}
    negative = set()
    for ts, n, user, kind, amt in rows:
        delta = amt if kind == "credit" else -amt
        balances[user] = balances.get(user, 0) + delta
        if balances[user] < 0:
            negative.add(user)
    return balances, sorted(negative), bad
`,
'分两遍：先“解析+校验”，再“排序+累加”。把行号放进元组第二位，既能在时间相同时保持输入顺序，又不影响比较（行号唯一）。曾经为负要在“每一步”检查，只看最终余额会漏掉。时间 O(n log n)。',
[['金额带小数，比如 "12.34" 美元。', '先转成分再算：round(float(x) * 100) 有风险，更稳的是 Decimal。'], ['只关心某个时间点 t 之前的余额。', '排序后遇到 ts > t 就 break。']]),

VQ('vb6', '易', '币种最小单位（Currency Minor Units）',
R`<p>支付系统里金额都用<b>最小单位的整数</b>存（比如美元存“分”），避免小数误差。不同币种小数位数不同：</p>
<ul><li><code>USD</code>、<code>EUR</code>：2 位小数（"12.34" 是 1234）</li><li><code>JPY</code>、<code>KRW</code>：0 位小数（"1000" 就是 1000）</li><li><code>KWD</code>：3 位小数（"1.234" 是 1234）</li></ul>
<p><b>第 1 问</b>：<code>to_minor_units(amount_str, currency)</code>，用 <code>Decimal</code> 把字符串金额转成最小单位整数。如果金额的实际小数位多于该币种允许的（"1.234" 用 USD，"10.5" 用 JPY），抛 <code>ValueError</code>。"12.300" 用 USD 的实际值是 12.3，所以合法，返回 1230。币种不认识、金额不是数字（"abc"、"NaN"、"Infinity"）也抛 <code>ValueError</code>。金额可以是负数（退款）。</p>
<p><b>第 2 问</b>：<code>format_amount(minor, currency)</code> 反向转回字符串：<code>(1234, "USD")</code> 得 <code>"12.34"</code>，<code>(5, "USD")</code> 得 <code>"0.05"</code>，<code>(1000, "JPY")</code> 得 <code>"1000"</code>，负数在最前面加 <code>-</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`from decimal import Decimal, InvalidOperation

DECIMALS = {"USD": 2, "EUR": 2, "JPY": 0, "KRW": 0, "KWD": 3}


def to_minor_units(amount_str, currency):
    pass


def format_amount(minor, currency):
    pass
`,
R`def raises(f, *args):
    try:
        f(*args)
    except ValueError:
        return True
    return False

check("USD", to_minor_units("12.34", "USD"), 1234)
check("USD 整数", to_minor_units("12", "USD"), 1200)
check("USD 一位小数", to_minor_units("12.5", "USD"), 1250)
check("float 陷阱 19.99", to_minor_units("19.99", "USD"), 1999)
check("JPY", to_minor_units("1000", "JPY"), 1000)
check("KWD", to_minor_units("1.234", "KWD"), 1234)
check("尾部 0 合法", to_minor_units("12.300", "USD"), 1230)
check("负数", to_minor_units("-2.50", "USD"), -250)
check("USD 三位小数报错", raises(to_minor_units, "1.234", "USD"), True)
check("JPY 小数报错", raises(to_minor_units, "10.5", "JPY"), True)
check("不是数字报错", raises(to_minor_units, "abc", "USD"), True)
check("未知币种报错", raises(to_minor_units, "1", "XXX"), True)
check("format USD", format_amount(1234, "USD"), "12.34")
check("format 补零", format_amount(5, "USD"), "0.05")
check("format JPY", format_amount(1000, "JPY"), "1000")
check("format KWD", format_amount(1234, "KWD"), "1.234")
check("format 负数", format_amount(-250, "USD"), "-2.50")
check("来回转", format_amount(to_minor_units("7.07", "EUR"), "EUR"), "7.07")
`,
['不要用 float：0.1 + 0.2 这类小数在计算机里不精确。Decimal("12.34") 是精确的十进制数。', '步骤：Decimal(字符串) → 乘以 10 的“小数位数”次方 → 检查结果是不是整数 → 转 int。Decimal 的 InvalidOperation 要换成 ValueError。', 'scaled = d * (10 ** DECIMALS[currency])；if scaled != scaled.to_integral_value(): raise ValueError(...)。反向用 divmod(minor, 10 ** digits) 拆整数部分和小数部分，小数部分用 str(frac).zfill(digits) 补零。'],
R`from decimal import Decimal, InvalidOperation

DECIMALS = {"USD": 2, "EUR": 2, "JPY": 0, "KRW": 0, "KWD": 3}


def to_minor_units(amount_str, currency):
    if currency not in DECIMALS:
        raise ValueError("unknown currency")
    try:
        d = Decimal(amount_str)
    except InvalidOperation:
        raise ValueError("bad amount")
    if not d.is_finite():
        raise ValueError("bad amount")
    scaled = d * (10 ** DECIMALS[currency])
    if scaled != scaled.to_integral_value():
        raise ValueError("too many decimals")
    return int(scaled)


def format_amount(minor, currency):
    digits = DECIMALS[currency]
    sign = "-" if minor < 0 else ""
    minor = abs(minor)
    if digits == 0:
        return sign + str(minor)
    whole, frac = divmod(minor, 10 ** digits)
    return sign + str(whole) + "." + str(frac).zfill(digits)
`,
'乘以 10 的 n 次方后如果还有小数，说明原来的小数位太多。用“值”判断而不是数字符串长度，所以 "12.300" 合法。format 里把负号单独拿出来，只处理非负数，边界更少（比如 5 要补成 "0.05"）。时间 O(1)。',
[['再加一个币种 BHD（3 位小数）。', '只需在 DECIMALS 里加一行，代码不用改。'], ['金额超出范围（比如大于一亿）也报错。', '转完后加一个 if abs(result) > LIMIT: raise ValueError。']]),

VQ('vb1', '中', '账户余额管理（Account Balance Manager）',
R`<p>转账列表里每笔是 <code>(from, to, amount)</code>，金额是正整数（分）。所有账户余额从 0 开始，出现过的账户都要出现在结果字典里（哪怕被拒绝了转账）。</p>
<p>函数：<code>process_transfers(transfers, check=False, platform=None)</code>，返回 <code>(balances, rejected, advanced)</code>：余额字典、被拒绝转账的<b>下标</b>列表（从 0 开始）、platform 垫付的总额。</p>
<p><b>第 1 问</b>（<code>check=False</code>）：不检查，直接按顺序转，算出每个账户余额。外部账户 <code>"bank"</code> 这类账户可以是负的，其他账户暂时也不限制。</p>
<p><b>第 2 问</b>（<code>check=True</code>，<code>platform=None</code>）：除了 <code>"bank"</code> 以外的账户，如果转出会让余额小于 0，就<b>拒绝</b>这笔转账（不执行，记下它的下标）。<code>"bank"</code> 永远可以透支。</p>
<p><b>第 3 问</b>（<code>check=True</code> 且传了 <code>platform="platform"</code> 这样的账户名）：普通账户余额不够时，由 platform 账户垫付<b>差额</b>（差额 = amount - 该账户当前余额），垫付后这个账户转完正好是 0。如果 platform 当前余额不够垫付差额，或者转出方就是 platform 自己，则拒绝。垫付的金额累计进第三个返回值 <code>advanced</code>。</p>
<p>例：<code>[("bank","a",50),("a","b",80)]</code>，check=True，无 platform → <code>({"bank": -50, "a": 50, "b": 0}, [1], 0)</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def process_transfers(transfers, check=False, platform=None):
    pass
`,
R`check("第1问 不检查", process_transfers([("bank", "alice", 100), ("alice", "bob", 30), ("bob", "carol", 10)]),
      ({"bank": -100, "alice": 70, "bob": 20, "carol": 0 + 10}, [], 0))
check("第1问 可以为负", process_transfers([("a", "b", 5)]), ({"a": -5, "b": 5}, [], 0))
check("第2问 拒绝", process_transfers([("bank", "a", 50), ("a", "b", 80), ("a", "b", 50)], check=True),
      ({"bank": -50, "a": 0, "b": 50}, [1], 0))
check("第2问 全部通过", process_transfers([("bank", "a", 10), ("a", "b", 10)], check=True),
      ({"bank": -10, "a": 0, "b": 10}, [], 0))
check("第3问 垫付", process_transfers([("bank", "platform", 100), ("bank", "a", 20), ("a", "b", 50), ("a", "c", 100)], check=True, platform="platform"),
      ({"bank": -120, "platform": 70, "a": 0, "b": 50, "c": 0}, [3], 30))
check("第3问 刚好够垫", process_transfers([("bank", "platform", 30), ("a", "b", 30)], check=True, platform="platform"),
      ({"bank": -30, "platform": 0, "a": 0, "b": 30}, [], 30))
check("第3问 platform 自己不垫自己", process_transfers([("bank", "platform", 10), ("platform", "a", 50)], check=True, platform="platform"),
      ({"bank": -10, "platform": 10, "a": 0}, [1], 0))
check("第3问 platform 没出现过", process_transfers([("a", "b", 5)], check=True, platform="platform"),
      ({"a": 0, "b": 0}, [0], 0))
`,
['这是一个“逐笔处理、有状态”的题：字典记余额，for 循环一笔一笔改。三问是在同一个循环里加 if。', '用 enumerate 拿下标；先用 balances.setdefault(账户, 0) 保证账户存在；check 为真且转出方不是 "bank" 时，算差额 short = amount - balances[src]；short > 0 才需要处理。', 'if platform is None or src == platform or balances.get(platform, 0) < short: rejected.append(i); continue。否则平台垫付：balances[platform] -= short; balances[src] += short; advanced += short，然后正常转账。'],
R`def process_transfers(transfers, check=False, platform=None):
    balances = {}
    rejected = []
    advanced = 0
    for i, (src, dst, amount) in enumerate(transfers):
        balances.setdefault(src, 0)
        balances.setdefault(dst, 0)
        if check and src != "bank":
            short = amount - balances[src]
            if short > 0:
                if platform is None or src == platform or balances.get(platform, 0) < short:
                    rejected.append(i)
                    continue
                balances[platform] -= short
                balances[src] += short
                advanced += short
        balances[src] -= amount
        balances[dst] += amount
    return balances, rejected, advanced
`,
'垫付的本质：先让转出方“补到刚好够”，再按正常转账扣，所以转完是 0。注意 platform 可能是转入方（先垫再收没问题）、platform 可能根本没出现过（用 get 防 KeyError）、platform 不能垫自己。时间 O(n)。',
[['同一个账户一天最多转出 N 笔。', '再用一个字典记每个账户的笔数。'], ['拒绝后改成“部分转账”：能转多少转多少。', '把 amount 改成 min(amount, balances[src])。']]),

VQ('vb8', '中', '商户打款日程（Merchant Payout Scheduler）',
R`<p>商户的每笔收款 <code>charge</code> 不会立刻打给商户，要等几天。charge 是 <code>(merchant, created_day, amount)</code>，天数是整数，金额是整数分。函数：<code>payout_total(charges, today, delays=None, holds=None)</code>，返回<b>正好在 today 这一天</b>要打给商户的总额（不管其他日子的）。</p>
<p><b>第 1 问</b>：每笔的打款日 = <code>created_day + 2</code>。</p>
<p><b>第 2 问</b>：每个商户有自己的延迟天数，<code>delays</code> 是字典 <code>{商户: 天数}</code>，没写的商户默认 2 天。</p>
<p><b>第 3 问</b>：商户可以有一个冻结区间，<code>holds</code> 是字典 <code>{商户: (hold_from, hold_until)}</code>（闭区间）。如果某笔的打款日落在冻结区间里（含两端），就顺延到 <code>hold_until + 1</code>。不在区间里的不受影响。</p>
<p>例：charges <code>[("m1",1,1000),("m2",1,300)]</code>，today=3，默认延迟 → 1300。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def payout_total(charges, today, delays=None, holds=None):
    pass
`,
R`charges = [("m1", 1, 1000), ("m1", 2, 500), ("m2", 1, 300)]
check("第1问 第3天", payout_total(charges, 3), 1300)
check("第1问 第4天", payout_total(charges, 4), 500)
check("第1问 没有", payout_total(charges, 5), 0)
check("第2问 自定义延迟", payout_total(charges, 6, delays={"m2": 5}), 300)
check("第2问 其他商户仍是2天", payout_total(charges, 3, delays={"m2": 5}), 1000)
check("第2问 延迟0天", payout_total(charges, 1, delays={"m1": 0}), 1000)
check("第3问 顺延到 until+1", payout_total(charges, 7, holds={"m1": (3, 6)}), 1500)
check("第3问 hold 期间不付", payout_total(charges, 3, holds={"m1": (3, 6)}), 300)
check("第3问 区间外不受影响", payout_total(charges, 3, holds={"m1": (4, 6)}), 1300)
check("第3问 打款日正好是 until", payout_total(charges, 4, holds={"m1": (1, 3)}), 1000 + 500)
check("第2+3问 组合", payout_total(charges, 6, delays={"m1": 4}, holds={"m1": (5, 5)}), 1500)
`,
['每笔 charge 互不影响：对每一笔算出“它的实际打款日”，等于 today 的就累加金额。', '实际打款日 = created + 该商户的延迟（delays.get(商户, 2)）；如果商户有 hold 且打款日在 [from, until] 里，就改成 until + 1。', 'if hold_from <= pay_day <= hold_until: pay_day = hold_until + 1（Python 允许这样连着写比较）。'],
R`def payout_total(charges, today, delays=None, holds=None):
    delays = delays or {}
    holds = holds or {}
    total = 0
    for merchant, created, amount in charges:
        pay_day = created + delays.get(merchant, 2)
        if merchant in holds:
            hold_from, hold_until = holds[merchant]
            if hold_from <= pay_day <= hold_until:
                pay_day = hold_until + 1
        if pay_day == today:
            total += amount
    return total
`,
'把“算打款日”和“累加”分开：先算日期（延迟 → 冻结顺延），最后只比较 pay_day == today。注意顺延只判断一次（一个商户只有一个冻结区间）；hold_until + 1 这天本身不会再被冻结。时间 O(n)。',
[['打款日如果是周末要顺延到周一。', '算完 pay_day 后再按日期对 7 取余判断，调整。'], ['返回 today 之前所有已经可以付的总额，而不是只有当天。', '把 == today 改成 <= today。']]),

VQ('vb3', '中', '商户账本：退款与手续费（Merchant Ledger）',
R`<p>输入是字符串列表，每行：<code>"type,id,merchant,amount_cents[,charge_id]"</code>。<code>type</code> 是 <code>charge</code>（顾客付款）或 <code>refund</code>（退款），金额是整数分。refund 行多一个字段 <code>charge_id</code>，指出退的是哪笔 charge。</p>
<ul>
<li>每笔 charge 收手续费：<code>amount * 29 // 1000 + 30</code>（约 2.9% + 30 分，用整数运算向下取整）。商户这笔的净到账 = 金额 − 手续费。</li>
<li>refund 要<b>被接受</b>必须满足：引用的 charge 在它<b>前面</b>已经出现；charge 属于同一个商户；该 charge 累计退款（含这一笔）不超过它的金额。否则<b>拒绝</b>，不产生任何影响。refund 行没有 charge_id 也是拒绝。</li>
<li>接受的 refund 从商户净到账里扣掉退款金额，<b>手续费不退</b>。</li>
</ul>
<p>函数 <code>merchant_ledger(rows)</code> 返回 <code>(net, rejected)</code>：<code>net</code> 是 <code>{商户: 净到账}</code>（净到账可以是负数；只有出现过 charge 的商户才在里面），<code>rejected</code> 是被拒绝的 refund id 列表（按输入顺序）。</p>
<p>例：<code>["charge,c1,m1,10000", "refund,r1,m1,4000,c1"]</code>：手续费 290+30=320，净到账 9680，再扣 4000 → <code>({"m1": 5680}, [])</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def merchant_ledger(rows):
    pass
`,
R`check("多个商户", merchant_ledger(["charge,c1,m1,10000", "charge,c2,m1,5000", "charge,c3,m2,2000"]), ({"m1": 14505, "m2": 1912}, []))
check("向下取整", merchant_ledger(["charge,c1,m1,333"]), ({"m1": 294}, []))
check("退款后手续费不退", merchant_ledger(["charge,c1,m1,10000", "refund,r1,m1,4000,c1"]), ({"m1": 5680}, []))
check("累计超额被拒", merchant_ledger(["charge,c1,m1,10000", "refund,r1,m1,4000,c1", "refund,r2,m1,6000,c1", "refund,r3,m1,6000,c1"]), ({"m1": -320}, ["r3"]))
check("charge 不存在或没写", merchant_ledger(["refund,r1,m1,100,cX", "charge,c1,m1,1000", "refund,r2,m1,100"]), ({"m1": 941}, ["r1", "r2"]))
check("退款在 charge 之前", merchant_ledger(["refund,r1,m1,100,c1", "charge,c1,m1,1000"]), ({"m1": 941}, ["r1"]))
check("商户不匹配", merchant_ledger(["charge,c1,m1,1000", "refund,r1,m2,100,c1"]), ({"m1": 941}, ["r1"]))
check("空", merchant_ledger([]), ({}, []))
`,
['需要记住“每笔 charge 是谁的、多少钱、已经退了多少”，所以先建一个字典 charges: charge_id → [商户, 金额, 已退]。', '逐行 split(",")。charge：算手续费、记进 charges、加到商户净到账。refund：先判断三个拒绝条件，通过了才改账。', 'ch = charges.get(cid)；if ch is None or ch[0] != merchant or ch[2] + amount > ch[1]: rejected.append(rid); continue。'],
R`def merchant_ledger(rows):
    charges = {}
    net = {}
    rejected = []
    for row in rows:
        parts = row.split(",")
        kind, rid, merchant, amount = parts[0], parts[1], parts[2], int(parts[3])
        if kind == "charge":
            fee = amount * 29 // 1000 + 30
            charges[rid] = [merchant, amount, 0]
            net[merchant] = net.get(merchant, 0) + amount - fee
        else:
            cid = parts[4] if len(parts) > 4 else None
            ch = charges.get(cid)
            if ch is None or ch[0] != merchant or ch[2] + amount > ch[1]:
                rejected.append(rid)
                continue
            ch[2] += amount
            net[merchant] -= amount
    return net, rejected
`,
'“累计退款 + 这一笔 <= 原金额”是核心判断；被拒绝的行完全不改任何状态，所以用 continue 提前跳过。charge 要在 refund 前出现，天然由“逐行处理、charges 里有没有”保证。时间 O(n)。',
[['手续费改成 2.9% 四舍五入。', '用 (amount * 29 + 500) // 1000，加半个单位再向下取整。'], ['退款时手续费按比例退。', '多存手续费，退款时按 refund/amount 的比例算，要小心取整。']]),

VQ('vb9', '中', '发票生命周期与美元未付余额（Invoice Lifecycle）',
R`<p>事件是元组 <code>(day, type, invoice_id, amount, currency)</code>，<code>day</code> 是整数天，<code>type</code> 是 <code>create</code>（开票）、<code>pay</code>（付款）、<code>void</code>（作废）。<code>amount</code> 是该币种的整数金额，<code>void</code> 事件里 amount 和 currency 填 <code>None</code>。</p>
<p>函数 <code>outstanding_usd(events, rates, as_of)</code>，返回在第 <code>as_of</code> 天（含）还<b>没付清</b>的发票总额，单位是美分。<code>rates</code> 是 <code>{币种: 1 单位该币种等于多少美分}</code>（整数），例如 <code>{"USD": 100, "EUR": 110}</code>。每张未付发票金额 × 汇率，再加起来。</p>
<ul>
<li>事件可能乱序，先按 day 排序（同一天按输入顺序）；day 大于 as_of 的事件忽略。</li>
<li><code>create</code>：开一张新发票（已存在同名发票则忽略这条）。</li>
<li><code>pay</code>：只有金额、币种都和发票<b>完全一致</b>（全额）才算付清；部分付款忽略。</li>
<li><code>void</code>：作废，不再计入。已付清或已作废的发票不再受后面事件影响。未知发票号的 pay / void 忽略。</li>
</ul>
<p>例：create a 10 USD，create b 20 EUR，as_of 之后都未付 → 10×100 + 20×110 = 3200。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def outstanding_usd(events, rates, as_of):
    pass
`,
R`rates = {"USD": 100, "EUR": 110, "GBP": 130}
base = [(1, "create", "a", 10, "USD"), (2, "create", "b", 20, "EUR")]
check("两张未付", outstanding_usd(base, rates, 2), 3200)
check("只看到第1天", outstanding_usd(base, rates, 1), 1000)
check("as_of 之前没事件", outstanding_usd(base, rates, 0), 0)
check("全额付款", outstanding_usd(base + [(3, "pay", "a", 10, "USD")], rates, 3), 2200)
check("付款在 as_of 之后忽略", outstanding_usd(base + [(3, "pay", "a", 10, "USD")], rates, 2), 3200)
check("部分付款不算", outstanding_usd(base + [(3, "pay", "b", 5, "EUR")], rates, 5), 3200)
check("币种不同不算付清", outstanding_usd([(1, "create", "a", 10, "USD"), (2, "pay", "a", 10, "EUR")], rates, 5), 1000)
check("作废", outstanding_usd(base + [(4, "void", "a", None, None)], rates, 4), 2200)
check("作废前还在", outstanding_usd(base + [(4, "void", "a", None, None)], rates, 3), 3200)
check("作废后付款无效", outstanding_usd([(1, "create", "a", 10, "USD"), (2, "void", "a", None, None), (3, "pay", "a", 10, "USD")], rates, 5), 0)
check("乱序", outstanding_usd([(3, "pay", "a", 10, "USD"), (1, "create", "a", 10, "USD")], rates, 3), 0)
check("未知发票", outstanding_usd([(1, "pay", "zz", 5, "USD")], rates, 5), 0)
`,
['每张发票有一个“状态”：open（未付）、paid、void。按时间顺序处理事件，状态只会从 open 变成 paid 或 void。', '先 sorted(events, key=lambda e: e[0])，遇到 day > as_of 就 break。用字典 invoices 存 {金额, 币种, 状态}。最后把状态是 open 的加起来。', 'elif kind == "pay" and amount == inv["amount"] and currency == inv["currency"]: inv["status"] = "paid"；最后 total += inv["amount"] * rates[inv["currency"]]。'],
R`def outstanding_usd(events, rates, as_of):
    invoices = {}
    for day, kind, inv_id, amount, currency in sorted(events, key=lambda e: e[0]):
        if day > as_of:
            break
        if kind == "create":
            if inv_id not in invoices:
                invoices[inv_id] = {"amount": amount, "currency": currency, "status": "open"}
        elif inv_id in invoices and invoices[inv_id]["status"] == "open":
            inv = invoices[inv_id]
            if kind == "void":
                inv["status"] = "void"
            elif kind == "pay" and amount == inv["amount"] and currency == inv["currency"]:
                inv["status"] = "paid"
    total = 0
    for inv in invoices.values():
        if inv["status"] == "open":
            total += inv["amount"] * rates[inv["currency"]]
    return total
`,
'事件流 + 状态机：每个事件只可能改一张发票的状态，且只有 open 状态才能被改。sorted 是稳定排序，同一天保持输入顺序；排序后一遇到超过 as_of 的事件就可以停。时间 O(n log n)。',
[['再加 partial pay：付多少扣多少。', '状态里多存一个 remaining，pay 时 remaining -= amount。'], ['汇率按天变化。', 'rates 变成 {day: {币种: 汇率}}，折算时用 as_of 当天的汇率。']]),

VQ('vb5', '难', '付款与发票匹配（Payment ↔ Invoice Matching）',
R`<p>付款是 <code>{"id", "amount", "memo"}</code>，发票是 <code>{"id", "amount", "due"}</code>（<code>due</code> 是 "YYYY-MM-DD" 字符串，字符串比大小就是日期比早晚；金额是整数分）。函数 <code>match_payments(payments, invoices, tolerance=0)</code>，按付款在列表里的顺序<b>依次</b>处理，返回 <code>{付款id: 发票id 或 None}</code>。<b>每张发票只能被匹配一次</b>。</p>
<p><b>第 1 问</b>：如果 memo 里有发票号（形如 <code>INV-123</code>，用正则 <code>INV-\d+</code> 找第一个），就只看这个号：发票存在且还没被匹配 → 匹配它（不管金额）；不存在或已被匹配 → <code>None</code>，不再按金额找。</p>
<p><b>第 2 问</b>：memo 里没有发票号时，按<b>金额精确相等</b>匹配；有多张相同金额的，选 <code>due</code> 最早且未被匹配的（还是同一天就取列表里靠前的）。找不到 → <code>None</code>。</p>
<p><b>第 3 问</b>：<code>tolerance</code>（分）大于 0 时，允许金额差 <code>|发票 - 付款| &lt;= tolerance</code>。候选里选<b>差额最小</b>的，差额相同取 due 最早的。所以精确匹配（差额 0）自然优先于容差匹配。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`import re


def match_payments(payments, invoices, tolerance=0):
    pass
`,
R`invs = [
    {"id": "INV-1", "amount": 5000, "due": "2024-02-01"},
    {"id": "INV-2", "amount": 5000, "due": "2024-01-15"},
    {"id": "INV-3", "amount": 7000, "due": "2024-03-01"},
]
def pay(pid, amount, memo=""):
    return {"id": pid, "amount": amount, "memo": memo}

check("第1问 memo 里的发票号", match_payments([pay("p1", 1, "paying INV-3 thanks")], invs), {"p1": "INV-3"})
check("第1问 发票不存在", match_payments([pay("p1", 5000, "INV-99")], invs), {"p1": None})
check("第1问 号不能完整匹配", match_payments([pay("p1", 7000, "INV-30")], invs), {"p1": None})
check("第1问 已被匹配", match_payments([pay("p1", 1, "INV-3"), pay("p2", 7000, "INV-3")], invs), {"p1": "INV-3", "p2": None})
check("第2问 取到期日最早", match_payments([pay("p1", 5000)], invs), {"p1": "INV-2"})
check("第2问 每张只用一次", match_payments([pay("p1", 5000), pay("p2", 5000), pay("p3", 5000)], invs), {"p1": "INV-2", "p2": "INV-1", "p3": None})
check("第2问 金额不符", match_payments([pay("p1", 6000)], invs), {"p1": None})
check("第3问 容差同差额取早", match_payments([pay("p1", 5040)], invs, tolerance=50), {"p1": "INV-2"})
check("第3问 差额小优先", match_payments([pay("p1", 5030)],
      [{"id": "INV-1", "amount": 5000, "due": "2024-02-01"}, {"id": "INV-4", "amount": 5020, "due": "2024-03-01"}], tolerance=50), {"p1": "INV-4"})
check("第3问 精确优先", match_payments([pay("p1", 5000)],
      [{"id": "INV-A", "amount": 4990, "due": "2024-01-01"}, {"id": "INV-B", "amount": 5000, "due": "2024-05-01"}], tolerance=100), {"p1": "INV-B"})
check("第3问 超出容差", match_payments([pay("p1", 5100)], invs, tolerance=50), {"p1": None})
check("第3问 依次处理", match_payments([pay("p1", 5040), pay("p2", 5000)],
      [{"id": "INV-1", "amount": 5000, "due": "2024-02-01"}, {"id": "INV-2", "amount": 5050, "due": "2024-01-01"}], tolerance=50), {"p1": "INV-2", "p2": "INV-1"})
`,
['每个付款走一条“流水线”：先看 memo 有没有发票号，没有再按金额找。已经用掉的发票放进一个 used 集合。', '金额匹配可以合并成一个循环：遍历所有没用过的发票，算 diff = abs(发票金额 - 付款金额)，diff <= tolerance 的才是候选，用 (diff, due) 当“排名”取最小。tolerance=0 就是精确匹配。', 'key = (diff, inv["due"]); if best_key is None or key < best_key: best, best_key = inv, key。元组比大小是先比第一项，再比第二项。'],
R`import re


def match_payments(payments, invoices, tolerance=0):
    by_id = {inv["id"]: inv for inv in invoices}
    used = set()
    result = {}
    for pay in payments:
        found = re.search(r"INV-\d+", pay["memo"])
        if found:
            inv_id = found.group()
            if inv_id in by_id and inv_id not in used:
                result[pay["id"]] = inv_id
                used.add(inv_id)
            else:
                result[pay["id"]] = None
            continue
        best = None
        best_key = None
        for inv in invoices:
            if inv["id"] in used:
                continue
            diff = abs(inv["amount"] - pay["amount"])
            if diff > tolerance:
                continue
            key = (diff, inv["due"])
            if best_key is None or key < best_key:
                best = inv
                best_key = key
        if best is None:
            result[pay["id"]] = None
        else:
            result[pay["id"]] = best["id"]
            used.add(best["id"])
    return result
`,
'用 (差额, 到期日) 这个元组当排序键，一个循环同时实现“精确优先、同差额早到期优先”，不用写三套逻辑。正则 INV-\\d+ 会吃掉所有连续数字，所以 INV-30 不会误配 INV-3。同金额同到期日时，因为用 < 而不是 <=，保留列表里靠前的。时间 O(付款数 × 发票数)。',
[['memo 里有多个发票号，一笔付款分摊给多张发票。', '用 re.findall，把付款金额按发票金额依次扣。'], ['发票数很多，要更快。', '按金额分组存成 {金额: 按到期日排好的列表}，精确匹配 O(1)。']]),

VQ('vb4', '难', '多支付方式分摊账单（Split Tender）',
R`<p>一张账单要用多个支付方式（tender）一起付。每个 tender 是字典：<code>{"name", "kind", "balance", "expires"}</code>，<code>kind</code> 是 <code>"gift"</code>（礼品卡）或 <code>"card"</code>（信用卡），<code>balance</code> 是可用余额（整数分），<code>expires</code> 是可选的 "YYYY-MM-DD"（字符串比大小就是日期比早晚）。</p>
<p><b>第 1 问</b> <code>pay_bill(bill, tenders)</code>：按列表顺序，每个 tender 尽量多付（不超过它余额和剩余账单），直到付清。返回 <code>{tender名: 该 tender 被扣的金额}</code>（只包含实际扣了钱的，顺序就是付款顺序）。所有 tender 加起来不够，返回 <code>None</code>。账单为 0 返回 <code>{}</code>。</p>
<p><b>第 2 问</b> <code>pay_bill(bill, tenders, today)</code>：有 <code>expires</code> 且 <code>expires &lt; today</code> 的 tender 已过期，跳过（到期当天还能用）。today 不传就不检查过期。</p>
<p><b>第 3 问</b>：<code>kind == "card"</code> 的 tender 要加 3% 附加费：它付了 <code>x</code> 分账单，被扣 <code>x + x * 3 // 100</code>，而且<b>被扣的总额不能超过它的余额</b>，所以它最多能付的 x 要往下调整。gift 没有附加费。返回字典里记的是<b>被扣的总额（含附加费）</b>。</p>
<p><b>第 4 问</b> <code>refund_bill(paid, amount)</code>：<code>paid</code> 是第 1~3 问返回的字典。退款按付款顺序的<b>倒序</b>，每个 tender 最多退它被扣的金额，返回 <code>{tender名: 退了多少}</code>。<code>amount</code> 大于总共被扣的金额返回 <code>None</code>，等于 0 返回 <code>{}</code>。（退款金额按“被扣的钱”算，附加费不特殊处理。）</p>
<p>例：gift 余额 1000，card 余额 10000，账单 5000：gift 付 1000，剩 4000 给 card，附加费 120 → <code>{"gift": 1000, "card": 4120}</code>。</p>
<p class="sub">规则里的数字和字段名是我补的，真题以你拿到的题面为准。</p>`,
R`def pay_bill(bill, tenders, today=None):
    pass


def refund_bill(paid, amount):
    pass
`,
R`def g(name, balance, expires=None):
    return {"name": name, "kind": "gift", "balance": balance, "expires": expires}
def c(name, balance):
    return {"name": name, "kind": "card", "balance": balance}

check("第1问 跨两个付", pay_bill(4500, [g("g1", 3000), g("g2", 2000)]), {"g1": 3000, "g2": 1500})
check("第1问 刚好用完", pay_bill(5000, [g("g1", 3000), g("g2", 2000)]), {"g1": 3000, "g2": 2000})
check("第1问 第一个就够", pay_bill(3000, [g("g1", 3000), g("g2", 2000)]), {"g1": 3000})
check("第1问 不够", pay_bill(5001, [g("g1", 3000), g("g2", 2000)]), None)
check("第1问 账单0", pay_bill(0, [g("g1", 3000)]), {})
check("第2问 跳过过期", pay_bill(1000, [g("g1", 3000, "2024-01-01"), g("g2", 5000)], "2024-06-01"), {"g2": 1000})
check("第2问 当天还能用", pay_bill(1000, [g("g1", 3000, "2024-06-01")], "2024-06-01"), {"g1": 1000})
check("第2问 过期后不够", pay_bill(2500, [g("g1", 3000, "2024-01-01"), g("g2", 2000)], "2024-06-01"), None)
check("第3问 信用卡附加费", pay_bill(5000, [g("gift", 1000), c("card", 10000)]), {"gift": 1000, "card": 4120})
check("第3问 余额要覆盖附加费", pay_bill(2000, [c("card", 1030), g("gift", 5000)]), {"card": 1030, "gift": 1000})
check("第3问 卡不够付", pay_bill(1000, [c("card", 1000)]), None)
check("第3问 刚好", pay_bill(971, [c("card", 1000)]), {"card": 1000})
paid = {"gift": 1000, "card": 4120}
check("第4问 只退最后一个", refund_bill(paid, 500), {"card": 500})
check("第4问 倒序退", refund_bill(paid, 4500), {"card": 4120, "gift": 380})
check("第4问 全退", refund_bill(paid, 5120), {"card": 4120, "gift": 1000})
check("第4问 超额", refund_bill(paid, 5121), None)
check("第4问 退0", refund_bill(paid, 0), {})
`,
['这题是“按顺序贪心”：一个一个 tender 往下走，每个尽量多付，直到剩余账单为 0。不够就返回 None。', '每个 tender：covered = min(剩余, 余额)，信用卡再把 covered 往下调直到 covered + 附加费 <= 余额；实际扣的 = covered + 附加费；剩余账单只减 covered（附加费是额外的）。', 'rate = 3 if t["kind"] == "card" else 0；while covered + covered * rate // 100 > balance: covered -= 1。退款：for name in reversed(list(paid)): part = min(amount, paid[name])。'],
R`def pay_bill(bill, tenders, today=None):
    remaining = bill
    paid = {}
    for t in tenders:
        if remaining == 0:
            break
        if today is not None and t.get("expires") and t["expires"] < today:
            continue
        balance = t["balance"]
        rate = 3 if t["kind"] == "card" else 0
        covered = min(remaining, balance)
        while covered + covered * rate // 100 > balance:
            covered -= 1
        if covered <= 0:
            continue
        paid[t["name"]] = covered + covered * rate // 100
        remaining -= covered
    if remaining > 0:
        return None
    return paid


def refund_bill(paid, amount):
    if amount > sum(paid.values()):
        return None
    refunds = {}
    for name in reversed(list(paid)):
        if amount == 0:
            break
        part = min(amount, paid[name])
        refunds[name] = part
        amount -= part
    return refunds
`,
'关键区分两个数：covered 是“这个 tender 帮账单付掉的钱”，被扣的钱 = covered + 附加费。信用卡的 covered 要往下调到“连附加费一起不超余额”。我们没有修改传入的 tenders，所以不够时直接返回 None 不会留下半截扣款。退款倒序用 reversed(list(paid))，字典保持插入顺序。',
[['信用卡附加费改成 2.9% + 30 分的固定费。', '附加费公式改掉，调整 covered 的循环仍然适用。'], ['退款时附加费按比例退回。', '记录每个 tender 的 covered 和 fee，退款时按比例分配。']]),

];
globalThis.EXPLAIN = globalThis.EXPLAIN || {};
const X = String.raw;
Object.assign(globalThis.EXPLAIN, {
  vb7: { intro: X`有一堆“账期”，像日历上标出来的几段时间。如果两段挨在一起或叠在一起，就把它们粘成一大段。做法：先把所有段按开始日期排好队，然后一段一段看：能粘到上一段后面就粘，粘不上就自己另起一段。`,
steps: [
[X`    merged = []`, X`准备一个空列表，用来放“已经粘好的大段”。每一大段先用列表 <code>[start, end]</code> 表示，因为列表可以修改。`],
[X`    for start, end in sorted(periods):`, X`<code>sorted(periods)</code> 把所有段按开始日期从小到大排好（元组比大小先比第一个数）。<code>for start, end in ...</code> 一圈拿一段，直接拆成开始和结束两个变量。`],
[X`        if merged and start <= merged[-1][1] + 1:`, X`<code>merged[-1]</code> 是最后一个大段，<code>[1]</code> 是它的结束日。<code>merged and</code> 是先确认列表不是空的。如果这一段的开始日 ≤ 上一段结束日 + 1，说明重叠或者紧挨着（差一天也算相邻），可以粘。`],
[X`            merged[-1][1] = max(merged[-1][1], end)`, X`粘上去：把大段的结束日改成两个结束日里更晚的那个。用 <code>max</code> 是因为新的一段可能整个被包在大段里面（比如 1~10 里的 2~3），这时结束日不能缩短。`],
[X`        else:`, X`否则（中间隔着空档）走下面这一行。`],
[X`            merged.append([start, end])`, X`另起一个新的大段，放到列表最后。`],
[X`    return [tuple(p) for p in merged]`, X`题目要元组，所以用列表推导（一种“把每个东西变一变，收集成新列表”的写法）把每个 <code>[start, end]</code> 变成 <code>(start, end)</code>。`],
[X`def merge_with_amount(periods):`, X`第 2 问：每段多带一个金额，结构几乎一样。`],
[X`    for start, end, amount in sorted(periods):`, X`这次一段有三个数：开始、结束、金额。`],
[X`            merged[-1][2] += amount`, X`粘上去的同时，把这一段的金额加到大段的金额上（下标 2 是金额）。<code>+=</code> 就是“在原来的基础上加”。`],
[X`            merged.append([start, end, amount])`, X`新大段连金额一起存。`]],
trap: X`忘了排序；或者把 <code>end + 1</code> 写成 <code>end</code>，相邻的区间就不会合并；还有用新段的 end 直接覆盖而不是取 <code>max</code>，会把被包含的情况搞错。` },

  vb2: { intro: X`有一本流水账，每行写着“几点、谁、进账还是出账、多少钱”。本子是乱的，所以先理顺时间，再从头到尾一笔一笔记到每个人的小账本里。读不懂的行不能让程序崩溃，要把它们的行号记下来。`,
steps: [
[X`    rows = []`, X`<code>rows</code> 放“读得懂的行”，整理成数字，方便后面排序。`],
[X`    bad = []`, X`<code>bad</code> 放读不懂的行的行号。`],
[X`    for n, line in enumerate(lines, 1):`, X`<code>enumerate(lines, 1)</code> 一边遍历一边给出编号，<code>1</code> 表示从 1 开始数（题目的行号从 1 开始）。每圈 n 是行号，line 是这一行的文字。`],
[X`        parts = [p.strip() for p in line.split(",")]`, X`<code>line.split(",")</code> 按逗号把一行切成几块。方括号里那句是列表推导：对每一块 <code>p</code> 做 <code>p.strip()</code>（去掉两头空格），收集成新列表。`],
[X`        if len(parts) != 4:`, X`应该正好 4 块，不是 4 块就是坏行。空行或者 <code>"oops"</code> 切出来只有 1 块，也会被抓到。`],
[X`            bad.append(n)`, X`把行号记进坏行列表。`],
[X`            continue`, X`<code>continue</code> 的意思是“这一行不处理了，直接跳到下一圈”。`],
[X`        ts, user, kind, amt = parts`, X`把 4 块一次性分别装进 4 个变量（这叫拆包）。`],
[X`        if not user or kind not in ("credit", "debit"):`, X`用户名是空的（<code>not user</code>），或者类型不是这两个词之一，都是坏行。<code>not in</code> 就是“不在里面”。`],
[X`        if not ts.isdigit() or not amt.isdigit() or int(amt) == 0:`, X`<code>isdigit()</code> 检查字符串是不是全是数字 0-9（这样 <code>"x"</code>、<code>"-5"</code>、<code>"1.5"</code> 都会被拦住）。金额还不能是 0。`],
[X`        rows.append((int(ts), n, user, kind, int(amt)))`, X`通过检查的行存成元组：时间、行号、用户、类型、金额。<code>int(...)</code> 把文字变成数字。行号放第二位，是为了时间相同时按原来的顺序排。`],
[X`    rows.sort()`, X`整个列表排序。元组先比第一项（时间），一样再比第二项（行号）。`],
[X`    balances = {}`, X`每个人的余额小本子。`],
[X`    negative = set()`, X`<code>set</code>（集合）像一个“不会重复的清单”，用来记录谁出现过负数。同一个人重复加进去也只有一份。`],
[X`        delta = amt if kind == "credit" else -amt`, X`这是一行写完的 if-else：入账就是 +金额，出账就是 −金额。`],
[X`        balances[user] = balances.get(user, 0) + delta`, X`<code>balances.get(user, 0)</code>：查这个人的余额，没记录就当 0。加上 delta 再存回去。`],
[X`        if balances[user] < 0:`, X`每一笔之后都检查一次，只要这一刻小于 0 就中招。`],
[X`            negative.add(user)`, X`记进“曾经为负”的集合。`],
[X`    return balances, sorted(negative), bad`, X`一次返回三样东西（其实是一个元组）。<code>sorted(negative)</code> 把集合变成按字母排好的列表。`]],
trap: X`只在最后检查余额会漏掉“先变负又回正”的人；还有排序以后行号要用排序前的，所以得在解析时就记下行号。` },

  vb6: { intro: X`钱用小数存会出错（电脑里 0.1 + 0.2 不等于 0.3），所以支付系统都用“整数的最小单位”：1 美元存成 100 分。不同国家小数位不一样，日元没有“分”，科威特第纳尔有三位。这题就是在“12.34”和 1234 之间来回翻译，并拒绝不合理的写法。`,
steps: [
[X`from decimal import Decimal, InvalidOperation`, X`从标准库的 <code>decimal</code> 里借来 <code>Decimal</code>（精确小数）和 <code>InvalidOperation</code>（字符串不是数字时它会抛的错）。`],
[X`DECIMALS = {"USD": 2, "EUR": 2, "JPY": 0, "KRW": 0, "KWD": 3}`, X`一张对照表（字典）：币种 → 小数位数。`],
[X`    if currency not in DECIMALS:`, X`<code>DECIMALS</code> 是上面给的字典：币种 → 小数位数。不在里面说明是不认识的币种。`],
[X`        raise ValueError("unknown currency")`, X`<code>raise</code> 是主动“报错”，让调用的人知道输入有问题。<code>ValueError</code> 是 Python 里表示“值不对”的错误类型。`],
[X`    try:`, X`<code>try</code> 的意思：下面这行可能出错，先试试。`],
[X`        d = Decimal(amount_str)`, X`<code>Decimal</code> 是精确的十进制数。传字符串进去，<code>"19.99"</code> 就是真正的 19.99，不会有浮点误差。`],
[X`    except InvalidOperation:`, X`如果字符串根本不是数字（比如 <code>"abc"</code>），Decimal 会抛 <code>InvalidOperation</code>，在这里接住。`],
[X`        raise ValueError("bad amount")`, X`把它换成题目要求的 ValueError 再抛出去。`],
[X`    if not d.is_finite():`, X`<code>"NaN"</code>、<code>"Infinity"</code> 也能被 Decimal 读进来，但它们不是正常金额，用 <code>is_finite()</code> 拦掉。`],
[X`    scaled = d * (10 ** DECIMALS[currency])`, X`<code>10 ** 2</code> 是 10 的 2 次方 = 100。把金额乘上它：12.34 → 1234。JPY 是 10 的 0 次方 = 1，不变。`],
[X`    if scaled != scaled.to_integral_value():`, X`<code>to_integral_value()</code> 是“取整”。如果乘完还不是整数（比如 USD 的 1.234 → 123.4），说明小数位太多。`],
[X`        raise ValueError("too many decimals")`, X`小数位太多，报错。`],
[X`    return int(scaled)`, X`把 Decimal 变成普通整数。`],
[X`def format_amount(minor, currency):`, X`反过来：整数 → 字符串。`],
[X`    sign = "-" if minor < 0 else ""`, X`先把负号单独拿出来：负数就记下 <code>"-"</code>，否则是空字符串。这样后面只处理非负数，简单。`],
[X`    minor = abs(minor)`, X`<code>abs</code> 是绝对值，去掉负号。`],
[X`    if digits == 0:`, X`没有小数位的币种（日元），直接转成文字。`],
[X`    whole, frac = divmod(minor, 10 ** digits)`, X`<code>divmod(a, b)</code> 一次给出“商”和“余数”。1234 除以 100：商 12（整数部分），余数 34（小数部分）。`],
[X`    return sign + str(whole) + "." + str(frac).zfill(digits)`, X`拼起来。<code>zfill(2)</code> 是“前面补 0 补到 2 位”，所以余数 5 变成 <code>"05"</code>，得到 <code>0.05</code>。`]],
trap: X`用 <code>float</code> 做乘法：<code>19.99 * 100</code> 会得到 1998.9999…，取整就错了一分钱。还有 5 分钱要显示成 <code>0.05</code>，不补零会变成 <code>0.5</code>。` },

  vb1: { intro: X`想象一本转账记账本，每个人有一栏余额。一笔笔转账读进来：一边扣、一边加。第 2 问是门卫：普通人钱不够就不让转；第 3 问是“平台”像个好心的担保人：你差多少，平台先替你补上，平台自己也没钱了才拒绝。`,
steps: [
[X`    balances = {}`, X`余额字典：账户名 → 余额。`],
[X`    rejected = []`, X`被拒绝的转账是第几笔（下标）。`],
[X`    advanced = 0`, X`平台一共垫了多少钱，从 0 开始累加。`],
[X`    for i, (src, dst, amount) in enumerate(transfers):`, X`<code>enumerate</code> 一边遍历一边给编号 i（从 0 开始）。每笔转账是三个东西 <code>(from, to, amount)</code>，直接拆成 src（转出）、dst（转入）、amount。`],
[X`        balances.setdefault(src, 0)`, X`<code>setdefault(key, 0)</code>：如果字典里没有这个账户，就新建并设为 0；有就什么都不做。这样后面可以放心地直接用 <code>balances[src]</code>。`],
[X`        balances.setdefault(dst, 0)`, X`转入方也一样确保有账户。`],
[X`        if check and src != "bank":`, X`只有“开启检查”并且转出方不是 bank 才需要查余额。bank 允许是负数，不检查。`],
[X`            short = amount - balances[src]`, X`<code>short</code> 是“缺口”：要转的钱减去现有余额。大于 0 说明钱不够。`],
[X`            if short > 0:`, X`只有钱不够才进入处理。`],
[X`                if platform is None or src == platform or balances.get(platform, 0) < short:`, X`三种情况只能拒绝：没有平台；转出方就是平台自己；平台的钱也不够补缺口。<code>balances.get(platform, 0)</code> 是“查平台余额，没有记录当 0”。`],
[X`                    rejected.append(i)`, X`记下是第 i 笔被拒绝。`],
[X`                    continue`, X`<code>continue</code>：这笔转账到此为止，不扣不加，直接看下一笔。`],
[X`                balances[platform] -= short`, X`平台垫付：从平台余额里扣掉缺口。<code>-=</code> 就是“在原来基础上减”。`],
[X`                balances[src] += short`, X`转出方先被补上缺口，这样余额刚好够。`],
[X`                advanced += short`, X`累计平台垫了多少。`],
[X`        balances[src] -= amount`, X`正式转账：转出方扣钱。垫过钱的人扣完正好是 0。`],
[X`        balances[dst] += amount`, X`转入方加钱。`],
[X`    return balances, rejected, advanced`, X`一次返回三样。`]],
trap: X`被拒绝的转账一定要 <code>continue</code> 跳过，否则后面的扣钱代码还会执行。另外平台可能从来没出现在转账里，直接 <code>balances[platform]</code> 会报 KeyError，所以用 <code>get</code>。` },

  vb8: { intro: X`商户收到顾客的钱后，要等几天才会打到商户手上。题目问：某一天，一共该打多少钱。做法很直接：对每一笔钱算出“它哪天打”，打款日正好是今天的，金额加起来。第 2、3 问只是让“哪天打”的算法变复杂一点：每个商户等待天数不同，还可能被冻结。`,
steps: [
[X`    delays = delays or {}`, X`参数默认是 <code>None</code>（没传）。<code>a or b</code> 的意思是：a 有内容就用 a，否则用 b。所以没传就变成空字典，后面就能放心用了。`],
[X`    holds = holds or {}`, X`冻结区间也一样处理。`],
[X`    total = 0`, X`今天应打的总额，从 0 开始。`],
[X`    for merchant, created, amount in charges:`, X`每笔收款有三个东西：商户、创建日、金额，一圈拆成三个变量。`],
[X`        pay_day = created + delays.get(merchant, 2)`, X`打款日 = 创建日 + 等待天数。<code>delays.get(merchant, 2)</code>：查这个商户的等待天数，没写就用 2。`],
[X`        if merchant in holds:`, X`这个商户有冻结区间吗？<code>in</code> 对字典是看有没有这个 key。`],
[X`            hold_from, hold_until = holds[merchant]`, X`冻结区间是个二元组，拆成开始和结束两个变量。`],
[X`            if hold_from <= pay_day <= hold_until:`, X`Python 可以把比较连着写：打款日在 [开始, 结束] 里面（两端都算）。`],
[X`                pay_day = hold_until + 1`, X`落在冻结里，就顺延到冻结结束的后一天。`],
[X`        if pay_day == today:`, X`算出的打款日正好是今天吗？`],
[X`            total += amount`, X`是就把金额加进总额。`],
[X`    return total`, X`返回今天要打的总额。`]],
trap: X`先算延迟，再看冻结，顺序不能反（冻结是看“算出来的打款日”）。还有题目只要“正好今天”的，别写成 <code>&lt;= today</code>。` },

  vb3: { intro: X`商户账本：顾客付款（charge）进账但平台抽一点手续费，顾客退款（refund）要从商户账上扣。难点是退款要先审核：退的必须是真有的付款、必须是同一家商户、累计退的不能超过原来付的钱，不合格的退款直接拒绝，当没发生。`,
steps: [
[X`    charges = {}`, X`字典：付款 id → <code>[商户, 金额, 已退多少]</code>。后面审核退款要用。`],
[X`    net = {}`, X`字典：商户 → 净到账。`],
[X`    rejected = []`, X`被拒绝的退款 id。`],
[X`    for row in rows:`, X`一行一行处理（顺序很重要：退款必须晚于它的付款）。`],
[X`        parts = row.split(",")`, X`<code>split(",")</code> 按逗号切开，得到一个列表。`],
[X`        kind, rid, merchant, amount = parts[0], parts[1], parts[2], int(parts[3])`, X`前 4 项分别是类型、这一行的 id、商户、金额。<code>int(...)</code> 把文字变成整数。`],
[X`        if kind == "charge":`, X`是付款。`],
[X`            fee = amount * 29 // 1000 + 30`, X`手续费 = 金额的 2.9% 加 30 分。<code>//</code> 是整除（丢掉小数）。先乘 29 再除 1000，避免小数。`],
[X`            charges[rid] = [merchant, amount, 0]`, X`记下这笔付款，已退款 0。`],
[X`            net[merchant] = net.get(merchant, 0) + amount - fee`, X`商户净到账加上（金额 − 手续费）。<code>get(merchant, 0)</code>：没有记录就当 0。`],
[X`            cid = parts[4] if len(parts) > 4 else None`, X`退款行第 5 项是它退的付款 id。有些行没写，就当 <code>None</code>（什么都没有）。`],
[X`            ch = charges.get(cid)`, X`去账本里找这笔付款，找不到得到 None。`],
[X`            if ch is None or ch[0] != merchant or ch[2] + amount > ch[1]:`, X`三种拒绝：找不到付款；商户对不上；已退 + 这次要退 &gt; 原金额。`],
[X`                rejected.append(rid)`, X`记下被拒绝的退款 id。`],
[X`                continue`, X`直接看下一行，什么都不改。`],
[X`            ch[2] += amount`, X`通过了：这笔付款的“已退”增加。`],
[X`            net[merchant] -= amount`, X`商户净到账减掉退款金额。手续费没动，所以手续费不退。`],
[X`    return net, rejected`, X`返回净到账和被拒绝的退款。`]],
trap: X`手续费是对付款算的，退款时别把手续费加回去；还有判断“累计不超过”要用“已退 + 这次”，只比这一次会放过多次小额退款。` },

  vb9: { intro: X`发票像小纸条：开出来是“未付”，之后可能被付清或作废。给你一串带日期的事件，问某一天还有多少钱没付。做法：按日期排好，一个事件一个事件地改发票状态，最后把仍是“未付”的按汇率换成美分加起来。`,
steps: [
[X`    invoices = {}`, X`字典：发票号 → 一个小字典，记金额、币种、状态。`],
[X`    for day, kind, inv_id, amount, currency in sorted(events, key=lambda e: e[0]):`, X`先给事件按日期排序。<code>key=lambda e: e[0]</code> 的意思是“排序时看每个事件的第 0 项（日期）”。<code>lambda</code> 是写在一行里的小函数。同一天的保持原来的先后。`],
[X`        if day > as_of:`, X`这个事件发生在查询日期之后，不用管。`],
[X`            break`, X`排过序了，后面的更晚，所以可以直接结束整个循环（<code>break</code>）。`],
[X`        if kind == "create":`, X`开票事件。`],
[X`            if inv_id not in invoices:`, X`同名发票已经有了就忽略这条。`],
[X`                invoices[inv_id] = {"amount": amount, "currency": currency, "status": "open"}`, X`新建一张发票，状态是 <code>"open"</code>（未付）。`],
[X`        elif inv_id in invoices and invoices[inv_id]["status"] == "open":`, X`其他事件（付款、作废）：发票必须存在，并且还是未付状态才能改。已付、已作废的不再变。`],
[X`            inv = invoices[inv_id]`, X`取出这张发票，起个短名字 inv，方便修改。`],
[X`            if kind == "void":`, X`作废事件。`],
[X`                inv["status"] = "void"`, X`状态改成作废。`],
[X`            elif kind == "pay" and amount == inv["amount"] and currency == inv["currency"]:`, X`付款事件：必须金额和币种都和发票一样（全额）才算。部分付款什么都不做。`],
[X`                inv["status"] = "paid"`, X`状态改成已付清。`],
[X`    total = 0`, X`总额从 0 开始。`],
[X`    for inv in invoices.values():`, X`<code>.values()</code> 只取字典里的“值”，也就是每张发票。`],
[X`        if inv["status"] == "open":`, X`只加还没付的。`],
[X`            total += inv["amount"] * rates[inv["currency"]]`, X`金额 × 汇率（1 单位等于多少美分）就是这张发票折合的美分。`],
[X`    return total`, X`返回总额。`]],
trap: X`忘了排序，乱序的事件会让“先作废后付款”这种情况出错；还有 <code>break</code> 只能在排序之后用。` },

  vb5: { intro: X`银行收到一笔款，要找出它是付哪张发票的。像对账：付款备注里写了发票号，直接对号入座；没写，就找金额一样的；金额差一点点但在允许范围内，也能凑合配。每张发票只能被配一次，所以要记住哪些已经用掉了。`,
steps: [
[X`import re`, X`<code>re</code> 是 Python 自带的“正则表达式”工具，用来按“模样”在文字里找东西。`],
[X`    by_id = {inv["id"]: inv for inv in invoices}`, X`字典推导：做一本“发票号 → 发票”的索引，查号码就快了。`],
[X`    used = set()`, X`集合：记录已经被配走的发票号。`],
[X`    result = {}`, X`结果：付款 id → 发票号（或 None）。`],
[X`    for pay in payments:`, X`按顺序一笔付款一笔付款处理。`],
[X`        found = re.search(r"INV-\d+", pay["memo"])`, X`<code>re.search</code> 在文字里找符合“模样”的片段。模样 <code>INV-\d+</code>：字母 INV-，后面跟一个或多个数字（<code>\d</code> 是数字，<code>+</code> 是一个或多个）。找不到得到 None。`],
[X`        if found:`, X`备注里有发票号。`],
[X`            inv_id = found.group()`, X`<code>group()</code> 取出实际找到的那段文字，比如 <code>"INV-3"</code>。`],
[X`            if inv_id in by_id and inv_id not in used:`, X`这张发票存在，并且还没被配走。`],
[X`                result[pay["id"]] = inv_id`, X`配上。`],
[X`                used.add(inv_id)`, X`标记已用。`],
[X`            else:`, X`不存在或已被用。`],
[X`                result[pay["id"]] = None`, X`没配上，记 None。题目规定：有发票号就只看发票号，不再按金额找。`],
[X`            continue`, X`这笔付款处理完了，直接下一笔。`],
[X`        best = None`, X`最合适的发票，先空着。`],
[X`        best_key = None`, X`最合适发票的“排名”，先空着。`],
[X`        for inv in invoices:`, X`备注没有发票号，扫一遍所有发票。`],
[X`            if inv["id"] in used:`, X`已经被配走的跳过。`],
[X`            diff = abs(inv["amount"] - pay["amount"])`, X`金额差。<code>abs</code> 是绝对值，不管谁大谁小。`],
[X`            if diff > tolerance:`, X`差得超过容差，不是候选。tolerance 是 0 时只有金额完全一样才是候选。`],
[X`            key = (diff, inv["due"])`, X`排名 = (差额, 到期日)。元组比大小是先比差额，差额一样再比到期日。差额越小越好，同差额到期越早越好；差额 0（精确匹配）自然排在最前。`],
[X`            if best_key is None or key < best_key:`, X`还没有候选，或者这张比当前最好的还好。`],
[X`                best = inv`, X`更新最好的发票。`],
[X`                best_key = key`, X`更新最好的排名。`],
[X`        if best is None:`, X`扫完都没有合适的。`],
[X`            result[pay["id"]] = None`, X`没找到，记 None。`],
[X`        else:`, X`找到了。`],
[X`            result[pay["id"]] = best["id"]`, X`找到了，记下配对的发票号。`],
[X`            used.add(best["id"])`, X`标记这张发票已用。`],
[X`    return result`, X`返回所有付款的匹配结果。`]],
trap: X`有发票号时不要再按金额找（题目的规定）；比较排名时用 <code>&lt;</code> 而不是 <code>&lt;=</code>，这样排名相同保留列表里靠前的。` },

  vb4: { intro: X`结账时一张账单可以用好几张卡（礼品卡、信用卡）分着付。做法像“先花礼品卡，不够再刷下一张”：按顺序一张一张用，每张尽量多付。信用卡要多收 3% 附加费，所以信用卡实际被扣的比账单上付掉的多，而且连附加费一起不能超过余额。退款则反过来，从最后付的那张开始退。`,
steps: [
[X`    remaining = bill`, X`还差多少没付。一开始等于整张账单。`],
[X`    paid = {}`, X`结果字典：tender 名 → 被扣的金额。字典会记住放进去的先后顺序，退款要用。`],
[X`    for t in tenders:`, X`一个一个 tender 看，t 是描述它的字典。`],
[X`        if remaining == 0:`, X`已经付清了。`],
[X`            break`, X`<code>break</code> 直接结束整个循环，后面的 tender 不用了。`],
[X`        if today is not None and t.get("expires") and t["expires"] < today:`, X`三个条件都满足才跳过：传了 today；这个 tender 有到期日（<code>get</code> 没有时返回 None，算“假”）；到期日早于今天。日期字符串 YYYY-MM-DD 直接比大小就是比早晚。`],
[X`            continue`, X`<code>continue</code>：跳过这个 tender，看下一个。`],
[X`        balance = t["balance"]`, X`这个 tender 的余额。`],
[X`        rate = 3 if t["kind"] == "card" else 0`, X`信用卡附加费率 3%，其他（礼品卡）是 0。一行写完的 if-else。`],
[X`        covered = min(remaining, balance)`, X`先假设：能付多少账单，取“还差的”和“余额”里小的那个。`],
[X`        while covered + covered * rate // 100 > balance:`, X`检查“账单部分 + 附加费”会不会超过余额。<code>covered * rate // 100</code> 是附加费（整除，向下取整到分）。超过了就进循环。`],
[X`            covered -= 1`, X`少付 1 分再检查，直到连附加费一起不超过余额。`],
[X`        if covered <= 0:`, X`这个 tender 一分都付不了（余额是 0 之类）。`],
[X`        paid[t["name"]] = covered + covered * rate // 100`, X`记录它被扣的总额：账单部分加附加费。`],
[X`        remaining -= covered`, X`账单只减掉账单部分，附加费是额外多扣的，不算账单。`],
[X`    if remaining > 0:`, X`所有 tender 用完还有没付的。`],
[X`        return None`, X`付不起，返回 None。因为没有改传进来的 tender，所以没有“扣一半”的问题。`],
[X`    return paid`, X`付清了，返回每个 tender 被扣多少。`],
[X`def refund_bill(paid, amount):`, X`第 4 问：退款。<code>paid</code> 就是上面返回的字典。`],
[X`    if amount > sum(paid.values()):`, X`<code>sum(paid.values())</code> 是总共被扣了多少。要退的比这个多，没法退，返回 None。`],
[X`    refunds = {}`, X`记录每个 tender 退了多少。`],
[X`    for name in reversed(list(paid)):`, X`<code>list(paid)</code> 取出所有 tender 名（按付款顺序），<code>reversed</code> 把它倒过来，所以从最后付的开始退。`],
[X`        part = min(amount, paid[name])`, X`这个 tender 最多退它被扣的，也不能超过还要退的。`],
[X`        refunds[name] = part`, X`记下退了多少。`],
[X`        amount -= part`, X`还要退的金额减少。`],
[X`    return refunds`, X`返回结果。`]],
trap: X`<b>covered</b> 和 <b>被扣的钱</b>是两回事：账单只减 covered，tender 被扣的是 covered 加附加费。还有信用卡不能只看 <code>min(remaining, balance)</code>，要往下调到连附加费也不超余额。` },
});
})();
