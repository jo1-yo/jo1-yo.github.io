// 题目覆盖清单：网上 Stripe 面经里出现过的题名 → 本站哪一组里有
// 来源：FastPrep（题名目录，多数没有公开题面）、voprep（有题面）、PracHub、Blind、各面经文章。
// 格式：[题名, 出现的阶段, 本站题组 id 或 null, 备注]。
// “近似”＝题名对得上但题面没公开，我按题名写了同类题；“只覆盖前几问”＝后面的问没做。
(() => {
const C = [];
const add = (stage, grp, note, ...names) => names.forEach(n => C.push([n, stage, grp, note]));

// ── 有 / 近似
add('OA', 'vo-0', '近似：同类 Jupyter 负载均衡', 'Request Routing System');
add('OA', 'vo-0', '', 'WebSocket Load Balancer (Parts 1–5)', 'Load Balancing Jupyter Server Requests');
add('OA/电话', 'vo-b', '近似', 'Financial Account Ledger');
add('电话/Onsite', 'vo-b', '', 'Invoice / Payment Reconciliation');
add('电话', 'vo-0', '只覆盖前两问', 'Business Account KYC Verification (Parts 1–5)');
add('电话', 'vo-0', '', 'Validate Six-Column Business CSV Rows', 'Business Verification from CSV Records');
add('电话/Onsite', 'vo-a', '', 'Email Subscription Scheduler', 'Sending Subscription Notifications');
add('Onsite', 'vo-a', '近似', 'Schedule Invoice Emails and Delinquencies');
add('OA', 'vo-b', '', 'Split Tender (Parts 1–4)');
add('电话', 'vo-a', '', 'Shipping Cost Calculator (Parts 1–3)');
add('电话', 'vo-0', '只覆盖基础和 provider/国家费率', 'Transaction Fee Calculator (Parts 1–2)', 'CSV Transaction Fee Calculator');
add('电话', 'vo-0', '', 'Linked Merchants Within Two Hops', 'Merchant Matching (Parts 1–2)', 'Rank Linked Merchants by Weighted Shared Attributes', 'Find Merchants by Shared Attributes');
add('电话/Onsite', 'vo-c', '', 'Render a Task Tree from CSV Rows');
add('电话', 'vo-c', '近似', 'Build a Task and Subtask Hierarchy');
add('电话', 'vo-b', '', 'Merchant Payout Scheduler (Parts 1–3)');
add('电话/Onsite', 'vo-d', '', 'Parse Boolean Rule Expressions', 'Transaction Rule Expression Evaluator');
add('电话', 'vo-c', '', 'HTTP Accept-Language Matching (exact / prefix / wildcard)', 'HTTP Accept-Language with quality scores');
add('OA', 'vo-0', '', 'Merchant Fraud Risk Scoring', 'Merchant Fraud Score Simulation');
add('Onsite', 'vo-b', '', 'Account Balance Manager (Parts 1–3)');
add('电话', 'vo-a', '', 'Brazilian Receivables (register / transfer / partial contracts)', 'Receivables Aggregation');
add('电话', 'vo-c', '', 'Record Linkage (Parts 1 and 3)', 'Group Linked Merchant Records', 'Directly Linked Users', 'Fraud Ring Size', 'Risky Fraud Ring');
add('电话/Onsite', 'vo-0', '', 'Evaluate Ordered Action Rules', 'Fraud Rule Engine');
add('电话/Onsite', 'vo-a', '', 'Rule-Driven Transaction Fraud Detection', 'Authorization Requests and Fraud Rules');
add('OA', 'vo-d', '近似：卡号打码', 'Card Range Obfuscation (Parts 1–4)');
add('电话/Onsite', 'vo-c', '', 'Sliding-Window Rate Limiter', 'In-Memory Action Rate Limiter');
add('OA', 'vo-b', '', 'Track Invoice Lifecycle and Outstanding USD Balance');
add('电话', 'vo-b', '', 'Bank Account Balances (Parts 1–2)');
add('Onsite', 'vo-c', '', 'Weighted Server Load Balancer with TTL');
add('OA', 'vo-d', '近似：重试预算', 'Reliable LLM Call with Independent Retry Budgets');
add('电话', 'vo-c', '', 'Account Roles With Parent-User Inheritance', 'RBAC Role Resolver (two parts)', 'Build and Render an Organization Role Tree');
add('电话', 'vo-d', '', 'Validate CSV References and Field Dependencies');
add('电话/OA', 'vo-d', '', 'Validate Typed CSV Records', 'Validate Key-Value Records Against a Schema');
add('电话', 'vo-c', '', 'Generate Available Time Slots', 'Time Slot Generator from Weekly Working Hours');
add('Onsite', 'vo-b', '近似', 'Payment Ledger with Refunds and Date Queries', 'Merchant Ledger with Refunds and Fees');
add('OA', 'vo-b', '', 'Filter Transaction Logs and Calculate Reliability Metrics', 'Transaction Log → Per-User Balances', 'Find Accounts with Negative Converted Balances');
add('电话', 'vo-a', '', 'Cheapest Shipping Route with Carrier Details', 'Shipping Routes Through At Most One Intermediate Country', 'Sending Terminal Hardware');
add('电话', 'vo-c', '', 'Currency Conversion Through Exchange Paths');
add('Onsite', 'vo-c', '', 'Time-Travel Key-Value Map with Deletions');
add('OA', 'vo-b', '近似', 'Compute Platform Balance with Optional Destinations');
add('OA/电话', 'vo-d', '近似', 'Filter Strings and Extract Payment Details');
add('OA', 'vo-e', '近似', 'Conditional Group Aggregation', 'Process Card Transaction Records');
add('电话/Onsite', 'vo-a', '', 'Brace Expansion');
add('OA', 'vo-d', '', 'Verify a Webhook Signature', 'Idempotent Payment Handler / Request Replay', 'Retry with Exponential Backoff');
add('电话', 'vo-b', '', 'Currency Minor-Unit Conversion', 'Merge Overlapping Billing Periods');
add('电话', 'vo-c', '', 'Currency Arbitrage Detection', 'Cheapest Flights Within K Stops');
add('Onsite', 'vo-e', '', 'Bug Squash（找 bug：退款、KeyError、重复扣款、吞异常、浮点、角色继承）', 'Integration: Paginated API Sync', 'Integration: Nested JSON Statistics', 'Integration: JSON → Typed Objects');
add('面经', 'leetcode', '', 'LRU Cache', 'Sliding Window Counter（LC 362 Hit Counter）');

// ── 没有（只有题名，题面没公开，也没写同类题）
add('OA', null, '', 'Subscription and Usage-Based Billing Calculator', 'Deployment Window Scheduler', 'Asynchronous Event Processing', 'Incident Monitor', 'Chat Billing Calculation', 'For All Intents And Purposes (Parts 1–4)', 'Payment Partner Routing', 'Payment Approval and Partial Capture', 'Maximum Game Score with Fixed Forward Jumps', 'Count Valid Bitwise Pairs', 'Email Log Processing, Grouping, and Sorting', 'Capital Loans: withholding and direct repayment', 'Merchant Fraud Thresholds and Disputes', 'Parse and Filter Chargeback Disputes', 'Evolving Merchant Clusters and Persistent Pins', 'Build and Render an Organization Role Tree (OA 版)');
add('电话', null, '', 'Transaction Fee Calculator Part 3（商户/provider 减免）', 'Transaction Fee Calculator（渠道量级阶梯、量折扣）', 'Calculate Server Shutdown Penalty', 'Find the Best Server Shutdown Time', 'Extract Server Logs and Find Their Best Shutdown Times', 'Toy Database: select a row by ordered keys', 'Database Rows: minimum by key', 'Project and Filter Structured Records', 'URL / Path Segment Compression (Parts 1–3)', 'Factory Cost (Parts 1–2)', 'Parse and Expand Supported Card Identifiers', 'Parse and Enrich Imported Card Data', 'Select Compatible Card Applications', 'Resolve Visible User Features', 'Mutual Wishlist Rankings', 'Merchant Payout Reserve Calculator', 'Portfolio Valuation', 'Monthly Calendar with Custom Week Start', 'Incremental String Qualification with Split and Merge', 'Transaction Logs: trigger / resolve alerts', 'Validate Timestamped Message Records', 'Filter Contacts by Email Domain', 'Transaction Fraud Report (Parts 1–4)', 'Calculate a Discount', 'Indexed API Field Pattern Queries', 'Indexed Proximity Search', 'Decompose an HTTP URL into Components', 'Allocate and Reuse Server Names by Type', 'Brazilian Receivables Part 3（跨合同转让）', 'Merge and Filter Prioritized Configurations');
add('Onsite', null, '', 'BitFont (Parts 1–3, kerning)', 'Rebalance Bank Accounts to a Minimum Balance', 'Order Manager with Partial Cancellations and Indexed Queries', 'Account Scheduler: availability and acquire', 'Worker Assignment (skills and account affinity)', 'Worker Task Assignment', 'Process List of Commands');
add('面经', null, '', 'Numeronym 验证', '回文：同时是 10 进制和 k 进制回文的前 n 个数', 'Record deduplication / contact matching');

globalThis.COVERAGE = C;
})();
