// Cloudflare Pages 高级模式 Worker（_worker.js）—— 反爬守卫 v2
// ---------------------------------------------------------------
// 为什么需要它：本站原先在 GitHub Pages 上是纯静态托管，没有任何边缘计算能力，
// 于是 data/published.json（整库题目+答案，约 2MB）只要一条 curl 就能整包拿走；
// q/*.html 又是 1228 个把「完整答案」写进 ld+json 的分享页，沿公开的 sitemap
// 走一遍同样等于整库下载。迁移到 Cloudflare Pages 后，终于有一层可编程边缘，
// 于是把「数据 / 分享页」两条出口收在这里。
//
// 技术约束：wrangler pages deploy 不支持 functions/ 目录（那是 Dashboard
// 直传才有的能力），只认高级模式 _worker.js，故本文件即全部守卫逻辑；
// 非受保护路径一律原样透传给静态资源（env.ASSETS）。
//
// 三道闸门：
//   ① 仓库内部文件（tools/ cloudflare/ netlify/ HANDOVER.md …）→ 404，不出面
//   ② /data/*  → 必须先过 UA 过滤，再要求「浏览器信号」
//                （Sec-Fetch-Site: same-origin/same-site 或同源 Referer）
//   ③ /q/*    → 放行搜索引擎（保 SEO），拦批量采集工具与脚本（AI 爬虫 2026-11-19 起放行）
//
// ⚠️ 诚实边界（别高估这层防护）：
//   这是「应用层」防护，能挡掉 99% 的随意采集（curl 一把梭、现成爬虫框架、
//   现成 SEO 采集工具），但挡不住「自己会改请求头、还肯花钱租代理池」的定向攻击——
//   伪造 UA + 手工补 Sec-Fetch-Site 仍可拿到 data/published.json。
//   ✅ 2026-09-21 起域名换为自购的 itinterview.com.cn，zone 就在本账号下
//   （id 48961f3585fdc652af950bd2163c0382），**因此现在可以叠加 Zone 级防护**：
//   Security Level / Bot Fight Mode / WAF 自定义规则（免费版 5 条）/ Rate Limiting /
//   HSTS。这些在旧的 is-a.dev 时代做不到（当时 DNS 归属 is-a.dev 项目、不在本账号）。
//   建议：Cloudflare 后台开 Bot Fight Mode + Security Level=High，
//   把这里从「应用层」升级为「网络层」防护。
//   要再进一步只能改产品形态：把答案从分享页/静态 JSON 里挪到需要登录的接口。
//
// 第四道闸门（2026-09-22 加）：传输层与响应头加固
//   · http → https 301（兜底）
//   · HSTS：max-age=15552000(180d) + includeSubDomains，刻意不开 preload
//   · nosniff / frame-ancestors 'self' / Referrer-Policy
//   为什么放这里而不是全靠 zone 面板：
//     本机 wrangler OAuth 只有 zone:read；仓库 Secret 那个 CLOUDFLARE_API_TOKEN
//     在 CI 里实测也缺 Zone Settings 权限（报 9109）——两条通道都改不了 zone 设置。
//     所以凡「能靠响应头等效实现」的一律在应用层落地，不依赖任何面板操作；
//     浏览器视角这些头与面板开关的产物完全一样。
//     还没做、也做不了的两件（须 zone 权限，脚本已备在 tools/ci/zone-security.py）：
//     最低 TLS 版本、关闭「随机加密」(opportunistic_encryption，它会让百度爬虫抓取失败)。
//   刻意不开的两项：Security Level=High（误伤走代理的国内访客）、
//     Bot Fight Mode（实测挡 Baiduspider，本站百度流量是主力）。理由同见该脚本。
//
// 第五道闸门（2026-09-24 加）：端口闸门
//   只放行 80 / 443。Cloudflare 除 443 外还支持 2053 / 2087 / 2096 / 8443
//   等备用 HTTPS 端口，实测这几个端口能取到与本域**完全一致**的完整页面
//   （HTTP 200 + 同一份 index.html）⇒ 同一份内容在多个端口重复对外暴露，
//   端口扫描器每一发都拿到 200，且每发都真实消耗一次 Pages 静态请求 +
//   本 Worker 调用（用量巡检 tools/cf-quota-check.py 的告警即由此而来）。
//   等价的一条 Zone 级 WAF 自定义规则可挡在 Worker 之前（见 README），
//   但令牌无 Zone WAF 权限，故在应用层等效落地。

const BOT_RE = new RegExp(
  [
    // SEO / 批量采集工具
    "MJ12bot",
    "AhrefsBot",
    "SemrushBot",
    "DotBot",
    "DataForSeoBot",
    "Barkrowler",
    "serpstatbot",
    "MegaIndex",
    "ZoominfoBot",
    "Screaming Frog",
    // 通用脚本 / 无头客户端
    "Scrapy",
    "python-requests",
    "python-urllib",
    "aiohttp",
    "httpx",
    "Go-http-client",
    "okhttp",
    "libwww-perl",
    "curl/",
    "Wget/",
    "httpclient",
    "node-fetch",
    "undici",
    "HeadlessChrome",
    "PhantomJS",
    "Selenium",
    "Playwright",
    "Puppeteer"
  ].join("|"),
  "i"
);

// 搜索引擎白名单：命中即放行，保证 SEO 不受伤
const SEARCH_BOTS = new RegExp(
  [
    "Googlebot",
    "Google-InspectionTool",
    "Storebot-Google",
    "AdsBot-Google",
    "Mediapartners-Google",
    "Bingbot",
    "msnbot",
    "BingPreview",
    "Baiduspider",
    "YisouSpider",
    "Sogou web spider",
    "Sogou inst spider",
    "Sogou News Spider",
    "360Spider",
    "HaosouSpider",
    "YandexBot",
    "YandexImages",
    "DuckDuckBot",
    "Applebot",
    "Slurp",
    "Naver",
    "PetalBot",
    "Bravebot",
    "Qwantify",
    "SeznamBot",
    "ShenmaBot",
    "ToutiaoSpider"
  ].join("|"),
  "i"
);

// 搜索引擎自有 ASN 的组织名特征（用于识破「UA 自称 Googlebot、IP 却在某云主机」）。
// 取的是「包含即匹配」的粗粒度词，宁可放宽也不能误伤真实收录。
const SEARCH_ORG_RE = new RegExp(
  [
    "google",
    "microsoft",
    "bing",
    "baidu",
    "yandex",
    "duckduckgo",
    "amazon",
    "apple",
    "yahoo",
    "oath",
    "verizon",
    "naver",
    "huawei",
    "brave",
    "seznam",
    "qwant",
    "sogou",
    "tencent",
    "qihoo",
    "bytedance",
    "toutiao",
    "alibaba",
    "chinamobile",
    "unicom",
    "telecom"
  ].join("|"),
  "i"
);

// 仓库内部文件：本来就不该出现在发布目录，命中即 404（防目录探测拿源码/流水线）
const INTERNAL_RE =
  /^\/(tools|cloudflare|netlify|functions|\.git|\.github)(\/|$)|^\/(HANDOVER\.md|README\.md|netlify\.toml|package\.json|package-lock\.json|wrangler\.(toml|jsonc|json))$|^\/\./i;

// 只把确切的公开页面映射到首页壳，绝不按 /tools 下的文件路径读取资源。
// Replaced by the Pages build from the recorder HTML meta; unbuilt source is conservative.
const RECORDER_BUILD_VERSION = "20270102f";
const RELEASE_ASSETS = {"current":{"version":"20270102f","assets":{"/css/ai-center.css":{"sha256":"4af3e4234935862c5136a740cc57aa992c76a86fe7edc475a8617cd631028e03","bytes":20935},"/css/ai-lab.css":{"sha256":"d03fdd4efd2cb0dab10a2a94d4da954d500ae75e96bc3c2499ba5cac601913a5","bytes":9852},"/css/bundle.css":{"sha256":"051ea4f9620033f9c1fa26e0340edfa94fc7577c71f20259ef9262372bd218b0","bytes":266014},"/css/local-diff.css":{"sha256":"c7a9428d77ef9decd8b6165b3b5a81d3cbf663e0e9a0c781d6e09a7417ad632d","bytes":6066},"/css/local-net.css":{"sha256":"6dfa43c41b5aede34efb06402f6b53b35612772dfa9962de68304426a0704861","bytes":15566},"/css/local-prompt.css":{"sha256":"dd39281c9baa9e144246a8a2d9c35a02d61167a11c5933593c61fdd930f144ec","bytes":6359},"/css/local-selector.css":{"sha256":"aba662829d8fdab3c4a5539cc65a6894cace8a93f1d9bbecb19eedadbf9d0a66","bytes":5195},"/css/local-workbench.css":{"sha256":"1636572dace15ceb6ed893c51aae62acf3a2251e2231f6f871cde545e7468b69","bytes":1285},"/css/recorder-palettes.css":{"sha256":"fe82da3c94fbe0243f02b44f1bb28749fcf7c82c18772d89dc450deb194092f6","bytes":1799},"/css/recorder-runtime.css":{"sha256":"f47f5fb91ef2912a0382882cae0e21a38bb111cc7da41f1d6b5db0589dd1553f","bytes":16226},"/css/recorder-tools.css":{"sha256":"d33cdddd136fd86822df1e351ecda9501ff3ff709653402a0d805559b36cea4f","bytes":1040},"/css/screen-recorder.css":{"sha256":"b04e0c78b7efc1cb35430b7b9f7e4bdbe1d6165605c67d80910cd84a63f655cb","bytes":10202},"/css/software.css":{"sha256":"bf891658492e594a87451c8c4276bf9eb34dba209b008dc762077e7bcec014e7","bytes":3917},"/css/theme-menu.css":{"sha256":"2b6ff42a7f120ac6f6021800f418b25beaea19e0a753f6283d0ed5808e18e543","bytes":3182},"/css/tool-kits.css":{"sha256":"cede4b99fe7ade49a8f67c7d09b21d73d612946d35d2115d38a60a4a7b75ed77","bytes":2377},"/data/seed.js":{"sha256":"9d4444cd0e3cee3a02eb98228c2e5c38ff886c7964fd26330ce2357829439ef3","bytes":163496},"/data/tech-maps.json":{"sha256":"55d151270e3150177f905b9366dbbe9b2e3759a31569fba0f05d606ad667b341","bytes":10882},"/js/account.js":{"sha256":"6302c8a1a3c09b0292f3b3a5343b727bb6bd87d3a89ddc55c61c4244e02f40de","bytes":51246},"/js/admin-publish.js":{"sha256":"4fc6d81431125c75ab04f1ecbcec43e93ae67f1d6e520836665ba722a3a79333","bytes":23033},"/js/aiprompts.js":{"sha256":"b899317f8d9e92bf6c48d7e18616dde6d1c934b07d2991857e4bd52a1ab39936","bytes":5929},"/js/answer-coach.js":{"sha256":"4d2100f22b91f493597f09fad520d2a6442c38724a949674206eaa8477fc263e","bytes":30635},"/js/api.js":{"sha256":"422f9747071281516d031b3e8e83f8654260f0f94fb01d7bae59d7b702c2a592","bytes":15409},"/js/app.js":{"sha256":"2eeccf3aaf888236fadaf2769adee9b166e7e02909dd1053e88dc8ac60c38079","bytes":597283},"/js/auth.js":{"sha256":"948dedd402b8e9df738d35a2d2a7434622c1ee92abe6bf8015a279308ae87463","bytes":2013},"/js/backup.js":{"sha256":"813f077d39b553e61316a16c6255053c5fc8dff1cd281619c5a51e811bff00fb","bytes":13966},"/js/bank-catalog.js":{"sha256":"b2ecc16330b17b460199364325b4bed6add6c12f1c13cde499e648d5287a7796","bytes":29940},"/js/bank-labs.js":{"sha256":"eaa91fd3f249747ddd1846ed4ba3b538668e352777a0aad6297490d472102316","bytes":78899},"/js/bank-practice.js":{"sha256":"8a6b909ce2d3920ae5726df02ae8fbb2b21dd898ef3975315cff53ddb77c52ca","bytes":6244},"/js/boot-loader.js":{"sha256":"3537bc26ddd37f2f0dfe06586696b05fc6349e43a433b7eb64c51ca4ac570cde","bytes":18904},"/js/boot-tail.js":{"sha256":"2b4245d4338163c92843728e3f6641c27e9f0f06d8a7fbbc56a9c3d3bb1c29c1","bytes":6089},"/js/bundle/bundle-app.js":{"sha256":"96d996bf1b764c2e0ed9bf914c7f70b7e70dfc830f9333a728db2d3fb1b605c3","bytes":807243},"/js/bundle/bundle-core.js":{"sha256":"b954420cfee2f7507cd195eafab57ef7d0e07c29e642e24b87141eff986d370b","bytes":192032},"/js/bundle/bundle-extra.js":{"sha256":"4783dc73648560c0bfc2c4a48e3576d5a16115101107b0c9cb467cc59595e489","bytes":367414},"/js/bundle/bundle-fast.js":{"sha256":"fce62613cd050139e6eef769f752233095f53b7283b79fdf1ae9fc80df3d343c","bytes":157640},"/js/bundle/bundle-vendor.js":{"sha256":"d62dc42cba8c36c4c81ff71f8e427008624523ae8826ce2a82fc75920d3e775a","bytes":178813},"/js/cleanaway.js":{"sha256":"e15658b90241c394843b0225ade0f620ed65c499d46b80831de37cf6d2811b20","bytes":5264},"/js/cloud-proxy-lab.js":{"sha256":"5e72005ab1b8ea8349366163e86692b23fce03ad666b6cf68354a6a5b91fd707","bytes":12579},"/js/cloud-support.js":{"sha256":"f76a1d00a5d076b0941bb72e7300ba89658fdd702785871d8a2c75b6b328895c","bytes":38718},"/js/cloud-workshop.js":{"sha256":"eed138d6068a77bdfe7739375dfa5d6fc917ed510df59eaa36d7ccf636642176","bytes":34384},"/js/cloud.js":{"sha256":"b0d36750d778bf81361e37c9d5b45355a74a8b78be6af483a738a27964d8c544","bytes":67064},"/js/daily-quote.js":{"sha256":"4185bb67ff0f1725ed33f5a26d6682e277c64878c685a566128c44a87018bcb2","bytes":25964},"/js/db.js":{"sha256":"7f48eb455ff5dc82e13d1267b181ca41163f0d12d4d48ec5ddc74104176a1e95","bytes":21753},"/js/docs-data.js":{"sha256":"738d1defdf29f90b9c7915da78b221796001804e8da7cd23a97f06c894a52414","bytes":128053},"/js/docs-loader.js":{"sha256":"2f7504beaf9ba54557d05931207f3f00b3807e0302c99b547fa60033096fc635","bytes":2464},"/js/docs.js":{"sha256":"206f49a500f7e9a407bd9bdd4cccf67107a223195e31ea9e5c8a20d4ef058227","bytes":48835},"/js/docs/ai-career.js":{"sha256":"12add4354b2b27f10345252ffd91627345afd57f3dd4d66dff049747d04bbc64","bytes":47008},"/js/docs/ai-center.js":{"sha256":"0d26fe03e1f7262d47550dabea4d298eda068a0091c4c0abe7ac382f54104aa6","bytes":47715},"/js/docs/ai-classroom.js":{"sha256":"fae84b14acd549c5a74c9b68c08ef7739b530aa2334924f4ecca7676bcc779ad","bytes":25073},"/js/docs/ai-lab.js":{"sha256":"5bb00ff0a31404f03c0e4263714bdf9b7340bcf26ee8bd8ce09583f11b5978e4","bytes":113890},"/js/docs/ai.js":{"sha256":"13154731b82eb5d0f77726df9aafb18b6c67834826626e20ebf58bb3138f1a56","bytes":108042},"/js/docs/aicoding.js":{"sha256":"af312ec39b9db46b686b4ac9cb7a6611bed7abfd99fd657e9549f376b43758e6","bytes":59743},"/js/docs/algo.js":{"sha256":"b956dd7815468da7c1f6666b4f760a7342b4c8969fa508496e9f02a90360fd14","bytes":52741},"/js/docs/bigdata.js":{"sha256":"0612f8a95a62f17e5e97f9fba4c454fc64dd293aacb6b4cd01ae53759b8f7ca3","bytes":37228},"/js/docs/career.js":{"sha256":"0b012564187e9430868c41be84b00f87505589c8aebffdde58285a35883d4451","bytes":55816},"/js/docs/dba.js":{"sha256":"781d74a0f74a0ae8e36f9643acb68190e72683c2a3cc6693a74d156f0201b72f","bytes":218639},"/js/docs/devops.js":{"sha256":"79d2a62a3d7508ddf5c7360e5ef00287964ab1ed529fa21595d742aea71a09bf","bytes":296211},"/js/docs/frontend.js":{"sha256":"523cd0843e9b992a6f93bf3833756f25e2eeea26de0a5028252ed7fe2e5515c6","bytes":133596},"/js/docs/golang.js":{"sha256":"0d3853c166c630dfa741ad40bd6f4a153c93f77d664af93083dc3937c9754254","bytes":44804},"/js/docs/java.js":{"sha256":"13dfc6965efad1f2e7f56917c1d8b44030d67d1d580ef6d647c192579efa7860","bytes":214080},"/js/docs/lazy-body-ai-support.js":{"sha256":"e2a664c34cd966811dbc8ffefe8a99f2b3f3b66e2cb473393f01caada471e547","bytes":10477},"/js/docs/lazy-body-ai.js":{"sha256":"9ac27e762dd579e6669c594236a2bed84b72ab74538ff5f95e97a41e27828b05","bytes":126226},"/js/docs/lazy-body-aicoding.js":{"sha256":"a02f958bf2be90407148f3e0df39678e136d4dc37b2630926e3fc5de5616b881","bytes":61798},"/js/docs/lazy-body-algo.js":{"sha256":"e3b697d90649bb0c8c3dae701bd39fd0f584417495e3d3f062a155ba9fe56b98","bytes":60616},"/js/docs/lazy-body-annotation.js":{"sha256":"b0ba2083e1dfbf42f4a0370725170f5ea2a5cea54efae8d65045e5547d035d33","bytes":8397},"/js/docs/lazy-body-bigdata-support.js":{"sha256":"507162ab21ff4e4b54bd528ccb3dc5912c0448ba35391c1fd0bd2cedf9c861a2","bytes":10925},"/js/docs/lazy-body-bigdata.js":{"sha256":"850b47520b0aa372f86c3f93c290ae7381ff44c6485cc19bfa5eaf44dc2510e0","bytes":42859},"/js/docs/lazy-body-dba.js":{"sha256":"3a88dc629e208c848edb3ce657c6925db2e46173bb5cad6198dfc24f3a642ae0","bytes":232407},"/js/docs/lazy-body-devops.js":{"sha256":"fc70fbd0d810d8a6866bf7fdbb51150455321068ebe7a26c03c4ac4d03ea22de","bytes":305513},"/js/docs/lazy-body-frontend.js":{"sha256":"70b9c2be6563da41247a510c0a609c3072ec3aa43d7961f3e448688f380ff747","bytes":144912},"/js/docs/lazy-body-golang.js":{"sha256":"125ac05675690ee4021440ec08390514a48c7c808101dcfd299ef025951815bb","bytes":54698},"/js/docs/lazy-body-it-foundation.js":{"sha256":"3968baf2bb5129a84fd128ef53a7d26b0d09e5fdb9aad9a13e2e44bb98c3d244","bytes":11267},"/js/docs/lazy-body-java.js":{"sha256":"70df17546e5afd6ae8d540eac8e4685b1d616479d4073df650f0df75132cd801","bytes":227642},"/js/docs/lazy-body-network.js":{"sha256":"04786562935dbe0e4521d2fadba834199bc27e9728cc17690728d1842b7e154b","bytes":197534},"/js/docs/lazy-body-ops.js":{"sha256":"aee5124d4e02cc8f934ce253275616ef44f4fe4b29e1d3aecc3d96aa380779e9","bytes":133923},"/js/docs/lazy-body-python.js":{"sha256":"282ba8d3db306d92b698ffddc6cdaab622d513d42256aece547af163e1347d8e","bytes":46606},"/js/docs/lazy-body-security.js":{"sha256":"9106fb0ac360e0780c3d09c966ebf2a4cba36f41e97368570e1fcabb50180839","bytes":211513},"/js/docs/lazy-body-support.js":{"sha256":"399e03c4fa0eaac87193ec43c06f39e5e20b12a9c579916f2e641a15f8e230e4","bytes":11356},"/js/docs/lazy-body-sysdesign.js":{"sha256":"63dfd3b362d9527d5d0792f26a174dc30a737e44f99a9eea8d12ab5ce6116d15","bytes":95124},"/js/docs/lazy-body-testing.js":{"sha256":"d979f3ec6b0f2b95d360cf530d7329a1aec9b8b53f863c78a1cd61a6833dd59c","bytes":69949},"/js/docs/lazy-body-windows.js":{"sha256":"865a99fcf3fac2323c61a05026a10ab1ca279126da92d1068fbb08d4b163a0cb","bytes":11068},"/js/docs/lazy-catalog.js":{"sha256":"4b920449cfe95877e3165d55f9aac8f0d3662f5d87726232fee1c3923c806528","bytes":91049},"/js/docs/lazy-home.js":{"sha256":"8162208d324a48f873c322502828bab6a4b7c29e901f6e7a88aaa32b23ee64a3","bytes":21409},"/js/docs/lazy-interview-preview.js":{"sha256":"49ae09468f0181fdece715c4751c69343c6d8fd23597bcdcef9e4c5de7c73f7d","bytes":4056},"/js/docs/lazy-suggest.js":{"sha256":"3537962d941c84dd7172e08e8cd2783a173d6e3bf3f3c4777ae832f263078c73","bytes":686223},"/js/docs/local-net-pro-diag.js":{"sha256":"372fa802f645aade04441134a1b60eda9a876b17bd9c496bd6190cd9ea5f7781","bytes":45173},"/js/docs/local-net-pro-har.js":{"sha256":"6666b20d163a952af784f191af0fded71b0eb1d743bb205b634768a71e84e7a4","bytes":19721},"/js/docs/local-net-pro-plan.js":{"sha256":"783532c64e1af1c49a84a470e00ad23121ba8c2845fa28c4ef0b44cd0cbc79c0","bytes":26906},"/js/docs/local-net-pro-ref.js":{"sha256":"8c6d3466b47dd1b98378736b837b75bf41d41393ffcb6390f23319f635ccf9ff","bytes":40115},"/js/docs/network.js":{"sha256":"b4d64694098acae952d5514aaa44719c4f51971410608518dcf7bf425625b63d","bytes":189944},"/js/docs/python.js":{"sha256":"0ee03b5efecabfb0b5cb5e68dc5b6159c54d1446dad29ee3bbc9595e26095eaf","bytes":41156},"/js/docs/security.js":{"sha256":"3995afc4582e073a77345cd6ad2cdb3df7d5e824b18f446e4d35f8aedbdb20d6","bytes":204520},"/js/docs/sysdesign.js":{"sha256":"79dec8f9df723a7be11c627c3e7a2f131d7b5dd5d72cf8679d8abbc24f51bd81","bytes":81394},"/js/docs/testing.js":{"sha256":"f7e5ecc7db3a8556c7e5300f02d5317c1682807ea1b69a4d0c17d72b744027d4","bytes":63373},"/js/docs/update-history-data.js":{"sha256":"a93651737fe9197bf047c216481edd7c4f3ee54539247c0922e0348bcfaedd3f","bytes":23483},"/js/drills.js":{"sha256":"b4ff61a9baba17d530299eeaa57b77099f834521629ec762dbae675f4b7b043c","bytes":61349},"/js/fast-hub.js":{"sha256":"396644c4255aa26d94818ec8f0044f9e9deb05ed4a345f42f29badd103355155","bytes":23656},"/js/festival.js":{"sha256":"0d4b3155ea36a05df570ed0352056e7b989fb69102864727c4255af82fb24c53","bytes":5181},"/js/guide.js":{"sha256":"852add422e0f69d3980db88f17861a221a323df183f012d97c21a892a6c92b4c","bytes":36903},"/js/html-runner.js":{"sha256":"cb43236140ab3891877bfde60e8897b72ee043f9ea70fa1119c429fafeacda52","bytes":32233},"/js/hub.js":{"sha256":"5f555c14f6a1abbc56fb58cb2d28f88767efb3cd06a307dce3e9666c12e151e1","bytes":82589},"/js/importexport.js":{"sha256":"3abaf68e842eb285a007e8418786a4794d5a60c74cc391e4d0eb67e79915f747","bytes":12451},"/js/learn-hub.js":{"sha256":"9b4587663031dcd42c0a3d76038ada4aa49e18426e7da3d94ea8e76b67df7272","bytes":55247},"/js/learning-data.js":{"sha256":"8f0f32ed292f0866b871bbdd5bb0974fbeffa838ef7b9f2a063b47225d1b5ccd","bytes":18054},"/js/learning-sync.js":{"sha256":"b699a4da475d4f08e5ef43b1b426fd55965605767f906fec507be802421ef32e","bytes":28038},"/js/legal.js":{"sha256":"7743061ea9a89ac43f29b6f3f69e7a93033f5d739677a6ea948e637b4d261820","bytes":14252},"/js/local-diff.js":{"sha256":"47210811639cb6cd626454906ce39b8307f651c1ab69d12007f239cb97dcc884","bytes":25711},"/js/local-net.js":{"sha256":"d69b9c7a707d99f750b86ada6af8dc7cb06f02b1ac3a19bd4c5095b1cf18fbd8","bytes":63251},"/js/local-prompt.js":{"sha256":"ce2191fdb3c9fc05c88f6f4fb1d1f1305d6a6fe148188db5dbbdcaed12693eff","bytes":35041},"/js/local-selector.js":{"sha256":"d27f04ea5595ae1babb5e62ae958becf24386e5b27b91c2d886eb91e268d5a1d","bytes":14708},"/js/local-workbench.js":{"sha256":"de5593c165598a36ddcf4770bf60249a3c653698c98326b1f22ef7cef99723e1","bytes":15187},"/js/mock-depth.js":{"sha256":"295b1a9580ad4671afc35a16e16d52d72dc6fda14ee76b61be999c8f75b82302","bytes":9988},"/js/mock-rubrics.js":{"sha256":"653bfb0577d12a2862697f75af9f86aed08f1f730d2c0ed26ad3bad2527282e4","bytes":94518},"/js/panorama.js":{"sha256":"e2cb6bf23ab67d2ad431395cbf51c3b7d841a36a8b649718e9041dee016957ff","bytes":46543},"/js/prompt-library.js":{"sha256":"270f2a00f40cbd088aff074ac74bde20188230b40c4380ed3164f9e87cd0ac38","bytes":29387},"/js/qingjian.js":{"sha256":"d836c9741f17237111cd1f85219e38fae2cbf189aca2082b302fd1de4606ab0e","bytes":38681},"/js/quality-fence-v2.js":{"sha256":"4eb31d40182a3515f96635fbf2785d4a28c84c9b2516d599e8b6d2ff302c23bc","bytes":15781},"/js/recorder-format.js":{"sha256":"0a64879c44223f61598b540e2900b3e598f7bcdf41437afe50b0cfa87ece5270","bytes":4860},"/js/recorder-region.js":{"sha256":"68682dc1b8ae6f92118a1b259562517607687d642790493a9485bfc6a972a038","bytes":6717},"/js/recorder-runtime.js":{"sha256":"aeef4bc7840acb6b8c296a8263b73ba4606cc2b6374ab8568cfe7ff39839bcc6","bytes":52713},"/js/recorder-trim.js":{"sha256":"7aa3bcdc43547a17fa63e87310bc8fb1f89d0642b8952a53eea848da044741ff","bytes":9426},"/js/recorder-writer.js":{"sha256":"5cf8b6fc85d404f4c2d603dd9abcb9ca5df5e9dcbc2ca81ead830b4d8e5d1ddc","bytes":5743},"/js/roadmap.js":{"sha256":"481073c313b28c51b510cac594227a8f74310d7b2d7e2f6ae5903177e2a2a312","bytes":10666},"/js/screen-recorder.js":{"sha256":"b622746a96987375fd0e7a3025f3f28731ba4d10b844461323cdeca1649125c7","bytes":29934},"/js/search.js":{"sha256":"27284925c9613efd9f80bcf332cf722c0e97c45d34553f8718325c9b3a53dc47","bytes":11395},"/js/services.js":{"sha256":"cbbfe35ea48db39e30af5cc8b90b65561c50a58ad418412d3bd1e3bf37924911","bytes":93496},"/js/sharecard.js":{"sha256":"fbc2774b6395b26a5e658e8620bb045d76913f3e88d499a2d5ae2a7a0dde5d1e","bytes":15292},"/js/software.js":{"sha256":"36afb4a91fdbf881a8c990254bf855c2322c771de2eaa93d42ebe740b2c1bbaf","bytes":4214},"/js/submit.js":{"sha256":"640eb60cd4563bad237aca8fd6399ae404a5ed38dc9cf1333b8e3e3789030093","bytes":93805},"/js/theme.js":{"sha256":"fb07b73523c9ec84991608f489e1dcf9a03369459a618be707fa03115c4697d4","bytes":5447},"/js/tool-kit-worker.js":{"sha256":"a179beb75edcd38c15e49015f7ed04ef17c97ee6913e0c9b83ab335289a7b232","bytes":2432},"/js/tool-kits.js":{"sha256":"4f34f92229ada1d95a3be707b8ea8ad327d358612f6ed49ffbcff8a3b7c3f6ce","bytes":14736},"/js/turnstile.js":{"sha256":"72feb9bb289b88201fba1ffe2b90bf129b8894b62586a1a62f23a72d40d45273","bytes":6507},"/js/update-manager.js":{"sha256":"f673b23eaabe67e9ba05ced039bd94e1356633945d7acd8cc8702a87213a3505","bytes":46665},"/js/utils.js":{"sha256":"ac4d3edc89a08cd8f7fa8d70545993fec9cc739aa6ab4b315560bf6ae1e4d7f6","bytes":26429},"/js/video-ratio.js":{"sha256":"8db715fd44ae858464489a8b7e89bb3648bcd91293e509f754ce120e009739fd","bytes":38961},"/js/video-smart.js":{"sha256":"64cbc9ecffee20ddb76960f10270a3ad7c06c3e7446ed3361c92ef3b98523ca1","bytes":16278},"/js/visit-regions.js":{"sha256":"2e7a7456215c12b59edfac5831e4f5ac2fee7738fce87961a77b073b24cffe2b","bytes":17445},"/offline.html":{"sha256":"498bd58b2a6a88ae4bc9d4de5ac287e4f06098a61388836fbaff7c5333167e7d","bytes":2072},"/vendor/canvas-confetti.min.js":{"sha256":"cfc4a191c3ae300777c25e27aa81cb2d25bb898c8632aa61787f305876a981c8","bytes":10808},"/vendor/dexie.min.js":{"sha256":"d8986a1552b49a7d8cb085a92c66985aebf3bb33b64ad6f7baed2461d9b647ff","bytes":81892},"/vendor/echarts.min.js":{"sha256":"e84270bd0cd5bdf60fefc26d00c2a391cb2e81f4d26a7a9ee16185a54773a3cf","bytes":1030855},"/vendor/fuse.min.js":{"sha256":"e3621b53cb77b4ec306dec41ed95511e6dd80d17fae5a04f3e346d214b9f8f92","bytes":23850},"/vendor/github-dark.min.css":{"sha256":"9f208d022102b1d0c7aebfecd8e42ca7997d5de636649d2b31ea63093d809019","bytes":1315},"/vendor/github.min.css":{"sha256":"3a9a5def8b9c311e5ae43abde85c63133185eed4f0d9f67fea4b00a8308cf066","bytes":1309},"/vendor/highlight.min.js":{"sha256":"837a6fa5b0c736b52bbde2b2b6190f305da3fc9ed41681db5321507057b5c846","bytes":121727},"/vendor/html-runner-editor.js":{"sha256":"88e0b5de5a11f70f625fcb0d484e590eab495e336115ea5c567dfc1b9643e2d3","bytes":576609},"/vendor/js-yaml.min.js":{"sha256":"353b266e6a5831f068e09df0609a1a75a125c123b04e2599ba920d27d1fab4bc","bytes":39560},"/vendor/marked.min.js":{"sha256":"c68075672d976e4777390560baa112194855bd4404b13647da4855aae1f9360c","bytes":49718},"/vendor/mediabunny-1.66.8.js":{"sha256":"e3792bdb58f6ea8de3d74a30b380057661a7621447a54df21090a0b3c8da8d8b","bytes":767157},"/vendor/mediabunny-worker-1.66.8.js":{"sha256":"f38722742477eacd63639090642494dd9ca90125dec82c3edd41d980166a9e35","bytes":7717},"/vendor/purify.min.js":{"sha256":"8eb41b658831fab175fad9bcd00fcb2d84e0ed3a25a55053d4ecd4444b8b43a0","bytes":22216},"/vendor/qrcode.min.js":{"sha256":"c541ef06327885a8415bca8df6071e14189b4855336def4f36db54bde8484f36","bytes":19927},"/vendor/sql-asm.js":{"sha256":"324cef184b1de000194bcc8ef31b0d8d1e12f14c6c07a462db21f8eae1840e79","bytes":1439089},"/vendor/sql-formatter.min.js":{"sha256":"22dfe81eb8d3ab92a4cc1792307de8ade9112deeedf2677fdd88a633c25943b7","bytes":276590},"/vendor/xlsx.full.min.js":{"sha256":"c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99","bytes":881727}},"documents":{"/index.html":{"sha256":"d0f46beb25adb58bd68f0b49eec2457ca1d945e30134e8759f491da73dfec345","bytes":51124},"/screen-recorder.html":{"sha256":"34a7da28f63e754a532311791fe2dcca45addf5fb732888757d73e7a28946642","bytes":11246}}},"previous":{"version":"20270102e","assets":{"/css/ai-center.css":{"sha256":"4af3e4234935862c5136a740cc57aa992c76a86fe7edc475a8617cd631028e03","bytes":20935},"/css/ai-lab.css":{"sha256":"d03fdd4efd2cb0dab10a2a94d4da954d500ae75e96bc3c2499ba5cac601913a5","bytes":9852},"/css/bundle.css":{"sha256":"fdc0777ac8731afd93baeff3a3dc53989a855b30226f1f6c14c28f6b716a150b","bytes":265911},"/css/local-diff.css":{"sha256":"c7a9428d77ef9decd8b6165b3b5a81d3cbf663e0e9a0c781d6e09a7417ad632d","bytes":6066},"/css/local-net.css":{"sha256":"6dfa43c41b5aede34efb06402f6b53b35612772dfa9962de68304426a0704861","bytes":15566},"/css/local-prompt.css":{"sha256":"dd39281c9baa9e144246a8a2d9c35a02d61167a11c5933593c61fdd930f144ec","bytes":6359},"/css/local-selector.css":{"sha256":"aba662829d8fdab3c4a5539cc65a6894cace8a93f1d9bbecb19eedadbf9d0a66","bytes":5195},"/css/local-workbench.css":{"sha256":"1636572dace15ceb6ed893c51aae62acf3a2251e2231f6f871cde545e7468b69","bytes":1285},"/css/recorder-palettes.css":{"sha256":"fe82da3c94fbe0243f02b44f1bb28749fcf7c82c18772d89dc450deb194092f6","bytes":1799},"/css/recorder-runtime.css":{"sha256":"f47f5fb91ef2912a0382882cae0e21a38bb111cc7da41f1d6b5db0589dd1553f","bytes":16226},"/css/recorder-tools.css":{"sha256":"d33cdddd136fd86822df1e351ecda9501ff3ff709653402a0d805559b36cea4f","bytes":1040},"/css/screen-recorder.css":{"sha256":"b04e0c78b7efc1cb35430b7b9f7e4bdbe1d6165605c67d80910cd84a63f655cb","bytes":10202},"/css/theme-menu.css":{"sha256":"2b6ff42a7f120ac6f6021800f418b25beaea19e0a753f6283d0ed5808e18e543","bytes":3182},"/css/tool-kits.css":{"sha256":"cede4b99fe7ade49a8f67c7d09b21d73d612946d35d2115d38a60a4a7b75ed77","bytes":2377},"/data/seed.js":{"sha256":"9d4444cd0e3cee3a02eb98228c2e5c38ff886c7964fd26330ce2357829439ef3","bytes":163496},"/data/tech-maps.json":{"sha256":"55d151270e3150177f905b9366dbbe9b2e3759a31569fba0f05d606ad667b341","bytes":10882},"/js/account.js":{"sha256":"6302c8a1a3c09b0292f3b3a5343b727bb6bd87d3a89ddc55c61c4244e02f40de","bytes":51246},"/js/admin-publish.js":{"sha256":"4fc6d81431125c75ab04f1ecbcec43e93ae67f1d6e520836665ba722a3a79333","bytes":23033},"/js/aiprompts.js":{"sha256":"b899317f8d9e92bf6c48d7e18616dde6d1c934b07d2991857e4bd52a1ab39936","bytes":5929},"/js/answer-coach.js":{"sha256":"4d2100f22b91f493597f09fad520d2a6442c38724a949674206eaa8477fc263e","bytes":30635},"/js/api.js":{"sha256":"422f9747071281516d031b3e8e83f8654260f0f94fb01d7bae59d7b702c2a592","bytes":15409},"/js/app.js":{"sha256":"62b8738b3db9f899b9f70b011704e39420222f79ecff4835e38779d267548edb","bytes":597264},"/js/auth.js":{"sha256":"948dedd402b8e9df738d35a2d2a7434622c1ee92abe6bf8015a279308ae87463","bytes":2013},"/js/backup.js":{"sha256":"813f077d39b553e61316a16c6255053c5fc8dff1cd281619c5a51e811bff00fb","bytes":13966},"/js/bank-catalog.js":{"sha256":"b2ecc16330b17b460199364325b4bed6add6c12f1c13cde499e648d5287a7796","bytes":29940},"/js/bank-labs.js":{"sha256":"eaa91fd3f249747ddd1846ed4ba3b538668e352777a0aad6297490d472102316","bytes":78899},"/js/bank-practice.js":{"sha256":"8a6b909ce2d3920ae5726df02ae8fbb2b21dd898ef3975315cff53ddb77c52ca","bytes":6244},"/js/boot-loader.js":{"sha256":"3537bc26ddd37f2f0dfe06586696b05fc6349e43a433b7eb64c51ca4ac570cde","bytes":18904},"/js/boot-tail.js":{"sha256":"2b4245d4338163c92843728e3f6641c27e9f0f06d8a7fbbc56a9c3d3bb1c29c1","bytes":6089},"/js/bundle/bundle-app.js":{"sha256":"9117d41b170aac4e2893e7211ec4a12de8d3f6505cbd0f8f8374af200fb1d63c","bytes":806532},"/js/bundle/bundle-core.js":{"sha256":"36b6afccc65c42f67b1c4558fd29f36c819cf35bed4a0d4227be82853892fc51","bytes":192032},"/js/bundle/bundle-extra.js":{"sha256":"92a4a4e66857709cd886d73606fc484ae7a647122d6f5d3bea0d8c5fa78a5ac2","bytes":367232},"/js/bundle/bundle-fast.js":{"sha256":"2cc98fa60f452e398921c75674446ba7bf1af24f4c983052c1a0976fbf5eda30","bytes":158552},"/js/bundle/bundle-vendor.js":{"sha256":"d62dc42cba8c36c4c81ff71f8e427008624523ae8826ce2a82fc75920d3e775a","bytes":178813},"/js/cleanaway.js":{"sha256":"e15658b90241c394843b0225ade0f620ed65c499d46b80831de37cf6d2811b20","bytes":5264},"/js/cloud-proxy-lab.js":{"sha256":"5e72005ab1b8ea8349366163e86692b23fce03ad666b6cf68354a6a5b91fd707","bytes":12579},"/js/cloud-support.js":{"sha256":"f76a1d00a5d076b0941bb72e7300ba89658fdd702785871d8a2c75b6b328895c","bytes":38718},"/js/cloud-workshop.js":{"sha256":"eed138d6068a77bdfe7739375dfa5d6fc917ed510df59eaa36d7ccf636642176","bytes":34384},"/js/cloud.js":{"sha256":"b0d36750d778bf81361e37c9d5b45355a74a8b78be6af483a738a27964d8c544","bytes":67064},"/js/daily-quote.js":{"sha256":"4185bb67ff0f1725ed33f5a26d6682e277c64878c685a566128c44a87018bcb2","bytes":25964},"/js/db.js":{"sha256":"7f48eb455ff5dc82e13d1267b181ca41163f0d12d4d48ec5ddc74104176a1e95","bytes":21753},"/js/docs-data.js":{"sha256":"738d1defdf29f90b9c7915da78b221796001804e8da7cd23a97f06c894a52414","bytes":128053},"/js/docs-loader.js":{"sha256":"2f7504beaf9ba54557d05931207f3f00b3807e0302c99b547fa60033096fc635","bytes":2464},"/js/docs.js":{"sha256":"206f49a500f7e9a407bd9bdd4cccf67107a223195e31ea9e5c8a20d4ef058227","bytes":48835},"/js/docs/ai-career.js":{"sha256":"12add4354b2b27f10345252ffd91627345afd57f3dd4d66dff049747d04bbc64","bytes":47008},"/js/docs/ai-center.js":{"sha256":"0d26fe03e1f7262d47550dabea4d298eda068a0091c4c0abe7ac382f54104aa6","bytes":47715},"/js/docs/ai-classroom.js":{"sha256":"fae84b14acd549c5a74c9b68c08ef7739b530aa2334924f4ecca7676bcc779ad","bytes":25073},"/js/docs/ai-lab.js":{"sha256":"5bb00ff0a31404f03c0e4263714bdf9b7340bcf26ee8bd8ce09583f11b5978e4","bytes":113890},"/js/docs/ai.js":{"sha256":"13154731b82eb5d0f77726df9aafb18b6c67834826626e20ebf58bb3138f1a56","bytes":108042},"/js/docs/aicoding.js":{"sha256":"af312ec39b9db46b686b4ac9cb7a6611bed7abfd99fd657e9549f376b43758e6","bytes":59743},"/js/docs/algo.js":{"sha256":"b956dd7815468da7c1f6666b4f760a7342b4c8969fa508496e9f02a90360fd14","bytes":52741},"/js/docs/bigdata.js":{"sha256":"0612f8a95a62f17e5e97f9fba4c454fc64dd293aacb6b4cd01ae53759b8f7ca3","bytes":37228},"/js/docs/career.js":{"sha256":"0b012564187e9430868c41be84b00f87505589c8aebffdde58285a35883d4451","bytes":55816},"/js/docs/dba.js":{"sha256":"781d74a0f74a0ae8e36f9643acb68190e72683c2a3cc6693a74d156f0201b72f","bytes":218639},"/js/docs/devops.js":{"sha256":"79d2a62a3d7508ddf5c7360e5ef00287964ab1ed529fa21595d742aea71a09bf","bytes":296211},"/js/docs/frontend.js":{"sha256":"523cd0843e9b992a6f93bf3833756f25e2eeea26de0a5028252ed7fe2e5515c6","bytes":133596},"/js/docs/golang.js":{"sha256":"0d3853c166c630dfa741ad40bd6f4a153c93f77d664af93083dc3937c9754254","bytes":44804},"/js/docs/java.js":{"sha256":"13dfc6965efad1f2e7f56917c1d8b44030d67d1d580ef6d647c192579efa7860","bytes":214080},"/js/docs/lazy-body-ai-support.js":{"sha256":"e2a664c34cd966811dbc8ffefe8a99f2b3f3b66e2cb473393f01caada471e547","bytes":10477},"/js/docs/lazy-body-ai.js":{"sha256":"9ac27e762dd579e6669c594236a2bed84b72ab74538ff5f95e97a41e27828b05","bytes":126226},"/js/docs/lazy-body-aicoding.js":{"sha256":"a02f958bf2be90407148f3e0df39678e136d4dc37b2630926e3fc5de5616b881","bytes":61798},"/js/docs/lazy-body-algo.js":{"sha256":"e3b697d90649bb0c8c3dae701bd39fd0f584417495e3d3f062a155ba9fe56b98","bytes":60616},"/js/docs/lazy-body-annotation.js":{"sha256":"b0ba2083e1dfbf42f4a0370725170f5ea2a5cea54efae8d65045e5547d035d33","bytes":8397},"/js/docs/lazy-body-bigdata-support.js":{"sha256":"507162ab21ff4e4b54bd528ccb3dc5912c0448ba35391c1fd0bd2cedf9c861a2","bytes":10925},"/js/docs/lazy-body-bigdata.js":{"sha256":"850b47520b0aa372f86c3f93c290ae7381ff44c6485cc19bfa5eaf44dc2510e0","bytes":42859},"/js/docs/lazy-body-dba.js":{"sha256":"3a88dc629e208c848edb3ce657c6925db2e46173bb5cad6198dfc24f3a642ae0","bytes":232407},"/js/docs/lazy-body-devops.js":{"sha256":"fc70fbd0d810d8a6866bf7fdbb51150455321068ebe7a26c03c4ac4d03ea22de","bytes":305513},"/js/docs/lazy-body-frontend.js":{"sha256":"70b9c2be6563da41247a510c0a609c3072ec3aa43d7961f3e448688f380ff747","bytes":144912},"/js/docs/lazy-body-golang.js":{"sha256":"125ac05675690ee4021440ec08390514a48c7c808101dcfd299ef025951815bb","bytes":54698},"/js/docs/lazy-body-it-foundation.js":{"sha256":"3968baf2bb5129a84fd128ef53a7d26b0d09e5fdb9aad9a13e2e44bb98c3d244","bytes":11267},"/js/docs/lazy-body-java.js":{"sha256":"70df17546e5afd6ae8d540eac8e4685b1d616479d4073df650f0df75132cd801","bytes":227642},"/js/docs/lazy-body-network.js":{"sha256":"04786562935dbe0e4521d2fadba834199bc27e9728cc17690728d1842b7e154b","bytes":197534},"/js/docs/lazy-body-ops.js":{"sha256":"aee5124d4e02cc8f934ce253275616ef44f4fe4b29e1d3aecc3d96aa380779e9","bytes":133923},"/js/docs/lazy-body-python.js":{"sha256":"282ba8d3db306d92b698ffddc6cdaab622d513d42256aece547af163e1347d8e","bytes":46606},"/js/docs/lazy-body-security.js":{"sha256":"9106fb0ac360e0780c3d09c966ebf2a4cba36f41e97368570e1fcabb50180839","bytes":211513},"/js/docs/lazy-body-support.js":{"sha256":"399e03c4fa0eaac87193ec43c06f39e5e20b12a9c579916f2e641a15f8e230e4","bytes":11356},"/js/docs/lazy-body-sysdesign.js":{"sha256":"63dfd3b362d9527d5d0792f26a174dc30a737e44f99a9eea8d12ab5ce6116d15","bytes":95124},"/js/docs/lazy-body-testing.js":{"sha256":"d979f3ec6b0f2b95d360cf530d7329a1aec9b8b53f863c78a1cd61a6833dd59c","bytes":69949},"/js/docs/lazy-body-windows.js":{"sha256":"865a99fcf3fac2323c61a05026a10ab1ca279126da92d1068fbb08d4b163a0cb","bytes":11068},"/js/docs/lazy-catalog.js":{"sha256":"4b920449cfe95877e3165d55f9aac8f0d3662f5d87726232fee1c3923c806528","bytes":91049},"/js/docs/lazy-home.js":{"sha256":"8162208d324a48f873c322502828bab6a4b7c29e901f6e7a88aaa32b23ee64a3","bytes":21409},"/js/docs/lazy-interview-preview.js":{"sha256":"a15b788aa5b6b12bf56c9a90095496ddd1a337de8a051ccf12b95b3b7d4d5887","bytes":4056},"/js/docs/lazy-suggest.js":{"sha256":"3537962d941c84dd7172e08e8cd2783a173d6e3bf3f3c4777ae832f263078c73","bytes":686223},"/js/docs/local-net-pro-diag.js":{"sha256":"372fa802f645aade04441134a1b60eda9a876b17bd9c496bd6190cd9ea5f7781","bytes":45173},"/js/docs/local-net-pro-har.js":{"sha256":"6666b20d163a952af784f191af0fded71b0eb1d743bb205b634768a71e84e7a4","bytes":19721},"/js/docs/local-net-pro-plan.js":{"sha256":"783532c64e1af1c49a84a470e00ad23121ba8c2845fa28c4ef0b44cd0cbc79c0","bytes":26906},"/js/docs/local-net-pro-ref.js":{"sha256":"8c6d3466b47dd1b98378736b837b75bf41d41393ffcb6390f23319f635ccf9ff","bytes":40115},"/js/docs/network.js":{"sha256":"b4d64694098acae952d5514aaa44719c4f51971410608518dcf7bf425625b63d","bytes":189944},"/js/docs/python.js":{"sha256":"0ee03b5efecabfb0b5cb5e68dc5b6159c54d1446dad29ee3bbc9595e26095eaf","bytes":41156},"/js/docs/security.js":{"sha256":"3995afc4582e073a77345cd6ad2cdb3df7d5e824b18f446e4d35f8aedbdb20d6","bytes":204520},"/js/docs/sysdesign.js":{"sha256":"79dec8f9df723a7be11c627c3e7a2f131d7b5dd5d72cf8679d8abbc24f51bd81","bytes":81394},"/js/docs/testing.js":{"sha256":"f7e5ecc7db3a8556c7e5300f02d5317c1682807ea1b69a4d0c17d72b744027d4","bytes":63373},"/js/docs/update-history-data.js":{"sha256":"84c59f1f08aabadef50e960be2c746b34b6ae3b3a42f8c3a8fbc97b8bfad34f0","bytes":23043},"/js/drills.js":{"sha256":"b4ff61a9baba17d530299eeaa57b77099f834521629ec762dbae675f4b7b043c","bytes":61349},"/js/fast-hub.js":{"sha256":"c60cbffe42f6b342ad5939e5c43ee9725138206cf98ca7bbda313caf731cf250","bytes":23637},"/js/festival.js":{"sha256":"0d4b3155ea36a05df570ed0352056e7b989fb69102864727c4255af82fb24c53","bytes":5181},"/js/guide.js":{"sha256":"01b85156aa7a2c71cac013fbc981f22c2e63723f197fe65de43e1c69e0c753c4","bytes":36721},"/js/html-runner.js":{"sha256":"cb43236140ab3891877bfde60e8897b72ee043f9ea70fa1119c429fafeacda52","bytes":32233},"/js/hub.js":{"sha256":"6a69650e58ba1c4906b295d3396fc12dc0b3bab8ea5c245664691a0e1422031a","bytes":81873},"/js/importexport.js":{"sha256":"3abaf68e842eb285a007e8418786a4794d5a60c74cc391e4d0eb67e79915f747","bytes":12451},"/js/learn-hub.js":{"sha256":"9b4587663031dcd42c0a3d76038ada4aa49e18426e7da3d94ea8e76b67df7272","bytes":55247},"/js/learning-data.js":{"sha256":"8f0f32ed292f0866b871bbdd5bb0974fbeffa838ef7b9f2a063b47225d1b5ccd","bytes":18054},"/js/learning-sync.js":{"sha256":"b699a4da475d4f08e5ef43b1b426fd55965605767f906fec507be802421ef32e","bytes":28038},"/js/legal.js":{"sha256":"7743061ea9a89ac43f29b6f3f69e7a93033f5d739677a6ea948e637b4d261820","bytes":14252},"/js/local-diff.js":{"sha256":"47210811639cb6cd626454906ce39b8307f651c1ab69d12007f239cb97dcc884","bytes":25711},"/js/local-net.js":{"sha256":"d69b9c7a707d99f750b86ada6af8dc7cb06f02b1ac3a19bd4c5095b1cf18fbd8","bytes":63251},"/js/local-prompt.js":{"sha256":"ce2191fdb3c9fc05c88f6f4fb1d1f1305d6a6fe148188db5dbbdcaed12693eff","bytes":35041},"/js/local-selector.js":{"sha256":"d27f04ea5595ae1babb5e62ae958becf24386e5b27b91c2d886eb91e268d5a1d","bytes":14708},"/js/local-workbench.js":{"sha256":"de5593c165598a36ddcf4770bf60249a3c653698c98326b1f22ef7cef99723e1","bytes":15187},"/js/mock-depth.js":{"sha256":"295b1a9580ad4671afc35a16e16d52d72dc6fda14ee76b61be999c8f75b82302","bytes":9988},"/js/mock-rubrics.js":{"sha256":"653bfb0577d12a2862697f75af9f86aed08f1f730d2c0ed26ad3bad2527282e4","bytes":94518},"/js/panorama.js":{"sha256":"e2cb6bf23ab67d2ad431395cbf51c3b7d841a36a8b649718e9041dee016957ff","bytes":46543},"/js/prompt-library.js":{"sha256":"270f2a00f40cbd088aff074ac74bde20188230b40c4380ed3164f9e87cd0ac38","bytes":29387},"/js/qingjian.js":{"sha256":"d836c9741f17237111cd1f85219e38fae2cbf189aca2082b302fd1de4606ab0e","bytes":38681},"/js/quality-fence-v2.js":{"sha256":"4eb31d40182a3515f96635fbf2785d4a28c84c9b2516d599e8b6d2ff302c23bc","bytes":15781},"/js/recorder-format.js":{"sha256":"0a64879c44223f61598b540e2900b3e598f7bcdf41437afe50b0cfa87ece5270","bytes":4860},"/js/recorder-region.js":{"sha256":"68682dc1b8ae6f92118a1b259562517607687d642790493a9485bfc6a972a038","bytes":6717},"/js/recorder-runtime.js":{"sha256":"aeef4bc7840acb6b8c296a8263b73ba4606cc2b6374ab8568cfe7ff39839bcc6","bytes":52713},"/js/recorder-trim.js":{"sha256":"7aa3bcdc43547a17fa63e87310bc8fb1f89d0642b8952a53eea848da044741ff","bytes":9426},"/js/recorder-writer.js":{"sha256":"5cf8b6fc85d404f4c2d603dd9abcb9ca5df5e9dcbc2ca81ead830b4d8e5d1ddc","bytes":5743},"/js/roadmap.js":{"sha256":"481073c313b28c51b510cac594227a8f74310d7b2d7e2f6ae5903177e2a2a312","bytes":10666},"/js/screen-recorder.js":{"sha256":"b622746a96987375fd0e7a3025f3f28731ba4d10b844461323cdeca1649125c7","bytes":29934},"/js/search.js":{"sha256":"27284925c9613efd9f80bcf332cf722c0e97c45d34553f8718325c9b3a53dc47","bytes":11395},"/js/services.js":{"sha256":"bf47946c5c017d6b497305dd668923a25f02bde199ee7f639e64c59c7ed4f490","bytes":93496},"/js/sharecard.js":{"sha256":"fbc2774b6395b26a5e658e8620bb045d76913f3e88d499a2d5ae2a7a0dde5d1e","bytes":15292},"/js/submit.js":{"sha256":"640eb60cd4563bad237aca8fd6399ae404a5ed38dc9cf1333b8e3e3789030093","bytes":93805},"/js/theme.js":{"sha256":"fb07b73523c9ec84991608f489e1dcf9a03369459a618be707fa03115c4697d4","bytes":5447},"/js/tool-kit-worker.js":{"sha256":"a179beb75edcd38c15e49015f7ed04ef17c97ee6913e0c9b83ab335289a7b232","bytes":2432},"/js/tool-kits.js":{"sha256":"4f34f92229ada1d95a3be707b8ea8ad327d358612f6ed49ffbcff8a3b7c3f6ce","bytes":14736},"/js/turnstile.js":{"sha256":"72feb9bb289b88201fba1ffe2b90bf129b8894b62586a1a62f23a72d40d45273","bytes":6507},"/js/update-manager.js":{"sha256":"ae16ac8f883f063a80ab307bcf52cd1f5a4e8b167b081b0d1471a7994a80a9d8","bytes":46646},"/js/utils.js":{"sha256":"ac4d3edc89a08cd8f7fa8d70545993fec9cc739aa6ab4b315560bf6ae1e4d7f6","bytes":26429},"/js/video-ratio.js":{"sha256":"8db715fd44ae858464489a8b7e89bb3648bcd91293e509f754ce120e009739fd","bytes":38961},"/js/video-smart.js":{"sha256":"64cbc9ecffee20ddb76960f10270a3ad7c06c3e7446ed3361c92ef3b98523ca1","bytes":16278},"/js/visit-regions.js":{"sha256":"2e7a7456215c12b59edfac5831e4f5ac2fee7738fce87961a77b073b24cffe2b","bytes":17445},"/offline.html":{"sha256":"498bd58b2a6a88ae4bc9d4de5ac287e4f06098a61388836fbaff7c5333167e7d","bytes":2072},"/vendor/canvas-confetti.min.js":{"sha256":"cfc4a191c3ae300777c25e27aa81cb2d25bb898c8632aa61787f305876a981c8","bytes":10808},"/vendor/dexie.min.js":{"sha256":"d8986a1552b49a7d8cb085a92c66985aebf3bb33b64ad6f7baed2461d9b647ff","bytes":81892},"/vendor/echarts.min.js":{"sha256":"e84270bd0cd5bdf60fefc26d00c2a391cb2e81f4d26a7a9ee16185a54773a3cf","bytes":1030855},"/vendor/fuse.min.js":{"sha256":"e3621b53cb77b4ec306dec41ed95511e6dd80d17fae5a04f3e346d214b9f8f92","bytes":23850},"/vendor/github-dark.min.css":{"sha256":"9f208d022102b1d0c7aebfecd8e42ca7997d5de636649d2b31ea63093d809019","bytes":1315},"/vendor/github.min.css":{"sha256":"3a9a5def8b9c311e5ae43abde85c63133185eed4f0d9f67fea4b00a8308cf066","bytes":1309},"/vendor/highlight.min.js":{"sha256":"837a6fa5b0c736b52bbde2b2b6190f305da3fc9ed41681db5321507057b5c846","bytes":121727},"/vendor/html-runner-editor.js":{"sha256":"88e0b5de5a11f70f625fcb0d484e590eab495e336115ea5c567dfc1b9643e2d3","bytes":576609},"/vendor/js-yaml.min.js":{"sha256":"353b266e6a5831f068e09df0609a1a75a125c123b04e2599ba920d27d1fab4bc","bytes":39560},"/vendor/marked.min.js":{"sha256":"c68075672d976e4777390560baa112194855bd4404b13647da4855aae1f9360c","bytes":49718},"/vendor/mediabunny-1.66.8.js":{"sha256":"e3792bdb58f6ea8de3d74a30b380057661a7621447a54df21090a0b3c8da8d8b","bytes":767157},"/vendor/mediabunny-worker-1.66.8.js":{"sha256":"f38722742477eacd63639090642494dd9ca90125dec82c3edd41d980166a9e35","bytes":7717},"/vendor/purify.min.js":{"sha256":"8eb41b658831fab175fad9bcd00fcb2d84e0ed3a25a55053d4ecd4444b8b43a0","bytes":22216},"/vendor/qrcode.min.js":{"sha256":"c541ef06327885a8415bca8df6071e14189b4855336def4f36db54bde8484f36","bytes":19927},"/vendor/sql-asm.js":{"sha256":"324cef184b1de000194bcc8ef31b0d8d1e12f14c6c07a462db21f8eae1840e79","bytes":1439089},"/vendor/sql-formatter.min.js":{"sha256":"22dfe81eb8d3ab92a4cc1792307de8ade9112deeedf2677fdd88a633c25943b7","bytes":276590},"/vendor/xlsx.full.min.js":{"sha256":"c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99","bytes":881727}},"documents":{"/index.html":{"sha256":"3e548a5b9d7c143d74afeb07d69a383a5d7eb665d57b0b842ec6d1b6b1880b4f","bytes":50848},"/screen-recorder.html":{"sha256":"fa4871dc564c07beb91ef935a39701393fe8ac9e3c570a32b693b651d387f776","bytes":11246}}},"retired":{"20261231b":{"/js/bundle/bundle-core.js":{"sha256":"a0a2d5868bbf534f4aa8496bb0635199fd9c93e7266fcebb23daa21fdc02dd48","bytes":192032}},"20261231a":{"/js/bundle/bundle-core.js":{"sha256":"88f4a3b57678ef41b9320581644402ebaae6ef122899041e7af5fb3f11939d60","bytes":192032}},"20261230f":{"/js/bundle/bundle-core.js":{"sha256":"b1a675984333a14b6b5fb059b6c8100b62a757ce0137bde0de20feb09c9286b1","bytes":192032}},"20261226a":{"/js/app.js":{"sha256":"03e7d04984b1fe935770c15246b87d965f812bfba3e414f8f5877c3c0e547335","bytes":561764},"/js/bundle/bundle-app.js":{"sha256":"f58342a9079a2d86869479982d91191a79ce063d9353d0bc58520f0995b056e8","bytes":626636}},"20261226b":{"/js/app.js":{"sha256":"d4cfc862093cd4f45418d318480cb1797f9eeb63b5945a96a7560c0d9c51573f","bytes":561925},"/js/bundle/bundle-app.js":{"sha256":"99e5284ab363131f6007460a7e3aa98195b78bf1bdd13fd5d0f3a1e1054bb24d","bytes":637436}},"20261227j":{"/data/seed.js":{"sha256":"e4f2ff5d4e015336ea623ae7f6e47418e3ba6e1afec33edb14821738835ec778","bytes":110839}}}};
const RECORDER_RE = /^\/tools\/screen-recorder\/?$/;
const HUB_RE = /^\/(?:interview|learn|ai|updates|tools(?:\/(?:qingjian|cleanaway|software|lenomusic|json|base64|url|timestamp|text|html-runner|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?)\/?$/;

// SPA history 路由：这些路径没有对应静态文件，资源 404 时回退到首页壳。
const SPA_ROUTE_RE =
  /^\/(home|category|position|roadmap|docs|questions|question|quiz|favorites|history|help|feedback|about|practice|review|random|mock|panorama|submit|me|account)(\/|$)/i;

function isCrawlerBlocked(ua) {
  if (!ua) return "empty-ua";
  if (BOT_RE.test(ua)) return "bot-ua";
  return null;
}

/**
 * 统一判定一个 UA 的身份，返回三类结果：
 *   search  : 确认为搜索引擎（白名单 UA + 来源 ASN 对得上）
 *   spoof   : UA 自称搜索引擎，但来源网络完全不是 —— 典型的采集者伪装
 *   reason  : 非空表示「按普通爬虫规则应当拦截」的原因
 * 拿不到 request.cf 时（本地 wrangler pages dev）对搜索引擎**放行**，
 * 避免把「环境缺数据」误判成「伪造」而伤到真实收录。
 */
function classifyUa(ua, cf) {
  const claimsSearch = SEARCH_BOTS.test(ua);
  const reason = isCrawlerBlocked(ua);

  if (!claimsSearch) return { search: false, spoof: false, reason: reason };

  const org = cf && cf.asOrganization ? String(cf.asOrganization) : "";
  const asn = cf ? cf.asn : undefined;
  if (!org && (asn === undefined || asn === null)) {
    return { search: true, spoof: false, reason: null };
  }
  if (SEARCH_ORG_RE.test(org)) return { search: true, spoof: false, reason: null };
  return { search: false, spoof: true, reason: "spoofed-search-bot-ua" };
}

function jsonDeny(reason, path) {
  return new Response(
    JSON.stringify({ error: "forbidden", reason: reason, path: path }),
    {
      status: 403,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow"
      }
    }
  );
}

const HTML_DENY =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<meta name="robots" content="noindex, nofollow"><title>403 · 禁止采集</title></head>' +
  '<body style="font-family:-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#334155;' +
  'text-align:center;padding:72px 20px;line-height:1.8">' +
  '<div style="font-size:15px;letter-spacing:.08em;color:#94a3b8">403</div>' +
  '<h1 style="font-size:19px;font-weight:500;margin:14px 0 10px">本站不向自动化采集开放</h1>' +
  '<p style="color:#64748b;margin:0">题库内容仅供个人学习使用，禁止批量抓取与再分发。<br>' +
  '如果你是人类访客，请使用浏览器正常访问。</p></body></html>';

const HTML_404 =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<meta name="robots" content="noindex"><title>404 · 页面不存在</title></head>' +
  '<body style="font-family:-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#334155;' +
  'text-align:center;padding:72px 20px;line-height:1.8">' +
  '<div style="font-size:15px;letter-spacing:.08em;color:#94a3b8">404</div>' +
  '<h1 style="font-size:19px;font-weight:500;margin:14px 0 10px">页面不存在</h1>' +
  '<p style="margin:0"><a href="/" style="color:#2563EB;text-decoration:none">返回题库首页</a></p>' +
  '</body></html>';

function denyHtml(reason) {
  return new Response(HTML_DENY, {
    status: 403,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-deny-reason": reason
    }
  });
}

function notFound() {
  return new Response(HTML_404, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex"
    }
  });
}

// ── 第四道闸门：安全响应头 ──────────────────────────────────────────
// zone 面板只给了 HSTS 一个开关，其余几个头根本没有入口，只能在应用层补。
// 全部「只加不改」：已存在的同名头一律不动，避免覆盖 Pages / CF 自己的取值。
//
// ⚠️ 2026-12-06 CSP 加固说明（先读这段，改 CSP 前务必核对下面这份清单）
// 原先只有 `frame-ancestors 'self'` —— 这**不是** CSP，只管「谁能 iframe 我」，
// 对脚本/样式/图片/网络请求**没有任何约束**，等于形同虚设。
// 现补齐为完整策略，但**刻意保留 'unsafe-inline'**，原因如下（都是实测盘点结果）：
//
//   ① script-src 必须带 'unsafe-inline'：站点有 5 处内联 onclick ——
//      index.html 的 skip-link（1 处）+ js/app.js 用 innerHTML 注入的 4 处
//      （题库卡片 / 技能卡 / 岗位标签的点击跳转，全部依赖 onclick="App.go(...)"）。
//      去掉 'unsafe-inline' 这些点击会**全部失效**，且是静默失效（不报错、只是点了没反应）。
//      要根治需先把这 5 处改成 addEventListener 事件委托，本次不做。
//   ② style-src 必须带 'unsafe-inline'：js/app.js 里有 413 处内联 style 属性
//      （卡片布局、进度条宽度等动态样式），去掉会导致大面积样式丢失。
//   ③ 无 eval / new Function，故不需要 'unsafe-eval'。
//
// 真正被这条 CSP 挡住的攻击面（这才是本次加固的收益）：
//   · 注入的**外部**脚本（default-src 'self' 兜底，script-src 白名单）
//   · 注入的 iframe（frame-src 只放行 Turnstile 必需的 challenges.cloudflare.com）
//   · <object>/<embed> 插件（object-src 'none'）
//   · <base> 劫持（base-uri 'self'，防「相对路径被改指向攻击者域名」）
//   · 表单外发（form-action 'self'）
//   · 任意域的图片/字体/连接（img-src / font-src / connect-src 全部白名单）
//
// 外部域白名单依据（均为代码里实测存在的加载行为，非凭猜测）：
//   · challenges.cloudflare.com —— js/turnstile.js 动态插入人机验证 api.js（script + iframe）
//   · cdn.jsdelivr.net          —— js/utils.js 的 xlsx/echarts CDN 兜底（script）
//   · it-interview-stats.iti-interview.workers.dev / iti-api.netlify.app
//                               —— 云端同步 / 统计 API（connect-src，见 js/cloud.js）
//   · api.github.com / api.qrserver.com / api.deepseek.com
//                               —— 发布端与工具类请求（connect-src）
//   · v1.hitokoto.cn            —— 每日一句（connect-src）
//   · loremflickr.com           —— 兜底占位图（img-src）
//   · data: / blob:             —— 本地生成的二维码、Excel 导出、Canvas 分享卡
//
// ── 为什么 connect-src 要分两套（2026-12-07 决策，重要）──────────────────
// 盘点发现 4 个「用户可自定义」的网络目标，全部**浏览器直连、无服务端代理**：
//   ① 统计/账号 API —— localStorage.stats_api 手填 + api-endpoints.json 远程可覆盖
//   ② AI 端点       —— localStorage.it_hub_ai_base（默认 api.deepseek.com）
//   ③ GitHub 发布   —— 仓库名可改，但域名固定 api.github.com（安全）
//   ④ 每日一句/二维码/占位图 —— 硬编码域名（安全）
// ①② 是真问题：管理员在设置里填自建 Worker / 自定义模型服务后，严格白名单会让
// 云同步、登录、AI 出题改卷**静默失效**（控制台只报 CSP 错误，功能看起来像坏了）。
// 更棘手的是 ① 的 api-endpoints.json 注释明确写了「改这里即可全量切换后端地址，
// 无需重新发版」—— 白名单会在**不改任何代码**的情况下过期失效。
//
// 三种解法里选了「分页面类型差异化」，理由：
//   · /q/* /c/* /p/* 这 2272+ 个分享页是**纯静态 SEO 页**，不含任何业务 JS，
//     不发任何 API 请求，也拿不到用户 localStorage —— 它们**完全不需要**宽松
//     connect-src。而它们恰好占 sitemap 全部条目，是搜索引擎与社交分享抓取的主体。
//     给它们严格策略 = 零功能风险地拿到完整保护。
//   · 只有 SPA 壳（/）需要自定义 API 能力，且它是「用户自己填地址」的场景，
//     攻击面本就受限于用户自身输入。
//   · 相比「整体放宽到 https:」，这套方案把 2272 个页面的外发通道彻底关死；
//     相比「同源代理」，它不需要新增 SSRF 风险面，也不用动现有 Netlify 桥。
//
// ⚠️ 后续若要把 SPA 壳也收紧，正确做法是「同源代理 + 严格 connect-src」，
//   不要直接加白名单 —— 每加一个域名就是一处会过期的隐式依赖。
const CSP_STATIC = [
  "default-src 'self'",
  // 保留 'unsafe-inline'：5 处内联 onclick + 413 处内联 style，见上方说明
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://loremflickr.com",
  "font-src 'self' data:",
  // Local file preview / export only; no external media origin allowed.
  "media-src 'self' blob:",
  // 静态页不需要任何外发 API：只留同源 + 统计/账号官方入口（分享页的浏览量上报）
  "connect-src 'self' https://it-interview-stats.iti-interview.workers.dev https://iti-api.netlify.app",
  "frame-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join("; ");

// SPA 壳（/ 与 SPA 路由）专用：connect-src 放宽到 https:，
// 让管理员自建的统计 Worker / 自定义 AI 端点 / 远程配置新增的入口都能用。
// 其余指令（script-src / frame-src / object-src / base-uri / form-action）保持严格。
const CSP_APP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://loremflickr.com",
  "font-src 'self' data:",
  // Local file preview / export only; no external media origin allowed.
  "media-src 'self' blob:",
  // ⚠️ 放宽原因见上方「为什么 connect-src 要分两套」—— 自定义 API 地址必须能连
  "connect-src 'self' https:",
  "frame-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join("; ");

/**
 * 按页面类型选 CSP。
 * SPA 壳及其哈希路由（/#/question/1 等在服务端表现为 /）用宽松版；
 * 其余（/q/* /c/* /p/* 分享页、/privacy、/terms、/offline、404 等）用严格版。
 */
// Only the explicitly scoped local AI worker entrypoints need WebAssembly compilation.
const CSP_VIDEO_AI_WORKER = [
  "default-src 'none'", "script-src 'self' 'wasm-unsafe-eval'",
  "connect-src 'self'", "worker-src 'self'", "img-src 'self' data: blob:",
  "object-src 'none'", "base-uri 'none'"
].join("; ");
// The isolated recording document has no API, third-party script, iframe or network
// connection. Only that page needs the browser's display/microphone permissions.
const CSP_RECORDER = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src blob: 'self'; connect-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
function cspFor(path) {
  if (RECORDER_RE.test(path)) return CSP_RECORDER;
  // Vision worker decompresses only verified binary Wasm into its own local Blob URL. No blob scripts or external connections.
  if (path === "/vendor/video-ai/vision-worker.js") return CSP_VIDEO_AI_WORKER.replace("connect-src 'self'", "connect-src 'self' blob:");
  if (path === "/vendor/video-ai/tesseract/worker.min.js" || path === "/vendor/video-ai/tesseract/worker-local.min.js") return CSP_VIDEO_AI_WORKER;
  return path === "/" || path === "/index.html" ? CSP_APP : CSP_STATIC;
}

// Permissions-Policy：显式关掉本站完全不用的浏览器能力。
// 这些 API 一旦被注入的脚本或第三方内容调用，可用于指纹识别、定位追踪或静默录音。
// 用 `=()`（空列表）表示「对所有来源禁用」，比省略更明确 —— 省略时浏览器用默认值，
// 而多数能力的默认值是允许的。
const PERMISSIONS_POLICY = [
  "accelerometer=()",
  "autoplay=()",
  "browsing-topics=()",
  "camera=()",
  "display-capture=()",
  "encrypted-media=()",
  "fullscreen=(self)",
  "geolocation=()",
  "gyroscope=()",
  "hid=()",
  "idle-detection=()",
  "local-fonts=()",
  "magnetometer=()",
  "microphone=()",
  "midi=()",
  "payment=()",
  "picture-in-picture=()",
  "publickey-credentials-get=()",
  "screen-wake-lock=()",
  "serial=()",
  "usb=()",
  "web-share=(self)",
  "xr-spatial-tracking=()"
].join(", ");

// 固定值的安全头（与页面类型无关）。
// CSP 不放这里 —— 它要按路径二选一，见 cspFor()。
const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=15552000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "SAMEORIGIN",
  "permissions-policy": PERMISSIONS_POLICY
};

// 这些状态码按规范不能带 body；构造新 Response 时若传了 body 会抛 TypeError
const NULL_BODY_STATUS = new Set([101, 204, 205, 304]);

/**
 * 复制一份响应并补齐安全头。
 * 必须「新建 Response」而不能直接改原响应：env.ASSETS.fetch() 与
 * Response.redirect() 返回对象的 headers guard 是 immutable，直接 set 会失败。
 * 顺带修掉一个既有隐患：304 命中协商缓存时 ASSETS 的 body 为 null，
 * 原先 `new Response(res.body, res)` 会抛 TypeError。
 *
 * @param {Response} res
 * @param {string} [path] 请求路径，用于选 CSP（缺省按严格版，静态页语义）。
 *   ⚠️ 缺省给严格版是有意的：万一某个调用点忘了传 path，宁可保守也不要
 *   把宽松策略漏给不该有的页面。所有真实调用点都在有 path 的作用域内。
 */
// Old clients have short fixed timeouts. Only compress the two public,
// immutable-in-content update payloads, after all existing checks. The browser
// decodes the representation before the existing length and SHA checks.
async function updateResponse(request,res){
  const accepted=request.cf?.clientAcceptEncoding ?? request.headers.get("accept-encoding") ?? "";
  res.headers.append("Vary","Accept-Encoding");
  if(request.method!=="GET"||!res.body||res.headers.has("content-encoding")||
     typeof CompressionStream!=="function"||!accepted.split(",").some(x=>/^\s*gzip\s*(?:;\s*q\s*=\s*1(?:\.0{0,3})?)?\s*$/i.test(x)))return res;
  // Both payloads are small and contain public release data only.
  const raw=await res.arrayBuffer();
  try{
    const zipped=await new Response(new Response(raw).body.pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    if(zipped.byteLength<raw.byteLength){
      const headers=new Headers(res.headers);
      for(const name of ["content-length","etag","content-md5","accept-ranges"])headers.delete(name);
      headers.set("content-encoding","gzip");
      return new Response(zipped,{headers,encodeBody:"manual"});
    }
  }catch(_){/* If this runtime cannot encode gzip, serve the verified original. */}
  return new Response(raw,{headers:res.headers});
}

function harden(res, path) {
  const out = new Response(NULL_BODY_STATUS.has(res.status) ? null : res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
  for (const name in SECURITY_HEADERS) {
    if (!out.headers.has(name)) out.headers.set(name, SECURITY_HEADERS[name]);
  }
  // CSP 单独处理：按路径二选一（静态页严格 / SPA 壳宽松），见 cspFor() 与上方决策说明。
  // 同样「只加不改」—— 若上游已带 CSP 则不覆盖。
  if (!out.headers.has("content-security-policy")) {
    out.headers.set("content-security-policy", cspFor(path));
  }
  if (RECORDER_RE.test(path) && (res.status === 304 || (res.status === 200 &&
      /^text\/html\b/i.test(out.headers.get("content-type") || "")))) {
    out.headers.set("permissions-policy", PERMISSIONS_POLICY
      .replace("display-capture=()", "display-capture=(self)").replace("microphone=()", "microphone=(self)"));
    out.headers.set("content-security-policy", CSP_RECORDER);
    out.headers.set("x-frame-options", "DENY");
  }
  return out;
}

// ⓪.8 数据文件缓存策略（2026-10-06，三轮实测迭代）
//   ⚠️ 先读这段，能省下重复试错——**这个方向最终没走通，别再在这里耗时间**。
//
//   背景：/data/published.json 的 cf-cache-status 恒为 DYNAMIC。
//   第 1 版 `public, max-age=300, s-maxage=3600` → 仍 DYNAMIC（Pages 不认 s-maxage）
//   第 2 版 `public, max-age=3600, must-revalidate` → 头正确但仍 DYNAMIC ×5
//   第 3 版（当前）去掉 must-revalidate 只留 max-age=3600 → 仍 DYNAMIC ×6
//   三版的响应头都正确下发到线上了，cf-cache-status 却始终没变。
//
//   对照组给出的真原因：
//     · css/style.css（**未经本Worker 改写**）→ MISS → REVALIDATED，**能进边缘**
//     · /data/*.json（**经本 Worker 处理**）→ 恒 DYNAMIC
//   即：**Cloudflare Pages「高级模式」下，Worker 处理过的响应不落 Cloudflare 边缘缓存。**
//   这是产品层面的行为，不是 Cache-Control 写法问题。
//
//   那为什么还留着这段？因为 `sw.js` 那半边是真修复（见下），且这段让缓存意图显式化，
//   将来若把数据请求改走 Cloudflare Worker，这里就能直接生效。
//
//   ✅ 真正有效的修复在 sw.js：`cache: "reload"` → `cache: "no-cache"`。
//      reload = 绕过一切缓存、一定回源（连Cloudflare 边缘缓存一起击穿）；
//      no-cache = 必须校验但允许用缓存响应（走 304 快返），发版仍立刻生效。
//
//   语义（与 sw.js 的 network-first、cloud.js 的 version.json 指纹配套）：
//   · 带 ?v= 的资源→ no-cache。版本号变了就是新文件，旧 URL 不该被缓存，这是发版生效的前提。
//   · 不带 ?v= 的 /data/*.json → max-age=3600。若将来边缘缓存能生效，
//     内容变更频率是「一天几次」，1 小时 TTL 的陈旧代价可接受。
//   · 不设 stale-while-revalidate：避免「刚发版的老访客拿到旧题库」这种比慢更糟的体验。
//
//   ⚠️ 真正让首屏变快的是分片（首屏 780KB → 123KB br，-84%），
//      不是这个缓存头。见 docs/性能诊断-20261006.md。
function applyDataCache(res, path, url) {
  const hasVersion = url.searchParams.has("v");
  const versioned = hasVersion || path === "/data/seed.js";
  if (versioned) {
    res.headers.set("cache-control", "no-cache");
    return res;
  }
  // 不带 ?v= 的 /data/*.json（含 data/shards/*.json）→
//   对齐 Pages 自己的 max-age 写法，让它真正进边缘缓存
  res.headers.set("cache-control", "public, max-age=3600");
  return res;
}

function applyStaticCache(res, path, url) {
  if (res.status !== 200) return res;
  // ASSETS 返回的 headers guard 是 immutable，必须复制后再改。
  const out = new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers)
  });
  if (path === "/release-manifest.json") { out.headers.set("cache-control","no-store, no-transform"); return out; }
  if (path === "/sw.js") {
    out.headers.set("cache-control","no-store, no-cache, must-revalidate, no-transform");
    out.headers.set("cdn-cache-control","no-store");
    out.headers.set("service-worker-allowed","/");
    return out;
  }
  if ((path === "/" || path === "/index.html" || HUB_RE.test(path) || SPA_ROUTE_RE.test(path)) && /^text\/html\b/i.test(out.headers.get("content-type")||"")) {
    // Public document addresses intentionally remain stable; never cache a stale
    // index/SPA shell as if it were an immutable versioned script.
    out.headers.set("cache-control","no-store, no-cache, must-revalidate, no-transform");
    out.headers.set("cdn-cache-control","no-store");
    return out;
  }
  if (RECORDER_RE.test(path)) {
    // Without an installed SW the intent fetch and navigation still share the
    // browser HTTP cache. Never give arbitrary or old version keys freshness.
    const exact = /^\d{8}[a-z]$/.test(RECORDER_BUILD_VERSION) &&
      url.search === "?v=" + RECORDER_BUILD_VERSION &&
      /^text\/html\b/i.test(out.headers.get("content-type") || "");
    out.headers.set("cache-control", exact ? "private, max-age=300, must-revalidate, no-transform" : "no-cache, no-transform");
    return out;
  }
  if (url.searchParams.has("v") && path.startsWith("/vendor/video-ai/")) {
    out.headers.set("cache-control", "public, max-age=31536000, immutable");
    return out;
  }
  if (path.startsWith("/vendor/video-ai/tesseract/core/") || path.startsWith("/vendor/video-ai/tesseract/lang/") || path === "/vendor/video-ai/tesseract/worker.min.js" || path === "/vendor/video-ai/tesseract/worker-local.min.js") {
    out.headers.set("cache-control", "public, max-age=604800");
  }
  if (/^\/(q|c|p)\//.test(path)) {
    out.headers.set("cache-control", "public, max-age=3600");
  }
  return out;
}

// 在站点入口取地区，避免统计 API 的中转机房被计作访客所在地。
const REGION_PREFIX = "site-region:v1:";
const REGION_ROLLUP = "site-region:rollup:v1";
const REGION_SINCE = "2026-12-19";
const DAY = 86400000;
const UTC8 = 8 * 3600000;
const visitDay = now => Math.floor((now + UTC8) / DAY);
const firstVisitDay = visitDay(Date.parse(REGION_SINCE + "T00:00:00+08:00"));

function visitRegion(cf) {
  const country = String(cf?.country || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) return "XX";
  if (country !== "CN") return country;
  const code = String(cf.regionCode || "").toUpperCase().replace(/^CN-/, "");
  return /^[A-Z0-9]{2}$/.test(code) ? "CN-" + code : "CN";
}

async function countRegion(kv, cf) {
  const now = Date.now(), day = visitDay(now);
  // 独立的计数单位避免并发读改写丢失访问。随机后缀不复用，同一天统一过期。
  const key = `${REGION_PREFIX}${day}:${visitRegion(cf)}:${crypto.randomUUID()}`;
  await kv.put(key, "1", { expiration: ((day + 7) * DAY - UTC8) / 1000 });
  // 即使访客只看分享页，也触发归档，不依赖首页地图是否打开。
  await regionRollup(kv, now, false);
}

function addRegions(target, counts) {
  for (const [region, n] of Object.entries(counts)) {
    target[region] = (target[region] || 0) + n;
  }
}

async function readVisitDay(kv, day) {
  const prefix = `${REGION_PREFIX}${day}:`, counts = {};
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const { name } of page.keys) {
      const region = name.slice(prefix.length).split(":")[0];
      if (/^[A-Z]{2}(-[A-Z0-9]{2})?$/.test(region)) counts[region] = (counts[region] || 0) + 1;
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return counts;
}

// 只持久化 30 个自然日的地区合计和更早的累计值。整日重算而非累加增量，
// 避免多个边缘节点并发归档时重复计数；零点后留出 5 分钟等迟到的写入。
async function regionRollup(kv, now, live) {
  const snapshot = await kv.get(REGION_ROLLUP, "json") || { savedAt: 0, days: {}, prior: {} };
  const day = visitDay(now), openDay = t => visitDay(t - 5 * 60000);
  const firstOpen = openDay(snapshot.savedAt);
  const due = firstOpen < openDay(now) || now - snapshot.savedAt >= 3600000;
  if (!live && !due) return;

  const { days, prior } = snapshot;
  for (const stamp of Object.keys(days)) {
    if (Number(stamp) <= day - 30) {
      addRegions(prior, days[stamp]);
      delete days[stamp];
    }
  }
  for (let stamp = Math.max(firstOpen, firstVisitDay, day - 6); stamp <= day; stamp++) {
    const counts = await readVisitDay(kv, stamp);
    // 同一日的原始计数只增不减，跨节点读到旧副本时保留已确认的较大值。
    for (const [region, n] of Object.entries(days[stamp] || {})) {
      counts[region] = Math.max(n, counts[region] || 0);
    }
    days[stamp] = counts;
  }
  if (due) {
    // 归档失败仍可返回本次读取结果；下次页面访问或统计查询会重试。
    await kv.put(REGION_ROLLUP, JSON.stringify({ savedAt: now, days, prior })).catch(() => {});
  }
  return { days, prior };
}

async function regionSummary(request, kv, ctx) {
  const unavailable = () => Response.json({ error: "unavailable" }, {
    status: 503, headers: { "Cache-Control": "no-store" }
  });
  if (!kv) return unavailable();
  const now = Date.now(), day = visitDay(now);
  const cache = globalThis.caches?.default;
  const key = new URL("/api/visit-regions?v=2&day=" + day, request.url).href;
  try {
    const hit = await cache?.match(key);
    if (hit) return hit;
  } catch (_) {}
  const week = {}, month = {}, all = {};
  let today;
  try {
    const { days, prior } = await regionRollup(kv, now, true);
    today = days[day] || {};
    addRegions(all, prior);
    for (const [stamp, counts] of Object.entries(days)) {
      const age = day - Number(stamp);
      if (age < 0) continue;
      if (age < 7) addRegions(week, counts);
      if (age < 30) addRegions(month, counts);
      addRegions(all, counts);
    }
  } catch (_) { return unavailable(); }
  const ttl = Math.min(120, Math.floor(((day + 1) * DAY - UTC8 - now) / 1000));
  const response = Response.json({ today, week, month, all, since: REGION_SINCE, updatedAt: now }, {
    headers: { "Cache-Control": "public, max-age=" + ttl, "X-Robots-Tag": "noindex" }
  });
  if (cache && ttl && Object.keys(week).length) ctx.waitUntil(cache.put(key, response.clone()).catch(() => {}));
  return response;
}

// Serve only prevalidated numeric counts. No browser headers, cookies or query are forwarded.
const MARKET_SEED = {"asOf":1798516261,"cities":[4217,2777,1423,366,1361,292,225,215,147,182,120,316,109,84,61,51,34,28,17,11,48,21,25,60,10,8,4,8,7,3,43,1,0,7,3,8,6,37,4],"count":9126,"day":20816,"roles":[409,1263,659,239,13,49,331,250,780,53,323,52,2266,705],"schema":1,"series":[50,30,3,83,35,0,0,36,36,35,25,53,1,2],"tags":[1966,1263,537,112,80,66,171,36,77,133,7,275],"types":[3485,2969,2672]};
function validatedMarket(data) {
    const raw=JSON.stringify(data);
    if(raw.length>8192)throw Error('length');
    const {schema,asOf,day,count,roles,cities,tags,series,types}=JSON.parse(raw);
    const valid=(a,n,max=count)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=max);
    if(schema!==1||!Number.isSafeInteger(asOf)||asOf<1700000000||asOf>4102444800||
      !Number.isSafeInteger(day)||!Number.isSafeInteger(count)||count<1||count>2000000||
      !valid(roles,14)||!valid(cities,39)||!valid(tags,12)||!valid(series,14,2000000)||
      !valid(types,3)||types.reduce((a,b)=>a+b,0)!==count)throw Error('schema');

    return {schema,asOf,day,count,roles,cities,tags,series,types};
}
async function readMarket(url,api){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3000);
  try{
    const r=await fetch(url,{signal:controller.signal,headers:{
       Accept:api?'application/vnd.github.raw+json':'*/*','User-Agent':'ITI-Public-Market/1.0'
    }});
    if(!r.ok||Number(r.headers.get('content-length'))>20000)throw Error('HTTP '+r.status);
    const body=await r.text();
    if(body.length>20000)throw Error('length');
    const data=JSON.parse(body);
    const result=validatedMarket(api&&data.encoding==='base64'?JSON.parse(atob(data.content)):data);
    if(result.asOf<MARKET_SEED.asOf||Math.abs(Math.floor((result.asOf+28800)/86400)-result.day)>8)throw Error('bad timestamp');
    return result;
  }finally{clearTimeout(timer);}
}
async function marketSummary(request,ctx){
  const cache=globalThis.caches?.default;
  const key=new URL('/api/ai-market?v=2',request.url).href;
  const last=key+'&last=1';
  try{const hit=await cache?.match(key);if(hit)return hit;}catch(_){}
  const urls=['https://raw.githubusercontent.com/succedd/workbuddy_it-interview/refs/heads/ai-market-data/market.json',
    'https://api.github.com/repos/succedd/workbuddy_it-interview/contents/market.json?ref=ai-market-data'];
  let fresh,prior;
  try{const prev=await cache?.match(last);if(prev)prior=validatedMarket(await prev.json());}catch(_){}
  for(let i=0;i<urls.length;i++){
    try{
      const d=await readMarket(urls[i],i===1);
      if(prior&&d.asOf<prior.asOf)continue;
      fresh=d;break;
    }catch(_){}
  }
  const data=fresh||prior||MARKET_SEED;
  const response=Response.json({...data,snapshot:!fresh},{headers:{
    'Cache-Control':fresh?'public, max-age=180, s-maxage=600':'public, max-age=30, s-maxage=60',
    'X-Robots-Tag':'noindex'
  }});
  if(cache&&ctx){
    ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
    if(fresh)ctx.waitUntil(cache.put(last,Response.json(fresh,{headers:{'Cache-Control':'public, max-age=604800'}})).catch(()=>{}));
  }
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const ua = request.headers.get("user-agent") || "";

    // ⓪ 协议兜底：主域已由 zone 的 Always Use HTTPS 覆盖，这一层照顾
    //    pages.dev 备用域与将来新增的域。本地 dev 必须排除，否则重定向死循环。
    const host = url.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";

    // ⓪.5 端口闸门（第五道闸门）：只放行 80 / 443。
    //    端口以 Host 头为准（客户端实际发来的），url.port 作兜底 —— URL 规范会把
    //    443/80 这类默认端口规范化掉（https 下 url.port === ""），只看后者会漏判。
    //    返回 404 而非 403：沿用 ①「仓库内部文件不出面」的思路，对扫描器表现为
    //    「这个端口上没有网站」，不确认服务存在，比 403 少招致后续探测。
    const hostHeader = request.headers.get("host") || "";
    const hostPort = (hostHeader.match(/:(\d+)$/) || [])[1] || "";
    const port = hostPort || url.port || (url.protocol === "https:" ? "443" : "80");
    if (!isLocal && port !== "443" && port !== "80") {
      const resPort = harden(notFound(), path);
      resPort.headers.set("x-deny-reason", "nonstandard-port");
      return resPort;
    }

    if (url.protocol === "http:" && !isLocal) {
      url.protocol = "https:";
      return harden(
        new Response(null, { status: 301, headers: { location: url.toString() } }),
        path
      );
    }

    // ① 仓库内部文件一律不出面
    const hub = HUB_RE.test(path), recorder = RECORDER_RE.test(path);
    if (path.startsWith("/__iti_release/") || (!hub && !recorder && INTERNAL_RE.test(path))) return harden(notFound(), path);

    // Exact public AI verification metadata only. This is an intentional
    // server-to-server public digest endpoint, not a bypass of the /data gate.
    // No authored question/answer, private records, secret, or caller URL is accepted.
    let aiMeta=null;
    if(path==="/ai-revision/publication")aiMeta="/data/ai-revision-publication.json";
    else if(path==="/ai-revision/version")aiMeta="/data/version.json";
    else {
      const m=/^\/ai-revision\/index\/([1-9][0-9]{2,8})-([1-9][0-9]{12})\/([0-8])$/.exec(path);
      if(m)aiMeta="/data/ai-revision-index/"+m[1]+"-"+m[2]+"/"+m[3]+".json";
    }
    if(aiMeta||path==="/release-info.json"||path==="/release-manifest.json"){
      if(url.search||!["GET","HEAD"].includes(request.method))return harden(notFound(),path);
      const target=new URL(aiMeta||path,url.origin);
      const r=await env.ASSETS.fetch(new Request(target,{method:request.method,headers:{"accept":"application/json"}}));
      if(r.status!==200||!/^application\/json\b/i.test(r.headers.get("content-type")||""))return harden(notFound(),path);
      const h=new Headers(r.headers);
      h.set("cache-control","no-store, no-transform");h.set("cdn-cache-control","no-store");
      h.set("x-robots-tag","noindex, nofollow");h.set("x-content-type-options","nosniff");
      const response=harden(new Response(r.body,{status:200,headers:h}),path);
      return path==="/release-manifest.json"?updateResponse(request,response):response;
    }

    const isData = path === "/data" || path.indexOf("/data/") === 0;
    /* 静态图片（含逐题 OG 封面）不参与 UA 过滤：微信/QQ 的图片抓取代理
       有时不带 UA 或带自定义 UA，此前会被 "empty-ua" 403 掉，表现为
       "链接有标题但分享卡片没有预览图"。图片本身就是公开资源，允许直取。 */
    const isAsset = path.indexOf("/assets/") === 0;

    // ② 先认人：脚本 / 爬虫 / 无头浏览器、SEO 采集工具，以及
    //    「UA 自称搜索引擎但来源网络完全对不上」的伪装者 —— 全站一律拒绝。
    //    这里放行的是：真实搜索引擎（白名单 UA + 来源 ASN 对得上）与普通浏览器。
    //    注意微信 / 微博 / QQ 的链接预览抓取器都不在 BOT_RE 里，所以分享卡片不受影响。
    const cls = classifyUa(ua, request.cf);
    if (cls.reason && !isAsset) {
      return harden(isData ? jsonDeny(cls.reason, path) : denyHtml(cls.reason), path);
    }
    if (path === "/api/ai-market") {
      if (request.method !== "GET") return harden(new Response(null, { status:405, headers:{Allow:"GET"} }),path);
      return harden(await marketSummary(request,ctx),path);
    }
    if (path === "/api/visit-regions") {
      if (request.method !== "GET") return harden(new Response(null, { status: 405, headers: { Allow: "GET" } }), path);
      return harden(await regionSummary(request, env.REGION_STATS, ctx), path);
    }

    // ③ 题库数据：UA 过关还不算完，必须再带「浏览器信号」
    //    （App 自身的 fetch 会带 Sec-Fetch-Site: same-origin；老浏览器退化为同源 Referer）
    if (isData) {
      // 搜索引擎白名单在这里**不生效**：这份 JSON 只有本站 App 自己会取，
      // 搜索引擎没有任何理由读原始数据集（robots.txt 同样写着 Disallow: /data/）。
      // 不加这一条，「伪造/借用搜索引擎 UA」就等于绕过了整层 UA 过滤。
      if (cls.search) return harden(jsonDeny("search-bot-on-data", path), path);

      const secFetchSite = request.headers.get("sec-fetch-site") || "";
      const referer = request.headers.get("referer") || "";
      const sameOriginReferer =
        referer === url.origin || referer.indexOf(url.origin + "/") === 0;
      const browserSignal =
        secFetchSite === "same-origin" ||
        secFetchSite === "same-site" ||
        sameOriginReferer;

      if (!browserSignal) return harden(jsonDeny("missing-browser-signal", path), path);
    }

    // ④ /q/* 分享页不需要单独判断：搜索引擎已在 ② 放行（SEO 不受影响），
    //    其余爬虫已在 ② 拦掉，人类访客用的普通浏览器 UA 本来就不在 BOT_RE 里。
    // Exact canonical route only; no path concatenation or wildcard access to /tools/.
    if (path === "/screen-recorder.html" || path === "/screen-recorder") {
      return harden(new Response(null, {status: 308, headers: {Location: new URL("/tools/screen-recorder", url).toString()}}), path);
    }
    // A fixed, public recovery document endpoint. Never accept a caller's
    // arbitrary archive path or raw hash without the current/previous manifest.
    async function exactDocument(candidate,entry,version){
      try{
        if(!entry||candidate.status!==200||!/^text\/html\b/i.test(candidate.headers.get("content-type")||""))return false;
        const bytes=await candidate.clone().arrayBuffer();
        if(bytes.byteLength!==entry.bytes)return false;
        const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
        return h===entry.sha256&&(!version||new TextDecoder().decode(bytes).includes('window.PAGE_VER = "'+version+'"'));
      }catch(_){return false;}
    }
    async function archivedDocument(version,entry){
      if(!entry||!/^\d{8}[a-z]$/.test(version)||version<"20261226c"||!/^[a-f0-9]{64}$/.test(entry.sha256))return null;
      const headers=new Headers(request.headers);headers.delete("if-none-match");headers.delete("if-modified-since");
      try{
        const target=new URL("/__iti_release/"+entry.sha256+"/",url);
        const candidate=await env.ASSETS.fetch(new Request(new Request(target,request),{headers}));
        return await exactDocument(candidate,entry,version)?candidate:null;
      }catch(_){return null;}
    }
    if(url.searchParams.has("iti_doc")||url.searchParams.has("iti_format")){
      const v=url.searchParams.get("iti_prepare"),h=url.searchParams.get("iti_doc"),format=url.searchParams.get("iti_format"),binary=format==="bytes";
      if(!RELEASE_ASSETS||request.method!=="GET"||!["/","/index.html"].includes(path)||
        (format!==null&&!binary)||[...url.searchParams.keys()].length!==(binary?3:2)||url.searchParams.getAll("iti_doc").length!==1||
        url.searchParams.getAll("iti_prepare").length!==1||binary&&url.searchParams.getAll("iti_format").length!==1||
        !/^\d{8}[a-z]$/.test(v||"")||v<"20261226c"||!/^([a-f0-9]{64})$/.test(h||""))return harden(notFound(),path);
      const release=[RELEASE_ASSETS.current,RELEASE_ASSETS.previous].filter(Boolean).find(x=>x.version===v&&x.documents?.["/index.html"]?.sha256===h);
      if(!release)return harden(notFound(),path);
      const doc=await archivedDocument(v,release.documents["/index.html"]);
      if(!doc)return harden(new Response("Verified release temporarily unavailable",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store, no-transform"}}),path);
      const out=harden(doc,path);
      out.headers.set("cache-control","no-store, no-transform");
      if(!binary)return out;
      // The edge injects its analytics SCRIPT into text/html AFTER our source
      // document digest check. A non-executable raw representation keeps
      // transport bytes exact even if some edge ignores HTML no-transform.
      // Construct a new body and permit ONLY meaningful security headers; no
      // original Content-Encoding/Length, ETag, redirects, cookies or framing.
      const raw=await out.arrayBuffer(),headers=new Headers({
        "content-type":"application/octet-stream","cache-control":"no-store, no-transform",
        "content-disposition":'attachment; filename="iti-release-'+v+'.bin"',
        "x-robots-tag":"noindex, nofollow"
      });
      for(const key of ["content-security-policy","permissions-policy","x-content-type-options","x-frame-options","referrer-policy","strict-transport-security"]){
        const value=out.headers.get(key);if(value)headers.set(key,value);
      }
      return updateResponse(request,new Response(raw,{status:200,headers}));
    }
    let selected = null;
    if (RELEASE_ASSETS && (url.searchParams.has("h") || url.searchParams.has("v"))) {
      const h=url.searchParams.get("h"),v=url.searchParams.get("v");
      // A withdrawn legacy contact resource must never be delivered or aliased
      // to newer bytes. Existing in-memory/cached tabs are not forcibly reloaded.
      const retired=RELEASE_ASSETS.retired||{};
      const withdrawn=Object.entries(retired).some(([rv,files])=>files[path]&&
        ((h&&h===files[path].sha256)||(!h&&v===rv)));
      if(withdrawn)return harden(new Response("Legacy public resource retired. Update when safe.",{
        status:410,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}
      }),path);

      const sets=[RELEASE_ASSETS.current,RELEASE_ASSETS.previous].filter(Boolean);
      if(url.searchParams.has("h")){
        if(!/^[a-f0-9]{64}$/.test(h||"") || url.searchParams.getAll("h").length!==1)return harden(notFound(),path);
        const found=sets.find(x=>x.assets[path]?.sha256===h);
        if(!found)return harden(notFound(),path);
        selected={path,sha:h};
      } else if(recorder && sets.find(x=>x.version===v)){
        const x=sets.find(x=>x.version===v);selected={path:"/screen-recorder.html",sha:x.documents["/screen-recorder.html"].sha256};
      } else if(sets.some(x=>x.assets[path]) && sets.find(x=>x.version===v)){
        const x=sets.find(x=>x.version===v);
        if(x.assets[path])selected={path,sha:x.assets[path].sha256};
        else return harden(notFound(),path);
      } else if(sets.some(x=>x.assets[path]) && /^\d{8}[a-z]$/.test(v||"")){
        return harden(notFound(),path); // Never cache new bytes under a retired release URL.
      }
    }
    const physical=selected?new URL("/__iti_release/"+selected.sha+selected.path.replace(/\.html$/,""),url):null;
    const documentEntry=RELEASE_ASSETS?.current?.documents?.["/index.html"];
    const ordinaryMethod=request.method==="GET"||request.method==="HEAD";
    // For current HTML and worker code, strip legacy conditional headers. The
    // browser's registered /sw.js?v=20261225j receives today's actual worker;
    // old SHA-addressed immutable executable resources are not rewritten.
    function currentEntry(target){
      const headers=new Headers(request.headers);headers.delete("if-none-match");headers.delete("if-modified-since");
      return new Request(new Request(target,request),{headers});
    }
    // Pages canonicalizes index.html to its containing directory (and some
    // deployments rewrite /index differently). The ASSETS binding's standard
    // root is the normal deployed index. Accept it only by the formal digest;
    // if it is unavailable/stale, try the explicit hash directory exactly once.
    function currentIndex(){return currentEntry(new URL("/",url));}
    function alternateIndex(){return currentEntry(new URL("/__iti_release/"+documentEntry.sha256+"/",url));}
    const usesCurrentIndex=ordinaryMethod&&documentEntry&&!physical&&!recorder&&
      (hub||path==="/"||path==="/index.html"||SPA_ROUTE_RE.test(path));
    // Exact public whitelist+hash, no arbitrary internal path retrieval.
    let res = await env.ASSETS.fetch(physical ? new Request(physical,request) :
      path==="/sw.js"&&ordinaryMethod ? currentEntry(new URL("/sw.js",url)) :
      recorder ? new Request(new URL("/screen-recorder",url),request) :
      usesCurrentIndex ? currentIndex() :
      hub ? new Request(new URL("/", url), request) : request);
    if(usesCurrentIndex&&request.method==="GET"){
      let valid=await exactDocument(res,documentEntry,RELEASE_ASSETS.current.version);
      if(!valid)try{res=await env.ASSETS.fetch(alternateIndex());valid=await exactDocument(res,documentEntry,RELEASE_ASSETS.current.version);}catch(_){}
      // Only a deliberate recovery link may show a formally archived
      // predecessor after both current sources failed integrity validation.
      // It is never cached as today's response or advertised as an update.
      if(!valid&&url.searchParams.get("iti_recover")==="1"&&url.searchParams.getAll("iti_recover").length===1){
        const previous=RELEASE_ASSETS.previous;
        const safe=previous&&await archivedDocument(previous.version,previous.documents?.["/index.html"]);
        if(safe){const out=harden(safe,path);out.headers.set("cache-control","no-store, no-transform");out.headers.set("x-iti-recovery","previous");return out;}
      }
      if(!valid)return harden(new Response('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IT智汇 · 暂时无法加载</title><h1>暂时无法加载安全版本</h1><p>请恢复网络后重试，学习记录与本机设置未被清除。</p><p><a href="/?iti_recover=1">重新连接首页（保留资料）</a></p><nav><a href="/learn?iti_recover=1">IT 学习</a> · <a href="/interview?iti_recover=1">IT 面试</a> · <a href="/tools?iti_recover=1">IT 工具</a></nav><p>联网后可重新连接上述入口，本页不清除数据。</p></html>',{status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform"}}),path);
    }
    if(selected && (res.status!==200 && res.status!==304 || (res.status===200 && /\.js$/.test(selected.path) && !/(?:javascript|ecmascript)/i.test(res.headers.get("content-type")||""))))return harden(notFound(),path);
    if(selected && !recorder){
      const out=harden(res,path);out.headers.set("cache-control","public, max-age=31536000, immutable, no-transform");if(isData)out.headers.set("x-robots-tag","noindex, nofollow");return out;
    }

    /* ⚠️ 2026-12-04 修：/q/* 下不存在的题号会被 Pages 用「目录级 404.html」兜底，
       而 q/404.html 恰好是一道**真实题目**的分享页（题号 404 = 观察者模式）。
       于是任何不存在的题号（/q/4、/q/11、/q/999999，含 42 个已删除题号）都会返回：
         · HTTP 404（状态码是对的）
         · 但 body 是「观察者模式」那题的完整内容
         · 且 canonical / og:url 全部指向 https://itinterview.com.cn/q/404
       后果：① 告诉搜索引擎「这些 404 页的规范版本是观察者模式」；
             ② 把真实题 404 的收录信号污染掉（大量 404 页反向指向它）。
       根因是 Pages 的目录级 404 兜底行为，静态文件层面无法规避（不能删 q/404.html，
       它是有效题目），所以在 Worker 里显式接管：/q/ 下 404 一律走 notFound()
       （自带 noindex、无 canonical、指向首页）。 */
    if (res.status === 404 && /^\/q\//.test(path)) {
      return harden(notFound(), path);
    }

    if (res.status === 404 && SPA_ROUTE_RE.test(path)) {
      res = await env.ASSETS.fetch(ordinaryMethod&&documentEntry?currentIndex():new Request(new URL("/", url), request));
    }
    // 只计正常页面导航；不计资源、预取、搜索引擎、管理页或 SPA 内部切换。
    if (env.REGION_STATS && ctx && !cls.search && request.method === "GET" &&
        request.headers.get("sec-fetch-dest") === "document" &&
        !/prefetch|prerender/i.test(request.headers.get("sec-purpose") || request.headers.get("purpose") || "") &&
        !/^\/admin(\/|$)/.test(path) && res.status === 200 &&
        /^text\/html\b/i.test(res.headers.get("content-type") || "")) {
      ctx.waitUntil(countRegion(env.REGION_STATS, request.cf).catch(() => {}));
    }
    res = applyStaticCache(res, path, url);

    if (isData) {
      const out = harden(res, path);
      out.headers.set("x-robots-tag", "noindex, nofollow");
      return applyDataCache(out, path, url);
    }
    return harden(res, path);
  }
};
