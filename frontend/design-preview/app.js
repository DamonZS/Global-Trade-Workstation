const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const customers = [
  ["NW", "NordWerk GmbH", "工业自动化", "德国", "高意向", "success", "Martin Keller", "€186,000", "今天 09:42", "DZ"],
  ["AP", "Asteron Precision", "精密零部件", "美国", "跟进中", "info", "Olivia Brooks", "$94,500", "昨天 16:20", "CL"],
  ["SM", "Sakura Motion Co.", "伺服系统", "日本", "待确认", "warning", "佐藤健一", "$72,800", "7 月 24 日", "DZ"],
  ["VT", "Vectora Teknik A.Ş.", "工业控制", "土耳其", "新客户", "", "Emre Kaya", "$48,300", "7 月 23 日", "WY"],
  ["NC", "Nortech Components", "电子元器件", "墨西哥", "风险", "danger", "Ana Ruiz", "$61,200", "7 月 21 日", "CL"],
  ["BA", "Bright Axis Ltd.", "传感器", "英国", "跟进中", "info", "George Hall", "£39,600", "7 月 20 日", "DZ"],
  ["KM", "Kinetic Mechatronics", "机电设备", "新加坡", "高意向", "success", "Tan Wei Ming", "$128,000", "7 月 18 日", "WY"],
  ["FI", "Fjord Industrial AS", "工业设备", "挪威", "待确认", "warning", "Erik Solberg", "€52,900", "7 月 17 日", "DZ"],
  ["RS", "Riviera Systems SAS", "自动化产线", "法国", "跟进中", "info", "Louis Martin", "€87,400", "7 月 16 日", "CL"],
  ["AU", "Alpine Units AG", "驱动系统", "瑞士", "新客户", "", "Lena Frei", "CHF 66,000", "7 月 15 日", "DZ"]
];

const dashboardView = `
  <div class="page-head"><div><span class="eyebrow">TODAY · 2026.07.26</span><h1>今日作战台</h1><p>优先处理高价值机会与临期任务，Agent 已整理今天的关键行动。</p></div><div class="page-actions"><button class="button secondary" data-view="prospecting">⌕ 开始搜客</button><button class="button primary" data-action="toast">查看今日计划</button></div></div>
  <section class="metric-strip">
    <div class="metric"><span>本月成交额</span><strong data-count="286400">$286,400</strong><small><b>↑ 18.6%</b> 较上月</small></div>
    <div class="metric"><span>加权商机金额</span><strong>$742,800</strong><small>32 个活跃商机</small></div>
    <div class="metric"><span>今日待跟进</span><strong>18</strong><small><b class="warn">5 项已临期</b></small></div>
    <div class="metric"><span>Agent 今日产出</span><strong>46</strong><small><b>节省约 6.2 小时</b></small></div>
  </section>
  <div class="dashboard-grid">
    <section class="panel"><header class="panel-head"><h2>今日优先行动</h2><button class="panel-link">查看全部</button></header><div class="priority-list">
      <div class="priority-item"><span class="priority-rank">01</span><div><b>跟进 NordWerk 报价</b><span>客户已重复阅读报价 3 次</span></div><time>15:00</time></div>
      <div class="priority-item"><span class="priority-rank">02</span><div><b>确认 Sakura 样品规格</b><span>等待技术参数确认</span></div><time>17:30</time></div>
      <div class="priority-item"><span class="priority-rank">03</span><div><b>审核本周搜客名单</b><span>Agent 新增 128 条候选</span></div><time>今天</time></div>
      <div class="priority-item"><span class="priority-rank">04</span><div><b>推进 Kinetic 合同</b><span>法务条款已完成初审</span></div><time>明天</time></div>
    </div></section>
    <section class="panel pipeline-panel"><header class="panel-head"><h2>销售管道概览</h2><span>本季度 · USD</span></header><div class="pipeline-body"><div class="pipeline-value"><strong>$1,284,600</strong><span>↑ 12.4% 季度环比</span></div><div class="pipeline-chart"><div class="chart-fill"></div><div class="chart-line"></div></div><div class="pipeline-stages"><div class="stage"><span>初步接触</span><b>$420K</b></div><div class="stage"><span>需求确认</span><b>$356K</b></div><div class="stage"><span>报价谈判</span><b>$322K</b></div><div class="stage"><span>待签约</span><b>$186K</b></div></div></div></section>
    <section class="panel"><header class="panel-head"><h2>AI Agent 动态</h2><span><i class="status-dot online"></i> 3 个运行中</span></header><div class="agent-feed">
      <div class="agent-event"><span class="agent-pulse">✦</span><div><b>客户研究 Agent</b><span>完成 NordWerk 采购信号更新</span><time>1 MIN AGO</time></div></div>
      <div class="agent-event"><span class="agent-pulse">✦</span><div><b>搜客 Agent</b><span>正在清洗德国工业自动化名单</span><time>RUNNING · 68%</time></div></div>
      <div class="agent-event"><span class="agent-pulse">✦</span><div><b>跟进助手</b><span>生成 8 封个性化跟进草稿</span><time>12 MIN AGO</time></div></div>
      <div class="agent-event"><span class="agent-pulse">✦</span><div><b>风险监控 Agent</b><span>识别 2 个需要关注的商机</span><time>26 MIN AGO</time></div></div>
    </div></section>
    <section class="panel risk-band"><div class="risk-title"><h2>需要关注</h2><p>基于互动频率、任务时效与商机变化</p></div><div class="risk-item"><span class="badge warning">临期</span><div><b>Nortech Components</b><span>14 天未产生有效互动</span></div><b class="risk-value">$61.2K</b></div><div class="risk-item"><span class="badge danger">下降</span><div><b>Atlas Robotics</b><span>成交概率下降 18%</span></div><b class="risk-value">$84.0K</b></div><div class="risk-item"><span class="badge warning">停滞</span><div><b>Riviera Systems</b><span>报价阶段停留 21 天</span></div><b class="risk-value">€87.4K</b></div></section>
  </div>`;

const customerRows = customers.map((c, i) => `<tr data-customer="${i}" class="${i === 0 ? "selected" : ""}"><td><input type="checkbox" aria-label="选择 ${c[1]}"></td><td><div class="company-cell"><span class="company-logo">${c[0]}</span><div><b>${c[1]}</b><span>${c[2]}</span></div></div></td><td>${c[3]}</td><td><span class="badge ${c[5]}">${c[4]}</span></td><td>${c[6]}</td><td class="mono">${c[7]}</td><td>${c[8]}</td><td><span class="owner"><span class="avatar">${c[9]}</span>${c[9] === "DZ" ? "Damon" : c[9] === "CL" ? "Celine" : "Wendy"}</span></td><td>⋯</td></tr>`).join("");
const customersView = `
  <div class="page-head"><div><span class="eyebrow">CRM · CUSTOMER 360</span><h1>客户管理</h1><p>统一查看客户状态、联系人、商机价值与最近互动。</p></div><div class="page-actions"><button class="button secondary">⇩ 导出</button><button class="button primary" data-action="toast">＋ 新增客户</button></div></div>
  <div class="filter-bar"><label class="filter-search"><span>⌕</span><input id="customerSearch" placeholder="搜索客户、联系人、国家、产品"></label><div class="segmented"><button class="active">全部</button><button>高意向</button><button>待跟进</button><button>风险</button></div><select class="filter-select"><option>全部负责人</option><option>Damon</option><option>Celine</option></select><span class="filter-spacer"></span><span class="result-count">已筛选 <b>128</b> / 全部 642</span><button class="button secondary" id="advancedToggle">⚙ 高级筛选</button><div class="advanced-filters" id="advancedFilters"><label class="filter-field"><span>国家 / 地区</span><select><option>全部市场</option><option>欧洲</option><option>北美</option></select></label><label class="filter-field"><span>客户来源</span><select><option>全部来源</option><option>智能搜客</option><option>展会</option></select></label><label class="filter-field"><span>最近互动</span><select><option>不限时间</option><option>7 天内</option><option>30 天内</option></select></label><label class="filter-field"><span>预计金额下限</span><input placeholder="$ 0"></label></div></div>
  <div class="active-filters"><span class="filter-chip">欧洲市场 <button type="button">×</button></span><span class="filter-chip">近 30 天互动 <button type="button">×</button></span><button class="clear-filters" type="button">清空筛选</button></div>
  <section class="panel table-panel"><div class="data-table-wrap"><table><thead><tr><th><input type="checkbox" aria-label="全选"></th><th>客户 / 行业</th><th>国家</th><th>状态</th><th>关键联系人</th><th>预计价值</th><th>最近互动</th><th>负责人</th><th></th></tr></thead><tbody id="customerTable">${customerRows}</tbody></table></div><footer class="table-footer"><span>显示 1–10，共 128 条</span><div class="pagination"><button>‹</button><button class="active">1</button><button>2</button><button>3</button><button>›</button></div></footer></section>`;

const prospectingView = `
  <div class="page-head"><div><span class="eyebrow">PROSPECTING · MULTI-SOURCE</span><h1>智能搜客</h1><p>组合多源数据发现目标客户，自动去重、清洗与意向评分。</p></div><div class="page-actions"><button class="button secondary">历史任务</button><button class="button primary" id="runProspecting">▶ 启动搜客任务</button></div></div>
  <section class="metric-strip"><div class="metric"><span>今日候选</span><strong>1,284</strong><small>来自 6 个数据源</small></div><div class="metric"><span>净新增</span><strong>326</strong><small><b>去重后 +25.4%</b></small></div><div class="metric"><span>平均完整度</span><strong>86%</strong><small>联系人可用率 72%</small></div><div class="metric"><span>高意向线索</span><strong>48</strong><small><b>建议优先审核</b></small></div></section>
  <div class="prospect-layout"><section class="panel search-brief"><header class="panel-head brief-head"><h2>目标市场简报</h2><span>保存为常用搜索</span></header><div class="brief-grid"><label class="brief-field"><span>目标产品 / 关键词</span><input value="industrial servo drive"></label><label class="brief-field"><span>目标市场</span><select><option>德国、奥地利、瑞士</option></select></label><label class="brief-field"><span>企业规模</span><select><option>50–500 人</option></select></label></div><div class="source-grid"><label class="source-card active"><input type="checkbox" checked><b>企业官网</b><span>实时搜索 · 高相关性</span></label><label class="source-card active"><input type="checkbox" checked><b>海关数据</b><span>采购信号 · 近 12 月</span></label><label class="source-card active"><input type="checkbox" checked><b>商业名录</b><span>企业基础信息</span></label><label class="source-card"><input type="checkbox"><b>展会名单</b><span>需上传名单文件</span></label></div></section><aside class="panel prospect-summary"><span class="eyebrow">ESTIMATED RESULT</span><h2 class="summary-title">本次搜索预估</h2><div class="summary-score"><strong>420–580</strong><span>候选企业</span></div><div class="summary-list"><div><span>预计净新增</span><b>148–210</b></div><div><span>预计数据完整度</span><b>82%</b></div><div><span>预计耗时</span><b>8–12 min</b></div><div><span>数据源额度</span><b>充足</b></div></div></aside>
  <section class="panel run-panel"><header class="panel-head"><h2>最近一次执行 · 德语区工业自动化</h2><span class="badge ai">运行中 · 68%</span></header><div class="run-steps"><div class="run-step complete"><i>✓</i><div><b>检索候选</b><span>1,482 条</span></div></div><div class="run-step complete"><i>✓</i><div><b>合并去重</b><span>剔除 398 条</span></div></div><div class="run-step complete"><i>✓</i><div><b>企业清洗</b><span>1,084 条</span></div></div><div class="run-step running"><i>4</i><div><b>联系人补全</b><span>736 / 1,084</span></div></div><div class="run-step"><i>5</i><div><b>意向评分</b><span>等待中</span></div></div></div><div class="run-log"><i></i><span>正在验证采购负责人邮箱 · nordwerk.example · 批次 24/37</span></div></section></div>`;

const agentsView = `
  <div class="page-head"><div><span class="eyebrow">AI OPERATIONS · AUDITABLE</span><h1>AI Agent / Skills</h1><p>观察 Agent 执行过程、数据证据与可调用技能。</p></div><div class="page-actions"><button class="button secondary">运行记录</button><button class="button primary" data-action="toast">＋ 新建任务</button></div></div>
  <section class="panel agent-layout"><aside class="agent-list"><div class="agent-list-head"><label class="filter-search"><span>⌕</span><input placeholder="搜索任务或会话"></label></div><div class="agent-list-body"><button class="task-card active"><header><b>德国市场客户研究</b><span class="badge ai">运行中</span></header><p>分析新增候选并输出高价值名单</p><small>2 MIN AGO · 68%</small></button><button class="task-card"><header><b>NordWerk 跟进策略</b><span class="badge success">已完成</span></header><p>基于互动记录生成下一步建议</p><small>18 MIN AGO</small></button><button class="task-card"><header><b>本周商机风险扫描</b><span class="badge warning">待审核</span></header><p>识别停滞与概率下降商机</p><small>1 HOUR AGO</small></button><button class="task-card"><header><b>海关数据清洗</b><span class="badge">排队中</span></header><p>合并进口批次与企业主体</p><small>QUEUED</small></button></div></aside>
  <div class="agent-work"><header class="agent-work-head"><div><h2>德国市场客户研究</h2><p>任务 ID AG-20260726-0842 · 由 Damon 创建</p></div><span class="agent-status"><i></i>Agent 正在执行</span></header><div class="execution-flow"><div class="execution-node complete"><span class="execution-icon">✓</span><div class="execution-content"><h3>理解目标与约束</h3><p>目标行业：工业自动化；地区：DACH；规模：50–500 人。</p></div></div><div class="execution-node complete"><span class="execution-icon">✓</span><div class="execution-content"><h3>调用「多源企业检索」技能</h3><p>从企业官网、海关数据与商业名录合并 1,482 条候选。</p><div class="evidence">tool.search_companies · sources=[web, customs, registry] · result=1482</div></div></div><div class="execution-node complete"><span class="execution-icon">✓</span><div class="execution-content"><h3>实体去重与数据清洗</h3><p>按域名、企业注册名称和地址聚类，保留 1,084 个唯一主体。</p><div class="evidence">skill.entity_resolution · confidence≥0.86 · merged=398</div></div></div><div class="execution-node running"><span class="execution-icon">✦</span><div class="execution-content"><h3>联系人补全与可信度验证</h3><p>正在定位采购、工程和企业管理角色，并交叉验证公开联系方式。</p><div class="evidence">processing batch 24/37 · verified=736 · rejected=91</div></div></div><div class="execution-node"><span class="execution-icon">5</span><div class="execution-content"><h3>意向评分与结果摘要</h3><p>等待上一步完成。</p></div></div></div><form class="agent-composer"><input placeholder="补充要求，或要求 Agent 解释某一步…"><button class="button primary" type="submit">发送</button></form></div>
  <aside class="skill-panel"><header class="skill-head"><h2>可用 Skills · 12</h2><button class="icon-button" title="管理技能">⚙</button></header><div class="skill-list"><div class="skill-card active"><header><h3>多源企业检索</h3><span class="badge ai">调用中</span></header><p>按市场条件组合多个可信来源检索企业。</p><div class="skill-tags"><span>search</span><span>customs</span><span>registry</span></div></div><div class="skill-card"><header><h3>实体去重</h3><span class="badge success">可用</span></header><p>识别跨来源的同一企业与关联主体。</p><div class="skill-tags"><span>matching</span><span>domain</span></div></div><div class="skill-card"><header><h3>联系人补全</h3><span class="badge success">可用</span></header><p>发现决策角色并验证公开联系信息。</p><div class="skill-tags"><span>contact</span><span>verify</span></div></div><div class="skill-card"><header><h3>商机风险分析</h3><span class="badge success">可用</span></header><p>结合时效、互动与阶段变化识别风险。</p><div class="skill-tags"><span>pipeline</span><span>risk</span></div></div></div></aside></section>`;

const views = { dashboard: dashboardView, customers: customersView, prospecting: prospectingView, agents: agentsView };
const pageRoot = $("#pageRoot");

function toast(title = "操作已完成", message = "设计稿交互反馈已触发。") {
  const item = document.createElement("div");
  item.className = "toast";
  item.innerHTML = `<span class="badge success">✓</span><div><b>${title}</b><span>${message}</span></div><button type="button">×</button>`;
  $("#toastRegion").append(item);
  $("button", item).onclick = () => item.remove();
  setTimeout(() => item.remove(), 3600);
}

function openDrawer() {
  $("#customerDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("open");
  $("#customerDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  $("#customerDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.remove("open");
  $("#customerDrawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function bindPage() {
  $$('[data-view]', pageRoot).forEach(el => el.onclick = () => renderView(el.dataset.view));
  $$('[data-action="toast"]', pageRoot).forEach(el => el.onclick = () => toast());
  $$(".segmented button", pageRoot).forEach(el => el.onclick = () => { $$(".segmented button", pageRoot).forEach(b => b.classList.remove("active")); el.classList.add("active"); });
  $("#advancedToggle")?.addEventListener("click", () => $("#advancedFilters").classList.toggle("open"));
  $$(".filter-chip button", pageRoot).forEach(el => el.onclick = () => el.parentElement.remove());
  $(".clear-filters", pageRoot)?.addEventListener("click", () => $$(".filter-chip", pageRoot).forEach(el => el.remove()));
  $$("#customerTable tr", pageRoot).forEach(row => row.onclick = event => { if (event.target.matches("input")) return; $$("#customerTable tr", pageRoot).forEach(r => r.classList.remove("selected")); row.classList.add("selected"); openDrawer(); });
  $("#customerSearch")?.addEventListener("input", event => { const q = event.target.value.trim().toLowerCase(); $$("#customerTable tr", pageRoot).forEach((row, i) => row.hidden = !customers[i].join(" ").toLowerCase().includes(q)); });
  $("#runProspecting")?.addEventListener("click", event => { event.currentTarget.textContent = "运行中 · 68%"; toast("搜客任务已启动", "Agent 正在合并并清洗多源候选。"); });
  $(".agent-composer", pageRoot)?.addEventListener("submit", event => { event.preventDefault(); toast("补充要求已发送", "Agent 将在当前执行上下文中处理。"); event.target.reset(); });
}

function renderView(name) {
  if (!views[name]) return;
  pageRoot.innerHTML = views[name];
  $$(".nav-item[data-view]").forEach(el => el.classList.toggle("active", el.dataset.view === name));
  history.replaceState(null, "", `#${name}`);
  bindPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").classList.remove("open");
}

$("#loginForm").addEventListener("submit", event => {
  event.preventDefault();
  $("#loginView").classList.add("is-hidden");
  $("#appShell").classList.remove("is-hidden");
  renderView(location.hash.slice(1) || "dashboard");
  toast("欢迎回来", "今日重点行动已为你准备好。");
});
$(".field-action").onclick = event => { const input = $("#password"); input.type = input.type === "password" ? "text" : "password"; event.currentTarget.textContent = input.type === "password" ? "◉" : "○"; };
$(".ribbon-close").onclick = () => $(".prototype-ribbon").remove();
$$('[data-view]', $("#sidebar")).forEach(el => el.addEventListener("click", event => { if (!views[el.dataset.view]) return; event.preventDefault(); renderView(el.dataset.view); }));
$("#openSidebar").onclick = () => { $("#sidebar").classList.add("open"); $("#sidebarBackdrop").classList.add("open"); };
$("#closeSidebar").onclick = $("#sidebarBackdrop").onclick = () => { $("#sidebar").classList.remove("open"); $("#sidebarBackdrop").classList.remove("open"); };
$("#closeDrawer").onclick = $("#drawerBackdrop").onclick = closeDrawer;
$("#quickCreate").onclick = () => toast("快速新建", "这里将打开统一新建菜单。");
document.addEventListener("keydown", event => { if (event.key === "Escape") closeDrawer(); if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#globalSearch")?.focus(); } });

// Review links can open a specific artboard without passing through the login form.
const reviewView = new URLSearchParams(location.search).get("view");
if (reviewView && views[reviewView]) {
  $("#loginView").classList.add("is-hidden");
  $("#appShell").classList.remove("is-hidden");
  renderView(reviewView);
}
