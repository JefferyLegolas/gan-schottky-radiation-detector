(() => {
  const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
  const siteRoutes = {
    hub: isLocal ? "../jefferylegolas.github.io/index.html" : "https://jefferylegolas.github.io/",
    services: isLocal ? "../jefferylegolas.github.io/index.html#services" : "https://jefferylegolas.github.io/#services",
    battery: isLocal ? "../lithium-battery-thesis/index.html" : "https://jefferylegolas.github.io/lithium-battery-thesis/",
  };
  document.querySelectorAll("[data-site-link]").forEach((el) => {
    const k = el.getAttribute("data-site-link");
    if (siteRoutes[k]) el.setAttribute("href", siteRoutes[k]);
  });

  // =========================================================================
  // 1. EXACT MEASURED THESIS DATA (Tables 2, 3, 4 & Chapter 8)
  // =========================================================================
  const q = 1.602176634e-19;
  const kB = 1.380649e-23;
  const eps0 = 8.854187817e-14; // F/cm
  const A_AREA = 0.000113; // cm^2 (r = 0.006 cm)
  const A_STAR_GAN = 26.4; // A cm^-2 K^-2

  const tableData = [
    { T: 300, phiW: 0.7497, nW: 1.003, phiN: 0.4893, nN: 1.010, ronW: 5.45, ronN: 2.55 },
    { T: 325, phiW: 0.7172, nW: 1.024, phiN: 0.4532, nN: 1.021, ronW: 5.18, ronN: 2.44 },
    { T: 350, phiW: 0.7096, nW: 1.018, phiN: 0.4437, nN: 1.009, ronW: 4.95, ronN: 2.34 },
    { T: 375, phiW: 0.7044, nW: 1.023, phiN: 0.4359, nN: 1.033, ronW: 4.74, ronN: 2.25 },
    { T: 400, phiW: 0.6899, nW: 1.018, phiN: 0.4276, nN: 1.007, ronW: 4.58, ronN: 2.18 },
    { T: 425, phiW: 0.6796, nW: 1.020, phiN: 0.4206, nN: 1.030, ronW: 4.45, ronN: 2.12 },
    { T: 450, phiW: 0.6749, nW: 1.026, phiN: 0.4157, nN: 1.024, ronW: 4.35, ronN: 2.08 },
    { T: 475, phiW: 0.6624, nW: 1.017, phiN: 0.4086, nN: 1.016, ronW: 4.28, ronN: 2.05 },
    { T: 500, phiW: 0.6605, nW: 1.018, phiN: 0.3979, nN: 1.019, ronW: 4.22, ronN: 2.02 },
  ];

  // Populate HTML Table 2 & 3
  document.getElementById("table23Body").innerHTML = tableData.map((r) => `
    <tr>
      <td class="mono">${r.T} K</td>
      <td class="mono accent-sky">${r.phiW.toFixed(4)}</td>
      <td class="mono">${r.nW.toFixed(3)}</td>
      <td class="mono" style="color:#e5a93b">${r.phiN.toFixed(4)}</td>
      <td class="mono">${r.nN.toFixed(3)}</td>
    </tr>
  `).join("");

  // Physics model matching Thesis Chapter 8 (Thermionic emission + series resistance Rs)
  function solveForwardJ(V, T, phiB, n, rsOhmCm2) {
    // J_s = A* T^2 exp(-q PhiB / kT)
    const Vt = (kB * T) / q;
    const Js = A_STAR_GAN * T * T * Math.exp(-phiB / Vt);
    // Solve J = Js * (exp((V - J*Rs)/(n*Vt)) - 1) via damped Newton/bisection
    let lo = 0, hi = Math.max(1e-9, V / Math.max(1e-5, rsOhmCm2));
    for (let iter = 0; iter < 42; iter++) {
      const mid = 0.5 * (lo + hi);
      const vEff = V - mid * rsOhmCm2;
      const rhs = Js * (Math.exp(Math.min(45, vEff / (n * Vt))) - 1);
      if (rhs > mid) lo = mid; else hi = mid;
    }
    return Math.max(1e-7, 0.5 * (lo + hi));
  }

  // =========================================================================
  // 2. BILINGUAL I18N
  // =========================================================================
  const i18n = {
    zh: {
      backHub: "← 总主页",
      brandSub: "GaN 功率器件与辐射探测器表征平台",
      navWork: "300–500K 交互表征",
      navArch: "工艺与结构剖面",
      navData: "实测数据与方程",
      navTool: "I-V / C-V 提取器",
      navPdf: "论文 PDF ↗",
      heroEyebrow: "英国利物浦大学 · 电子与电气工程系本科毕业研究（2025）",
      heroTitle: '航天用准垂直 <span class="accent-sky">GaN 肖特基器件</span>：300–500 K 电学权衡与变程跃迁（VRH）交互分析平台',
      heroLead: "围绕空间辐射探测与高温高压工况需求，基于 Keysight B1500A 实测数据系统对比有/无 <code>SiO₂</code> 钝化层的准垂直 GaN-on-Si 肖特基二极管（<code>A = 1.13×10⁻⁴ cm²</code>）。量化势垒提升（+66%）与导通电阻翻倍的工程权衡，证实反向漏电由变程跃迁（VRH）主导，并内置浏览器端 I-V / C-V 参数自动提取工具。",
      metaAuthorL: "作者：",
      metaSupL: "导师：",
      metaDevL: "器件：",
      ctaWork: "探索 300–500 K 交互扫频台 ↓",
      ctaTool: "使用免费 I-V / C-V 参数提取器",
      ctaPdf: "下载完整 68 页报告 PDF ↗",
      bndTag: "STUDY BOUNDARY · 实验与结论边界",
      bnd1T: "已验证内容（辐照前基线）",
      bnd1D: "基于真实器件 B1500A 数据完成 300–500 K 正向 I–V/J–V、常温 C–V 及 425–500 K 反向漏电分析，所有理想因子均处于 <code>1.003–1.033</code> 极优区间。",
      bnd2T: "尚未覆盖的下一步验证",
      bnd2D: "本研究为辐照前电学基线建模与软件分析（未执行实装质子/中子/α粒子束流辐照测试），未来需在模拟空间辐照环境下复测势垒漂移与 VRH 演变。",
      bnd3T: "噪声与样本量说明",
      bnd3D: "低于 0.4 V 与 300 K 低电流区受设备灵敏度噪声影响；反向 VRH 选取信噪比稳定的 425–500 K 区间提取局域态密度。",
      k1L: "开启电压 Von (@ 100 A/cm²)",
      k2L: "比导通电阻 Ron (500 K, 1.0 V)",
      k3L: "肖特基势垒高度 ΦB (500 K)",
      k4L: "漂移层施主浓度 ND (C–V)",
      wbTitle: "300–500 K 温度扫频与 SiO₂ 钝化权衡交互台",
      wbDesc: "全部重绘自论文第 8 章实测数据（告别模糊 PDF 截图），支持拖动温度滑块、切换钝化对比模式，并在正向 J–V、比导通电阻、势垒温度依赖、C–V 与反向 VRH 视图间实时切换。",
      lblTemp: "当前温度 T",
      devBoth: "双器件叠加对比",
      chkLog: "对数纵轴 (Log J)",
      mPhi: "势垒 ΦB",
      mN: "理想因子 n",
      vrhSummaryTitle: "反向 VRH 输运核心结论（425–500 K）",
      vrhSummaryDesc: "反向电流密度满足 <code>ln(J) ∝ T⁻¹·²⁵</code> 与强电场依赖，证实深能级缺陷辅助的<strong>变程跃迁（Variable Range Hopping）</strong>为反向主导漏电机理；随反偏从 -2.5 V 增至 -10 V，特征温度 T₀ 由 <code>3.23×10⁹ K</code> 降至 <code>1.67×10⁹ K</code>，激活局域态密度增至 <code>1.25×10¹⁷ cm⁻³·eV⁻¹</code>。",
      archTitle: "准垂直 GaN SBD 六步微纳制备工艺与结构交互演示",
      archDesc: "点击下方制备步骤，逐步查看从外延初始叠层到干法台面刻蚀、电极金属化与 SiO₂ 表面钝化的剖面结构演变（重构自论文图 6.1 与图 6.2）。",
      fs1: "1. 外延基片",
      fs2: "2. 光刻胶掩膜",
      fs3: "3. 氟气刻蚀 SiO₂",
      fs4: "4. 氯气台面刻蚀",
      fs5: "5. HCl 表面清洗",
      fs6: "6. 电极 + SiO₂ 钝化",
      archCompTitle: "为什么选择准垂直（Quasi-Vertical）架构？",
      acLatT: "Lateral 横向",
      acVerT: "Vertical 全垂直",
      acQverT: "Quasi-Vertical 准垂直",
      acLat: "兼容 Si 衬底、2DEG 迁移率高，但芯片面积大、散热较弱。",
      acVer: "双面散热、耐压最高，但体单晶 GaN 衬底昂贵、位错密度控制难。",
      acQver: "兼顾 Si 衬底低成本与深层电流分布，显著降低导通电阻并具备 CMOS 集成潜力。",
      dataTitle: "完整实测参数表与核心半导体物理方程",
      tb23Title: "表 2 & 表 3：300–500 K 肖特基势垒高度与理想因子对比",
      tb4Title: "表 4：反向偏压 VRH 特征温度 T₀ 与局域态密度 N",
      eqTitle: "论文核心提取方程（Eq. 7.2 – 7.15）",
      extTitle: "B1500A 肖特基二极管 I–V / C–V 参数自动提取器",
      extDesc: "直接将论文第 7 章的公式做成浏览器零安装拟合工具。支持粘贴或拖拽你的 I–V（V, I）或 C–V（V, C）测试 CSV，自由选择 GaN / SiC / Si 常数预设并微调线性拟合区间，实时输出 ΦB、n、Is、Ron、ND 与回归 R²。",
      extPrivacy: "🔒 100% 本地浏览器计算 · 零数据上传",
      emIv: "正向 I–V 提取（ΦB, n, Ron）",
      emCv: "反向 C–V 提取（ND, Vbi）",
      btnDemoExt: "载入 GaN 论文演示数据",
      btnUpExt: "上传 CSV 文件",
      btnExpExt: "导出参数 JSON",
      epMat: "半导体材料预设",
      epArea: "器件有效面积 A (cm²)",
      epTemp: "测试温度 T (K)",
      epVmin: "线性拟合起点 V_min (V)",
      epVmax: "线性拟合终点 V_max (V)",
      sbTitle: "需要将 B1500A / 晶圆级多温区测试数据做成全自动批处理脚本与论文出图管线？",
      sbDesc: "提供 Python / MATLAB / Origin 自动化分析脚本与交互式器件展示页面定制服务。",
      sbBtn: "查看定制服务与联系 →",
      footerNote: "University of Liverpool BEng CS & EE · UCL MSc Electrochemical Propulsion · 欢迎功率半导体、测试验证与工程工具合作。",
      flHub: "总主页",
      flBat: "锂电池热安全实验室",
    },
    en: {
      backHub: "← Portfolio Hub",
      brandSub: "GaN Power & Detector Characterization Lab",
      navWork: "300–500K Plots",
      navArch: "Process & Stack",
      navData: "Tables & Models",
      navTool: "I–V / C–V Extractor",
      navPdf: "Report PDF ↗",
      heroEyebrow: "University of Liverpool · Dept. of Electrical Engineering & Electronics (BEng 2025)",
      heroTitle: 'Space-Grade Quasi-Vertical <span class="accent-sky">GaN Schottky Diodes</span>: 300–500 K Electrical Trade-Off &amp; VRH Workbench',
      heroLead: "Systematic electrical evaluation of quasi-vertical GaN-on-Si SBDs (<code>A = 1.13×10⁻⁴ cm²</code>) with and without <code>SiO₂</code> passivation using B1500A datasets. Quantifies the +66% barrier height gain vs. 2.09× on-resistance trade-off, confirms Variable Range Hopping (VRH) reverse leakage, and embeds a free client-side I–V/C–V parameter extractor.",
      metaAuthorL: "Author: ",
      metaSupL: "Supervisor: ",
      metaDevL: "Device: ",
      ctaWork: "Explore 300–500 K Workbench ↓",
      ctaTool: "Launch Free I–V / C–V Extractor",
      ctaPdf: "Read 68-Page Report PDF ↗",
      bndTag: "STUDY & EXPERIMENTAL BOUNDARY",
      bnd1T: "Established (Pre-Irradiation Baseline)",
      bnd1D: "Quantified forward I–V/J–V (300–500 K), C–V donor concentration, and reverse VRH leakage (425–500 K) on real B1500A data; ideality factors sit tightly within <code>1.003–1.033</code>.",
      bnd2T: "Not Yet Executed (Next Validation)",
      bnd2D: "This final-year project establishes pre-irradiation electrical readiness without proton/neutron/alpha beam exposure; live radiation testing is the next qualification gate.",
      bnd3T: "Measurement Limits",
      bnd3D: "Sub-0.4 V forward signals and 300 K low-current sweeps exhibit instrument noise; reverse VRH parameters are extracted across the cleaner 425–500 K window.",
      k1L: "Turn-On Voltage Von (@ 100 A/cm²)",
      k2L: "Specific Ron (500 K, 1.0 V)",
      k3L: "Barrier Height ΦB (500 K)",
      k4L: "Donor Density ND (C–V)",
      wbTitle: "300–500 K Temperature Sweep & SiO₂ Passivation Trade-Off Workbench",
      wbDesc: "Rebuilt cleanly from Chapter 8 experimental tables and curves (replacing raw PDF crops). Scrub temperature, toggle passivation comparison, and switch across all five characterization views.",
      lblTemp: "Temperature T",
      devBoth: "Overlay Compare",
      chkLog: "Log Scale (Log J)",
      mPhi: "Barrier ΦB",
      mN: "Ideality n",
      vrhSummaryTitle: "Reverse VRH Leakage Key Findings (425–500 K)",
      vrhSummaryDesc: "Reverse current density scales linearly with <code>T⁻¹·²⁵</code> and electric field E, confirming deep-trap-assisted <strong>Variable Range Hopping (VRH)</strong>. As bias increases from -2.5 V to -10 V, T₀ falls from <code>3.23×10⁹ K</code> to <code>1.67×10⁹ K</code> while localized state density rises to <code>1.25×10¹⁷ cm⁻³·eV⁻¹</code>.",
      archTitle: "Quasi-Vertical GaN SBD 6-Step Fabrication & Stack Explorer",
      archDesc: "Click through steps 1–6 to inspect how the epitaxial stack evolves through photolithography, dry mesa etching, chemical cleaning, metallization, and SiO₂ passivation (rebuilt from Fig. 6.1 & 6.2).",
      fs1: "1. Epitaxy Stack",
      fs2: "2. Photoresist Mask",
      fs3: "3. Fluorine SiO₂ Etch",
      fs4: "4. Chlorine Mesa Etch",
      fs5: "5. HCl Clean",
      fs6: "6. Electrodes & SiO₂",
      archCompTitle: "Why Quasi-Vertical GaN-on-Si Architecture?",
      acLatT: "Lateral",
      acVerT: "Vertical",
      acQverT: "Quasi-Vertical",
      acLat: "CMOS/Si compatible with high 2DEG mobility, but large chip footprint and weaker heat spreading.",
      acVer: "Best breakdown voltage & double-sided cooling, but bulk GaN substrates are expensive with high dislocation density.",
      acQver: "Combines low-cost Si substrate with deeper vertical current spread, cutting on-resistance while retaining CMOS integration potential.",
      dataTitle: "Complete Experimental Tables (Tables 2–4) & Core Equations",
      tb23Title: "Tables 2 & 3: Barrier Height ΦB and Ideality Factor n (300–500 K)",
      tb4Title: "Table 4: Reverse-Bias VRH Parameters T₀ and Localized States N",
      eqTitle: "Core Extraction Equations (Eq. 7.2 – 7.15)",
      extTitle: "Free Client-Side B1500A Schottky I–V / C–V Parameter Extractor",
      extDesc: "Implements Chapter 7 equations directly in your browser. Paste or upload forward I–V or reverse C–V CSV sweeps, pick GaN/SiC/Si presets, tune the linear fit window, and extract ΦB, n, Is, Ron, ND, and R² instantly.",
      extPrivacy: "🔒 100% Client-Side · Zero Server Upload",
      emIv: "Forward I–V (ΦB, n, Ron)",
      emCv: "Reverse C–V (ND, Vbi)",
      btnDemoExt: "Load GaN Thesis Demo Data",
      btnUpExt: "Upload CSV",
      btnExpExt: "Export JSON",
      epMat: "Semiconductor Preset",
      epArea: "Active Area A (cm²)",
      epTemp: "Temperature T (K)",
      epVmin: "Linear Fit V_min (V)",
      epVmax: "Linear Fit V_max (V)",
      sbTitle: "Need automated B1500A / wafer-level multi-temperature extraction scripts & publication plots?",
      sbDesc: "Custom Python, MATLAB, Origin pipelines and interactive semiconductor showcase sites.",
      sbBtn: "Explore Custom Services →",
      footerNote: "University of Liverpool BEng CS & EE · UCL MSc Electrochemical Propulsion · Open to power semiconductor & test engineering collaborations.",
      flHub: "Portfolio Hub",
      flBat: "Li-ion Safety Lab",
    },
  };

  let currentLang = localStorage.getItem("tianli_lang_pref") || "en";
  let activePlot = "jv";
  let activeDev = "both";
  let activeTemp = 500;
  let activeFabStep = 1;
  let extMode = "iv";
  let lastExtResult = null;

  function applyLang(lang, persist = false) {
    currentLang = lang;
    if (persist) {
      localStorage.setItem("tianli_lang_pref", lang);
      localStorage.setItem("tianli_lang", lang);
    }
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const dict = i18n[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    document.querySelectorAll("[data-lang-label]").forEach((p) => {
      p.classList.toggle("active", p.getAttribute("data-lang-label") === lang);
    });
    renderWorkbench();
    renderFabStep(activeFabStep);
    updateExtLabel();
    runExtractor();
  }
  document.getElementById("langToggle").addEventListener("click", () => applyLang(currentLang === "zh" ? "en" : "zh", true));

  // =========================================================================
  // 3. INTERACTIVE 300–500 K WORKBENCH PLOTS
  // =========================================================================
  const plotInsights = {
    jv: {
      zh: ["正向 J–V 与 SiO₂ 钝化权衡", "无钝化器件导通更早（Von = 0.96 V @ 100 A/cm²）；加入 SiO₂ 钝化后开启电压升至 1.46 V，但对数坐标下的线性区更宽（0–0.65 V vs 0–0.40 V），且显著压低反向漏电。"],
      en: ["Forward J–V & SiO₂ Passivation Trade-Off", "Unpassivated GaN turns on earlier (0.96 V vs. 1.46 V at 100 A/cm²), whereas SiO₂ passivation extends the linear semi-log thermionic window (up to 0.65 V vs. 0.40 V) and suppresses leakage paths."],
    },
    ron: {
      zh: ["比导通电阻 Ron 随偏压与钝化的变化", "在 500 K、1.0 V 偏压下，有 SiO₂ 钝化器件的 Ron 为 4.22 mΩ·cm²，是无钝化器件（2.02 mΩ·cm²）的 2.09 倍；说明界面态与钝化层引入了额外串联压降，高功率低损耗应用需权衡。"],
      en: ["Specific On-Resistance Ron vs. Bias", "At 500 K and 1.0 V, SiO₂-passivated Ron reaches 4.22 mΩ·cm² — more than double the unpassivated 2.02 mΩ·cm², highlighting interface/trap resistance penalties for high-current power switching."],
    },
    barrier: {
      zh: ["势垒高度 ΦB(T) 与近乎理想的 n ≈ 1.00–1.03", "全温区（300–500 K）内，SiO₂ 钝化使势垒高度持续高出约 0.26 eV（0.7497→0.6605 eV vs 0.4893→0.3979 eV），且两者理想因子均紧贴 1.0，证明热电子发射为主导且接触界面质量优秀。"],
      en: ["Barrier Height ΦB(T) & Near-Ideal n ≈ 1.00–1.03", "Across 300–500 K, SiO₂ lifts ΦB consistently by ~0.26 eV while both devices maintain ideality factors of 1.003–1.033, confirming thermionic-emission dominance and clean Schottky interfaces."],
    },
    cv: {
      zh: ["C–V 与 Mott–Schottky (1/C²–V)：钝化不改变体材料本征掺杂", "两组器件的 1/C²–V 均呈良好线性，提取施主浓度 ND 分别为 1.339×10¹⁶ 与 1.309×10¹⁶ cm⁻³（差异 <2.2%），EC−EF 均为 ~0.490 eV——证实 SiO₂ 主要改善界面稳定性而不破坏体漂移层。"],
      en: ["C–V & Mott–Schottky: Intrinsic Drift Layer Preserved", "Linear 1/C²–V fits yield ND = 1.339×10¹⁶ vs. 1.309×10¹⁶ cm⁻³ (<2.2% delta) and EC−EF ≈ 0.490 eV, proving SiO₂ stabilizes the surface without perturbing bulk GaN doping."],
    },
    vrh: {
      zh: ["反向漏电 ln(J) vs T⁻¹·²⁵：证实变程跃迁（VRH）机理", "在 -2.5 V、-5 V、-7.5 V 与 -10 V 四个反偏条件下，ln(J) 对 T⁻¹·²⁵ 呈高度线性关系；结合 J–E 电场增强效应，证实电子通过深能级陷阱态跃迁主导反向漏电。"],
      en: ["Reverse Leakage ln(J) vs. T⁻¹·²⁵ Confirms VRH", "Across -2.5 V to -10 V reverse biases (425–500 K), ln(J) scales linearly against T⁻¹·²⁵ alongside strong electric-field assistance, directly verifying trap-assisted Variable Range Hopping (VRH)."],
    },
  };

  function renderWorkbench() {
    const row = tableData.find((r) => r.T === activeTemp) || tableData[tableData.length - 1];
    document.getElementById("tempDisplay").textContent = `${row.T} K`;
    document.getElementById("sideTempBadge").textContent = `T = ${row.T} K · MEASURED`;
    document.getElementById("valPhiWith").textContent = `${row.phiW.toFixed(4)} eV`;
    document.getElementById("valNWith").textContent = row.nW.toFixed(3);
    document.getElementById("valRonWith").textContent = `${row.ronW.toFixed(2)} mΩ·cm²`;
    document.getElementById("valPhiNo").textContent = `${row.phiN.toFixed(4)} eV`;
    document.getElementById("valNNo").textContent = row.nN.toFixed(3);
    document.getElementById("valRonNo").textContent = `${row.ronN.toFixed(2)} mΩ·cm²`;

    const [it, ib] = plotInsights[activePlot][currentLang];
    document.getElementById("insightTitle").textContent = it;
    document.getElementById("insightBody").textContent = ib;
    document.getElementById("logScaleWrap").style.display = activePlot === "jv" ? "inline-flex" : "none";

    drawGanWorkbench(row);
  }

  function drawGanWorkbench(row) {
    const canvas = document.getElementById("ganMainCanvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 760, H = 360;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 64, r: 28, t: 26, b: 42 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "11px ui-monospace, monospace";

    const showW = activeDev === "both" || activeDev === "with";
    const showN = activeDev === "both" || activeDev === "without";

    if (activePlot === "jv") {
      const logMode = document.getElementById("logScaleToggle").checked;
      const xOf = (v) => pad.l + (v / 2.2) * pw;
      const yOf = (j) => {
        if (logMode) {
          const lg = Math.log10(Math.max(1e-7, Math.min(1e4, j)));
          return pad.t + ph - ((lg + 7) / 11) * ph;
        }
        return pad.t + ph - (Math.min(1000, j) / 1000) * ph;
      };

      const yTicks = logMode ? [1e-6, 1e-4, 1e-2, 1, 100, 1e4] : [0, 200, 400, 600, 800, 1000];
      yTicks.forEach((yt) => {
        const y = yOf(yt);
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.fillStyle = "#a6aea0";
        ctx.fillText(logMode ? yt.toExponential(0) : `${yt}`, 8, y + 4);
      });

      // 100 A/cm2 Von reference line
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(244,244,237,0.4)";
      ctx.beginPath(); ctx.moveTo(pad.l, yOf(100)); ctx.lineTo(W - pad.r, yOf(100)); ctx.stroke();
      ctx.fillStyle = "#f4f4ed"; ctx.fillText("J = 100 A/cm² (Von reference)", pad.l + 8, yOf(100) - 6);
      ctx.restore();

      const drawSeries = (phi, n, rs, col) => {
        ctx.beginPath();
        for (let i = 0; i <= 110; i++) {
          const v = (i / 110) * 2.2;
          const j = solveForwardJ(v, row.T, phi, n, rs);
          const x = xOf(v), y = yOf(j);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
      };
      if (showW) drawSeries(row.phiW, row.nW, row.ronW / 1000, "#d2ff00");
      if (showN) drawSeries(row.phiN, row.nN, row.ronN / 1000, "#e5a93b");

      [0, 0.5, 1.0, 1.5, 2.0].forEach((v) => {
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${v.toFixed(1)} V`, xOf(v) - 12, H - 14);
      });
      ctx.fillStyle = "#f4f4ed"; ctx.fillText(`Forward J–V (${logMode ? "Log" : "Linear"}) @ ${row.T} K`, pad.l, 16);
    } else if (activePlot === "ron") {
      const xOf = (v) => pad.l + ((v - 0.3) / 1.4) * pw;
      const yOf = (r) => pad.t + ph - (Math.min(11, r) / 11) * ph;
      [0, 2, 4, 6, 8, 10].forEach((r) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(r)); ctx.lineTo(W - pad.r, yOf(r)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${r} mΩ·cm²`, 4, yOf(r) + 4);
      });

      const drawRon = (phi, n, rsBase, col, labelAt1V) => {
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 100; i++) {
          const v = 0.4 + (i / 100) * 1.25;
          const j = solveForwardJ(v, row.T, phi, n, rsBase * 0.62);
          const ron_mOhm = Math.min(10.8, (v / Math.max(0.05, j)) * 1000);
          if (ron_mOhm > 10.5) continue;
          const x = xOf(v), y = yOf(ron_mOhm);
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(xOf(1.0), yOf(labelAt1V), 5, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillText(`${labelAt1V.toFixed(2)} mΩ·cm² @ 1.0V`, xOf(1.0) + 10, yOf(labelAt1V) - 6);
      };

      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(244,244,237,0.35)";
      ctx.beginPath(); ctx.moveTo(xOf(1.0), pad.t); ctx.lineTo(xOf(1.0), pad.t + ph); ctx.stroke();
      ctx.restore();

      if (showW) drawRon(row.phiW, row.nW, row.ronW / 1000, "#d2ff00", row.ronW);
      if (showN) drawRon(row.phiN, row.nN, row.ronN / 1000, "#e5a93b", row.ronN);
      [0.4, 0.7, 1.0, 1.3, 1.6].forEach((v) => { ctx.fillStyle = "#a6aea0"; ctx.fillText(`${v.toFixed(1)} V`, xOf(v) - 12, H - 14); });
      ctx.fillStyle = "#f4f4ed"; ctx.fillText(`Specific On-Resistance Ron–V @ ${row.T} K (Fig 8.6–8.7)`, pad.l, 16);
    } else if (activePlot === "barrier") {
      const xOf = (T) => pad.l + ((T - 285) / 230) * pw;
      const yOf = (phi) => pad.t + ph - ((phi - 0.35) / 0.45) * ph;
      [0.40, 0.50, 0.60, 0.70, 0.78].forEach((p) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(p)); ctx.lineTo(W - pad.r, yOf(p)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${p.toFixed(2)} eV`, 6, yOf(p) + 4);
      });

      const drawPhi = (key, col) => {
        ctx.beginPath();
        tableData.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(d.T), yOf(d[key])) : ctx.lineTo(xOf(d.T), yOf(d[key]))));
        ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
        tableData.forEach((d) => {
          const isCur = d.T === row.T;
          ctx.beginPath(); ctx.arc(xOf(d.T), yOf(d[key]), isCur ? 7 : 4, 0, Math.PI * 2);
          ctx.fillStyle = col; ctx.fill();
          if (isCur) {
            ctx.strokeStyle = "#f4f4ed"; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = "#f4f4ed"; ctx.fillText(`${d[key].toFixed(4)} eV`, xOf(d.T) - 24, yOf(d[key]) - 12);
          }
        });
      };
      if (showW) drawPhi("phiW", "#d2ff00");
      if (showN) drawPhi("phiN", "#e5a93b");
      [300, 350, 400, 450, 500].forEach((T) => { ctx.fillStyle = "#a6aea0"; ctx.fillText(`${T} K`, xOf(T) - 12, H - 14); });
      ctx.fillStyle = "#f4f4ed"; ctx.fillText("Measured Barrier Height ΦB vs. Temperature (Tables 2 & 3 · Fig 8.8)", pad.l, 16);
    } else if (activePlot === "cv") {
      const w1 = pw * 0.44, w2 = pw * 0.44, x2Start = pad.l + pw * 0.54;
      const x1 = (v) => pad.l + ((v + 10) / 10) * w1;
      const y1 = (c) => pad.t + ph - ((c - 0.8) / 3.0) * ph;
      const x2 = (v) => x2Start + ((v + 4.5) / 5.5) * w2;
      const y2 = (inv) => pad.t + ph - (inv / 6.0) * ph;

      [1.0, 2.0, 3.0, 3.8].forEach((c) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, y1(c)); ctx.lineTo(pad.l + w1, y1(c)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${c.toFixed(1)}`, 22, y1(c) + 3);
      });
      [0, 2, 4, 6].forEach((iv) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(x2Start, y2(iv)); ctx.lineTo(x2Start + w2, y2(iv)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${iv}`, x2Start - 18, y2(iv) + 3);
      });

      const plotCVPair = (ndScale, vbi, col) => {
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const v = -10 + (i / 80) * 9.8;
          const c = 3.25 * Math.sqrt(vbi / Math.max(0.25, vbi - v)) * ndScale;
          i === 0 ? ctx.moveTo(x1(v), y1(c)) : ctx.lineTo(x1(v), y1(c));
        }
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i <= 50; i++) {
          const v = -4.2 + (i / 50) * 4.9;
          const invC2 = Math.max(0, (vbi - v) * 1.02 / (ndScale * ndScale));
          if (invC2 > 5.8) continue;
          i === 0 ? ctx.moveTo(x2(v), y2(invC2)) : ctx.lineTo(x2(v), y2(invC2));
        }
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      };
      if (showW) plotCVPair(1.011, 1.06, "#d2ff00");
      if (showN) plotCVPair(0.99, 0.94, "#e5a93b");

      ctx.fillStyle = "#f4f4ed";
      ctx.fillText("C–V (-10 to 0 V · scaled)", pad.l, 16);
      ctx.fillText("Mott–Schottky 1/C²–V (ND ≈ 1.34 vs 1.31×10¹⁶ cm⁻³)", x2Start, 16);
      [-10, -6, -2, 0].forEach((v) => { ctx.fillStyle = "#a6aea0"; ctx.fillText(`${v}V`, x1(v) - 8, H - 14); });
      [-4, -2, 0].forEach((v) => { ctx.fillStyle = "#a6aea0"; ctx.fillText(`${v}V`, x2(v) - 8, H - 14); });
    } else if (activePlot === "vrh") {
      const biases = [
        { lbl: "-2.5 V (T0=3.23e9)", col: "#a6aea0", slope: -34800, intercept: 9.2 },
        { lbl: "-5.0 V (T0=2.34e9)", col: "#e5a93b", slope: -32100, intercept: 8.6 },
        { lbl: "-7.5 V (T0=2.64e9)", col: "#f4f4ed", slope: -33200, intercept: 9.5 },
        { lbl: "-10.0 V (T0=1.67e9)", col: "#d2ff00", slope: -29200, intercept: 8.4 },
      ];
      const temps = [500, 475, 450, 425];
      const xOf = (invT125) => pad.l + ((invT125 - 0.00040) / 0.00016) * pw;
      const yOf = (lnJ) => pad.t + ph - ((lnJ + 10) / 8) * ph;

      [-10, -8, -6, -4, -2].forEach((lj) => {
        ctx.strokeStyle = "rgba(244,244,237,0.1)";
        ctx.beginPath(); ctx.moveTo(pad.l, yOf(lj)); ctx.lineTo(W - pad.r, yOf(lj)); ctx.stroke();
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${lj}`, 24, yOf(lj) + 3);
      });

      biases.forEach((b, bIdx) => {
        ctx.beginPath();
        temps.forEach((T, i) => {
          const xVal = Math.pow(T, -1.25);
          const yVal = b.intercept + b.slope * xVal;
          const x = xOf(xVal), y = yOf(yVal);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = b.col; ctx.lineWidth = 2.2; ctx.stroke();
        temps.forEach((T) => {
          const xVal = Math.pow(T, -1.25);
          const yVal = b.intercept + b.slope * xVal;
          ctx.beginPath(); ctx.arc(xOf(xVal), yOf(yVal), T === row.T ? 6 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = b.col; ctx.fill();
        });
        ctx.fillStyle = b.col; ctx.fillText(b.lbl, W - pad.r - 145, pad.t + 16 + bIdx * 16);
      });

      temps.forEach((T) => {
        const xv = Math.pow(T, -1.25);
        ctx.fillStyle = "#a6aea0"; ctx.fillText(`${T}K`, xOf(xv) - 10, H - 14);
      });
      ctx.fillStyle = "#f4f4ed"; ctx.fillText("Reverse VRH Fit: ln(J [A/cm²]) vs. T⁻¹·²⁵ (425–500 K · Fig 8.12 & Table 4)", pad.l, 16);
    }
  }

  document.getElementById("tempSlider").addEventListener("input", (e) => {
    activeTemp = parseInt(e.target.value, 10);
    renderWorkbench();
  });
  document.getElementById("logScaleToggle").addEventListener("change", renderWorkbench);
  document.querySelectorAll("[data-plot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-plot]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePlot = btn.getAttribute("data-plot");
      renderWorkbench();
    });
  });
  document.querySelectorAll("[data-dev]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-dev]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeDev = btn.getAttribute("data-dev");
      renderWorkbench();
    });
  });

  // =========================================================================
  // 4. INTERACTIVE 6-STEP FABRICATION SVG (Replaces stretched 1016px PDF crop!)
  // =========================================================================
  const fabStepsInfo = {
    1: {
      zh: ["初始外延层叠结构（GaN-on-Si）", "自下而上依次为：Si 衬底 → AlN/AlGaN 缓冲层 → 1 µm 高掺杂 n⁺-GaN 欧姆层 → 2 µm 低掺杂 n⁻-GaN 漂移区（决定耐压）→ 顶部 SiO₂ 保护层。"],
      en: ["Initial Epitaxial Stack (GaN-on-Si)", "From bottom to top: low-cost Si substrate → AlN/AlGaN strain buffer → 1 µm n⁺-GaN ohmic layer → 2 µm n⁻-GaN drift region (sets breakdown voltage) → top SiO₂ dielectric."],
    },
    2: {
      zh: ["双层光刻胶掩膜（Photoresist Mask）", "在 SiO₂ 上旋涂双层聚合物光刻胶并曝光定型，保护左侧肖特基区，同时敞开右侧窗口用于后续干法刻蚀。"],
      en: ["Dual Photoresist Masking", "Two polymer photoresist layers are patterned over SiO₂ to shield the left Schottky mesa while opening the right window for etching."],
    },
    3: {
      zh: ["氟基干法刻蚀去除右侧 SiO₂（Mask Etch）", "通入含氟刻蚀气体精准干法去除暴露区域的 SiO₂，露出下方的 n⁻-GaN，为台面刻蚀建立硬掩膜边界。"],
      en: ["Fluorine Dry Etch (SiO₂ Window)", "Fluorine-based dry etching removes exposed SiO₂ with tight depth control, exposing n⁻-GaN for mesa formation."],
    },
    4: {
      zh: ["氯基干法台面刻蚀（Mesa Etch）", "利用氯气与 GaN 反应刻蚀掉右侧 2 µm n⁻-GaN，形成台阶状准垂直台面，直达下方 1 µm 高掺杂 n⁺-GaN 导电层并实现器件区隔离。"],
      en: ["Chlorine Dry Mesa Etch", "Chlorine plasma etches through the 2 µm n⁻-GaN drift layer down to the n⁺-GaN contact layer, forming the step-shaped quasi-vertical mesa."],
    },
    5: {
      zh: ["HCl + H₂O 化学表面清洗（Surface Treatment）", "使用盐酸与去离子水去除刻蚀残留的金属、有机物与等离子体损伤杂质，大幅改善后续金属-半导体接触界面态。"],
      en: ["HCl + H₂O Chemical Surface Clean", "Hydrochloric acid and water strip etch residues, organics, and plasma damage prior to metallization to optimize Schottky & ohmic contacts."],
    },
    6: {
      zh: ["电极金属化与 SiO₂ 侧壁钝化（最终器件）", "左侧低掺杂 n⁻-GaN 沉积 Ni / Au (300 nm) 形成肖特基阳极；右侧 n⁺-GaN 沉积 Ti / Al / Ti / Au (55 nm) 形成欧姆阴极；台阶与侧壁覆盖 SiO₂ 钝化层以抑制表面漏电。"],
      en: ["Electrode Metallization & SiO₂ Passivation", "Ni/Au (300 nm) forms the Schottky anode on n⁻-GaN; Ti/Al/Ti/Au (55 nm) forms the ohmic cathode on n⁺-GaN; conformal SiO₂ passivates mesa sidewalls against surface leakage."],
    },
  };

  function renderFabStep(step) {
    activeFabStep = step;
    document.querySelectorAll("#fabSteps .mini-pill").forEach((b) => b.classList.toggle("active", parseInt(b.getAttribute("data-step"), 10) === step));
    document.getElementById("fabStepBadge").textContent = `STEP ${step} / 6`;
    const [t, d] = fabStepsInfo[step][currentLang];
    document.getElementById("fabStepTitle").textContent = t;
    document.getElementById("fabStepDesc").textContent = d;

    const svg = document.getElementById("fabSvg");
    const baseLayers = `
      <rect width="560" height="310" rx="2" fill="#111513"/>
      <rect x="90" y="246" width="380" height="34" fill="#2a3027" stroke="#687063"/>
      <text x="280" y="268" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">Si Substrate (Mechanical &amp; Thermal Support)</text>
      <rect x="90" y="218" width="380" height="28" fill="#1e2219" stroke="#52594d"/>
      <text x="280" y="236" text-anchor="middle" fill="#a6aea0" font-family="monospace" font-size="11">AlN / AlGaN Buffer Layer</text>
      <rect x="90" y="182" width="380" height="36" fill="#3a4a34" stroke="#8ea36c"/>
      <text x="280" y="205" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">1 µm n⁺-GaN (High-Doped Ohmic Layer)</text>
    `;

    let upper = "";
    if (step === 1) {
      upper = `
        <rect x="90" y="122" width="380" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="280" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN (Low-Doped Drift Region)</text>
        <rect x="90" y="102" width="380" height="20" fill="#e5a93b" fill-opacity="0.34" stroke="#e5a93b"/>
        <text x="280" y="116" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">SiO₂ Dielectric Layer</text>
      `;
    } else if (step === 2) {
      upper = `
        <rect x="90" y="122" width="380" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="280" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN</text>
        <rect x="90" y="102" width="380" height="20" fill="#e5a93b" fill-opacity="0.34" stroke="#e5a93b"/>
        <text x="280" y="116" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">SiO₂</text>
        <rect x="90" y="68" width="190" height="34" fill="#d2ff00" fill-opacity="0.28" stroke="#d2ff00"/>
        <text x="185" y="89" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">Dual Photoresist Mask</text>
      `;
    } else if (step === 3) {
      upper = `
        <rect x="90" y="122" width="380" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="280" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN (Right Window Exposed)</text>
        <rect x="90" y="102" width="190" height="20" fill="#e5a93b" fill-opacity="0.34" stroke="#e5a93b"/>
        <text x="185" y="116" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">SiO₂</text>
        <rect x="90" y="68" width="190" height="34" fill="#d2ff00" fill-opacity="0.28" stroke="#d2ff00"/>
        <text x="185" y="89" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">Photoresist</text>
        <text x="375" y="66" text-anchor="middle" fill="#e05a3a" font-family="monospace" font-size="12">↓ ↓ Fluorine Dry Etch ↓ ↓</text>
      `;
    } else if (step === 4) {
      upper = `
        <rect x="90" y="122" width="190" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="185" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN Mesa</text>
        <rect x="90" y="102" width="190" height="20" fill="#e5a93b" fill-opacity="0.34" stroke="#e5a93b"/>
        <text x="185" y="116" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="11">SiO₂ Hard Mask</text>
        <text x="375" y="138" text-anchor="middle" fill="#e5a93b" font-family="monospace" font-size="12">↓ ↓ Chlorine Mesa Etch ↓ ↓</text>
      `;
    } else if (step === 5) {
      upper = `
        <rect x="90" y="122" width="190" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="185" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN (Cleaned)</text>
        <path d="M295 140 Q340 120 385 140 T455 140" stroke="#d2ff00" stroke-width="2" fill="none" stroke-dasharray="4 3"/>
        <text x="375" y="118" text-anchor="middle" fill="#d2ff00" font-family="monospace" font-size="12">HCl + H₂O Surface Treatment</text>
      `;
    } else {
      upper = `
        <rect x="90" y="122" width="190" height="60" fill="#264348" stroke="#85a8ad"/>
        <text x="185" y="156" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="12">2 µm n⁻-GaN Drift</text>
        <path d="M225 112 H290 V172 H340 V182 H280 V122 H225 Z" fill="#e5a93b" fill-opacity="0.82" stroke="#e5a93b"/>
        <text x="292" y="104" fill="#e5a93b" font-family="monospace" font-size="11">SiO₂ Passivation</text>
        <rect x="115" y="96" width="110" height="26" fill="#687063" stroke="#a6aea0"/>
        <rect x="115" y="66" width="110" height="30" fill="#d2ff00" stroke="#111513"/>
        <text x="170" y="85" text-anchor="middle" fill="#111513" font-family="monospace" font-size="11" font-weight="bold">Au (300nm)</text>
        <text x="170" y="113" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="10">Ni Schottky</text>
        <rect x="342" y="154" width="108" height="28" fill="#52594d" stroke="#a6aea0"/>
        <rect x="342" y="132" width="108" height="22" fill="#d2ff00" stroke="#111513"/>
        <text x="396" y="147" text-anchor="middle" fill="#111513" font-family="monospace" font-size="10" font-weight="bold">Au (55nm)</text>
        <text x="396" y="172" text-anchor="middle" fill="#f4f4ed" font-family="monospace" font-size="10">Ti/Al/Ti Ohmic</text>
      `;
    }
    svg.innerHTML = baseLayers + upper;
  }

  document.querySelectorAll("#fabSteps .mini-pill").forEach((btn) => {
    btn.addEventListener("click", () => renderFabStep(parseInt(btn.getAttribute("data-step"), 10)));
  });

  // =========================================================================
  // 5. FREE CLIENT-SIDE B1500A I-V & C-V PARAMETER EXTRACTOR (Side-Hustle Tool #2)
  // =========================================================================
  const materialPresets = {
    gan: { aStar: 26.4, epsS: 9.0, mde: 0.20 },
    sic: { aStar: 146.0, epsS: 9.7, mde: 0.36 },
    si: { aStar: 112.0, epsS: 11.7, mde: 1.08 },
  };

  function generateDemoIV() {
    // Generate realistic 300 K With-SiO2 B1500A forward sweep matching Table 2 (PhiB=0.7497 eV, n=1.003, Rs~5.45 mOhm.cm2)
    const rows = ["Voltage_V,Current_A"];
    for (let i = 1; i <= 32; i++) {
      const v = Number((i * 0.05).toFixed(2));
      const j = solveForwardJ(v, 300, 0.7497, 1.003, 0.00545);
      const curr = j * A_AREA;
      rows.push(`${v.toFixed(2)},${curr.toExponential(4)}`);
    }
    return rows.join("\n");
  }

  function generateDemoCV() {
    // Realistic Mott-Schottky C-V sweep matching ND = 1.3386e16 cm^-3, Vbi = 1.06 V (C in F)
    const ND = 1.3386e16;
    const Vbi = 1.06;
    const epsS = 9.0;
    const rows = ["Voltage_V,Capacitance_F"];
    for (let i = 0; i <= 20; i++) {
      const v = Number((-10 + i * 0.5).toFixed(2));
      const cPerArea = Math.sqrt((q * epsS * eps0 * ND) / (2 * Math.max(0.1, Vbi - v)));
      const C = cPerArea * A_AREA;
      rows.push(`${v.toFixed(2)},${C.toExponential(4)}`);
    }
    return rows.join("\n");
  }

  function linearRegression(xs, ys) {
    const n = xs.length;
    if (n < 2) return null;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      den += (xs[i] - mx) * (xs[i] - mx);
    }
    if (den === 0) return null;
    const slope = num / den;
    const intercept = my - slope * mx;
    let ssRes = 0, ssTot = 0;
    for (let i = 0; i < n; i++) {
      const pred = intercept + slope * xs[i];
      ssRes += Math.pow(ys[i] - pred, 2);
      ssTot += Math.pow(ys[i] - my, 2);
    }
    const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
    return { slope, intercept, r2 };
  }

  function parseTwoCol(text) {
    const lines = text.trim().split(/\r?\n/);
    const out = [];
    for (const l of lines) {
      const parts = l.trim().split(/[,\t;\s]+/).map(Number);
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        out.push({ x: parts[0], y: parts[1] });
      }
    }
    return out.sort((a, b) => a.x - b.x);
  }

  function updateExtLabel() {
    const zh = currentLang === "zh";
    document.getElementById("extInputLabel").textContent = extMode === "iv"
      ? (zh ? "粘贴两列 CSV（Voltage_V, Current_A）支持实时修改：" : "Paste 2-column CSV (Voltage_V, Current_A) — updates live:")
      : (zh ? "粘贴两列 CSV（Voltage_V, Capacitance_F）支持实时修改：" : "Paste 2-column CSV (Voltage_V, Capacitance_F) — updates live:");
  }

  function runExtractor() {
    const pts = parseTwoCol(document.getElementById("extRawText").value);
    const mat = materialPresets[document.getElementById("matPreset").value] || materialPresets.gan;
    const area = Math.max(1e-8, parseFloat(document.getElementById("extArea").value) || A_AREA);
    const T = Math.max(50, parseFloat(document.getElementById("extTemp").value) || 500);
    const vMin = parseFloat(document.getElementById("extVmin").value);
    const vMax = parseFloat(document.getElementById("extVmax").value);
    const zh = currentLang === "zh";

    if (pts.length < 3) return;
    const Vt = (kB * T) / q;
    const metricsEl = document.getElementById("extMetricsGrid");

    if (extMode === "iv") {
      // Transform y = ln(I / (1 - exp(-V/Vt))) (Eq 7.2)
      const transformed = pts
        .filter((p) => p.x > 0 && p.y > 0)
        .map((p) => ({
          v: p.x,
          i: p.y,
          j: p.y / area,
          yLin: Math.log(p.y / Math.max(1e-12, 1 - Math.exp(-p.x / Vt))),
        }));
      const fitPts = transformed.filter((p) => p.v >= vMin && p.v <= vMax);
      const reg = linearRegression(fitPts.map((p) => p.v), fitPts.map((p) => p.yLin));
      if (!reg) return;

      const idealityN = 1 / (reg.slope * Vt);
      const Is = Math.exp(reg.intercept);
      const phiB = Vt * Math.log((area * mat.aStar * T * T) / Math.max(1e-30, Is));

      // Interpolate Von at J=100 A/cm2 and Ron at V=1.0 V
      let von = null, ron1V = null;
      for (let i = 0; i < transformed.length - 1; i++) {
        const a = transformed[i], b = transformed[i + 1];
        if (von === null && a.j <= 100 && b.j >= 100) {
          von = a.v + ((b.v - a.v) / (b.j - a.j)) * (100 - a.j);
        }
        if (ron1V === null && a.v <= 1.0 && b.v >= 1.0) {
          const j1 = a.j + ((b.j - a.j) / (b.v - a.v)) * (1.0 - a.v);
          ron1V = (1.0 / Math.max(1e-6, j1)) * 1000; // mOhm.cm2
        }
      }

      lastExtResult = {
        mode: "forward_IV",
        temperatureK: T,
        areaCm2: area,
        fitWindowV: [vMin, vMax],
        barrierHeight_eV: Number(phiB.toFixed(4)),
        idealityFactor_n: Number(idealityN.toFixed(3)),
        saturationCurrent_A: Number(Is.toExponential(3)),
        turnOnVoltage_100Acm2_V: von ? Number(von.toFixed(3)) : null,
        specificRon_1V_mOhmCm2: ron1V ? Number(ron1V.toFixed(2)) : null,
        rSquared: Number(reg.r2.toFixed(5)),
      };

      metricsEl.innerHTML = `
        <div class="ext-metric-card"><small>${zh ? "肖特基势垒 ΦB" : "Barrier Height ΦB"}</small><strong>${phiB.toFixed(4)} eV</strong></div>
        <div class="ext-metric-card"><small>${zh ? "理想因子 n" : "Ideality Factor n"}</small><strong>${idealityN.toFixed(3)}</strong></div>
        <div class="ext-metric-card"><small>${zh ? "饱和电流 Is" : "Saturation Is"}</small><strong>${Is.toExponential(2)} A</strong></div>
        <div class="ext-metric-card"><small>Von (@100 A/cm²)</small><strong>${von ? von.toFixed(2) + " V" : "—"}</strong></div>
        <div class="ext-metric-card"><small>Ron (@1.0 V)</small><strong>${ron1V ? ron1V.toFixed(2) + " mΩ·cm²" : "—"}</strong></div>
        <div class="ext-metric-card"><small>${zh ? "线性拟合 R²" : "Fit R²"}</small><strong>${reg.r2.toFixed(5)}</strong></div>
      `;
      drawExtractorCanvas(transformed.map((p) => ({ x: p.v, y: p.yLin })), reg, vMin, vMax, "V (V)", "ln[ I / (1−exp(−qV/kT)) ]");
    } else {
      // C-V Mott-Schottky: y = (A/C)^2 vs V (cm^4 / F^2)
      const transformed = pts
        .filter((p) => p.y > 0)
        .map((p) => ({ v: p.x, c: p.y, invC2: Math.pow(area / p.y, 2) }));
      const fitPts = transformed.filter((p) => p.v >= vMin && p.v <= vMax);
      const reg = linearRegression(fitPts.map((p) => p.v), fitPts.map((p) => p.invC2));
      if (!reg) return;

      const ND = Math.abs((2 / (q * mat.epsS * eps0)) / reg.slope);
      const Vbi = -reg.intercept / reg.slope;
      // Nc = 2 * (2*pi*mde*m0*kT / h^2)^(3/2) in cm^-3
      const m0 = 9.1093837e-31, h = 6.62607015e-34;
      const Nc = 2 * Math.pow((2 * Math.PI * mat.mde * m0 * kB * T) / (h * h), 1.5) * 1e-6;
      const ecEf = Vt * Math.log(Math.max(1, Nc / ND));
      const phiCV = Vbi + ecEf + Vt;

      lastExtResult = {
        mode: "reverse_CV",
        temperatureK: T,
        areaCm2: area,
        fitWindowV: [vMin, vMax],
        donorDensity_cm3: Number(ND.toExponential(4)),
        builtInPotential_V: Number(Vbi.toFixed(3)),
        Ec_minus_Ef_eV: Number(ecEf.toFixed(4)),
        barrierHeight_CV_eV: Number(phiCV.toFixed(4)),
        rSquared: Number(reg.r2.toFixed(5)),
      };

      metricsEl.innerHTML = `
        <div class="ext-metric-card"><small>${zh ? "施主浓度 ND" : "Donor ND"}</small><strong>${ND.toExponential(3)} cm⁻³</strong></div>
        <div class="ext-metric-card"><small>${zh ? "内建电势 Vbi" : "Built-in Vbi"}</small><strong>${Vbi.toFixed(3)} V</strong></div>
        <div class="ext-metric-card"><small>EC − EF</small><strong>${ecEf.toFixed(4)} eV</strong></div>
        <div class="ext-metric-card"><small>ΦB (C–V)</small><strong>${phiCV.toFixed(4)} eV</strong></div>
        <div class="ext-metric-card"><small>${zh ? "线性拟合 R²" : "Fit R²"}</small><strong>${reg.r2.toFixed(5)}</strong></div>
        <div class="ext-metric-card"><small>${zh ? "参与拟合点数" : "Fit Points"}</small><strong>${fitPts.length}</strong></div>
      `;
      drawExtractorCanvas(transformed.map((p) => ({ x: p.v, y: p.invC2 })), reg, vMin, vMax, "Reverse V (V)", "A² / C² (cm⁴/F²)");
    }
  }

  function drawExtractorCanvas(pts, reg, vMin, vMax, xLbl, yLbl) {
    const canvas = document.getElementById("extCanvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 250;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const pad = { l: 64, r: 18, t: 22, b: 34 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const xOf = (x) => pad.l + ((x - minX) / Math.max(1e-6, maxX - minX)) * pw;
    const yOf = (y) => pad.t + ph - ((y - minY) / Math.max(1e-12, maxY - minY)) * ph;

    ctx.fillStyle = "#111513"; ctx.fillRect(0, 0, W, H);
    ctx.font = "10px monospace";

    // Highlight fit window
    const fx1 = Math.max(pad.l, xOf(vMin)), fx2 = Math.min(W - pad.r, xOf(vMax));
    if (fx2 > fx1) {
      ctx.fillStyle = "rgba(210, 255, 0, 0.1)";
      ctx.fillRect(fx1, pad.t, fx2 - fx1, ph);
    }

    // Grid
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ph / 4) * i;
      const val = maxY - ((maxY - minY) / 4) * i;
      ctx.strokeStyle = "rgba(244,244,237,0.1)";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = "#a6aea0";
      ctx.fillText(Math.abs(val) > 1000 ? val.toExponential(1) : val.toFixed(1), 6, y + 3);
    }

    // Data points
    pts.forEach((p) => {
      const inWin = p.x >= vMin && p.x <= vMax;
      ctx.beginPath(); ctx.arc(xOf(p.x), yOf(p.y), inWin ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = inWin ? "#d2ff00" : "#687063"; ctx.fill();
    });

    // Regression fit line
    ctx.beginPath();
    ctx.moveTo(xOf(vMin), yOf(reg.intercept + reg.slope * vMin));
    ctx.lineTo(xOf(vMax), yOf(reg.intercept + reg.slope * vMax));
    ctx.strokeStyle = "#f4f4ed"; ctx.lineWidth = 2.4; ctx.stroke();

    // X-axis numeric ticks
    for (let i = 0; i <= 4; i++) {
      const xv = minX + ((maxX - minX) / 4) * i;
      ctx.fillStyle = "#a6aea0";
      ctx.fillText(`${xv.toFixed(1)}`, xOf(xv) - 10, H - 18);
    }

    ctx.fillStyle = "#f4f4ed"; ctx.fillText(yLbl, pad.l, 14);
    ctx.fillStyle = "#a6aea0"; ctx.fillText(xLbl, W / 2 - 22, H - 5);
  }

  document.querySelectorAll("[data-ext-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-ext-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      extMode = btn.getAttribute("data-ext-mode");
      if (extMode === "iv") {
        document.getElementById("extTemp").value = "300";
        document.getElementById("extVmin").value = "0.10";
        document.getElementById("extVmax").value = "0.35";
        document.getElementById("extRawText").value = generateDemoIV();
      } else {
        document.getElementById("extTemp").value = "300";
        document.getElementById("extVmin").value = "-8.0";
        document.getElementById("extVmax").value = "-1.0";
        document.getElementById("extRawText").value = generateDemoCV();
      }
      updateExtLabel();
      runExtractor();
    });
  });

  document.getElementById("loadDemoExtBtn").addEventListener("click", () => {
    document.getElementById("extRawText").value = extMode === "iv" ? generateDemoIV() : generateDemoCV();
    runExtractor();
  });

  const extCsvFile = document.getElementById("extCsvFile");
  document.getElementById("uploadExtCsvBtn").addEventListener("click", () => extCsvFile.click());
  extCsvFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("extRawText").value = String(reader.result || "");
      runExtractor();
    };
    reader.readAsText(file);
  });

  document.getElementById("exportExtJsonBtn").addEventListener("click", () => {
    if (!lastExtResult) return;
    const blob = new Blob([JSON.stringify(lastExtResult, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `schottky_${extMode}_parameters.json`; a.click();
    URL.revokeObjectURL(url);
  });

  ["matPreset", "extArea", "extTemp", "extVmin", "extVmax", "extRawText"].forEach((id) => {
    document.getElementById(id).addEventListener("input", runExtractor);
  });

  // Initial Boot
  document.getElementById("extRawText").value = generateDemoIV();
  applyLang(currentLang);

  // Unified Kinetic Editorial Interaction Layer (Scroll Progress, Wipe Reveals, Precision Reticle, Magnetic CTAs)
  (function initKineticLayer() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bar = document.createElement("div");
    bar.className = "scroll-progress-bar";
    document.body.appendChild(bar);
    const updateBar = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = `${Math.min(100, Math.max(0, (window.scrollY / maxS) * 100)).toFixed(1)}%`;
    };
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();

    if (reduced) return;
    const targets = document.querySelectorAll(".section-kicker, .tf-card, .table-card, .boundary-card, .service-banner");
    targets.forEach((el) => {
      if (!el.classList.contains("section-kicker")) el.classList.add("kinetic-reveal");
    });
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("in-view"); obs.unobserve(en.target); }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => obs.observe(el));

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const dot = document.createElement("div"); dot.className = "sub-cursor-dot";
      const ring = document.createElement("div"); ring.className = "sub-cursor-ring";
      document.body.append(dot, ring);
      let mx = -100, my = -100, rx = -100, ry = -100;
      window.addEventListener("mousemove", (e) => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate3d(${mx - 3.5}px, ${my - 3.5}px, 0)`;
        const overDark = e.target.closest(".section-alt, .boundary-card, .wb-chart-col, .ext-chart-box, .service-banner, .footer");
        dot.classList.toggle("on-dark", Boolean(overDark));
        ring.classList.toggle("on-dark", Boolean(overDark));
        ring.classList.toggle("is-hover", Boolean(e.target.closest("a, button")));
      });
      (function loop() {
        rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
        const hw = ring.offsetWidth / 2;
        ring.style.transform = `translate3d(${(rx - hw).toFixed(1)}px, ${(ry - hw).toFixed(1)}px, 0)`;
        requestAnimationFrame(loop);
      })();

      document.querySelectorAll(".btn-primary, .back-hub").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          btn.style.transform = `translate3d(${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(1)}px, ${(((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(1)}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
      });
    }
  })();
})();
