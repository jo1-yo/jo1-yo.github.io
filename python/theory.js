// 八股速查：题目清单参考小林coding的 Python 面试题，解释和代码是用自己的话重写的。
const R2 = String.raw;
const T = (q, level, a, code) => ({ q, level, a, code });

const THEORY = [
{ id: 't1', title: '对象和变量', items: [
T('变量里装的是值还是引用？', '必会', R2`变量是名字，贴在对象上。<code>b = a</code> 不复制对象，只是多贴一张名字。<b>修改对象</b>（<code>b.append</code>）两边都看得到；<b>重新绑定</b>（<code>b = [9]</code>）只换了 b 的指向。`,
R2`a = [1, 2]
b = a
b.append(3)
print(a)      # 改的是同一个列表
b = [9]
print(a, b)   # 只有 b 换了对象`),
T('is 和 == 有什么区别？', '必会', R2`<code>==</code> 问“内容相等吗”，<code>is</code> 问“是同一个对象吗”。比较值永远用 <code>==</code>；判断 None 用 <code>is None</code>，因为 None 只有一个。小整数缓存、字符串驻留是偶然的优化，不能拿来当比较依据。`,
R2`x = [1, 2]
y = [1, 2]
print(x == y, x is y)
v = None
print(v is None)`),
T('哪些类型可变，哪些不可变？', '必会', R2`可变：list、dict、set。不可变：int、float、bool、str、bytes、tuple、frozenset。元组“不可变”只管它装的引用不能换，里面如果是列表，列表照样能改。`,
R2`t = ([1], "x")
t[0].append(2)
print(t)
try:
    t[0] = [9]
except TypeError as e:
    print("报错:", e)`),
T('函数传参是值传递还是引用传递？', '必会', R2`都不是，叫“传对象引用”。形参和实参贴在同一个对象上：函数里改列表内容，调用方看得到；函数里把形参重新赋值，调用方不受影响。数字、字符串改不了内容，想让调用方拿到新值就 <code>return</code>。`,
R2`def f(items):
    items.append(1)    # 改共享对象
    items = [99]       # 只换局部名字

data = []
f(data)
print(data)`),
T('赋值、浅拷贝、深拷贝的区别？', '必会', R2`赋值：不复制。浅拷贝（<code>copy()</code>、切片、<code>copy.copy</code>）：新外层，里面的元素还是原来的对象。深拷贝（<code>copy.deepcopy</code>）：连里面的可变元素也复制。嵌套列表时区别才显出来。`,
R2`import copy
a = [[1], [2]]
shallow = a[:]
deep = copy.deepcopy(a)
a[0].append(9)
print(shallow)
print(deep)`),
T('a += b 和 a = a + b 一样吗？', '必会', R2`对列表不一样：<code>+=</code> 原地修改（别的名字能看到），<code>a + b</code> 造新列表。对数字、字符串一样，因为它们改不了。`,
R2`a = [1]
alias = a
a += [2]
print(alias)
a = a + [3]
print(a, alias)`),
T('and / or 返回的一定是 True / False 吗？', '必会', R2`不一定，返回的是某个操作数本身，并且短路：左边能决定结果时右边不执行。所以 <code>x or default</code> 会把合法的 0 和空字符串也换成默认值；只想处理 None 就写 <code>if x is None</code>。`,
R2`print(0 or 10)
print("" or "默认")
print(5 and 7)
timeout = 0
print(timeout or 30)               # 把合法的 0 吞了
print(30 if timeout is None else timeout)`),
T('None、False、0、空容器有什么区别？', '必会', R2`判断时都当“假”，意思不同：None 是“没有值”，0 是数字零，空列表是“没有元素”。配置允许取 0 时，要用 <code>is None</code> 判断有没有提供。`),
T('type() 和 isinstance() 怎么选？', '了解', R2`<code>isinstance</code> 认子类，<code>type(x) is T</code> 要求完全一样。注意 <code>bool</code> 是 <code>int</code> 的子类，所以 <code>isinstance(True, int)</code> 为真。`,
R2`print(isinstance(True, int))
print(type(True) is int)`),
T('强类型和动态类型是一回事吗？', '了解', R2`不是。动态类型：名字可以先后指向不同类型的对象。强类型：不兼容的类型不会被偷偷转换，<code>"1" + 1</code> 会报错。Python 两者都是。`),
]},
{ id: 't2', title: '列表、字符串、容器选型', items: [
T('[[0]*3]*3 为什么有坑？', '必会', R2`外层乘 3 只是把<b>同一个</b>行引用了三次，改一行三行都变。要用推导式每次新建一行。`,
R2`bad = [[0] * 3] * 3
bad[0][0] = 1
print(bad)
good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print(good)`),
T('append、extend、insert 的区别？', '必会', R2`<code>append(x)</code> 把 x 整个当一个元素放末尾；<code>extend(it)</code> 把 it 里的元素逐个放进去；<code>insert(i, x)</code> 放到指定位置，要挪后面的元素，慢。它们都返回 <code>None</code>，所以 <code>a = a.append(1)</code> 会让 a 变成 None。`,
R2`a = [1]
a.append([2, 3])
print(a)
b = [1]
b.extend([2, 3])
print(b)
print(b.append(4))`),
T('列表各操作的时间复杂度？', '必会', R2`下标读写 O(1)；末尾 append / pop 均摊 O(1)；<code>in</code>、index、count 是 O(n)；头部或中间插入删除 O(n)；切片复制 O(k)。append 均摊 O(1) 是因为扩容时多预留空间。要频繁从头部取就用 <code>deque</code>。`),
T('怎么选数据结构？', '必会', R2`<b>list</b>：有序、要改。<b>tuple</b>：固定一组字段。<b>dict</b>：按 key 查，平均 O(1)。<b>set</b>：去重、判断在不在。<b>deque</b>：队列、滑动窗口，两端 O(1)。<b>heapq</b>：反复取最小（Top K、优先级），堆顶 O(1)，进出 O(log n)。排序只要一次完整有序结果时直接 sorted。`),
T('sort() 和 sorted() 区别？多字段怎么排？', '必会', R2`<code>list.sort()</code> 原地改，返回 None；<code>sorted()</code> 返回新列表，什么可迭代对象都行。多字段让 key 返回元组，降序字段加负号。`,
R2`rows = [("bo", 3), ("al", 3), ("cy", 5)]
print(sorted(rows, key=lambda r: (-r[1], r[0])))`),
T('list 和 tuple 怎么选？', '了解', R2`会增删改就用 list；固定的一条记录、要当字典 key 就用 tuple（成员都可哈希时）。别用“tuple 更快”做理由。`),
T('切片会复制数据吗？', '了解', R2`会，但只复制外层的引用（浅拷贝）。<code>b = a[:]</code> 是读取，<code>a[:] = values</code> 是原地替换，两个别混。`),
T('str 和 bytes 的区别？怎么高效拼接字符串？', '了解', R2`str 是文字，bytes 是字节，靠 <code>encode()</code> / <code>decode()</code> 转换，编码要对得上。大量片段先收进列表，再 <code>"".join(parts)</code>，别在循环里一直 +。`,
R2`s = "你好"
b = s.encode("utf-8")
print(len(s), len(b))
print(b.decode("utf-8"))
print("-".join(["a", "b", "c"]))`),
T('列表、字典、集合推导式有什么区别？', '了解', R2`结果容器不同：列表保留顺序和重复；字典后来的同名 key 覆盖前面的；集合去重无序。逻辑简单用推导式，有复杂分支或异常处理就用普通 for。数据很大又只消费一次，用生成器表达式。`),
]},
{ id: 't3', title: '字典和集合', items: [
T('字典 key 为什么必须可哈希？list 和 tuple 能当 key 吗？', '必会', R2`字典靠哈希值定位，key 的哈希在使用期间不能变。list、dict、set 不可哈希；tuple 要看里面的成员，<code>(1, "a")</code> 可以，<code>([1], 2)</code> 不行。`,
R2`d = {(1, "a"): "ok"}
print(d)
try:
    d[([1], 2)] = "no"
except TypeError as e:
    print("报错:", e)`),
T('字典遍历有序吗？', '必会', R2`Python 3.7 起保证按<b>插入顺序</b>。更新已有 key 不换位置；删了再插会排到最后。这不是“按大小排序”，要排序用 <code>sorted(d.items())</code>。`),
T('遍历字典时能增删 key 吗？', '必会', R2`不行，会报 RuntimeError 或漏项。只改已有 key 的 value 可以。要删就遍历 <code>list(d)</code> 的快照，或先收集再删，或用字典推导式生成新字典。`,
R2`d = {"a": 1, "b": 2, "c": 3}
try:
    for k in d:
        if d[k] == 2:
            del d[k]
except RuntimeError as e:
    print("报错:", e)
for k in list(d):
    if d[k] == 2:
        del d[k]
print(d)`),
T('d[k]、get()、setdefault() 有什么区别？', '必会', R2`key 不在时：<code>d[k]</code> 抛 KeyError；<code>get(k, 默认)</code> 返回默认，不写入；<code>setdefault(k, 默认)</code> 写入并返回默认。注意默认值的表达式是先算再传的，<code>d.get(k, build())</code> 就算 k 存在也会调用 build()。`),
T('dict、defaultdict、Counter 怎么选？', '必会', R2`普通 dict：缺 key 报错，适合“缺了就是 bug”。defaultdict：缺 key 自动造默认值，适合分组（传的是工厂 <code>list</code>，不是 <code>[]</code>）。Counter：数个数，缺 key 返回 0 但不写入。`,
R2`from collections import defaultdict, Counter
groups = defaultdict(list)
for name, team in [("al", "x"), ("bo", "y"), ("cy", "x")]:
    groups[team].append(name)
print(dict(groups))
c = Counter("banana")
print(c.most_common(2), c["z"])`),
T('1、True、1.0 在字典里为什么是同一个 key？', '了解', R2`它们相等，哈希也相同，字典就当成一个 key。需要区分类型时把类型也放进 key。`,
R2`d = {1: "int", True: "bool", 1.0: "float"}
print(d, len(d))`),
T('set 和 frozenset？怎么按原顺序去重？', '了解', R2`set 能增删，自己不可哈希；frozenset 不能改，可当字典 key。集合无序，想保留首次出现顺序，用 <code>list(dict.fromkeys(values))</code>。`,
R2`print(list(dict.fromkeys([3, 1, 3, 2, 1])))`),
T('字典底层怎么处理哈希冲突？什么时候扩容？', '加分', R2`CPython 用开放寻址：冲突了就沿探测序列找下一个位置。删除时留“墓碑”标记，保证后面的探测链不断。装得太满（约三分之二）会重建更大的表。平均 O(1)，最坏可能退化到 O(n)。面试里说出“哈希定位 + 冲突探测 + 满了重建”就够了。`),
]},
{ id: 't4', title: '函数、作用域、闭包', items: [
T('为什么不要用 [] 或 {} 做默认参数？', '必会', R2`默认值在<b>定义函数时算一次</b>，之后每次调用共用同一个对象。写 <code>items=None</code>，函数里再判断创建。不要写 <code>items or []</code>，它会把调用者传来的合法空列表也换掉。同理 <code>datetime.now()</code> 做默认值会停在定义那一刻。`,
R2`def bad(x, items=[]):
    items.append(x)
    return items
print(bad(1), bad(2))

def good(x, items=None):
    if items is None:
        items = []
    items.append(x)
    return items
print(good(1), good(2))`),
T('LEGB 查找规则？UnboundLocalError 是怎么回事？', '必会', R2`名字按 Local → Enclosing → Global → Builtins 查。函数里只要对某名字<b>赋值</b>，整个函数里它就算局部变量，所以赋值之前读它会报 UnboundLocalError。`,
R2`count = 0
def inc():
    try:
        count += 1
    except UnboundLocalError as e:
        print("报错:", e)
inc()`),
T('循环里创建的多个 lambda 为什么返回同一个值？', '必会', R2`它们读的是同一个外层变量，调用时才取值，那时循环已经结束。用默认参数 <code>i=i</code> 在定义时就把当前值存起来。`,
R2`funcs = [lambda: i for i in range(3)]
fixed = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])
print([f() for f in fixed])`),
T('global 和 nonlocal？', '了解', R2`global：这个名字属于模块级。nonlocal：属于外层函数。只有<b>重新赋值</b>才需要声明；<code>items.append(x)</code> 改的是对象，不需要。`),
T('位置参数、关键字参数、*args、**kwargs？', '了解', R2`定义时 <code>*args</code> 把多余的位置参数收成元组，<code>**kwargs</code> 把多余的关键字参数收成字典；调用时星号反过来是展开。<code>def f(a, /, *, timeout=5)</code> 表示 a 只能按位置传、timeout 只能按名字传。`),
T('闭包是什么？', '了解', R2`函数加上它用到的外层变量。外层函数结束后，内层函数还能用那些变量，常用来做计数器、配置工厂。注意它保存的是<b>变量本身</b>不是当时的值快照；长寿命的闭包也会让被捕获的大对象一直不被释放。`,
R2`def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc
c = counter()
print(c(), c(), c())`),
T('装饰器是什么？为什么要 functools.wraps？', '了解', R2`装饰器就是接收函数、返回新函数的函数，<code>@d</code> 等价于 <code>f = d(f)</code>，导入模块时就执行了。<code>wraps</code> 保留原函数的名字和文档。叠多个装饰器：靠近函数的先包，调用时最外层先进入。`,
R2`import functools
def log(f):
    @functools.wraps(f)
    def wrapper(*a, **k):
        print("调用", f.__name__)
        return f(*a, **k)
    return wrapper

@log
def add(x, y):
    return x + y
print(add(1, 2), add.__name__)`),
T('lambda 和 def？map / filter 和推导式怎么选？', '了解', R2`都是函数对象，lambda 只能写一个表达式。有现成函数时 <code>map(str, xs)</code> 清楚；又转换又筛选用推导式更直观。`),
]},
{ id: 't5', title: '迭代器和生成器', items: [
T('生成器为什么省内存？', '必会', R2`它一次只算出一个，暂停在 yield，要下一个才继续。不用先把全部结果装进列表。但如果函数里先把整个文件读进来，或最后又 <code>list()</code> 了，就没有省。`,
R2`import sys
def gen(n):
    for i in range(n):
        yield i * i
print(sys.getsizeof(list(range(100000))) > sys.getsizeof(gen(100000)))
print(sum(gen(5)))`),
T('生成器遍历一次后为什么就空了？', '必会', R2`生成器自己就是迭代器，走完就耗尽，不会回到开头。要再遍历就重新创建，或先存成列表。`,
R2`g = (x for x in range(3))
print(list(g))
print(list(g))`),
T('可迭代对象和迭代器的区别？', '了解', R2`可迭代对象（list、str）能给你一个迭代器；迭代器记着“读到哪了”，用 <code>next()</code> 取，没了抛 StopIteration。每次 <code>iter(list)</code> 是新游标，两个人共用同一个迭代器则会抢着读。`),
T('for 循环底层做了什么？', '了解', R2`先 <code>iter()</code> 拿迭代器，反复 <code>next()</code>，遇到 StopIteration 正常结束。<code>for...else</code> 的 else 在没有 break 时执行。`),
T('列表推导式和生成器表达式？yield from？', '了解', R2`列表推导式立即算完全部；生成器表达式用到才算。<code>yield from sub</code> 把 sub 里的元素逐个交出去，省掉手写循环，还会转发 send / throw。`),
]},
{ id: 't6', title: '面向对象', items: [
T('类属性放可变对象有什么问题？', '必会', R2`类上的列表被所有实例共享。每个实例要独立的就在 <code>__init__</code> 里写 <code>self.items = []</code>。给实例的同名属性赋值只是遮住类属性，改列表内容才会互相影响。`,
R2`class Bad:
    items = []
a, b = Bad(), Bad()
a.items.append(1)
print(b.items)

class Good:
    def __init__(self):
        self.items = []
c, d = Good(), Good()
c.items.append(1)
print(d.items)`),
T('__eq__ 和 __hash__ 要怎么搭配？', '了解', R2`相等的对象必须哈希相同。只重写 <code>__eq__</code> 不写 <code>__hash__</code>，Python 会把实例变成不可哈希。参与哈希的字段放进字典 / 集合后不要再改。`,
R2`class P:
    def __init__(self, n): self.n = n
    def __eq__(self, o): return self.n == o.n
try:
    {P(1)}
except TypeError as e:
    print("报错:", e)`),
T('实例方法、类方法、静态方法？', '了解', R2`实例方法收到 self；<code>@classmethod</code> 收到 cls，常用来做 <code>from_xxx</code> 构造入口，子类调用会造出子类；<code>@staticmethod</code> 什么都不自动收，只是放在类里的普通函数。`),
T('多继承的 MRO 和 super() 是什么？', '了解', R2`MRO 是方法查找顺序，可用 <code>Class.__mro__</code> 看。<code>super()</code> 的意思是“沿 MRO 找下一个”，不一定是直接父类。多继承要靠大家都调用 super() 才能协作。`,
R2`class A:
    def hi(self): print("A")
class B(A):
    def hi(self): print("B"); super().hi()
class C(A):
    def hi(self): print("C"); super().hi()
class D(B, C):
    pass
D().hi()
print([k.__name__ for k in D.__mro__])`),
T('@property 做什么？', '了解', R2`让方法看起来像属性，读写时可以插入检查逻辑。getter 里要读 <code>self._x</code> 而不是 <code>self.x</code>，否则无限递归。`),
T('__str__ 和 __repr__？怎么让对象支持 len()、遍历？', '了解', R2`<code>__str__</code> 给人看，<code>__repr__</code> 给调试看（没写 str 时 print 也用 repr）。实现 <code>__len__</code>、<code>__iter__</code>、<code>__getitem__</code> 等就接入内置操作，方法必须写在<b>类</b>上。`),
T('__new__ 和 __init__？', '了解', R2`<code>__new__</code> 造对象，<code>__init__</code> 初始化造好的对象，必须返回 None。普通类只写 init；继承 int、str 这类不可变类型想改值，才需要 new。`),
T('__slots__？_x、__x、__x__ 命名？', '加分', R2`slots 固定属性，省掉每个实例的字典，省内存但不能随意加属性。<code>_x</code> 只是“内部使用”的约定；<code>__x</code> 在类里会被改写成 <code>_类名__x</code> 防止子类重名，不是真私有；两头双下划线是 Python 特殊方法。`),
]},
{ id: 't7', title: '异常和上下文管理', items: [
T('try / except / else / finally 的执行顺序？', '必会', R2`没出错：try → else → finally。出错且被接住：try（到出错处）→ except → finally。没人接：finally 之后异常继续往外抛。成功后才做、又不想被这组 except 捕获的事放进 else；释放资源放 finally。`,
R2`def run(x):
    try:
        v = 10 // x
    except ZeroDivisionError:
        print("except")
    else:
        print("else", v)
    finally:
        print("finally")
run(2)
run(0)`),
T('try 和 finally 里都有 return，返回哪个？', '了解', R2`返回 finally 的。finally 里的 return 还会把正在传播的异常吞掉，所以别在 finally 里 return。`,
R2`def f():
    try:
        return 1
    finally:
        return 2
print(f())`),
T('raise、raise e、raise ... from e 有什么区别？', '了解', R2`裸 <code>raise</code>：原样重抛，保留回溯，记完日志还想往外传时用。<code>raise NewError() from e</code>：转换成更高层的错误，同时把原因挂上，排查有线索。`),
T('Exception 和 BaseException？为什么别乱 except？', '了解', R2`Exception 是普通错误；KeyboardInterrupt、SystemExit、asyncio.CancelledError 在 BaseException 下面。裸 <code>except:</code> 会把用户的 Ctrl-C 和任务取消也吞掉，还会掩盖真 bug。接住就要有明确的处理：重试、转换、给出失败结果。`),
T('with 是怎么工作的？怎么自己写一个？', '了解', R2`进入时调 <code>__enter__</code>，离开时（不管正常还是出错）调 <code>__exit__</code>；<code>__exit__</code> 返回真值才会吞掉异常。最省事的写法是 <code>@contextmanager</code> + 一个 yield，yield 前面是进入，后面（放 finally）是清理。`,
R2`from contextlib import contextmanager
@contextmanager
def tag(name):
    print("进入", name)
    try:
        yield name
    finally:
        print("退出", name)
with tag("a") as t:
    print("里面", t)`),
]},
{ id: 't8', title: '模块、类型和工程习惯', items: [
T('读大文件怎么不爆内存？', '必会', R2`直接 <code>for line in f</code> 一行行处理，别用 <code>read()</code> 或 <code>readlines()</code> 一次读完。单行特别大就 <code>read(size)</code> 分块。后面也别又把结果全存进列表，只留汇总。`),
T('json 的四个函数？', '必会', R2`带 s 的操作字符串：<code>dumps</code>（对象→文字）、<code>loads</code>（文字→对象）；不带 s 的操作文件：<code>dump</code>、<code>load</code>。JSON 里没有元组，往返后会变列表。解析成功只说明格式对，字段类型和范围要另外校验。`,
R2`import json
text = json.dumps({"a": (1, 2), "b": None})
print(text)
print(json.loads(text))`),
T('import 时发生了什么？重复 import 会再执行吗？', '了解', R2`第一次导入：找到模块、放进 <code>sys.modules</code>、执行顶层代码。再导入同一个名字直接用缓存，不再执行。所以模块顶层别写“启动服务、读大数据”，放进 <code>main()</code>。`),
T('if __name__ == "__main__" 为什么要写？', '了解', R2`直接运行文件时 <code>__name__</code> 是 <code>"__main__"</code>，被 import 时是模块名。这样同一个文件既能当库用，也能当脚本跑。`),
T('循环导入怎么回事？', '了解', R2`A 导 B，B 又导 A，B 拿到的是“还没执行完”的 A，读不到后面才定义的名字。解决：把共用的东西抽到第三个模块，或把 import 挪进函数里。`),
T('为什么要虚拟环境？', '了解', R2`不同项目依赖的库版本不同，装在一起会互相覆盖。虚拟环境各自一份；再用依赖清单加锁定文件，换台机器能装出一样的。<code>pip freeze</code> 只是当下快照。`),
T('类型注解会在运行时检查吗？Optional 是什么意思？', '了解', R2`不会。注解给人和静态检查器看。<code>Optional[T]</code> 就是 <code>T | None</code>，表示值可以是 None，不代表参数可以不传（那要给默认值）。`),
T('dict、TypedDict、dataclass、Pydantic 怎么选？', '了解', R2`都是“装数据”，区别在是否在运行时检查。内部可信数据用 dict / dataclass；<b>外部输入</b>（用户或 API 传来的）要在入口真的校验，用 Pydantic 这类。Stripe 的 Integration 题里读 JSON 就是这个场景。`),
T('functools.lru_cache 的原理和坑？', '必会', R2`按参数（必须可哈希）缓存结果，满了淘汰最久没用的。适合重复调用的纯函数。坑：缓存会留住参数里的大对象（包括方法里的 self）；返回的可变对象被调用者改了，后面命中的就是改过的；结果依赖时间或数据库就会过期，它没有过期时间。`,
R2`from functools import lru_cache
calls = 0
@lru_cache(maxsize=None)
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(30), calls)
print(fib.cache_info())`),
T('程序慢，怎么判断是算法、CPU 还是 I/O 问题？', '了解', R2`先用同样的输入稳定复现。输入变大耗时飙升 → 看算法复杂度；CPU 一直满 → 找计算热点；总耗时长但 CPU 低 → 在等网络、数据库、锁。用 <code>cProfile</code> 看函数耗时（<code>tottime</code> 是自己，<code>cumtime</code> 含下层）。改完用同样的负载复测。`),
T('.pyc、字节码、dis？', '加分', R2`CPython 先把源码编译成字节码再执行；<code>.pyc</code> 缓存编译结果，只让<b>导入更快</b>，不让运行更快。<code>dis.dis(f)</code> 可以看字节码，行为随版本变，用来解释现象，别拿来当性能结论。`),
]},
{ id: 't9', title: '并发、GIL、asyncio', items: [
T('进程、线程、协程的区别？', '了解', R2`进程：独立内存，隔离好、开销大。线程：同进程共享内存，要处理同步。协程：由事件循环调度，遇到等待就让出，开销小，但需要协作。并发是“交替推进”，并行才是“同时执行”。`),
T('CPU 密集和 I/O 密集怎么选？', '了解', R2`I/O 密集：同步库用线程池，有异步库用 asyncio。CPU 密集（纯 Python 计算）：进程池，但任务太小时传参和启动的开销会吃掉收益，先优化算法。混合负载就让异步负责等待、进程池负责计算。`),
T('GIL 是什么？有 GIL 就线程安全吗？', '了解', R2`GIL 让传统 CPython 里同一时刻只有一个线程在执行 Python 代码，等 I/O 时会让出，所以多线程能重叠网络等待，但不能让纯 Python 计算用满多核。它不保证你的业务步骤原子：<code>count += 1</code> 是读、算、写三步，两个线程可能都读到旧值。`,
R2`import threading
n = 0
lock = threading.Lock()
def work():
    global n
    for _ in range(10000):
        with lock:
            n += 1
ts = [threading.Thread(target=work) for _ in range(4)]
[t.start() for t in ts]
[t.join() for t in ts]
print(n)`),
T('Lock 和 RLock？什么情况死锁？', '了解', R2`Lock 同一线程不能重复拿，RLock 可以（记次数）。死锁是 A 拿着锁 X 等 Y、B 拿着 Y 等 X。办法：所有人按同一顺序拿锁，临界区尽量短，持锁时别等网络。`),
T('线程间怎么安全传任务？queue.Queue？', '了解', R2`<code>Queue</code> 内部已经加了锁：空了消费者等、满了生产者等。<code>put</code> 入队，<code>get</code> 取出，处理完调用 <code>task_done()</code>，<code>join()</code> 等的是“全部处理完”而不是“队列空”。`),
T('线程池 / 进程池和 Future？', '了解', R2`<code>submit</code> 立刻返回 Future，结果以后才有。<code>result()</code> 会等，出错会把异常重新抛出。等待超时不会杀掉正在跑的任务，<code>cancel()</code> 也只能取消还没开始的。进程池的参数和返回值要能被 pickle。`),
T('async def 调用时会立刻执行吗？await 一定会切换吗？', '了解', R2`不会，只得到协程对象，要 <code>await</code> 或 <code>create_task</code> 才会跑。<code>await</code> 遇到已经完成的结果就直接往下走，并不切换。一个循环里全是已完成的 await，照样会占着事件循环。`),
T('连续 await 两个，和先 create_task 两个有什么区别？', '了解', R2`连续 await 是前一个完成了才开始后一个，等待不重叠。先 <code>create_task</code> 两个，两个都进入调度，等待时间能重叠。一组相关任务用 <code>TaskGroup</code>（3.11+）管：一个失败就取消兄弟并等清理，退出时抛 ExceptionGroup；<code>gather</code> 默认只把第一个异常抛给你，其他任务继续跑。`),
T('async 函数里调 time.sleep 或同步请求会怎样？', '了解', R2`会卡住整个事件循环线程，同一循环里别的请求都得等。等待用 <code>await asyncio.sleep</code>，同步库用 <code>asyncio.to_thread</code>，重计算交给进程池。`),
T('怎么给调用加超时？取消是怎么生效的？', '了解', R2`<code>asyncio.timeout()</code>（3.11+）或 <code>wait_for</code>。到点后给任务发“取消”，任务在下一个 await 处收到 <code>CancelledError</code>，所以清理放 finally / with，捕获后清理完要重新抛出。同步阻塞的代码无法被及时取消；远程写操作超时后可能其实成功了，需要幂等。`),
T('Semaphore 和有界队列分别限制什么？', '了解', R2`Semaphore 限制<b>同时在做</b>的数量；有界队列限制<b>排队等着</b>的数量。预先创建十万个 Task 再用 Semaphore 限流，Task 对象照样占内存。大量输入用“有界队列 + 固定数量 worker”。并发上限和每秒请求数（QPS）是两回事，要分别控制。`),
T('contextvars 有什么用？', '了解', R2`并发请求里隔离“请求 ID、用户”这类上下文。比全局变量安全，也比线程局部变量更适合 asyncio（同线程里多个协程交替）。用 <code>set()</code> 拿 token，finally 里 <code>reset(token)</code>。绑定的可变对象仍然是共享的。`),
T('自由线程构建（无 GIL）还要加锁吗？', '加分', R2`要。去掉 GIL 后容器内部仍有保护，但“检查库存再扣减”这种多步业务逻辑不会因此变成一笔事务，还是需要业务锁或集中到一个执行者。`),
]},
{ id: 't10', title: '内存和垃圾回收', items: [
T('引用计数和循环引用？', '了解', R2`CPython 给每个对象记“有几个强引用”，降到 0 就释放。A、B 互相引用时计数降不到 0，需要循环 GC 去找“没人从外面能到达的环”。可达的环不会被回收。弱引用不增加计数。`),
T('分代 GC 解决什么问题？', '了解', R2`大多数对象很快就没用了，活下来的往往还会活很久。把新对象放在“年轻代”频繁小扫，老对象很少扫，减少反复检查长寿对象的成本。细节随 Python 版本变，别背具体阈值。`),
T('del 删的是对象吗？', '了解', R2`<code>del name</code> 只删名字绑定。对象有没有释放，要看还有没有别的引用（容器、闭包、后台任务）。文件、连接用 with 关闭，别指望 del 立刻析构。`,
R2`import weakref
class Box: pass
a = Box()
b = a
r = weakref.ref(a)
del a
print(r() is not None)
del b
print(r() is None)`),
T('有 GC 为什么还会内存泄漏？', '了解', R2`GC 只看“还能不能到达”，不管业务上还要不要。常见的是：全局缓存一直长、后台 Task 的记录没清、无界队列生产快过消费、长寿闭包抓着大对象。解决要找“谁还拿着它”，并给缓存和队列加上限。`),
T('GC 后进程内存为什么没降？', '了解', R2`对象释放了，分配器常把空闲内存留着下次复用；一个大块里只要还有一个活对象，整块就还不了；RSS 还包含线程栈、C 扩展的内存。判断泄漏要看稳定负载下<b>存活对象数是否持续增长</b>，不是看一次 RSS。`),
T('怎么用 tracemalloc 找内存增长？', '了解', R2`先 <code>start()</code>，预热后拍基线快照，重复固定量的请求后再拍一张，用 <code>compare_to</code> 看增量最大的位置。然后追查“谁一直持有”，分配的那行不一定是问题所在。`),
T('Python 里一个整数占多少内存？', '加分', R2`不止数值本身：对象头（类型、引用计数）加数值数据，大整数更大。列表放进去还有引用槽位。<code>sys.getsizeof</code> 只算对象自己，不递归。`),
]},
];

if (typeof module !== 'undefined') module.exports = { THEORY };
