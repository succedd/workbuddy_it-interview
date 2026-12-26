/* =========================================================================
 *  search.js  —  Fuse 模糊搜索 + 筛选 + 排序
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  S.questionTypes = Object.freeze(["单选题", "多选题", "判断题", "填空题", "简答题", "编程题", "场景题",
    "故障排查题", "系统设计题", "开放讨论题", "计算题", "配置题", "方案设计题", "性能优化题"]);
  const typeAliases = new Map([["开放讨论", "开放讨论题"], ["开放题", "开放讨论题"], ["场景排查题", "故障排查题"]]);
  S.questionType = value => typeAliases.get(value) || value;
  const sources = new Set(["manual", "ai", "import", "submission", "seed", "principles"]);
  S.sourceGroup = value => sources.has(value) ? value : /^https?:\/\//i.test(value || "") ? "url" : "other";

  S.SYNONYMS = {
    "缓存一致性": "Redis MySQL 分布式缓存 cache",
    "缓存": "cache Redis",
    "数据库": "DB MySQL",
    "消息队列": "MQ Kafka RabbitMQ RocketMQ",
    "微服务": "Spring Cloud Dubbo",
    "容器": "Docker Kubernetes K8s",
    "部署": "DevOps CI CD",
    "前端": "Vue React 浏览器 Web",
    "后端": "Java Spring 服务端",
    "大模型": "LLM AI RAG Agent",
    "检索增强": "RAG 向量检索",
    "认证": "JWT OAuth 登录",
    "并发": "线程 锁 多线程",
    "事务": "ACID 隔离级别"
  };
  S.PINYIN = {
    "缓存": "huancun",
    "数据库": "shujuku",
    "消息队列": "xiaoxiduilie",
    "微服务": "weifuwu",
    "容器": "rongqi",
    "部署": "bushu",
    "前端": "qianduan",
    "后端": "houduan",
    "大模型": "damoxing",
    "事务": "shiwu",
    "并发": "bingfa",
    "线程": "xiancheng",
    "锁": "suo"
  };

  const groups = [
    ["k8s", "kubernetes"], ["js", "javascript"], ["ts", "typescript"],
    ["jvm", "java虚拟机", "java 虚拟机"], ["gc", "垃圾回收", "垃圾收集"],
    ["mq", "消息队列", "message queue"], ["db", "数据库", "database", "shujuku"],
    ["llm", "大语言模型", "大模型"], ["rag", "检索增强生成", "检索增强"],
    ["ci/cd", "持续集成", "持续交付"], ["ioc", "控制反转"], ["aop", "面向切面"],
    ["cas", "比较并交换"], ["jwt", "json web token"], ["rpc", "远程过程调用"],
    ["mvcc", "多版本并发控制"], ["cache", "缓存"],
    ["i2c", "i²c"], ["golang", "go"], ["heap dump", "heapdump", "堆转储", "堆快照"],
    ["提示词", "prompt"], ["幻觉", "hallucination"], ["尾斜杠", "末尾斜杠", "trailing slash"]
  ];
  const equivalents = new Map(groups.flatMap(group => group.map(word => [word, group])));
  const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const documents = new WeakMap();
  const lazyIndexes=new WeakMap();
  const fields = [["title", 12], ["tags", 8], ["cat", 7], ["body", 4], ["positions", 2], ["answer", 1]];
  function matcher(words) {
    return new RegExp(words.map(word => {
      const escaped = escapeRegex(word);
      return /^[a-z0-9]+$/.test(word) ? "(?<![a-z0-9])" + escaped + "(?![a-z0-9])" : escaped;
    }).join("|"), "gi");
  }

  // 组合查询逐词求交集。别名只在本词组内扩展，避免把 JavaScript 当作 Java。
  function combined(docs, words, query) {
    const patterns = words.map(word => matcher(equivalents.get(word) || [word]));
    const hits = [];
    for (const item of docs) {
      let score = 0, matched = 0;
      const matches = [];
      for (const pattern of patterns) {
        let best = 0;
        for (const [key, weight] of fields) {
          if (!item[key]) continue;
          pattern.lastIndex = 0;
          if (!pattern.test(item[key])) continue;
          pattern.lastIndex = 0;
          const indices = Array.from(item[key].matchAll(pattern), m => [m.index, m.index + m[0].length - 1]);
          if (!best) best = weight;
          else if (key === "tags") best++;
          matches.push({ key, indices });
        }
        if (!best) break;
        score += best;
        matched++;
      }
      if (matched !== patterns.length) continue;
      const title = item.title.toLowerCase();
      if (title.includes(query)) score += 15;
      if (title.startsWith(query)) score += 2;
      if (item.tags.toLowerCase().split(" ", 1)[0] === query) score++;
      hits.push({ id: item.ref, score, matches });
    }
    return new Map(hits.sort((a,b) => b.score - a.score).map(h => [h.id, h.matches]));
  }

  S.aliases = function (q) {
    const hay = [q.title, q.body, q.answer, q.catName, (q.tags || []).join(" "), (q.positionNames || []).join(" ")].join(" ");
    let out = [];
    Object.keys(S.SYNONYMS).forEach(k => { if (hay.indexOf(k) >= 0) out.push(k, S.SYNONYMS[k]); });
    Object.keys(S.PINYIN).forEach(k => { if (hay.indexOf(k) >= 0) out.push(S.PINYIN[k]); });
    return out.join(" ");
  };

  S.build = function (questions) {
    const docs = questions.map(q => ({
      ref: q.id,
      title: q.title || "",
      body: q.body || "",
      answer: q.answer || "",
      tags: (q.tags || []).join(" "),
      positions: (q.positionNames || []).join(" "),
      cat: q.catName || "",
      alias: S.aliases(q)
    }));
    const fuse = new Fuse(docs, {
      keys: [
        { name: "title", weight: 0.4 },
        { name: "tags", weight: 0.2 },
        { name: "body", weight: 0.15 },
        { name: "positions", weight: 0.12 },
        { name: "answer", weight: 0.08 },
        { name: "cat", weight: 0.05 },
        { name: "alias", weight: 0.18 }
      ],
      includeMatches: true,
      threshold: 0.45,
      ignoreLocation: true,
      minMatchCharLength: 1
    });
    documents.set(fuse, docs);
    return fuse;
  };

  S.lazy=function(questions){const key={};lazyIndexes.set(key,{questions,index:null});return key;};
  S.run = function (fuse, term) {
    if (!term || !term.trim()) return null;
    const lazy=lazyIndexes.get(fuse);if(lazy){if(!lazy.index){lazy.index=S.build(lazy.questions);lazy.questions=null;}fuse=lazy.index;}
    const query = term.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ").replace(/\bpendding\b/g, "pending");
    if (query.length > 512) return new Map();
    const number = /^(?:#|题号\s*:?)\s*(\d+)$/.exec(query);
    if (number && documents.has(fuse)) {
      const id = Number(number[1]);
      return documents.get(fuse).some(item => item.ref === id) ? new Map([[id, []]]) : new Map();
    }
    const group = equivalents.get(query);
    const words = group ? [query] : [...new Set(query.replace(/\bheap dump\b/g, "heapdump")
      .replace(/高cpu/g, "高 cpu").replace(/cpu高/g, "cpu 高").split(" "))];
    const precise = group || /^(?:java|pending|cpu|\d{3}|\/\S+)$/.test(query) || query.endsWith("面试实录");
    if (documents.has(fuse) && (precise || words.length > 1)) {
      return combined(documents.get(fuse), words.length <= 10 ? words : [query], query);
    }
    const terms = group ? [query, ...group.filter(word => word !== query)] : [query];
    const map = new Map();
    const exact = matcher(terms);
    const strict = precise || query.length < 3;
    const hits = [];
    for (const word of terms) {
      for (const { item, matches } of fuse.search(word)) {
        if (map.has(item.ref)) continue;
        const found = [];
        for (const key of ["title", "tags", "cat", "body", "positions", "answer", "alias"]) {
          const value = item[key] || "";
          const indices = Array.from(value.matchAll(exact), m => [m.index, m.index + m[0].length - 1]);
          if (indices.length) found.push({ key, indices });
        }
        if (strict && !found.length) continue;
        const rank = !found.length ? 4 : found[0].key === "title" ?
          (item.title.toLowerCase().includes(query) ? 0 : 1) : found[0].key === "alias" ? 3 : 2;
        hits.push({ id: item.ref, rank, matches: found.length ? found : matches || [] });
        map.set(item.ref, true);
      }
    }
    return new Map(hits.sort((a, b) => a.rank - b.rank).map(row => [row.id, row.matches]));
  };

  S.highlight = function (text, matches, key) {
    if (!text) return "";
    const ranges = (matches || []).filter(m => m.key === key)
      .flatMap(m => m.indices || []).sort((a, b) => a[0] - b[0]);
    let out = "", cursor = 0;
    for (const [start, end] of ranges) {
      if (end < cursor || start >= text.length) continue;
      const from = Math.max(start, cursor);
      out += U.esc(text.slice(cursor, from)) + "<mark>" + U.esc(text.slice(from, end + 1)) + "</mark>";
      cursor = end + 1;
    }
    return out + U.esc(text.slice(cursor));
  };

  S.excerpt = function (text, matches) {
    const hit = matches.find(m => m.key === "answer")?.indices?.[0]?.[0] || 0;
    const start = Math.max(0, hit - 50);
    const fragment = (text || "").slice(start, start + 180);
    const indices = matches.filter(m => m.key === "answer").flatMap(m => m.indices || [])
      .map(([a,b]) => [a - start, b - start]).filter(([a,b]) => a >= 0 && b < fragment.length);
    return (start ? "…" : "") + S.highlight(fragment, [{ key: "answer", indices }], "answer");
  };

  /* 筛选 */
  S.filter = function (questions, f) {
    f = f || {};
    const types = f.type?.length ? f.type.map(S.questionType) : null;
    return questions.filter(q => {
      if (f.categoryId != null) {
        // 含子分类：调用方已展开，这里直接比较
        if (q.categoryId !== f.categoryId) return false;
      }
      if (f.difficulty && f.difficulty.length && f.difficulty.indexOf(q.difficulty) < 0) return false;
      if (types && !types.includes(S.questionType(q.type))) return false;
      if (f.source?.length && !f.source.includes(q.source) && !f.source.includes(S.sourceGroup(q.source))) return false;
      if (f.status && f.status.length && f.status.indexOf(q.status) < 0) return false;
      if (f.positions && f.positions.length) {
        const inter = (q.positionNames || []).filter(n => f.positions.indexOf(n) >= 0);
        if (!inter.length) return false;
      }
      if (f.tags && f.tags.length) {
        const inter = (q.tags || []).filter(t => f.tags.indexOf(t) >= 0);
        if (!inter.length) return false;
      }
      if (f.years && f.years.length && f.years.indexOf(q.years) < 0) return false;
      if (f.aiMin != null && (q.aiScore || 0) < f.aiMin) return false;
      if (f.aiMax != null && (q.aiScore || 0) > f.aiMax) return false;
      if (f.q && f.q.trim()) {
        const t = f.q.toLowerCase();
        const hay = ((q.title || "") + " " + (q.body || "") + " " + (q.tags || []).join(" ") + " " + (q.positionNames || []).join(" ") + " " + S.aliases(q)).toLowerCase();
        if (hay.indexOf(t) < 0) return false;
      }
      if (f.predicates && f.predicates.length && !f.predicates.every(p => p(q))) return false;
      return true;
    });
  };

  S.sort = function (arr, by) {
    const a = arr.slice();
    switch (by) {
      case "views": a.sort((x, y) => (y.views || 0) - (x.views || 0)); break;
      case "favorites": a.sort((x, y) => (y.favorites || 0) - (x.favorites || 0)); break;
      case "aiScore": a.sort((x, y) => (y.aiScore || 0) - (x.aiScore || 0)); break;
      case "updated":
      default: a.sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0)); break;
    }
    return a;
  };

  window.Search = S;
})();
