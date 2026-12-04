// Family Wealth - Cloudflare Worker Backend
// 1:1 复刻 app.py 全部功能，零依赖边缘加速版

const AUDIT_MEMO = {
  "摩根均衡精选混合A": {
    tag: "✅ 准确率高",
    text: "上周偏离值在0.1-0.5之间，可信度高",
    color: "#D4EDDA",
    text_color: "#155724",
  },
  "华安品质甄选混合A": {
    tag: "✅ 准确率高",
    text: "基本跟净值一致，可信度高",
    color: "#D4EDDA",
    text_color: "#155724",
  },
  "财通周期优选混合C": {
    tag: "👌 偏差可控",
    text: "偏离值可接受，参考性强",
    color: "#D1ECF1",
    text_color: "#0C5460",
  },
  "路博迈中国动力股票C": {
    tag: "👌 偏差可控",
    text: "偏离值可接受，参考性强",
    color: "#D1ECF1",
    text_color: "#0C5460",
  },
};

const MARKET_INDICES = {
  sh000001: "上证指数",
  sz399673: "创业板50",
  sh000688: "科创50",
};

const FUND_CODES_MAP = {
  "财通周期优选混合C (025547)": "025547",
  "财通科技创新混合C (008984)": "008984",
  "路博迈中国动力股票C (020237)": "020237",
  "摩根均衡精选混合A (021273)": "021273",
  "华安品质甄选混合A (013680)": "013680",
};

const FUND_ALIASES = {
  "财通周期优选混合C (025547)": "财通周期",
  "财通科技创新混合C (008984)": "财通科技",
  "路博迈中国动力股票C (020237)": "路博迈",
  "摩根均衡精选混合A (021273)": "摩根均衡",
  "华安品质甄选混合A (013680)": "华安品质",
  "财通周期优选混合C": "财通周期",
  "财通科技创新混合C": "财通科技",
  "路博迈中国动力股票C": "路博迈",
  "摩根均衡精选混合A": "摩根均衡",
  "华安品质甄选混合A": "华安品质",
};

// ==========================================
// 工具函数：Base64 UTF-8 & 北京时间
// ==========================================
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

function getBeijingTime() {
  const now = new Date();
  const utcMs = now.getTime();
  const bj = new Date(utcMs + 8 * 3600 * 1000);
  const year = bj.getUTCFullYear();
  const month = String(bj.getUTCMonth() + 1).padStart(2, "0");
  const day = String(bj.getUTCDate()).padStart(2, "0");
  const hour = bj.getUTCHours();
  const minute = bj.getUTCMinutes();
  const weekday = bj.getUTCDay(); // 0=Sun, 1=Mon ... 6=Sat
  const tVal = hour * 100 + minute;
  const isTrading =
    weekday >= 1 &&
    weekday <= 5 &&
    ((tVal >= 930 && tVal <= 1130) || (tVal >= 1300 && tVal <= 1500));

  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday,
    isTrading,
    dateStr: `${year}-${month}-${day}`,
    displayDate: `${year}年${Number(month)}月${Number(day)}日`,
    shortTime: `${month}-${day} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    greeting:
      hour >= 5 && hour < 12
        ? "Good Morning ☀️"
        : hour >= 12 && hour < 18
        ? "Good Afternoon ☕"
        : "Good Evening 🌙",
  };
}

function getBenchmarkCode(fundName) {
  if (fundName.includes("周期") || fundName.includes("均衡")) {
    return ["sh000001", "上证"];
  }
  if (fundName.includes("成长") || fundName.includes("AI") || fundName.includes("优选")) {
    return ["sz399006", "创指"];
  }
  return ["sh000001", "上证"];
}

function isFundCode(code) {
  return /^\d{6}$/.test(code);
}

function shortenFundName(name) {
  const cleaned = name.replace(/(混合型?|股票型?|债券型?|指数型?|[ABCDE类]+)$/g, "").trim();
  return cleaned.length > 4 ? cleaned.slice(0, 4) : cleaned;
}

function getAuditStatus(estVal, actualVal) {
  if (actualVal === null || actualVal === undefined) return null;
  const diff = Math.abs(estVal - actualVal);
  if (diff <= 0.3) {
    return {
      tag: "✅ 准确率高",
      text: `偏差仅 ${diff.toFixed(2)}%，估值非常精准`,
      color: "#D4EDDA",
      text_color: "#155724",
    };
  }
  if (diff <= 1.0) {
    return {
      tag: "👌 偏差可控",
      text: `偏差 ${diff.toFixed(2)}% 在正常范围内`,
      color: "#D1ECF1",
      text_color: "#0C5460",
    };
  }
  return {
    tag: "⚠️ 偏差较大",
    text: `偏差 ${diff.toFixed(2)}%，请注意市场异动`,
    color: "#FFF3CD",
    text_color: "#856404",
  };
}

function getDashboardStats(fundName, cache) {
  const stats = { yesterday: 0, streak: 0, streak_type: "none", last_date: "-", full_last_date: "" };
  if (!cache || !cache[fundName]) return stats;
  const history = cache[fundName];
  const dates = Object.keys(history).sort().reverse();
  if (!dates.length) return stats;

  const lastDate = dates[0];
  stats.yesterday = Number(history[lastDate]) || 0;
  stats.last_date = lastDate.slice(5);
  stats.full_last_date = lastDate;

  if (dates.length < 2) return stats;
  const firstVal = Number(history[dates[0]]) || 0;
  const streakType = firstVal > 0 ? "up" : firstVal < 0 ? "down" : "flat";

  let count = 1;
  for (let i = 1; i < dates.length; i++) {
    const val = Number(history[dates[i]]) || 0;
    if ((streakType === "up" && val > 0) || (streakType === "down" && val < 0)) {
      count += 1;
    } else {
      break;
    }
  }
  stats.streak = count;
  stats.streak_type = streakType;
  return stats;
}

// ==========================================
// GitHub REST API 读写
// ==========================================
function getGitHubToken(env, request) {
  const headerToken = request?.headers?.get("X-GitHub-Token");
  if (headerToken && headerToken.trim()) return headerToken.trim();
  return env.GITHUB_TOKEN || "";
}

async function loadJsonFromGitHub(env, filename, token = "") {
  const owner = env.GITHUB_OWNER || "ozr2117-design";
  const repo = env.GITHUB_REPO || "family-fund-monitor-main";
  const branch = env.GITHUB_BRANCH || "main";

  // 优先走 Contents API（带 token 或写操作前需要 sha）
  if (token) {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filename}?ref=${branch}`;
    const res = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "family-wealth-worker",
      },
      cf: { cacheTtl: 0 },
    });
    if (res.ok) {
      const json = await res.json();
      const text = base64ToUtf8(json.content || "");
      return { data: JSON.parse(text), sha: json.sha };
    }
    if (res.status === 404) {
      return { data: {}, sha: null };
    }
  }

  // 无 token 时走 raw.githubusercontent.com（零限流、秒开）
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filename}?t=${Date.now()}`;
  const rawRes = await fetch(rawUrl, {
    headers: { "User-Agent": "family-wealth-worker" },
    cf: { cacheTtl: 15 },
  });
  if (!rawRes.ok) {
    return { data: {}, sha: null };
  }
  const data = await rawRes.json();
  return { data, sha: null };
}

async function saveJsonToGitHub(env, filename, data, sha, message, token) {
  if (!token) {
    throw new Error("未配置 GITHUB_TOKEN，无法写入仓库。请在 Worker 环境变量或网页设置中配置。");
  }
  const owner = env.GITHUB_OWNER || "ozr2117-design";
  const repo = env.GITHUB_REPO || "family-fund-monitor-main";
  const branch = env.GITHUB_BRANCH || "main";
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filename}`;

  const content = utf8ToBase64(JSON.stringify(data, null, 4));
  const payload = { message, content, branch };
  if (sha) payload.sha = sha;

  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "family-wealth-worker",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub 写入失败 (${res.status}): ${errText.slice(0, 200)}`);
  }
  return await res.json();
}

// ==========================================
// 行情与基金接口抓取
// ==========================================
async function getRealtimePrice(stockCodes) {
  if (!stockCodes || !stockCodes.length) return {};
  const unique = [...new Set(stockCodes)];
  const url = `https://qt.gtimg.cn/q=${unique.join(",")}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  });
  if (!res.ok) return {};
  const buf = await res.arrayBuffer();
  let text = "";
  try {
    text = new TextDecoder("gbk").decode(buf);
  } catch {
    text = new TextDecoder("utf-8").decode(buf);
  }

  const priceData = {};
  const parts = text.split(";");
  for (const part of parts) {
    if (!part.includes('="')) continue;
    try {
      const [left, right] = part.split('="');
      const code = left.trim().split("=")[0].split("_").pop();
      const data = right.replace(/"$/, "").split("~");
      if (data.length > 30) {
        const name = (data[1] || "").replace(/\s+/g, "");
        const current = parseFloat(data[3]);
        const close = parseFloat(data[4]);
        const pct = close > 0 ? ((current - close) / close) * 100 : 0;
        let dataDate = "";
        const rawTime = data[30] || "";
        if (rawTime.length >= 8) {
          dataDate = `${rawTime.slice(0, 4)}-${rawTime.slice(4, 6)}-${rawTime.slice(6, 8)}`;
        }
        priceData[code] = { name, change: pct, date: dataDate };
      }
    } catch {
      continue;
    }
  }
  return priceData;
}

async function getFundEstimatedNav(fundCodes) {
  const result = {};
  await Promise.all(
    fundCodes.map(async (code) => {
      try {
        const url = `https://fundgz.1234567.com.cn/js/${code}.js?rt=${Date.now()}`;
        const res = await fetch(url, {
          headers: { Referer: "http://fund.eastmoney.com/" },
        });
        if (!res.ok) return;
        const text = await res.text();
        const m = text.match(/jsonpgz\((.+)\)/);
        if (m) {
          const data = JSON.parse(m[1]);
          const pct = parseFloat(data.gszzl || "0") || 0;
          const gztime = data.gztime || "";
          result[code] = {
            name: data.name || code,
            change: pct,
            date: gztime.length >= 10 ? gztime.slice(0, 10) : "",
          };
        }
      } catch {
        // ignore single failure
      }
    })
  );
  return result;
}

async function getOfficialNavPct(fundCode) {
  const url = `https://api.fund.eastmoney.com/f10/lsjz?fundCode=${fundCode}&pageIndex=1&pageSize=2&_=${Date.now()}`;
  try {
    const res = await fetch(url, {
      headers: {
        Referer: "http://fund.eastmoney.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) return [null, null];
    const json = await res.json();
    const list = json?.Data?.LSJZList;
    if (Array.isArray(list) && list.length >= 2) {
      const todayNav = parseFloat(list[0].DWJZ);
      const yestNav = parseFloat(list[1].DWJZ);
      if (yestNav > 0) {
        return [((todayNav - yestNav) / yestNav) * 100, list[0].FSRQ];
      }
    } else if (Array.isArray(list) && list.length === 1) {
      return [parseFloat(list[0].JZZZL || "0"), list[0].FSRQ];
    }
  } catch {
    // ignore
  }
  return [null, null];
}

async function fetchFundHoldings(fundCode) {
  const url = `https://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code=${fundCode}&topline=10&year=&month=`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        Referer: `http://fundf10.eastmoney.com/jjcc_${fundCode}.html`,
      },
    });
    if (!res.ok) return [];
    const text = await res.text();
    const match = text.match(/content:"(.*?)",/s);
    if (!match) return [];
    const html = match[1];
    const t1Match = html.match(/<table[^>]*>(.*?)<\/table>/is);
    const tableHtml = t1Match ? t1Match[1] : html;
    const holdings = [];
    const rows = [...tableHtml.matchAll(/<tr[^>]*>(.*?)<\/tr>/gis)].map((m) => m[1]);
    for (let i = 1; i < rows.length; i++) {
      const cols = [...rows[i].matchAll(/<td[^>]*>(.*?)<\/td>/gis)].map((m) => m[1]);
      if (cols.length >= 9) {
        const stockCode = cols[1].replace(/<[^>]+>/g, "").trim();
        const stockName = cols[2].replace(/<[^>]+>/g, "").trim();
        const weightStr = cols[6].replace(/<[^>]+>/g, "").trim().replace("%", "");
        const weight = parseFloat(weightStr);
        if (!Number.isNaN(weight) && stockCode) {
          let prefix = "sh";
          if (stockCode.length === 5) prefix = "hk";
          else if (stockCode.startsWith("6")) prefix = "sh";
          else if (stockCode.startsWith("0") || stockCode.startsWith("3")) prefix = "sz";
          else if (stockCode.startsWith("8") || stockCode.startsWith("4") || stockCode.startsWith("9")) prefix = "bj";
          holdings.push({ code: `${prefix}${stockCode}`, name: stockName, weight });
        }
      }
      if (holdings.length >= 10) break;
    }
    return holdings;
  } catch {
    return [];
  }
}

// ==========================================
// 核心路由处理器
// ==========================================
function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function handleDashboard(env, request) {
  const token = getGitHubToken(env, request);
  const bj = getBeijingTime();

  const [fundsRes, navRes, factorRes] = await Promise.all([
    loadJsonFromGitHub(env, "funds.json", token),
    loadJsonFromGitHub(env, "nav_history.json", token),
    loadJsonFromGitHub(env, "factor_history.json", token),
  ]);

  const fundsConfig = fundsRes.data || {};
  const navCache = navRes.data || {};
  const factorHistory = factorRes.data || {};

  // 收集所有需要查行情的股票/指数代码
  const allStockCodes = [...Object.keys(MARKET_INDICES), "sz399006"];
  const allSubFundCodes = [];
  for (const info of Object.values(fundsConfig)) {
    for (const s of info.holdings || []) {
      if (isFundCode(s.code)) allSubFundCodes.push(s.code);
      else allStockCodes.push(s.code);
    }
  }

  const [marketData, subFundData] = await Promise.all([
    getRealtimePrice(allStockCodes),
    allSubFundCodes.length ? getFundEstimatedNav([...new Set(allSubFundCodes)]) : Promise.resolve({}),
  ]);

  let totalProfit = 0;
  let totalPrincipal = 0;
  let signalMsg = null;
  const cards = [];

  for (const [name, info] of Object.entries(fundsConfig)) {
    const factor = Number(info.factor ?? 1.0);
    const principal = Number(info.holding_value ?? 0);
    const baseUnit = Number(info.base_unit ?? 1000);

    let val = 0;
    let w = 0;
    const stocks = [];
    const holdings = info.holdings || [];
    const hasSubFunds = holdings.some((s) => isFundCode(s.code));

    if (hasSubFunds) {
      for (const s of holdings) {
        const d = subFundData[s.code];
        if (d) {
          val += d.change * s.weight;
          w += s.weight;
          if (stocks.length < 10) stocks.push({ name: shortenFundName(d.name), pct: d.change });
        } else if (stocks.length < 10) {
          stocks.push({ name: shortenFundName(s.name || s.code), pct: null });
        }
      }
    } else {
      for (const s of holdings) {
        const d = marketData[s.code];
        if (d) {
          val += d.change * s.weight;
          w += s.weight;
          if (stocks.length < 10) stocks.push({ name: d.name, pct: d.change });
        }
      }
    }

    const est = w > 0 ? (val / w) * factor : 0;
    const profit = (principal * est) / 100;
    totalProfit += profit;
    totalPrincipal += principal;

    const hStats = getDashboardStats(name, navCache);
    const yesProfit = (principal * hStats.yesterday) / 100;

    // 买卖信号逻辑
    const [benchCode, benchName] = getBenchmarkCode(name);
    const benchVal = marketData[benchCode]?.change ?? 0;

    let signalType = null;
    let signalDesc = "";
    let actionAdvice = "";

    if (bj.hour >= 9 && bj.hour < 15 && est < -2.5 && est < benchVal) {
      signalType = "BUY";
      const multiplier = est < -4.0 ? 2 : 1;
      const buyAmt = baseUnit * multiplier;
      signalDesc = `超跌错杀：跑输${benchName} ${Math.abs(est - benchVal).toFixed(1)}%`;
      actionAdvice = `建议加仓: +¥${buyAmt.toLocaleString("en-US")}`;
      if (!signalMsg) signalMsg = "🎯 出现加仓机会";
    } else if (bj.hour >= 9 && bj.hour < 15 && est > 3.0 && est > benchVal + 1.5) {
      signalType = "SELL";
      signalDesc = `短期过热：跑赢${benchName} ${Math.abs(est - benchVal).toFixed(1)}%`;
      actionAdvice = "建议卖出: 1/4 持仓";
      if (!signalMsg) signalMsg = "🔥 出现止盈机会";
    }

    // 审计胶囊
    let auditData = null;
    if (navCache[name] && navCache[name][bj.dateStr] !== undefined) {
      auditData = getAuditStatus(est, Number(navCache[name][bj.dateStr]));
    }
    if (!auditData) {
      for (const [k, v] of Object.entries(AUDIT_MEMO)) {
        if (name.includes(k)) {
          auditData = v;
          break;
        }
      }
    }

    const shortRaw = name.split("(")[0].trim();
    const displayName = FUND_ALIASES[name] || FUND_ALIASES[shortRaw] || shortRaw;

    cards.push({
      name: shortRaw,
      display_name: displayName,
      full_name: name,
      factor,
      base_unit: baseUnit,
      est,
      profit,
      principal,
      stocks,
      signal_type: signalType,
      signal_desc: signalDesc,
      action_advice: actionAdvice,
      h_stats: hStats,
      yes_profit: yesProfit,
      audit_data: auditData,
    });
  }

  cards.sort((a, b) => b.principal - a.principal);

  // 今日实际收益
  let totalActualProfit = 0;
  let actualDataReady = Object.keys(fundsConfig).length > 0;
  for (const [name, info] of Object.entries(fundsConfig)) {
    if (!navCache[name] || navCache[name][bj.dateStr] === undefined) {
      actualDataReady = false;
      break;
    }
    totalActualProfit += (Number(info.holding_value ?? 0) * Number(navCache[name][bj.dateStr])) / 100;
  }

  // 行情日期
  let estDateStr = bj.displayDate;
  for (const d of Object.values(marketData)) {
    if (d?.date) {
      const ymd = d.date.split("-");
      if (ymd.length === 3) {
        estDateStr = `${ymd[0]}年${Number(ymd[1])}月${Number(ymd[2])}日`;
        break;
      }
    }
  }

  // 底部大盘
  const indices = Object.entries(MARKET_INDICES).map(([code, label]) => ({
    code,
    label,
    change: marketData[code]?.change ?? null,
  }));

  return jsonResponse({
    ok: true,
    has_server_token: Boolean(env.GITHUB_TOKEN),
    time: bj,
    est_date_str: estDateStr,
    signal_msg: signalMsg,
    summary: {
      total_profit: totalProfit,
      total_principal: totalPrincipal,
      est_yield_rate: totalPrincipal > 0 ? (totalProfit / totalPrincipal) * 100 : 0,
      actual_data_ready: actualDataReady,
      total_actual_profit: totalActualProfit,
      act_yield_rate: totalPrincipal > 0 ? (totalActualProfit / totalPrincipal) * 100 : 0,
      delta_val: totalActualProfit - totalProfit,
    },
    cards,
    indices,
    factor_history: factorHistory,
  });
}

async function handleSaveConfig(env, request) {
  const token = getGitHubToken(env, request);
  const body = await request.json();
  const updates = body.updates || {};

  const { data: fundsConfig, sha } = await loadJsonFromGitHub(env, "funds.json", token);
  for (const [name, vals] of Object.entries(updates)) {
    if (fundsConfig[name]) {
      if (vals.holding_value !== undefined) fundsConfig[name].holding_value = Number(vals.holding_value);
      if (vals.base_unit !== undefined) fundsConfig[name].base_unit = Number(vals.base_unit);
    }
  }
  await saveJsonToGitHub(env, "funds.json", fundsConfig, sha, "Update Config via Cloudflare Web", token);
  return jsonResponse({ ok: true, message: "持仓与加仓配置已保存！" });
}

async function handleSnapshot(env, request) {
  const token = getGitHubToken(env, request);
  const bj = getBeijingTime();
  const { data: fundsConfig } = await loadJsonFromGitHub(env, "funds.json", token);
  const allCodes = [];
  for (const f of Object.values(fundsConfig)) {
    for (const s of f.holdings || []) allCodes.push(s.code);
  }
  const prices = await getRealtimePrice(allCodes);
  const snapshotData = {};
  for (const [name, info] of Object.entries(fundsConfig)) {
    let val = 0;
    let w = 0;
    for (const s of info.holdings || []) {
      if (prices[s.code]) {
        val += prices[s.code].change * s.weight;
        w += s.weight;
      }
    }
    snapshotData[name] = w > 0 ? Number((val / w).toFixed(4)) : 0;
  }
  const { data: history, sha } = await loadJsonFromGitHub(env, "history.json", token);
  history[bj.dateStr] = snapshotData;
  await saveJsonToGitHub(env, "history.json", history, sha, `Snapshot ${bj.dateStr}`, token);
  return jsonResponse({ ok: true, message: `收盘存证已保存: ${bj.dateStr}` });
}

async function handleAudit(env, request) {
  const token = getGitHubToken(env, request);
  const [{ data: fundsConfig, sha: fundsSha }, { data: history }, { data: factorHist, sha: fhSha }] =
    await Promise.all([
      loadJsonFromGitHub(env, "funds.json", token),
      loadJsonFromGitHub(env, "history.json", token),
      loadJsonFromGitHub(env, "factor_history.json", token),
    ]);

  const dates = Object.keys(history || {}).sort();
  if (!dates.length) return jsonResponse({ ok: true, message: "暂无历史快照可供审计" });

  const lastDate = dates[dates.length - 1];
  const audited = factorHist?.[lastDate] || {};
  let needSave = false;
  const currentSuccess = {};

  for (const [name, info] of Object.entries(fundsConfig)) {
    if (audited[name] !== undefined) continue;
    const raw = history[lastDate]?.[name];
    const code = FUND_CODES_MAP[name];
    if (raw !== undefined && code) {
      const [offPct, offDate] = await getOfficialNavPct(code);
      if (offDate && offDate >= lastDate && raw !== 0 && offPct !== null) {
        const ratio = offPct / raw;
        let newF = info.factor || 1.0;
        if (Math.abs(raw) >= 0.2) {
          if (ratio > 0) {
            const clamped = Math.max(0.5, Math.min(2.0, ratio));
            newF = newF * 0.8 + clamped * 0.2;
          } else {
            newF = newF * 0.9 + 1.0 * 0.1;
          }
          newF = Math.max(0.65, Math.min(1.35, Number(newF.toFixed(4))));
        }
        fundsConfig[name].factor = newF;
        currentSuccess[name] = newF;
        needSave = true;
      }
    }
  }

  if (needSave) {
    await saveJsonToGitHub(env, "funds.json", fundsConfig, fundsSha, `Audit ${lastDate}`, token);
    const updatedFh = factorHist && typeof factorHist === "object" ? factorHist : {};
    updatedFh[lastDate] = { ...(updatedFh[lastDate] || {}), ...currentSuccess };
    await saveJsonToGitHub(env, "factor_history.json", updatedFh, fhSha, `Factor Log ${lastDate}`, token);
    return jsonResponse({ ok: true, message: `因子已校准 (${Object.keys(currentSuccess).length} 只基金)` });
  }
  return jsonResponse({ ok: true, message: "今日无需更新（已审计或净值未公布）" });
}

async function handleUpdateHoldings(env, request) {
  const token = getGitHubToken(env, request);
  const { data: fundsConfig, sha } = await loadJsonFromGitHub(env, "funds.json", token);
  let updates = 0;

  await Promise.all(
    Object.entries(fundsConfig).map(async ([name, info]) => {
      const code = FUND_CODES_MAP[name];
      if (!code) return;
      const newHoldings = await fetchFundHoldings(code);
      if (newHoldings && newHoldings.length > 0) {
        fundsConfig[name].holdings = newHoldings;
        updates += 1;
      }
    })
  );

  if (updates > 0) {
    await saveJsonToGitHub(env, "funds.json", fundsConfig, sha, "Auto Update Holdings via Cloudflare Web", token);
    return jsonResponse({ ok: true, message: `成功更新 ${updates} 只基金的季报持仓！` });
  }
  return jsonResponse({ ok: false, message: "未能获取到新数据，请稍后重试。" }, 400);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === "/api/dashboard" && request.method === "GET") {
        return await handleDashboard(env, request);
      }
      if (path === "/api/save-config" && request.method === "POST") {
        return await handleSaveConfig(env, request);
      }
      if (path === "/api/snapshot" && request.method === "POST") {
        return await handleSnapshot(env, request);
      }
      if (path === "/api/audit" && request.method === "POST") {
        return await handleAudit(env, request);
      }
      if (path === "/api/update-holdings" && request.method === "POST") {
        return await handleUpdateHoldings(env, request);
      }

      // 其余静态资源交给 Workers Static Assets
      if (env.ASSETS) {
        return await env.ASSETS.fetch(request);
      }
      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return jsonResponse({ ok: false, error: err?.message || String(err) }, 500);
    }
  },
};
