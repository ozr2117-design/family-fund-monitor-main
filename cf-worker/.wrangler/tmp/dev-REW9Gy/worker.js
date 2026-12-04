var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var AUDIT_MEMO = {
  "\u6469\u6839\u5747\u8861\u7CBE\u9009\u6DF7\u5408A": {
    tag: "\u2705 \u51C6\u786E\u7387\u9AD8",
    text: "\u4E0A\u5468\u504F\u79BB\u503C\u57280.1-0.5\u4E4B\u95F4\uFF0C\u53EF\u4FE1\u5EA6\u9AD8",
    color: "#D4EDDA",
    text_color: "#155724"
  },
  "\u534E\u5B89\u54C1\u8D28\u7504\u9009\u6DF7\u5408A": {
    tag: "\u2705 \u51C6\u786E\u7387\u9AD8",
    text: "\u57FA\u672C\u8DDF\u51C0\u503C\u4E00\u81F4\uFF0C\u53EF\u4FE1\u5EA6\u9AD8",
    color: "#D4EDDA",
    text_color: "#155724"
  },
  "\u8D22\u901A\u5468\u671F\u4F18\u9009\u6DF7\u5408C": {
    tag: "\u{1F44C} \u504F\u5DEE\u53EF\u63A7",
    text: "\u504F\u79BB\u503C\u53EF\u63A5\u53D7\uFF0C\u53C2\u8003\u6027\u5F3A",
    color: "#D1ECF1",
    text_color: "#0C5460"
  },
  "\u8DEF\u535A\u8FC8\u4E2D\u56FD\u52A8\u529B\u80A1\u7968C": {
    tag: "\u{1F44C} \u504F\u5DEE\u53EF\u63A7",
    text: "\u504F\u79BB\u503C\u53EF\u63A5\u53D7\uFF0C\u53C2\u8003\u6027\u5F3A",
    color: "#D1ECF1",
    text_color: "#0C5460"
  }
};
var MARKET_INDICES = {
  sh000001: "\u4E0A\u8BC1\u6307\u6570",
  sz399673: "\u521B\u4E1A\u677F50",
  sh000688: "\u79D1\u521B50"
};
var FUND_CODES_MAP = {
  "\u8D22\u901A\u5468\u671F\u4F18\u9009\u6DF7\u5408C (025547)": "025547",
  "\u8D22\u901A\u79D1\u6280\u521B\u65B0\u6DF7\u5408C (008984)": "008984",
  "\u8DEF\u535A\u8FC8\u4E2D\u56FD\u52A8\u529B\u80A1\u7968C (020237)": "020237",
  "\u6469\u6839\u5747\u8861\u7CBE\u9009\u6DF7\u5408A (021273)": "021273",
  "\u534E\u5B89\u54C1\u8D28\u7504\u9009\u6DF7\u5408A (013680)": "013680"
};
var FUND_ALIASES = {
  "\u8D22\u901A\u5468\u671F\u4F18\u9009\u6DF7\u5408C (025547)": "\u8D22\u901A\u5468\u671F",
  "\u8D22\u901A\u79D1\u6280\u521B\u65B0\u6DF7\u5408C (008984)": "\u8D22\u901A\u79D1\u6280",
  "\u8DEF\u535A\u8FC8\u4E2D\u56FD\u52A8\u529B\u80A1\u7968C (020237)": "\u8DEF\u535A\u8FC8",
  "\u6469\u6839\u5747\u8861\u7CBE\u9009\u6DF7\u5408A (021273)": "\u6469\u6839\u5747\u8861",
  "\u534E\u5B89\u54C1\u8D28\u7504\u9009\u6DF7\u5408A (013680)": "\u534E\u5B89\u54C1\u8D28",
  "\u8D22\u901A\u5468\u671F\u4F18\u9009\u6DF7\u5408C": "\u8D22\u901A\u5468\u671F",
  "\u8D22\u901A\u79D1\u6280\u521B\u65B0\u6DF7\u5408C": "\u8D22\u901A\u79D1\u6280",
  "\u8DEF\u535A\u8FC8\u4E2D\u56FD\u52A8\u529B\u80A1\u7968C": "\u8DEF\u535A\u8FC8",
  "\u6469\u6839\u5747\u8861\u7CBE\u9009\u6DF7\u5408A": "\u6469\u6839\u5747\u8861",
  "\u534E\u5B89\u54C1\u8D28\u7504\u9009\u6DF7\u5408A": "\u534E\u5B89\u54C1\u8D28"
};
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunkSize = 32768;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}
__name(utf8ToBase64, "utf8ToBase64");
function base64ToUtf8(b64) {
  const clean = b64.replace(/\s/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}
__name(base64ToUtf8, "base64ToUtf8");
function getBeijingTime() {
  const now = /* @__PURE__ */ new Date();
  const utcMs = now.getTime();
  const bj = new Date(utcMs + 8 * 3600 * 1e3);
  const year = bj.getUTCFullYear();
  const month = String(bj.getUTCMonth() + 1).padStart(2, "0");
  const day = String(bj.getUTCDate()).padStart(2, "0");
  const hour = bj.getUTCHours();
  const minute = bj.getUTCMinutes();
  const weekday = bj.getUTCDay();
  const tVal = hour * 100 + minute;
  const isTrading = weekday >= 1 && weekday <= 5 && (tVal >= 930 && tVal <= 1130 || tVal >= 1300 && tVal <= 1500);
  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday,
    isTrading,
    dateStr: `${year}-${month}-${day}`,
    displayDate: `${year}\u5E74${Number(month)}\u6708${Number(day)}\u65E5`,
    shortTime: `${month}-${day} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    greeting: hour >= 5 && hour < 12 ? "Good Morning \u2600\uFE0F" : hour >= 12 && hour < 18 ? "Good Afternoon \u2615" : "Good Evening \u{1F319}"
  };
}
__name(getBeijingTime, "getBeijingTime");
function getBenchmarkCode(fundName) {
  if (fundName.includes("\u5468\u671F") || fundName.includes("\u5747\u8861")) {
    return ["sh000001", "\u4E0A\u8BC1"];
  }
  if (fundName.includes("\u6210\u957F") || fundName.includes("AI") || fundName.includes("\u4F18\u9009")) {
    return ["sz399006", "\u521B\u6307"];
  }
  return ["sh000001", "\u4E0A\u8BC1"];
}
__name(getBenchmarkCode, "getBenchmarkCode");
function isFundCode(code) {
  return /^\d{6}$/.test(code);
}
__name(isFundCode, "isFundCode");
function shortenFundName(name) {
  const cleaned = name.replace(/(混合型?|股票型?|债券型?|指数型?|[ABCDE类]+)$/g, "").trim();
  return cleaned.length > 4 ? cleaned.slice(0, 4) : cleaned;
}
__name(shortenFundName, "shortenFundName");
function getAuditStatus(estVal, actualVal) {
  if (actualVal === null || actualVal === void 0) return null;
  const diff = Math.abs(estVal - actualVal);
  if (diff <= 0.3) {
    return {
      tag: "\u2705 \u51C6\u786E\u7387\u9AD8",
      text: `\u504F\u5DEE\u4EC5 ${diff.toFixed(2)}%\uFF0C\u4F30\u503C\u975E\u5E38\u7CBE\u51C6`,
      color: "#D4EDDA",
      text_color: "#155724"
    };
  }
  if (diff <= 1) {
    return {
      tag: "\u{1F44C} \u504F\u5DEE\u53EF\u63A7",
      text: `\u504F\u5DEE ${diff.toFixed(2)}% \u5728\u6B63\u5E38\u8303\u56F4\u5185`,
      color: "#D1ECF1",
      text_color: "#0C5460"
    };
  }
  return {
    tag: "\u26A0\uFE0F \u504F\u5DEE\u8F83\u5927",
    text: `\u504F\u5DEE ${diff.toFixed(2)}%\uFF0C\u8BF7\u6CE8\u610F\u5E02\u573A\u5F02\u52A8`,
    color: "#FFF3CD",
    text_color: "#856404"
  };
}
__name(getAuditStatus, "getAuditStatus");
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
    if (streakType === "up" && val > 0 || streakType === "down" && val < 0) {
      count += 1;
    } else {
      break;
    }
  }
  stats.streak = count;
  stats.streak_type = streakType;
  return stats;
}
__name(getDashboardStats, "getDashboardStats");
function getGitHubToken(env, request) {
  const headerToken = request?.headers?.get("X-GitHub-Token");
  if (headerToken && headerToken.trim()) return headerToken.trim();
  return env.GITHUB_TOKEN || "";
}
__name(getGitHubToken, "getGitHubToken");
async function loadJsonFromGitHub(env, filename, token = "") {
  const owner = env.GITHUB_OWNER || "ozr2117-design";
  const repo = env.GITHUB_REPO || "family-fund-monitor-main";
  const branch = env.GITHUB_BRANCH || "main";
  if (token) {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filename}?ref=${branch}`;
    const res = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "family-wealth-worker"
      },
      cf: { cacheTtl: 0 }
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
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filename}?t=${Date.now()}`;
  const rawRes = await fetch(rawUrl, {
    headers: { "User-Agent": "family-wealth-worker" },
    cf: { cacheTtl: 15 }
  });
  if (!rawRes.ok) {
    return { data: {}, sha: null };
  }
  const data = await rawRes.json();
  return { data, sha: null };
}
__name(loadJsonFromGitHub, "loadJsonFromGitHub");
async function saveJsonToGitHub(env, filename, data, sha, message, token) {
  if (!token) {
    throw new Error("\u672A\u914D\u7F6E GITHUB_TOKEN\uFF0C\u65E0\u6CD5\u5199\u5165\u4ED3\u5E93\u3002\u8BF7\u5728 Worker \u73AF\u5883\u53D8\u91CF\u6216\u7F51\u9875\u8BBE\u7F6E\u4E2D\u914D\u7F6E\u3002");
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
      "User-Agent": "family-wealth-worker"
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub \u5199\u5165\u5931\u8D25 (${res.status}): ${errText.slice(0, 200)}`);
  }
  return await res.json();
}
__name(saveJsonToGitHub, "saveJsonToGitHub");
async function getRealtimePrice(stockCodes) {
  if (!stockCodes || !stockCodes.length) return {};
  const unique = [...new Set(stockCodes)];
  const url = `https://qt.gtimg.cn/q=${unique.join(",")}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }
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
        const pct = close > 0 ? (current - close) / close * 100 : 0;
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
__name(getRealtimePrice, "getRealtimePrice");
async function getFundEstimatedNav(fundCodes) {
  const result = {};
  await Promise.all(
    fundCodes.map(async (code) => {
      try {
        const url = `https://fundgz.1234567.com.cn/js/${code}.js?rt=${Date.now()}`;
        const res = await fetch(url, {
          headers: { Referer: "http://fund.eastmoney.com/" }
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
            date: gztime.length >= 10 ? gztime.slice(0, 10) : ""
          };
        }
      } catch {
      }
    })
  );
  return result;
}
__name(getFundEstimatedNav, "getFundEstimatedNav");
async function getOfficialNavPct(fundCode) {
  const url = `https://api.fund.eastmoney.com/f10/lsjz?fundCode=${fundCode}&pageIndex=1&pageSize=2&_=${Date.now()}`;
  try {
    const res = await fetch(url, {
      headers: {
        Referer: "http://fund.eastmoney.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      }
    });
    if (!res.ok) return [null, null];
    const json = await res.json();
    const list = json?.Data?.LSJZList;
    if (Array.isArray(list) && list.length >= 2) {
      const todayNav = parseFloat(list[0].DWJZ);
      const yestNav = parseFloat(list[1].DWJZ);
      if (yestNav > 0) {
        return [(todayNav - yestNav) / yestNav * 100, list[0].FSRQ];
      }
    } else if (Array.isArray(list) && list.length === 1) {
      return [parseFloat(list[0].JZZZL || "0"), list[0].FSRQ];
    }
  } catch {
  }
  return [null, null];
}
__name(getOfficialNavPct, "getOfficialNavPct");
async function fetchFundHoldings(fundCode) {
  const url = `https://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code=${fundCode}&topline=10&year=&month=`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        Referer: `http://fundf10.eastmoney.com/jjcc_${fundCode}.html`
      }
    });
    if (!res.ok) return [];
    const text = await res.text();
    const match = text.match(/content:"(.*?)",/s);
    if (!match) return [];
    const html = match[1];
    const holdings = [];
    const rows = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gis)].map((m) => m[1]);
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
    }
    return holdings;
  } catch {
    return [];
  }
}
__name(fetchFundHoldings, "fetchFundHoldings");
function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
__name(jsonResponse, "jsonResponse");
async function handleDashboard(env, request) {
  const token = getGitHubToken(env, request);
  const bj = getBeijingTime();
  const [fundsRes, navRes, factorRes] = await Promise.all([
    loadJsonFromGitHub(env, "funds.json", token),
    loadJsonFromGitHub(env, "nav_history.json", token),
    loadJsonFromGitHub(env, "factor_history.json", token)
  ]);
  const fundsConfig = fundsRes.data || {};
  const navCache = navRes.data || {};
  const factorHistory = factorRes.data || {};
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
    allSubFundCodes.length ? getFundEstimatedNav([...new Set(allSubFundCodes)]) : Promise.resolve({})
  ]);
  let totalProfit = 0;
  let totalPrincipal = 0;
  let signalMsg = null;
  const cards = [];
  for (const [name, info] of Object.entries(fundsConfig)) {
    const factor = Number(info.factor ?? 1);
    const principal = Number(info.holding_value ?? 0);
    const baseUnit = Number(info.base_unit ?? 1e3);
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
    const est = w > 0 ? val / w * factor : 0;
    const profit = principal * est / 100;
    totalProfit += profit;
    totalPrincipal += principal;
    const hStats = getDashboardStats(name, navCache);
    const yesProfit = principal * hStats.yesterday / 100;
    const [benchCode, benchName] = getBenchmarkCode(name);
    const benchVal = marketData[benchCode]?.change ?? 0;
    let signalType = null;
    let signalDesc = "";
    let actionAdvice = "";
    if (bj.hour >= 9 && bj.hour < 15 && est < -2.5 && est < benchVal) {
      signalType = "BUY";
      const multiplier = est < -4 ? 2 : 1;
      const buyAmt = baseUnit * multiplier;
      signalDesc = `\u8D85\u8DCC\u9519\u6740\uFF1A\u8DD1\u8F93${benchName} ${Math.abs(est - benchVal).toFixed(1)}%`;
      actionAdvice = `\u5EFA\u8BAE\u52A0\u4ED3: +\xA5${buyAmt.toLocaleString("en-US")}`;
      if (!signalMsg) signalMsg = "\u{1F3AF} \u51FA\u73B0\u52A0\u4ED3\u673A\u4F1A";
    } else if (bj.hour >= 9 && bj.hour < 15 && est > 3 && est > benchVal + 1.5) {
      signalType = "SELL";
      signalDesc = `\u77ED\u671F\u8FC7\u70ED\uFF1A\u8DD1\u8D62${benchName} ${Math.abs(est - benchVal).toFixed(1)}%`;
      actionAdvice = "\u5EFA\u8BAE\u5356\u51FA: 1/4 \u6301\u4ED3";
      if (!signalMsg) signalMsg = "\u{1F525} \u51FA\u73B0\u6B62\u76C8\u673A\u4F1A";
    }
    let auditData = null;
    if (navCache[name] && navCache[name][bj.dateStr] !== void 0) {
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
      audit_data: auditData
    });
  }
  cards.sort((a, b) => b.principal - a.principal);
  let totalActualProfit = 0;
  let actualDataReady = Object.keys(fundsConfig).length > 0;
  for (const [name, info] of Object.entries(fundsConfig)) {
    if (!navCache[name] || navCache[name][bj.dateStr] === void 0) {
      actualDataReady = false;
      break;
    }
    totalActualProfit += Number(info.holding_value ?? 0) * Number(navCache[name][bj.dateStr]) / 100;
  }
  let estDateStr = bj.displayDate;
  for (const d of Object.values(marketData)) {
    if (d?.date) {
      const ymd = d.date.split("-");
      if (ymd.length === 3) {
        estDateStr = `${ymd[0]}\u5E74${Number(ymd[1])}\u6708${Number(ymd[2])}\u65E5`;
        break;
      }
    }
  }
  const indices = Object.entries(MARKET_INDICES).map(([code, label]) => ({
    code,
    label,
    change: marketData[code]?.change ?? null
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
      est_yield_rate: totalPrincipal > 0 ? totalProfit / totalPrincipal * 100 : 0,
      actual_data_ready: actualDataReady,
      total_actual_profit: totalActualProfit,
      act_yield_rate: totalPrincipal > 0 ? totalActualProfit / totalPrincipal * 100 : 0,
      delta_val: totalActualProfit - totalProfit
    },
    cards,
    indices,
    factor_history: factorHistory
  });
}
__name(handleDashboard, "handleDashboard");
async function handleSaveConfig(env, request) {
  const token = getGitHubToken(env, request);
  const body = await request.json();
  const updates = body.updates || {};
  const { data: fundsConfig, sha } = await loadJsonFromGitHub(env, "funds.json", token);
  for (const [name, vals] of Object.entries(updates)) {
    if (fundsConfig[name]) {
      if (vals.holding_value !== void 0) fundsConfig[name].holding_value = Number(vals.holding_value);
      if (vals.base_unit !== void 0) fundsConfig[name].base_unit = Number(vals.base_unit);
    }
  }
  await saveJsonToGitHub(env, "funds.json", fundsConfig, sha, "Update Config via Cloudflare Web", token);
  return jsonResponse({ ok: true, message: "\u6301\u4ED3\u4E0E\u52A0\u4ED3\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF01" });
}
__name(handleSaveConfig, "handleSaveConfig");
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
  return jsonResponse({ ok: true, message: `\u6536\u76D8\u5B58\u8BC1\u5DF2\u4FDD\u5B58: ${bj.dateStr}` });
}
__name(handleSnapshot, "handleSnapshot");
async function handleAudit(env, request) {
  const token = getGitHubToken(env, request);
  const [{ data: fundsConfig, sha: fundsSha }, { data: history }, { data: factorHist, sha: fhSha }] = await Promise.all([
    loadJsonFromGitHub(env, "funds.json", token),
    loadJsonFromGitHub(env, "history.json", token),
    loadJsonFromGitHub(env, "factor_history.json", token)
  ]);
  const dates = Object.keys(history || {}).sort();
  if (!dates.length) return jsonResponse({ ok: true, message: "\u6682\u65E0\u5386\u53F2\u5FEB\u7167\u53EF\u4F9B\u5BA1\u8BA1" });
  const lastDate = dates[dates.length - 1];
  const audited = factorHist?.[lastDate] || {};
  let needSave = false;
  const currentSuccess = {};
  for (const [name, info] of Object.entries(fundsConfig)) {
    if (audited[name] !== void 0) continue;
    const raw = history[lastDate]?.[name];
    const code = FUND_CODES_MAP[name];
    if (raw !== void 0 && code) {
      const [offPct, offDate] = await getOfficialNavPct(code);
      if (offDate && offDate >= lastDate && raw !== 0 && offPct !== null) {
        const ratio = offPct / raw;
        let newF = info.factor || 1;
        if (Math.abs(raw) >= 0.2) {
          if (ratio > 0) {
            const clamped = Math.max(0.5, Math.min(2, ratio));
            newF = newF * 0.8 + clamped * 0.2;
          } else {
            newF = newF * 0.9 + 1 * 0.1;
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
    updatedFh[lastDate] = { ...updatedFh[lastDate] || {}, ...currentSuccess };
    await saveJsonToGitHub(env, "factor_history.json", updatedFh, fhSha, `Factor Log ${lastDate}`, token);
    return jsonResponse({ ok: true, message: `\u56E0\u5B50\u5DF2\u6821\u51C6 (${Object.keys(currentSuccess).length} \u53EA\u57FA\u91D1)` });
  }
  return jsonResponse({ ok: true, message: "\u4ECA\u65E5\u65E0\u9700\u66F4\u65B0\uFF08\u5DF2\u5BA1\u8BA1\u6216\u51C0\u503C\u672A\u516C\u5E03\uFF09" });
}
__name(handleAudit, "handleAudit");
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
    return jsonResponse({ ok: true, message: `\u6210\u529F\u66F4\u65B0 ${updates} \u53EA\u57FA\u91D1\u7684\u5B63\u62A5\u6301\u4ED3\uFF01` });
  }
  return jsonResponse({ ok: false, message: "\u672A\u80FD\u83B7\u53D6\u5230\u65B0\u6570\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" }, 400);
}
__name(handleUpdateHoldings, "handleUpdateHoldings");
var worker_default = {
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
      if (env.ASSETS) {
        return await env.ASSETS.fetch(request);
      }
      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return jsonResponse({ ok: false, error: err?.message || String(err) }, 500);
    }
  }
};

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-TYUuAp/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-TYUuAp/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
