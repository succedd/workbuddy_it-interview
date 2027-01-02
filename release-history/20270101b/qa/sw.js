/* IT面试题库 Service Worker —— 离线可用（PWA）
 * 策略：
 *  - 同源静态资源（带版本号）：cache-first + 运行时补缓存
 *  - 导航请求（HTML）：network-first，离线时回退到缓存的 index.html（SPA 照常工作）
 *  - 跨域资源（jsdelivr CDN、百度统计、API worker）：不拦截，交由浏览器正常处理
 *  - echarts / xlsx 大库：缓存前校验 content-length，避免 SW 写入不完整响应后
 *    永远 cache-first 命中损坏脚本（用户表现为「全景图脚本加载失败：echarts」且 Ctrl+F5 无效）
 * 新版显式应用后提升已验首页；旧缓存保留，活动页面不自动刷新。
 */
const VERSION = "20270101b";
const STATIC_RELEASE = {"schema":1,"activationProtocol":2,"version":"20270101b","previous":"20270101a","date":"2027-01-01","title":"排障与面试练习","changes":["81 个模板可按名称直达。","排障后可复盘、练题。","更新中断可重试。"],"homeUpdates":[{"id":"tool-practice","date":"2027-01-01","version":"20270101b","category":"tools","type":"improve","title":"排障与面试练习","summary":"排障后可复盘、练题。","href":"/tools"},{"id":"templates","date":"2027-01-01","version":"20270101a","category":"tools","type":"improve","title":"提示词模板库","summary":"按任务选模板。","href":"/tools/prompt-generator"},{"id":"tool-tasks","date":"2026-12-31","version":"20261231b","category":"tools","type":"feature","title":"工具与通用提示词","summary":"按问题直达工具。","href":"/tools"}],"homeToolDebuts":{"network-toolbox":"2026-12-27","config-diff":"2026-12-27","prompt-generator":"2026-12-27"},"assets":{"/css/ai-center.css":{"sha256":"4af3e4234935862c5136a740cc57aa992c76a86fe7edc475a8617cd631028e03","bytes":20935},"/css/ai-lab.css":{"sha256":"d03fdd4efd2cb0dab10a2a94d4da954d500ae75e96bc3c2499ba5cac601913a5","bytes":9852},"/css/animations.css":{"sha256":"e9d8d1b015bc61e57e90773e1614ceec24591951568174585041a921c45bd0ed","bytes":3223},"/css/bundle.css":{"sha256":"05cbb5f1060f85c632018e77c9ace61d9b4eeceadc35c9b81bf910f08d281bde","bytes":260932},"/css/festival.css":{"sha256":"836921e1d0c68ed105135111ec2dd34b8de28b452b77ca5292ce43be3994c439","bytes":6935},"/css/home.css":{"sha256":"1b59ff67414e9748270180ed02a5803d1e08f89430a1befcba367815339a5f43","bytes":23243},"/css/html-runner.css":{"sha256":"15f5d616447d0eac490c09bf454b54fdb7d3739ad6d511a524f8320d50cc8402","bytes":10034},"/css/hub.css":{"sha256":"ed2013f92bb871ba26f0d72332645c50774b1dc0d67adb22379fd3a4a064da62","bytes":47823},"/css/loader.css":{"sha256":"8a979612f03187e1f5e829c8835afd0f83c9efa7b1d0fa5ac9024348a69bfee9","bytes":3303},"/css/local-diff.css":{"sha256":"c7a9428d77ef9decd8b6165b3b5a81d3cbf663e0e9a0c781d6e09a7417ad632d","bytes":6066},"/css/local-net.css":{"sha256":"6dfa43c41b5aede34efb06402f6b53b35612772dfa9962de68304426a0704861","bytes":15566},"/css/local-prompt.css":{"sha256":"2923f555ab72bd24b8c22323d7fe16690db15d3ea607221faad21be9cc89f290","bytes":5869},"/css/local-selector.css":{"sha256":"aba662829d8fdab3c4a5539cc65a6894cace8a93f1d9bbecb19eedadbf9d0a66","bytes":5195},"/css/local-workbench.css":{"sha256":"1636572dace15ceb6ed893c51aae62acf3a2251e2231f6f871cde545e7468b69","bytes":1285},"/css/palettes.css":{"sha256":"54dcd66908ca9659ec84dc838cfd866081ad7cfd5fd984ab708023f2b04a46cb","bytes":4549},"/css/qingjian.css":{"sha256":"160a6917708fa80b167a7b88b892f5f1dab72ae97dd4ec2f3a7988fc9aa80690","bytes":14622},"/css/recorder-palettes.css":{"sha256":"fe82da3c94fbe0243f02b44f1bb28749fcf7c82c18772d89dc450deb194092f6","bytes":1799},"/css/recorder-runtime.css":{"sha256":"f47f5fb91ef2912a0382882cae0e21a38bb111cc7da41f1d6b5db0589dd1553f","bytes":16226},"/css/recorder-tools.css":{"sha256":"d33cdddd136fd86822df1e351ecda9501ff3ff709653402a0d805559b36cea4f","bytes":1040},"/css/responsive.css":{"sha256":"34edadfb2044810ebd6dce0e317aecc0a73fa2f2c7b605b4a49f32bdebdb75c4","bytes":15743},"/css/screen-recorder.css":{"sha256":"b04e0c78b7efc1cb35430b7b9f7e4bdbe1d6165605c67d80910cd84a63f655cb","bytes":10202},"/css/style.css":{"sha256":"1203d51a0934a7013c14882fe43bbaa6d4712b9224e59a8e212916c55a87ab49","bytes":116565},"/css/theme-menu.css":{"sha256":"2b6ff42a7f120ac6f6021800f418b25beaea19e0a753f6283d0ed5808e18e543","bytes":3182},"/css/update-manager.css":{"sha256":"d088e61be77bd7f44e12184a8c2c71bce4980571ff05aceb729992827848bc70","bytes":1605},"/css/variables.css":{"sha256":"9b8bc27c8402a04cd7dc9bf6b508291a2eb9d5fd18f222e043898a218f5ffe50","bytes":1802},"/css/video-ratio.css":{"sha256":"b65797a775cd2dc469cf7bd783c6b791a79ed3094970390b00c32edacd6200c9","bytes":8086},"/data/seed.js":{"sha256":"9d4444cd0e3cee3a02eb98228c2e5c38ff886c7964fd26330ce2357829439ef3","bytes":163496},"/data/tech-maps.json":{"sha256":"55d151270e3150177f905b9366dbbe9b2e3759a31569fba0f05d606ad667b341","bytes":10882},"/js/account.js":{"sha256":"6302c8a1a3c09b0292f3b3a5343b727bb6bd87d3a89ddc55c61c4244e02f40de","bytes":51246},"/js/admin-publish.js":{"sha256":"4fc6d81431125c75ab04f1ecbcec43e93ae67f1d6e520836665ba722a3a79333","bytes":23033},"/js/aiprompts.js":{"sha256":"b899317f8d9e92bf6c48d7e18616dde6d1c934b07d2991857e4bd52a1ab39936","bytes":5929},"/js/answer-coach.js":{"sha256":"4d2100f22b91f493597f09fad520d2a6442c38724a949674206eaa8477fc263e","bytes":30635},"/js/api.js":{"sha256":"422f9747071281516d031b3e8e83f8654260f0f94fb01d7bae59d7b702c2a592","bytes":15409},"/js/app.js":{"sha256":"72ebcac3775d97b578df576f33397d2f8aea554db66ccedd2a37c478f19af6e7","bytes":597254},"/js/auth.js":{"sha256":"948dedd402b8e9df738d35a2d2a7434622c1ee92abe6bf8015a279308ae87463","bytes":2013},"/js/backup.js":{"sha256":"813f077d39b553e61316a16c6255053c5fc8dff1cd281619c5a51e811bff00fb","bytes":13966},"/js/bank-catalog.js":{"sha256":"b2ecc16330b17b460199364325b4bed6add6c12f1c13cde499e648d5287a7796","bytes":29940},"/js/bank-labs.js":{"sha256":"eaa91fd3f249747ddd1846ed4ba3b538668e352777a0aad6297490d472102316","bytes":78899},"/js/bank-practice.js":{"sha256":"8a6b909ce2d3920ae5726df02ae8fbb2b21dd898ef3975315cff53ddb77c52ca","bytes":6244},"/js/boot-loader.js":{"sha256":"300cf125b7212fa0f68f75ea9dd1f45413dae24b3d3440882ff6e765f0492647","bytes":18262},"/js/boot-tail.js":{"sha256":"2b4245d4338163c92843728e3f6641c27e9f0f06d8a7fbbc56a9c3d3bb1c29c1","bytes":6089},"/js/bundle/bundle-app.js":{"sha256":"f5213aaa8dfc6b4e33d1605bd8d252a4cb527f3234bd96f82fb88df03483b95e","bytes":794159},"/js/bundle/bundle-core.js":{"sha256":"ea2a54ea68014a4b62e50204e9efed33581c2ebd57f0c3f2d4764228b0cedc3e","bytes":192032},"/js/bundle/bundle-extra.js":{"sha256":"e0c6e3025a0110bbb4b8c95fed6e4234eafe043bd2088d0ebd8080c8419a7958","bytes":367132},"/js/bundle/bundle-fast.js":{"sha256":"41bbeca75fb0e1dedff757000e53fb5694236f0eee97165103069fb13bb3319a","bytes":151733},"/js/bundle/bundle-vendor.js":{"sha256":"d62dc42cba8c36c4c81ff71f8e427008624523ae8826ce2a82fc75920d3e775a","bytes":178813},"/js/cloud-proxy-lab.js":{"sha256":"5e72005ab1b8ea8349366163e86692b23fce03ad666b6cf68354a6a5b91fd707","bytes":12579},"/js/cloud-support.js":{"sha256":"f76a1d00a5d076b0941bb72e7300ba89658fdd702785871d8a2c75b6b328895c","bytes":38718},"/js/cloud-workshop.js":{"sha256":"eed138d6068a77bdfe7739375dfa5d6fc917ed510df59eaa36d7ccf636642176","bytes":34384},"/js/cloud.js":{"sha256":"b0d36750d778bf81361e37c9d5b45355a74a8b78be6af483a738a27964d8c544","bytes":67064},"/js/daily-quote.js":{"sha256":"4185bb67ff0f1725ed33f5a26d6682e277c64878c685a566128c44a87018bcb2","bytes":25964},"/js/db.js":{"sha256":"7f48eb455ff5dc82e13d1267b181ca41163f0d12d4d48ec5ddc74104176a1e95","bytes":21753},"/js/docs-data.js":{"sha256":"738d1defdf29f90b9c7915da78b221796001804e8da7cd23a97f06c894a52414","bytes":128053},"/js/docs-loader.js":{"sha256":"2f7504beaf9ba54557d05931207f3f00b3807e0302c99b547fa60033096fc635","bytes":2464},"/js/docs.js":{"sha256":"206f49a500f7e9a407bd9bdd4cccf67107a223195e31ea9e5c8a20d4ef058227","bytes":48835},"/js/docs/ai-career.js":{"sha256":"12add4354b2b27f10345252ffd91627345afd57f3dd4d66dff049747d04bbc64","bytes":47008},"/js/docs/ai-center.js":{"sha256":"0d26fe03e1f7262d47550dabea4d298eda068a0091c4c0abe7ac382f54104aa6","bytes":47715},"/js/docs/ai-classroom.js":{"sha256":"fae84b14acd549c5a74c9b68c08ef7739b530aa2334924f4ecca7676bcc779ad","bytes":25073},"/js/docs/ai-lab.js":{"sha256":"5bb00ff0a31404f03c0e4263714bdf9b7340bcf26ee8bd8ce09583f11b5978e4","bytes":113890},"/js/docs/ai.js":{"sha256":"13154731b82eb5d0f77726df9aafb18b6c67834826626e20ebf58bb3138f1a56","bytes":108042},"/js/docs/aicoding.js":{"sha256":"af312ec39b9db46b686b4ac9cb7a6611bed7abfd99fd657e9549f376b43758e6","bytes":59743},"/js/docs/algo.js":{"sha256":"b956dd7815468da7c1f6666b4f760a7342b4c8969fa508496e9f02a90360fd14","bytes":52741},"/js/docs/bigdata.js":{"sha256":"0612f8a95a62f17e5e97f9fba4c454fc64dd293aacb6b4cd01ae53759b8f7ca3","bytes":37228},"/js/docs/career.js":{"sha256":"0b012564187e9430868c41be84b00f87505589c8aebffdde58285a35883d4451","bytes":55816},"/js/docs/dba.js":{"sha256":"781d74a0f74a0ae8e36f9643acb68190e72683c2a3cc6693a74d156f0201b72f","bytes":218639},"/js/docs/devops.js":{"sha256":"79d2a62a3d7508ddf5c7360e5ef00287964ab1ed529fa21595d742aea71a09bf","bytes":296211},"/js/docs/frontend.js":{"sha256":"523cd0843e9b992a6f93bf3833756f25e2eeea26de0a5028252ed7fe2e5515c6","bytes":133596},"/js/docs/golang.js":{"sha256":"0d3853c166c630dfa741ad40bd6f4a153c93f77d664af93083dc3937c9754254","bytes":44804},"/js/docs/java.js":{"sha256":"13dfc6965efad1f2e7f56917c1d8b44030d67d1d580ef6d647c192579efa7860","bytes":214080},"/js/docs/lazy-body-ai-support.js":{"sha256":"e2a664c34cd966811dbc8ffefe8a99f2b3f3b66e2cb473393f01caada471e547","bytes":10477},"/js/docs/lazy-body-ai.js":{"sha256":"9ac27e762dd579e6669c594236a2bed84b72ab74538ff5f95e97a41e27828b05","bytes":126226},"/js/docs/lazy-body-aicoding.js":{"sha256":"a02f958bf2be90407148f3e0df39678e136d4dc37b2630926e3fc5de5616b881","bytes":61798},"/js/docs/lazy-body-algo.js":{"sha256":"e3b697d90649bb0c8c3dae701bd39fd0f584417495e3d3f062a155ba9fe56b98","bytes":60616},"/js/docs/lazy-body-annotation.js":{"sha256":"b0ba2083e1dfbf42f4a0370725170f5ea2a5cea54efae8d65045e5547d035d33","bytes":8397},"/js/docs/lazy-body-bigdata-support.js":{"sha256":"507162ab21ff4e4b54bd528ccb3dc5912c0448ba35391c1fd0bd2cedf9c861a2","bytes":10925},"/js/docs/lazy-body-bigdata.js":{"sha256":"850b47520b0aa372f86c3f93c290ae7381ff44c6485cc19bfa5eaf44dc2510e0","bytes":42859},"/js/docs/lazy-body-dba.js":{"sha256":"3a88dc629e208c848edb3ce657c6925db2e46173bb5cad6198dfc24f3a642ae0","bytes":232407},"/js/docs/lazy-body-devops.js":{"sha256":"fc70fbd0d810d8a6866bf7fdbb51150455321068ebe7a26c03c4ac4d03ea22de","bytes":305513},"/js/docs/lazy-body-frontend.js":{"sha256":"70b9c2be6563da41247a510c0a609c3072ec3aa43d7961f3e448688f380ff747","bytes":144912},"/js/docs/lazy-body-golang.js":{"sha256":"125ac05675690ee4021440ec08390514a48c7c808101dcfd299ef025951815bb","bytes":54698},"/js/docs/lazy-body-it-foundation.js":{"sha256":"3968baf2bb5129a84fd128ef53a7d26b0d09e5fdb9aad9a13e2e44bb98c3d244","bytes":11267},"/js/docs/lazy-body-java.js":{"sha256":"70df17546e5afd6ae8d540eac8e4685b1d616479d4073df650f0df75132cd801","bytes":227642},"/js/docs/lazy-body-network.js":{"sha256":"04786562935dbe0e4521d2fadba834199bc27e9728cc17690728d1842b7e154b","bytes":197534},"/js/docs/lazy-body-ops.js":{"sha256":"aee5124d4e02cc8f934ce253275616ef44f4fe4b29e1d3aecc3d96aa380779e9","bytes":133923},"/js/docs/lazy-body-python.js":{"sha256":"282ba8d3db306d92b698ffddc6cdaab622d513d42256aece547af163e1347d8e","bytes":46606},"/js/docs/lazy-body-security.js":{"sha256":"9106fb0ac360e0780c3d09c966ebf2a4cba36f41e97368570e1fcabb50180839","bytes":211513},"/js/docs/lazy-body-support.js":{"sha256":"399e03c4fa0eaac87193ec43c06f39e5e20b12a9c579916f2e641a15f8e230e4","bytes":11356},"/js/docs/lazy-body-sysdesign.js":{"sha256":"63dfd3b362d9527d5d0792f26a174dc30a737e44f99a9eea8d12ab5ce6116d15","bytes":95124},"/js/docs/lazy-body-testing.js":{"sha256":"d979f3ec6b0f2b95d360cf530d7329a1aec9b8b53f863c78a1cd61a6833dd59c","bytes":69949},"/js/docs/lazy-body-windows.js":{"sha256":"865a99fcf3fac2323c61a05026a10ab1ca279126da92d1068fbb08d4b163a0cb","bytes":11068},"/js/docs/lazy-catalog.js":{"sha256":"4b920449cfe95877e3165d55f9aac8f0d3662f5d87726232fee1c3923c806528","bytes":91049},"/js/docs/lazy-home.js":{"sha256":"8162208d324a48f873c322502828bab6a4b7c29e901f6e7a88aaa32b23ee64a3","bytes":21409},"/js/docs/lazy-interview-preview.js":{"sha256":"65348f930435a22bf1b5abb0246c0afb70ada3b3a59366df358a47cc942caa4f","bytes":4056},"/js/docs/lazy-suggest.js":{"sha256":"3537962d941c84dd7172e08e8cd2783a173d6e3bf3f3c4777ae832f263078c73","bytes":686223},"/js/docs/local-net-pro-diag.js":{"sha256":"372fa802f645aade04441134a1b60eda9a876b17bd9c496bd6190cd9ea5f7781","bytes":45173},"/js/docs/local-net-pro-har.js":{"sha256":"6666b20d163a952af784f191af0fded71b0eb1d743bb205b634768a71e84e7a4","bytes":19721},"/js/docs/local-net-pro-plan.js":{"sha256":"783532c64e1af1c49a84a470e00ad23121ba8c2845fa28c4ef0b44cd0cbc79c0","bytes":26906},"/js/docs/local-net-pro-ref.js":{"sha256":"8c6d3466b47dd1b98378736b837b75bf41d41393ffcb6390f23319f635ccf9ff","bytes":40115},"/js/docs/network.js":{"sha256":"b4d64694098acae952d5514aaa44719c4f51971410608518dcf7bf425625b63d","bytes":189944},"/js/docs/python.js":{"sha256":"0ee03b5efecabfb0b5cb5e68dc5b6159c54d1446dad29ee3bbc9595e26095eaf","bytes":41156},"/js/docs/security.js":{"sha256":"3995afc4582e073a77345cd6ad2cdb3df7d5e824b18f446e4d35f8aedbdb20d6","bytes":204520},"/js/docs/sysdesign.js":{"sha256":"79dec8f9df723a7be11c627c3e7a2f131d7b5dd5d72cf8679d8abbc24f51bd81","bytes":81394},"/js/docs/testing.js":{"sha256":"f7e5ecc7db3a8556c7e5300f02d5317c1682807ea1b69a4d0c17d72b744027d4","bytes":63373},"/js/docs/update-history-data.js":{"sha256":"4785457be5dd70b7b3b0e5d238bf8c6d8e0e0ddc42efce81c6d555812ba3c143","bytes":21489},"/js/drills.js":{"sha256":"2cea2ed37a6bf68132273c2e514796f98743acb87356b9ecb7970d4bad4a167f","bytes":60870},"/js/fast-hub.js":{"sha256":"f87d35741664b2075a6b0a24ff2822560f140878a5f02d59c1d2620dae115fd2","bytes":23647},"/js/festival.js":{"sha256":"0d4b3155ea36a05df570ed0352056e7b989fb69102864727c4255af82fb24c53","bytes":5181},"/js/guide.js":{"sha256":"89ae983e293d23eb8abaf60cf3d78a7d1110477c619e7648dbc6a4a75ba202cb","bytes":36621},"/js/html-runner.js":{"sha256":"cb43236140ab3891877bfde60e8897b72ee043f9ea70fa1119c429fafeacda52","bytes":32233},"/js/hub.js":{"sha256":"7b0d7a5d3feeee5f56a56e5ce36c9e8f832405d3f7c1c7d4c925e403f42b9d5a","bytes":73970},"/js/importexport.js":{"sha256":"3abaf68e842eb285a007e8418786a4794d5a60c74cc391e4d0eb67e79915f747","bytes":12451},"/js/learn-hub.js":{"sha256":"9b4587663031dcd42c0a3d76038ada4aa49e18426e7da3d94ea8e76b67df7272","bytes":55247},"/js/learning-data.js":{"sha256":"8f0f32ed292f0866b871bbdd5bb0974fbeffa838ef7b9f2a063b47225d1b5ccd","bytes":18054},"/js/learning-sync.js":{"sha256":"b699a4da475d4f08e5ef43b1b426fd55965605767f906fec507be802421ef32e","bytes":28038},"/js/legal.js":{"sha256":"7743061ea9a89ac43f29b6f3f69e7a93033f5d739677a6ea948e637b4d261820","bytes":14252},"/js/local-diff.js":{"sha256":"47210811639cb6cd626454906ce39b8307f651c1ab69d12007f239cb97dcc884","bytes":25711},"/js/local-net.js":{"sha256":"d69b9c7a707d99f750b86ada6af8dc7cb06f02b1ac3a19bd4c5095b1cf18fbd8","bytes":63251},"/js/local-prompt.js":{"sha256":"9cb7d8af97a62c8fbd8ed250451347b42a0a3bf046d8307c2112e586f017cb40","bytes":33585},"/js/local-selector.js":{"sha256":"d27f04ea5595ae1babb5e62ae958becf24386e5b27b91c2d886eb91e268d5a1d","bytes":14708},"/js/local-workbench.js":{"sha256":"de5593c165598a36ddcf4770bf60249a3c653698c98326b1f22ef7cef99723e1","bytes":15187},"/js/mock-depth.js":{"sha256":"295b1a9580ad4671afc35a16e16d52d72dc6fda14ee76b61be999c8f75b82302","bytes":9988},"/js/mock-rubrics.js":{"sha256":"653bfb0577d12a2862697f75af9f86aed08f1f730d2c0ed26ad3bad2527282e4","bytes":94518},"/js/panorama.js":{"sha256":"e2cb6bf23ab67d2ad431395cbf51c3b7d841a36a8b649718e9041dee016957ff","bytes":46543},"/js/prompt-library.js":{"sha256":"89f3f3b1264c377c7d90bb1c38e2c7560fe0c58b7dc20ee630f04cae5f1c1db3","bytes":29192},"/js/qingjian.js":{"sha256":"d836c9741f17237111cd1f85219e38fae2cbf189aca2082b302fd1de4606ab0e","bytes":38681},"/js/quality-fence-v2.js":{"sha256":"4eb31d40182a3515f96635fbf2785d4a28c84c9b2516d599e8b6d2ff302c23bc","bytes":15781},"/js/recorder-format.js":{"sha256":"0a64879c44223f61598b540e2900b3e598f7bcdf41437afe50b0cfa87ece5270","bytes":4860},"/js/recorder-region.js":{"sha256":"68682dc1b8ae6f92118a1b259562517607687d642790493a9485bfc6a972a038","bytes":6717},"/js/recorder-runtime.js":{"sha256":"aeef4bc7840acb6b8c296a8263b73ba4606cc2b6374ab8568cfe7ff39839bcc6","bytes":52713},"/js/recorder-trim.js":{"sha256":"7aa3bcdc43547a17fa63e87310bc8fb1f89d0642b8952a53eea848da044741ff","bytes":9426},"/js/recorder-writer.js":{"sha256":"5cf8b6fc85d404f4c2d603dd9abcb9ca5df5e9dcbc2ca81ead830b4d8e5d1ddc","bytes":5743},"/js/roadmap.js":{"sha256":"481073c313b28c51b510cac594227a8f74310d7b2d7e2f6ae5903177e2a2a312","bytes":10666},"/js/screen-recorder.js":{"sha256":"b622746a96987375fd0e7a3025f3f28731ba4d10b844461323cdeca1649125c7","bytes":29934},"/js/search.js":{"sha256":"27284925c9613efd9f80bcf332cf722c0e97c45d34553f8718325c9b3a53dc47","bytes":11395},"/js/services.js":{"sha256":"c628140c7f51999796b17f816dc51c183c569d7cd314ec15787a16d3d2cdf930","bytes":93496},"/js/sharecard.js":{"sha256":"fbc2774b6395b26a5e658e8620bb045d76913f3e88d499a2d5ae2a7a0dde5d1e","bytes":15292},"/js/submit.js":{"sha256":"640eb60cd4563bad237aca8fd6399ae404a5ed38dc9cf1333b8e3e3789030093","bytes":93805},"/js/theme.js":{"sha256":"fb07b73523c9ec84991608f489e1dcf9a03369459a618be707fa03115c4697d4","bytes":5447},"/js/turnstile.js":{"sha256":"72feb9bb289b88201fba1ffe2b90bf129b8894b62586a1a62f23a72d40d45273","bytes":6507},"/js/update-manager.js":{"sha256":"18658208b1ed6b29f69a087f091df028e2abad16b0ebd375030f0e777ce4b092","bytes":45388},"/js/utils.js":{"sha256":"ac4d3edc89a08cd8f7fa8d70545993fec9cc739aa6ab4b315560bf6ae1e4d7f6","bytes":26429},"/js/video-ratio.js":{"sha256":"8db715fd44ae858464489a8b7e89bb3648bcd91293e509f754ce120e009739fd","bytes":38961},"/js/video-smart.js":{"sha256":"64cbc9ecffee20ddb76960f10270a3ad7c06c3e7446ed3361c92ef3b98523ca1","bytes":16278},"/js/visit-regions.js":{"sha256":"2e7a7456215c12b59edfac5831e4f5ac2fee7738fce87961a77b073b24cffe2b","bytes":17445},"/offline.html":{"sha256":"498bd58b2a6a88ae4bc9d4de5ac287e4f06098a61388836fbaff7c5333167e7d","bytes":2072},"/vendor/canvas-confetti.min.js":{"sha256":"cfc4a191c3ae300777c25e27aa81cb2d25bb898c8632aa61787f305876a981c8","bytes":10808},"/vendor/dexie.min.js":{"sha256":"d8986a1552b49a7d8cb085a92c66985aebf3bb33b64ad6f7baed2461d9b647ff","bytes":81892},"/vendor/echarts.min.js":{"sha256":"e84270bd0cd5bdf60fefc26d00c2a391cb2e81f4d26a7a9ee16185a54773a3cf","bytes":1030855},"/vendor/fuse.min.js":{"sha256":"e3621b53cb77b4ec306dec41ed95511e6dd80d17fae5a04f3e346d214b9f8f92","bytes":23850},"/vendor/github-dark.min.css":{"sha256":"9f208d022102b1d0c7aebfecd8e42ca7997d5de636649d2b31ea63093d809019","bytes":1315},"/vendor/github.min.css":{"sha256":"3a9a5def8b9c311e5ae43abde85c63133185eed4f0d9f67fea4b00a8308cf066","bytes":1309},"/vendor/highlight.min.js":{"sha256":"837a6fa5b0c736b52bbde2b2b6190f305da3fc9ed41681db5321507057b5c846","bytes":121727},"/vendor/html-runner-editor.js":{"sha256":"88e0b5de5a11f70f625fcb0d484e590eab495e336115ea5c567dfc1b9643e2d3","bytes":576609},"/vendor/marked.min.js":{"sha256":"c68075672d976e4777390560baa112194855bd4404b13647da4855aae1f9360c","bytes":49718},"/vendor/mediabunny-1.66.8.js":{"sha256":"e3792bdb58f6ea8de3d74a30b380057661a7621447a54df21090a0b3c8da8d8b","bytes":767157},"/vendor/mediabunny-worker-1.66.8.js":{"sha256":"f38722742477eacd63639090642494dd9ca90125dec82c3edd41d980166a9e35","bytes":7717},"/vendor/purify.min.js":{"sha256":"8eb41b658831fab175fad9bcd00fcb2d84e0ed3a25a55053d4ecd4444b8b43a0","bytes":22216},"/vendor/qrcode.min.js":{"sha256":"c541ef06327885a8415bca8df6071e14189b4855336def4f36db54bde8484f36","bytes":19927},"/vendor/sql-asm.js":{"sha256":"324cef184b1de000194bcc8ef31b0d8d1e12f14c6c07a462db21f8eae1840e79","bytes":1439089},"/vendor/xlsx.full.min.js":{"sha256":"c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99","bytes":881727}},"essentials":["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/bundle/bundle-vendor.js","/js/bundle/bundle-core.js","/js/bundle/bundle-app.js","/js/bundle/bundle-extra.js","/js/update-manager.js","/js/docs/lazy-home.js","/vendor/github.min.css","/vendor/github-dark.min.css","/data/seed.js","/data/tech-maps.json","/offline.html"],"documents":{"/index.html":{"sha256":"c096216d454f97f891980660fe640711539c1ceed296d71d0dca5685a08ce0be","bytes":51412},"/screen-recorder.html":{"sha256":"6ba28b720750d95a7e4ee650e607ee04217cd4947c26a476d20a354cee5a79f6","bytes":11246}},"aiRevision":{"publication":{"sha256":"37f7439839ea105daaa72d4aa634e8dd924b4c4a697cecdf90a023da77cba8c5","bytes":1617},"releaseInfo":{"sha256":"fbb26053ce55e15377f928d7d8b52496a464fd91526450b194739bab6d5e5294","bytes":27470},"dataVersion":{"sha256":"b931f88a466fbae341bb523ff3c6f7797eb50f4673bc865d7a12353557e2001b","bytes":69},"contentProof":"133d32658ba6f74f5af8fcefa77421e6819535bb002c43675777fa00dcbb7b6b"},"previousDocuments":{"/index.html":{"sha256":"568832cd2f147356ea5e867f1f14ffca2f0e276325487ff20d6f1e63c922fffd","bytes":51373},"/screen-recorder.html":{"sha256":"868c69fe402b512d8dbe77b9bfd29c908c51bf8bad7b5b5260365617178ef959","bytes":11246}},"retired":{"20261231b":{"/js/bundle/bundle-core.js":{"sha256":"a0a2d5868bbf534f4aa8496bb0635199fd9c93e7266fcebb23daa21fdc02dd48","bytes":192032}},"20261231a":{"/js/bundle/bundle-core.js":{"sha256":"88f4a3b57678ef41b9320581644402ebaae6ef122899041e7af5fb3f11939d60","bytes":192032}},"20261230f":{"/js/bundle/bundle-core.js":{"sha256":"b1a675984333a14b6b5fb059b6c8100b62a757ce0137bde0de20feb09c9286b1","bytes":192032}},"20261226a":{"/js/app.js":{"sha256":"03e7d04984b1fe935770c15246b87d965f812bfba3e414f8f5877c3c0e547335","bytes":561764},"/js/bundle/bundle-app.js":{"sha256":"f58342a9079a2d86869479982d91191a79ce063d9353d0bc58520f0995b056e8","bytes":626636}},"20261226b":{"/js/app.js":{"sha256":"d4cfc862093cd4f45418d318480cb1797f9eeb63b5945a96a7560c0d9c51573f","bytes":561925},"/js/bundle/bundle-app.js":{"sha256":"99e5284ab363131f6007460a7e3aa98195b78bf1bdd13fd5d0f3a1e1054bb24d","bytes":637436}},"20261227j":{"/data/seed.js":{"sha256":"e4f2ff5d4e015336ea623ae7f6e47418e3ba6e1afec33edb14821738835ec778","bytes":110839}}}};
const CONTENT_CACHE = "iti-content-v1";
const CACHE = "iti-pwa-v" + VERSION;
const APPLIED_CACHE = "iti-applied-shell-v2";
const APPLIED_KEY = "/__iti_applied_release_v2";
const PRIVACY_FLOOR = "20261226c";
const safeRelease = v => typeof v==="string"&&/^\d{8}[a-z]$/.test(v)&&v>=PRIVACY_FLOOR;
let recorderDocumentPending = null, offlinePrimePending = null, lightPrimePending = null;
const hashInflight = new Map();
const OFFLINE_READY_KEY = "/__iti_offline_ready_v1";
const SHELL_HASHES = {"/css/bundle.css":"05cbb5f1060f85c632018e77c9ace61d9b4eeceadc35c9b81bf910f08d281bde","/js/bundle/bundle-fast.js":"41bbeca75fb0e1dedff757000e53fb5694236f0eee97165103069fb13bb3319a","/js/bundle/bundle-vendor.js":"d62dc42cba8c36c4c81ff71f8e427008624523ae8826ce2a82fc75920d3e775a","/js/bundle/bundle-core.js":"ea2a54ea68014a4b62e50204e9efed33581c2ebd57f0c3f2d4764228b0cedc3e","/js/bundle/bundle-app.js":"f5213aaa8dfc6b4e33d1605bd8d252a4cb527f3234bd96f82fb88df03483b95e","/js/bundle/bundle-extra.js":"e0c6e3025a0110bbb4b8c95fed6e4234eafe043bd2088d0ebd8080c8419a7958"};
const HOME_TIMEOUT = 2500;
/* 大库完整性校验的「下限」字节数（2026-12-04 改）。
   ⚠️ 这里原本写的是「期望字节数」并做精确相等比较：
       "/vendor/xlsx.full.min.js": 881749
   但仓库与线上的实际文件是 **881727**（差 22 字节）。后果是死循环：
     · 命中缓存 → 长度不符 → 删缓存、回源重抓
     · 回源拿到 881727 → 仍不符 → `return net` **不写缓存**
   于是 xlsx 永远进不了缓存：Excel 导入/导出每次都要重下 881KB，离线永久不可用。
   echarts 的 1030855 恰好是对的，所以只有 xlsx 这一条中招，问题一直很隐蔽。

   改成「下限」语义（实际长度 ≥ 下限即视为完整）：
   截断/损坏的响应必然明显短于下限，而正常文件只要不小于它就放行。
   这样以后 vendor 文件被重新压缩、字节数小幅变化时，不会再整条失效。
   下限取实际值的 98%，留出一点余量。 */
const LARGE_ASSETS_MIN = {
  "/vendor/echarts.min.js": 1010238,   // 实际 1030855
  "/vendor/xlsx.full.min.js": 864093    // 实际 881727
};
function isScript(res) {
  return res && res.ok && /(?:javascript|ecmascript)/i.test(res.headers.get("content-type") || "");
}

const APP_SHELL = [
  "/", "/index.html",
  /* ⚠️ 2026-12-04 修：这里原本列着 7 个独立 CSS（variables / style / animations /
     responsive / loader / festival / home，合计约 148KB），但 index.html 早已改成
     只引用合并后的 /css/bundle.css —— 这 7 个文件页面一个都不再请求。
     后果：安装期白下 148KB 用不到的 CSS，而首屏真正需要的 bundle.css
     反而**不在预缓存清单里**（只能靠运行时 cache-first 兜底，离线首访可能缺样式）。
     现在只列实际引用的那一个。 */
  "/css/bundle.css?v=" + VERSION,
  "/data/tech-maps.json",
  /* 27 个源文件已合并为 4 个 bundle（tools/bundle-js.py 生成），
     预缓存清单同步换成这 4 个 —— 否则会去缓存一批 index.html 根本不再引用的文件，
     既浪费安装期带宽，又让离线清单名不副实。
     bundle-extra 虽然由加载器延迟加载，但也要缓存：离线时点进教程/指南同样要用。 */
  "/js/bundle/bundle-fast.js?v=" + VERSION,
  "/js/bundle/bundle-vendor.js?v=" + VERSION,
  "/js/bundle/bundle-core.js?v=" + VERSION,
  "/js/bundle/bundle-app.js?v=" + VERSION,
  "/js/bundle/bundle-extra.js?v=" + VERSION,
  /* vendor 的两个代码高亮主题 CSS 仍单独使用（不在 bundle 里） */
  "/vendor/github.min.css", "/vendor/github-dark.min.css",
  /* js/docs/*.js 与 docs-data.js 交给运行时缓存（见下方分支）：
     它们是按需加载的教程正文，合计约 547KB gzip，不进壳。
     js/docs-loader.js 已并入 bundle-app，此处无需单列。 */
  "/offline.html",
  /* data/seed.js 保留在预缓存清单里（2026-10-06 的取舍）：
     它已从 index.html 摘出、改成「走 seed 兜底时才动态加载」，所以**不在首屏关键路径上**；
     但 SW 安装发生在首屏渲染完之后，预缓存它不拖慢首屏。
     而如果这里也去掉，就会出现「联网访问过一次 → 之后离线打开 → 云端探测失败 →
     想走 seed 兜底却发现本地没这份文件」的死角，离线首访直接空库。
     两害相权，保留。 */
  "/data/seed.js?v=" + VERSION
];

function isHome(path) {
  return path === "/" || path === "/index.html";
}

async function validShell(path, res) {
  if (!res || res.status !== 200) return false;
  const type = res.headers.get("content-type") || "";
  if (isHome(path)) {
    if (!type.includes("text/html")) return false;
    const html = await res.clone().text();
    return html.includes('window.PAGE_VER = "' + VERSION + '"') && html.includes("</html>");
  }
  if (path.endsWith(".js") && !isScript(res)) return false;
  if (path.endsWith(".css") && !type.includes("text/css")) return false;
  if (!SHELL_HASHES[path]) return true;
  const digest = await crypto.subtle.digest("SHA-256", await res.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("") === SHELL_HASHES[path];
}

async function cacheShell(cache, key) {
  const path = key.split("?")[0];
  if (await validShell(path, await cache.match(key))) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(key, { cache: key.includes("?v=") ? "no-cache" : "reload", signal: ctrl.signal });
    if (!await validShell(path, res)) throw new Error(key);
    await cache.put(key, res);
  } finally { clearTimeout(timer); }
}

async function digestFor(b) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
}
async function verifiedAsset(res,h,p,e){
  if(!res?.ok)return false;
  const type=res.headers.get("content-type")||"";
  if(p.endsWith(".js")&&!/(javascript|ecmascript)/i.test(type)||p.endsWith(".css")&&!type.includes("text/css")||p.endsWith(".html")&&!type.includes("text/html")||p.endsWith(".json")&&!type.includes("json"))return false;
  const b=await res.clone().arrayBuffer();
  return (!e||e.bytes===b.byteLength)&&await digestFor(b)===h;
}
function isAppPath(p){
 return /^\/(?:index\.html|interview|learn|ai|tools(?:\/(?:qingjian|json|base64|url|timestamp|text|html-runner|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?|updates|home|about|help|category(?:\/[^/]+)?|position(?:\/[^/]+)?|roadmap(?:\/[^/]+)?|questions|question(?:\/[^/]+)?|quiz|favorites|history|feedback|practice(?:\/interviews)?|review|random|mock|panorama|submit|me(?:\/submissions)?|account|admin(?:\/.*)?|docs(?:\/.*)?)?\/?$/.test(p);
}
const validDocumentEntry=e=>e&&/^[a-f0-9]{64}$/.test(e.sha256||"")&&Number.isSafeInteger(e.bytes)&&e.bytes>0&&e.bytes<2*1024*1024;
async function verifiedDocument(doc,v,e){
 return safeRelease(v)&&validDocumentEntry(e)&&await verifiedAsset(doc,e.sha256,"/index.html",e)&&
   (await doc.clone().text()).includes('window.PAGE_VER = "'+v+'"');
}
// Bounded fetch including body integrity verification. A stalled response body
// cannot leave an emergency navigation or alternate source pending indefinitely.
async function checkedFetch(input,options,check,ms=12000){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
 try{const r=await fetch(input,{...options,signal:c.signal});return await check(r);}
 catch(_){return null;}finally{clearTimeout(t);}
}
async function networkManifest(){
 return checkedFetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin",priority:"low"},async r=>{
  if(!r.ok)return null;const m=await r.json();
  return m?.schema===1&&safeRelease(m.version)&&validDocumentEntry(m.documents?.["/index.html"])?m:null;
 },5000);
}
async function verifiedCarrierHTML(r,v,e,u){
 // Never trust a carrier with an unexpected origin, type, redirect, length or
 // digest. This is raw published bytes, not a DOM/HTML sanitizer.
 if(!safeRelease(v)||!validDocumentEntry(e)||e.bytes>=2*1024*1024||!r||r.status!==200||r.redirected||
   r.url!==new URL(u,self.location.origin).href||!/^application\/octet-stream(?:\s*;|$)/i.test(r.headers.get("content-type")||""))return null;
 const headers=new Headers({"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform"});
 for(const k of ["content-security-policy","permissions-policy","x-content-type-options","x-frame-options","referrer-policy","strict-transport-security"]){
  const value=r.headers.get(k);if(!value)return null;headers.set(k,value);
 }
 const rules=headers.get("content-security-policy").split(";").map(s=>s.trim().split(/\s+/)).filter(a=>a[0]).map(([k,...v])=>[k.toLowerCase(),v]);
 const d=new Map(rules);
 if(d.size!==rules.length)return null;
 const only=(k,...allowed)=>d.get(k)?.length===1&&allowed.includes(d.get(k)[0]);
 const script=d.get("script-src")||[],allowed=["'self'","'unsafe-inline'","https://challenges.cloudflare.com","https://cdn.jsdelivr.net"];
 const permissions=headers.get("permissions-policy");
 if(headers.get("x-content-type-options").toLowerCase()!=="nosniff"||
   !/^(?:SAMEORIGIN|DENY)$/i.test(headers.get("x-frame-options"))||
   !only("default-src","'self'","'none'")||!only("object-src","'none'")||!only("base-uri","'self'","'none'")||
   !only("form-action","'self'","'none'")||!only("frame-ancestors","'self'","'none'")||!script.includes("'self'")||script.some(x=>!allowed.includes(x))||
   ["script-src-elem","script-src-attr"].some(k=>d.has(k)&&d.get(k).some(x=>!allowed.includes(x)&&x!=="'none'"))||
   !["strict-origin-when-cross-origin","strict-origin","same-origin","no-referrer"].includes(headers.get("referrer-policy"))||
   !["camera","microphone","display-capture"].every(k=>new RegExp("(?:^|,\\s*)"+k+"=\\(\\)").test(permissions)))return null;
 const baseline="default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://loremflickr.com; font-src 'self' data:; media-src 'self' blob:; connect-src 'self' https:; frame-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
 if(headers.get("content-security-policy")!==baseline)headers.append("content-security-policy",baseline);
 const reader=r.body?.getReader();if(!reader)return null;
 try{
  const bytes=new Uint8Array(e.bytes);let n=0;
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(!value||n+value.byteLength>bytes.byteLength){reader.cancel().catch(()=>{});return null;}
   bytes.set(value,n);n+=value.byteLength;
  }
  if(n!==bytes.byteLength||await digestFor(bytes)!==e.sha256||
    !new TextDecoder("utf-8",{fatal:true}).decode(bytes).includes('window.PAGE_VER = "'+v+'"'))return null;
  // Fresh response, decoded bytes, no carrier Content-Disposition, old
  // Content-Encoding/Length, cookies, redirects, or validators.
  return new Response(bytes,{status:200,headers});
 }catch(_){return null;}finally{try{reader.releaseLock();}catch(_){}}
}
async function exactOriginDocument(v,e){
 if(!safeRelease(v)||!validDocumentEntry(e))return null;
 const base="/?iti_prepare="+encodeURIComponent(v)+"&iti_doc="+e.sha256;
 const u=base+"&iti_format=bytes";
 let unsupported=false;
 const restored=await checkedFetch(u,{cache:"no-store",credentials:"same-origin",redirect:"error"},async r=>{
  // Only an old server without the new route may use the previous exact
  // HTML representation. It still has to pass the full formal digest.
  if(r.status===404){unsupported=true;return null;}return verifiedCarrierHTML(r,v,e,u);
 },6500);
 if(restored||!unsupported)return restored;
 return checkedFetch(base,{cache:"no-store",credentials:"same-origin",redirect:"error"},async r=>await verifiedDocument(r,v,e)?r:null,4500);
}
async function verifiedNetworkApp(doc){
 // A successful HTTP status is not proof of which release an edge/cache sent.
 // Prefer the exact installed formal document. A newer origin release is accepted
 // only against its network-only manifest; never recreate a pre-floor legacy shell.
 if(!STATIC_RELEASE)return doc?.ok?{version:VERSION,entry:null}:null;
 if(!doc?.ok||!/^text\/html\b/i.test(doc.headers.get("content-type")||""))return null;
 const html=await doc.clone().text();
 const v=html.match(/window\.PAGE_VER\s*=\s*"(\d{8}[a-z])"/)?.[1];
 if(!safeRelease(v)||v<VERSION)return null;
 if(v===VERSION){const e=STATIC_RELEASE.documents["/index.html"];return await verifiedDocument(doc,v,e)?{version:v,entry:e}:null;}
 const m=await networkManifest(),e=m?.documents?.["/index.html"];
 return m?.version===v&&await verifiedDocument(doc,v,e)?{version:v,entry:e}:null;
}
// A failed navigation is isolated from application code. Only this short, nonced
// reconnect controller may run. No user or release data is interpolated into it.
function safeUnavailable(path="/"){
 let route="/";try{if(isAppPath(path)){const u=new URL(path,self.location.origin);if(u.origin===self.location.origin)route=u.pathname;}}catch(_){}
 const href=(route+"?iti_recover=1").replace(/[&"<>]/g,c=>({"&":"&amp;",'"':"&quot;","<":"&lt;",">":"&gt;"})[c]);
 const nonce=crypto.randomUUID().replaceAll("-","");
 const body=`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>重新连接 · IT智汇</title><style nonce="${nonce}">
 *{box-sizing:border-box}body{background:#f4f7fb;color:#152e4c;margin:0;padding:20px;min-height:100vh;min-height:100svh;display:grid;place-items:center;font:16px/1.65 system-ui,sans-serif}
 main{width:min(100%,440px);padding:clamp(22px,6vw,36px);border:1px solid #dce4f1;border-radius:20px;background:white;box-shadow:0 16px 50px #1731540d}
 b,a{color:#1553bf}h1{font-size:23px;margin:16px 0 6px}p{margin:0 0 14px}small{display:block;color:#536580}
 a{display:inline-block;padding:8px 0;text-underline-offset:4px}.primary{background:#185bd5;color:#fff;font-weight:600;text-align:center;padding:12px 16px;border-radius:10px;text-decoration:none;width:100%;margin:22px 0 8px}
 nav{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:14px}a:focus-visible{outline:3px solid #d88700;outline-offset:3px}
 @media(prefers-color-scheme:dark){body{background:#0c1422;color:#edf4ff}main{background:#17253a;border-color:#324964}small{color:#bacce2}b,a{color:#93c4ff}}
 </style></head><body>
 <main><b>IT智汇</b><h1>暂时无法打开页面</h1>
 <p id="note" role="status">页面未能通过加载检查，请重新连接。</p>
 <small>学习记录、草稿和本机设置都已保留，无需清空浏览器数据。</small>
 <a class="primary" id="retry" href="${href}">重新连接当前页面（保留资料）</a>
 <nav><a href="/?iti_recover=1">重新连接首页</a><a href="/learn?iti_recover=1">IT 学习</a><a href="/interview?iti_recover=1">IT 面试</a><a href="/tools?iti_recover=1">IT 工具</a></nav></main>
 <script nonce="${nonce}">
 (function(){
  const note=document.getElementById("note"),retry=document.getElementById("retry");
  const url=new URL(location.href);
  if((url.search||url.hash)&&!url.searchParams.has("iti_update")&&!url.searchParams.has("iti_resume")){
   url.searchParams.set("iti_recover","1");retry.href=url.href;
  }
  let timer,leaving=false;
  function stop(){clearTimeout(timer);leaving=true;}
  function show(){
   clearTimeout(timer);
   if(leaving)return;
   if(!navigator.onLine){note.textContent="网络连接已中断。网络恢复后将自动重试。";return;}
   note.textContent="暂时无法取得完整页面。可稍后重试，或从下方入口继续。";
   if(history.state?.itiReconnectOnce)return;
   note.textContent="连接暂时不稳定，几秒后将自动重试。";
   timer=setTimeout(()=>{
    if(leaving||!navigator.onLine)return;
    try{history.replaceState({...history.state,itiReconnectOnce:true},"");}catch(_){note.textContent="请点击下方按钮重新连接。";return;}
    stop();location.reload();
   },4000);
  }
  document.addEventListener("click",e=>{if(e.target.closest("a")&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)stop();});
  addEventListener("pagehide",stop);
  addEventListener("offline",show);
  addEventListener("online",()=>{if(!leaving){try{history.replaceState({...history.state,itiReconnectOnce:false},"");}catch(_){}show();}});
  show();
 })();
 </script></body></html>`;
 return new Response(body,{status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'" }});
}

// The installed worker already knows the exact hash for its own release.
// A failure fetching the live manifest shouldn't make those bytes unreachable.
// Never use an older network version than the applied release, never activate a stage.
async function recoveryDocument(active){
 const m=await networkManifest();
 const floor=active?.meta.version>VERSION?active.meta.version:VERSION;
 const v=m&&m.version>=floor?m.version:floor;
 const e=v===VERSION?STATIC_RELEASE.documents["/index.html"]:v===active?.meta.version?active.meta.entry:m?.documents?.["/index.html"];
 if(!validDocumentEntry(e))return null;
 const doc=await exactOriginDocument(v,e);
 if(!doc)return null;
 if(v===VERSION||v===active?.meta.version)try{await putApplicationDocument(v,doc,e);}catch(_){}
 return doc;
}
async function checkedOfflinePage(cache){
 const r=cache&&await cache.match("/offline.html").catch(()=>null),e=STATIC_RELEASE?.assets?.["/offline.html"];
 if(!STATIC_RELEASE)return r||null;
 return e&&await verifiedAsset(r,e.sha256,"/offline.html",e)?r:null;
}
function retiredRequest(url){
 const p=url.pathname,h=url.searchParams.get("h"),v=url.searchParams.get("v");
 if(Object.entries(STATIC_RELEASE?.retired||{}).some(([rv,files])=>files[p]&&((h&&files[p].sha256===h)||(!h&&v===rv))))return true;
 // Older pre-hash startup scripts can resurrect the withdrawn layout/contact
 // from CacheStorage after a new controller takes over. Do not serve those old
 // entrypoints again; leave active document memory and recorder resources alone.
 return /^\d{8}[a-z]$/.test(v||"")&&v<PRIVACY_FLOOR&&
  ["/js/app.js","/js/hub.js","/js/learn-hub.js","/js/fast-hub.js","/js/bundle/bundle-fast.js","/js/bundle/bundle-app.js"].includes(p);
}
async function stageDocument(v){
 if(!safeRelease(v))return null;
 try{
  const c=await caches.open("iti-staged-"+v),doc=await c.match("/index.html"),mr=await c.match("/release-manifest.json"),m=await mr?.json();
  const e=m?.documents?.["/index.html"];
  return m?.version===v&&await verifiedDocument(doc,v,e)?{doc,entry:e,version:v,protocol:m.activationProtocol||0}:null;
 }catch(_){return null;}
}
async function cachedFormalDocument(v,e,{includeConfirmedStage=false,repair=false}={}){
 if(!safeRelease(v)||!validDocumentEntry(e))return null;
 try{
  const c=await caches.open("iti-pwa-v"+v);
  for(const key of ["/index.html","/"]){
   const doc=await c.match(key).catch(()=>null);
   if(await verifiedDocument(doc,v,e).catch(()=>false)){
    if(repair&&key!=="/index.html")try{await putApplicationDocument(v,doc,e);}catch(_){}
    return doc;
   }
  }
  // Staged bytes are eligible only for this already-confirmed pointer's EXACT
  // version/digest. Do not read stage metadata as authority or promote any
  // unrelated staged release, even when its own manifest says it is valid.
  if(includeConfirmedStage){
   const doc=await (await caches.open("iti-staged-"+v)).match("/index.html");
   if(await verifiedDocument(doc,v,e)){
    if(repair)try{await putApplicationDocument(v,doc,e);}catch(_){}
    return doc;
   }
  }
 }catch(_){}
 return null;
}
async function readApplied(){
 try{
  const a=await caches.open(APPLIED_CACHE);
  for(let attempt=0;attempt<2;attempt++){
   const meta=await (await a.match(APPLIED_KEY))?.json();
   if(!meta||!safeRelease(meta.version)||!validDocumentEntry(meta.entry))return null;
   let doc=await cachedFormalDocument(meta.version,meta.entry,{includeConfirmedStage:true,repair:true});
   // The origin retains only the current and immediate predecessor assets.
   // A still older applied HTML is useful only while its exact critical light
   // resources survive locally; otherwise it would strand users on retired
   // hash URLs. Re-enter recovery without changing the confirmed pointer.
   if(doc&&STATIC_RELEASE?.previous&&meta.version<STATIC_RELEASE.previous&&!await readyRecoveryShell(doc,meta.version))doc=null;
   const after=await (await a.match(APPLIED_KEY))?.json();
   if(after?.version===meta.version&&after?.entry?.sha256===meta.entry.sha256&&after?.entry?.bytes===meta.entry.bytes)return {meta,doc};
  }
 }catch(_){}
 return null;
}
async function putApplicationDocument(v,doc,e){
 if(!await verifiedDocument(doc,v,e))throw Error("applied document integrity");
 const c=await caches.open("iti-pwa-v"+v);
 await c.put("/",doc.clone());await c.put("/index.html",doc.clone());
}
async function promoteApplied(v,doc,e,{allowRollback=false}={}){
 // Serialize pointer writes with app-ready promotion across tabs. A slow network
 // recovery for a formerly active release cannot overwrite a newer confirmed page.
 const commit=async()=>{
  const a=await caches.open(APPLIED_CACHE),old=await (await a.match(APPLIED_KEY))?.json().catch(()=>null);
  if(!allowRollback&&safeRelease(old?.version)&&old.version>v)return false;
  await putApplicationDocument(v,doc,e);
  await a.put(APPLIED_KEY,new Response(JSON.stringify({version:v,entry:e}),{headers:{"content-type":"application/json"}}));
  return true;
 };
 return self.navigator.locks?.request?self.navigator.locks.request("iti-applied-release-v2",commit):commit();
}
const RECOVERY_LIGHT=["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/update-manager.js"];
async function readyRecoveryShell(doc,v){
 // Parse only the inline manifest of a DOCUMENT ALREADY SHA-VERIFIED above,
 // never parse arbitrary network/cached script text or trust a staged manifest.
 try{
  const html=await doc.clone().text(),line=html.match(/window\.ITI_RELEASE=(\{[^\r\n]+\});(?:\r?\n|<\/script>)/)?.[1];
  const m=JSON.parse(line);
  if(m?.schema!==1||m.version!==v)return false;
  const cache=await caches.open(CONTENT_CACHE);
  for(const p of RECOVERY_LIGHT){
   const e=m.assets?.[p];if(!validDocumentEntry(e))return false;
   const key=self.location.origin+p+"?h="+e.sha256;
   const doc=await cache.match(key)||await caches.match(key);
   if(!await verifiedAsset(doc,e.sha256,p,e))return false;
  }
  return true;
 }catch(_){return false;}
}
async function knownOffline({requireReady=false}={}){
 // Only formally installed current/immediately previous; never staged.
 // Emergency fallback from missing applied bytes additionally requires all
 // critical light-shell resources, and never changes the applied pointer.
 for(const [v,e] of [[VERSION,STATIC_RELEASE?.documents?.["/index.html"]],[STATIC_RELEASE?.previous,STATIC_RELEASE?.previousDocuments?.["/index.html"]]]){
  if(!safeRelease(v))continue;
  if(e){
   const doc=await cachedFormalDocument(v,e,{repair:true});
   if(doc&&(!requireReady||await readyRecoveryShell(doc,v)))return doc;
  }else if(!STATIC_RELEASE&&v===VERSION){
   const c=await caches.open("iti-pwa-v"+v);
   for(const k of ["/index.html","/"]){const doc=await c.match(k);if(await validShell("/",doc))return doc;}
  }
 }
 return null;
}
async function contentAsset(req,url,lowPriority=false){
  const h=url.searchParams.get("h"),p=url.pathname;
  if(!/^[a-f0-9]{64}$/.test(h||"")||url.searchParams.getAll("h").length!==1||
    !/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html)$/.test(p))return Response.error();
  const key=url.origin+p+"?h="+h;
  // The idle offline primer and a foreground navigation may request an asset at
  // the same time. Share one verified response rather than downloading twice.
  if(hashInflight.has(key))return (await hashInflight.get(key)).clone();
  const work=(async()=>{
   // Storage denial or a failed quota write must not discard verified network bytes.
   const cache=await caches.open(CONTENT_CACHE).catch(()=>null);
   let hit=await cache?.match(key).catch(()=>null)||await caches.match(key).catch(()=>null);
   if(!hit&&STATIC_RELEASE?.assets[p]?.sha256===h){
    for(const u of [p+"?v="+STATIC_RELEASE.previous,p]){let old=await caches.match(u).catch(()=>null);if(await verifiedAsset(old,h,p,STATIC_RELEASE.assets[p]).catch(()=>false)){hit=old;break;}}
   }
   if(await verifiedAsset(hit,h,p).catch(()=>false)){
    try{if(cache&&!await cache.match(key))await cache.put(key,hit.clone());}catch(_){}
    return hit;
   }
   if(hit&&cache)await cache.delete(key).catch(()=>{});
   try{
    const net=await fetch(req,{cache:url.searchParams.has("r")?"reload":"default",priority:lowPriority?"low":"auto"});
    if(!await verifiedAsset(net,h,p))return new Response("asset integrity check failed",{status:502,headers:{"content-type":"text/plain"}});
    if(cache)try{await cache.put(key,net.clone());}catch(_){}return net;
   }catch(_){return Response.error();}
  })();
  hashInflight.set(key,work);
  try{return (await work).clone();}finally{if(hashInflight.get(key)===work)hashInflight.delete(key);}
}
async function fillShell(full=true){
 const cache=await caches.open(CACHE);
 if(STATIC_RELEASE){
  const entry=STATIC_RELEASE.documents["/index.html"];
  let root=await cache.match("/index.html");
  if(!await verifiedDocument(root,VERSION,entry))root=await checkedFetch("/",{cache:"no-store",priority:"low"},async r=>await verifiedDocument(r,VERSION,entry)?r:null,15000);
  if(!root)root=await exactOriginDocument(VERSION,entry);
  if(!await verifiedDocument(root,VERSION,entry))throw Error("release HTML not ready or hash mismatch");
  await cache.put("/",root.clone());await cache.put("/index.html",root.clone());
  if(!full)return;
  if(await cache.match(OFFLINE_READY_KEY))return;
  // Only a real, idle, visible page asks to fill the rest. Keep the foreground
  // request queue available; no Promise.all burst of app/seed/vendor downloads.
  for(const p of STATIC_RELEASE.essentials){
   const u=new URL(p+"?h="+STATIC_RELEASE.assets[p].sha256,self.location.origin);
   const r=await contentAsset(new Request(u,{credentials:"same-origin"}),u,true);
   if(!r.ok)throw Error("offline resource not ready: "+p);
   if(p==="/offline.html")await cache.put(p,r.clone());
  }
  await cache.put(OFFLINE_READY_KEY,new Response(VERSION));
  return;
 }
 // Source-tree development fixture (formal build always injects STATIC_RELEASE).
 const results=await Promise.allSettled(APP_SHELL.map(key=>cacheShell(cache,key)));
 if(results.some((r,i)=>r.status==="rejected"&&/^(?:\/js\/bundle\/|\/css\/bundle)/.test(APP_SHELL[i])))throw Error("shell incomplete");
}
async function fillLightShell(extra){
 if(!STATIC_RELEASE)return;
 await fillShell(false);
 const cache=await caches.open(CACHE);
 // Exactly the public shell (not core/app/vendor/seed/question data or AI). A
 // lightweight page may also tell us which small local public modules it used.
 // This is a fixed path and size allowlist, never a general cache request API.
 const paths=new Set(["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/update-manager.js","/vendor/github.min.css","/vendor/github-dark.min.css","/offline.html"]);
 let added=0;
 for(const p of Array.isArray(extra)?extra.slice(0,12):[]){
  const e=STATIC_RELEASE.assets[p];
  if(!["/js/docs/lazy-home.js","/js/docs/lazy-catalog.js","/js/docs-loader.js","/js/docs.js"].includes(p)||!e||e.bytes>512*1024||added+e.bytes>1024*1024)continue;
  added+=e.bytes;paths.add(p);
 }
 for(const p of paths){
  const e=STATIC_RELEASE.assets[p];if(!e)continue;
  const u=new URL(p+"?h="+e.sha256,self.location.origin),r=await contentAsset(new Request(u,{credentials:"same-origin"}),u,true);
  if(!r.ok)throw Error("light offline resource not ready: "+p);
  if(p==="/offline.html")await cache.put(p,r.clone());
 }
}
self.addEventListener("install", event => {
 event.waitUntil((async()=>{
  // A new worker is compatible with old, hash-addressed tabs. Do not download
  // an update behind the user's back; fresh PWA installs still prepare offline.
  if(!self.registration.active)await fillShell(!STATIC_RELEASE);
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 // Old release caches and content hashes stay intact, including active old tabs.
 event.waitUntil(self.clients.claim());
});
/* 调试入口：postMessage({type:"CLEAR_CACHE"}) 清空当前 SW 缓存（包含损坏响应） */
self.addEventListener("message", (event) => {
  if(event.data?.type==="ITI_PRIME_OFFLINE_LIGHT"){
    if(event.data.version===VERSION&&STATIC_RELEASE){
      if(!lightPrimePending)lightPrimePending=fillLightShell(event.data.paths).catch(()=>{}).finally(()=>{lightPrimePending=null;});
      event.waitUntil(lightPrimePending);
    }
    return;
  }
  if(event.data?.type==="ITI_PRIME_OFFLINE"){
    if(event.data.version===VERSION&&STATIC_RELEASE){
      if(!offlinePrimePending)offlinePrimePending=fillShell(true).catch(()=>{}).finally(()=>{offlinePrimePending=null;});
      event.waitUntil(offlinePrimePending);
    }
    return;
  }
  if(event.data?.type==="ITI_APPLIED_PROTOCOL"){
    event.waitUntil((async()=>{const a=await readApplied();event.ports?.[0]?.postMessage({protocol:2,version:a?.meta?.version||null,applied:!!a?.doc});})());
    return;
  }

  if (event.data && event.data.type === "SKIP_WAITING") {
    /* 页面点「有新版本，点击刷新」时请求立即接管 */
    self.skipWaiting();
    return;
  }
  if (event.data && event.data.type === "CLEAR_CACHE") {
    event.waitUntil((async () => {
      await caches.delete(CACHE);
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
      try { await self.registration.update(); } catch (_) {}
      if (event.source && event.source.postMessage) event.source.postMessage({ type: "CLEAR_CACHE_DONE" });
    })());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 跨域（CDN / 统计 / 帐号 API）不拦截
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/api/ai-market" || url.pathname === "/api/visit-regions" || url.pathname === "/release-manifest.json" || url.pathname === "/sw.js") return;
  // Old update-manager tabs request HTML with only iti_prepare. An installed
  // H+ worker can supply exact reconstructed bytes to that READ-only fetch,
  // without activation, cache deletion or routing a user's direct navigation
  // through a nonstandard representation. Raw carrier requests pass through.
  if(url.searchParams.has("iti_prepare")){
   const v=url.searchParams.get("iti_prepare");
   if(STATIC_RELEASE&&req.mode!=="navigate"&&isHome(url.pathname)&&safeRelease(v)&&[...url.searchParams.keys()].length===1&&url.searchParams.getAll("iti_prepare").length===1){
    event.respondWith((async()=>{
     let e=v===VERSION?STATIC_RELEASE.documents["/index.html"]:v===STATIC_RELEASE.previous?STATIC_RELEASE.previousDocuments?.["/index.html"]:null;
     if(!e){const m=await networkManifest();if(m?.version===v)e=m.documents?.["/index.html"];}
     const doc=e&&await exactOriginDocument(v,e);
     return doc||new Response("Verified release temporarily unavailable",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store, no-transform"}});
    })());return;
   }return;
  }
  if(STATIC_RELEASE&&retiredRequest(url)){event.respondWith(new Response("Legacy entry retired. Reopen the site when it is safe.",{status:410,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}}));return;}
  if(url.searchParams.has("h")){event.respondWith(contentAsset(req,url));return;}
  // Update application explicitly requests a validated staged page. This is a
  // per-navigation handoff, never a broadcast reload or mixed-generation data.
  if(req.mode==="navigate"&&url.searchParams.has("iti_update")&&isAppPath(url.pathname)&&!/^\/tools\/screen-recorder\/?$/.test(url.pathname)){
   event.respondWith((async()=>{
    const v=url.searchParams.get("iti_update"),staged=await stageDocument(v);
    if(staged){
      // The user's explicit apply URL, not the existence of a stage, authorizes
      // promotion. A retained old-controller resume never overrides another
      // already applied version in a newer tab.
      if(url.searchParams.get("iti_resume")!=="1")try{
        if(staged.protocol>=2)await putApplicationDocument(v,staged.doc,staged.entry);
        else await promoteApplied(v,staged.doc,staged.entry,{allowRollback:true}); // Explicit rollback to the prior safe C shell.
      }catch(_){}
      return staged.doc;
    }
    const a=await readApplied();
    if(a?.doc&&a.meta.version===v)return a.doc;
    // Invalid/inaccessible requested candidates do not become active or
    // accidentally alias a different version's cached document.
    const local=a?.doc||await knownOffline({requireReady:!!a});
    if(local)return local;
    // A retained resume URL may outlive its stage after cache eviction.
    // Recover an already-confirmed exact document or current formal origin,
    // never infer activation merely from this obsolete URL.
    if(STATIC_RELEASE){
     if(a){
      const doc=await exactOriginDocument(a.meta.version,a.meta.entry);
      if(doc){try{await putApplicationDocument(a.meta.version,doc,a.meta.entry);}catch(_){}return doc;}
     }
     const doc=await recoveryDocument(a);
     if(doc)return doc;
    }
    return STATIC_RELEASE?safeUnavailable(url.pathname):Response.error();
   })());return;
  }
  // Large local AI models use ordinary HTTP caching; never pre-cache or retain in CacheStorage.
  if (url.pathname.startsWith("/vendor/video-ai/")) return;

  if (/^\/tools\/screen-recorder\/?$/.test(url.pathname) &&
      (req.mode === "navigate" || url.searchParams.has("v"))) {
    // New-version links must not be answered by an old worker's cache.
    if (url.searchParams.get("resetCache") === "1" ||
        (url.searchParams.has("v") && url.searchParams.get("v") !== VERSION)) return;
    const navigate=req.mode==="navigate";
    event.respondWith((async () => {
      const cache = await caches.open(CACHE).catch(() => null), key="/tools/screen-recorder";
      const valid = async res => !!res && res.ok &&
        (res.headers.get("content-type") || "").includes("text/html") &&
        (res.headers.get("permissions-policy") || "").includes("display-capture=(self)") &&
        (res.headers.get("permissions-policy") || "").includes("microphone=(self)") &&
        (res.headers.get("permissions-policy") || "").includes("camera=()") &&
        (res.headers.get("content-security-policy") || "").includes("connect-src 'none'") &&
        (await res.clone().text()).includes('<meta name="iti-recorder-version" content="' + VERSION + '">');
      const hit=cache&&await cache.match(key).catch(()=>null);
      const net=()=>{
        // Reuse a pending warm-page request if a click arrives before it finishes.
        if(!recorderDocumentPending){
          recorderDocumentPending=(async()=>{
            // Exact version may reuse the freshly warmed HTTP response even when
            // the SW only took control between prefetch and the actual click.
            const exact=url.search==="?v="+VERSION;
            const res=await fetch(req,{cache:exact?"default":"no-cache"});
            if(cache&&await valid(res))event.waitUntil(cache.put(key,res.clone()).catch(()=>{}));
            return res;
          })().finally(()=>{recorderDocumentPending=null;});
        }
        return recorderDocumentPending.then(res=>res.clone());
      };
      if(await valid(hit)){
        if(navigate)event.waitUntil(net().catch(()=>{}));
        return hit;
      }
      try{return await net();}
      catch(_){return navigate&&cache&&await cache.match("/offline.html")||Response.error();}
    })());
    return;
  }
  if (req.mode === "navigate") {
    if (url.searchParams.get("resetCache") === "1") return;
    event.respondWith((async()=>{
      const app=isAppPath(url.pathname),active=app?await readApplied():null;
      // A confirmed explicit application is the browser's stable shell.
      // A slow/offline reload must not change generation, nor silently apply a
      // newer stage. Static share pages and the isolated recorder are excluded.
      if(active?.doc)return active.doc;
      const home=isHome(url.pathname),current=await caches.open(CACHE).catch(()=>null);
      // Coming back from the isolated recorder must not wait for a second
      // full copy of the SPA HTML. Only use the exact installed release;
      // previous/staged documents and unrelated/forced navigations are not eligible.
      let fromRecorder=false;
      try{const ref=new URL(req.referrer);fromRecorder=ref.origin===url.origin&&/^\/tools\/screen-recorder\/?$/.test(ref.pathname);}catch(_){}
      const shellExit=app&&!active&&STATIC_RELEASE&&(fromRecorder||req.isHistoryNavigation===true)
        &&!url.searchParams.has("v")&&!url.searchParams.has("iti_resume")&&!url.searchParams.has("iti_update");
      if(shellExit&&current){
        const hit=await current.match("/index.html")||await current.match("/");
        if(await verifiedDocument(hit,VERSION,STATIC_RELEASE.documents["/index.html"]))return hit;
      }
      const offline=(app?knownOffline({requireReady:!!active}):knownOffline()).catch(()=>null);
      let timer,write;
      const network=(async()=>{
        if(app&&STATIC_RELEASE){
          // If an applied document was evicted, recover its exact official
          // bytes from the fixed hash archive before considering current HTML.
          // Neither cache repair nor fallback to an older formal shell changes
          // the confirmed browser-wide pointer.
          const restore=async res=>{
           if(active&&await verifiedDocument(res,active.meta.version,active.meta.entry)){
            try{await putApplicationDocument(active.meta.version,res,active.meta.entry);}catch(_){}
            return res;
           }return null;
          };
          if(active){
           const restored=await exactOriginDocument(active.meta.version,active.meta.entry);
           if(restored)return await restore(restored);
          }
          let retryable=true;
          const certify=async res=>{
           retryable=[408,500,502,503,504].includes(res.status)&&!res.headers.has("retry-after");
           const exact=await restore(res);if(exact)return exact;
           // An explicit recovery link can display the formally published
           // predecessor from the exact archive. It is not an application
           // commit and cannot replace the current/confirmed pointer.
           if(url.searchParams.get("iti_recover")==="1"&&
             await verifiedDocument(res,STATIC_RELEASE.previous,STATIC_RELEASE.previousDocuments?.["/index.html"]))return res;
           const formal=await verifiedNetworkApp(res);
           if(!formal||active&&formal.version<active.meta.version)return null;
           if(formal.version===VERSION&&current)write=Promise.all(["/","/index.html"].map(key=>current.put(key,res.clone()))).catch(()=>{});
           return res;
          };
          const ordinary=await checkedFetch(req,{cache:"reload"},certify,8000);
          if(ordinary)return ordinary;
          // Already verified local fallback wins over another round trip.
          // Do not change the browser-wide applied pointer during recovery.
          const local=await offline;
          if(local)return local;
          const exact=await recoveryDocument(active);
          if(exact)return exact;
          // One bounded replay for a transient transport error, never for
          // invalid HTML, a denial, or a published Retry-After response.
          if(!retryable||self.navigator.onLine===false)return null;
          await new Promise(resolve=>setTimeout(resolve,350));
          return checkedFetch(req,{cache:"no-store"},certify,4500);
        }
        const res=await fetch(req,{cache:"reload"});
        if(home&&await validShell(url.pathname,res)&&current)write=Promise.all(["/","/index.html"].map(key=>current.put(key,res.clone()))).catch(()=>{});
        return res;
      })().catch(()=>null);
      event.waitUntil(network.then(()=>write));
      try{
        // A complete, verified cached app shell may be usable on ANY app
        // deep link after the short time budget, not just the homepage.
        // With no trustworthy cached bytes still give network a bounded chance.
        const race=home||app&&!!active;
        const slow=race&&new Promise(resolve=>{timer=setTimeout(()=>resolve(offline),HOME_TIMEOUT);});
        const response=race?await Promise.race([network,slow]):await network;
        if(response&&(!home||response.status<500))return response;
        const fallback=(await offline)||(await network);
        if(fallback)return fallback;
        if(app&&STATIC_RELEASE)return safeUnavailable(url.pathname);
        return (await checkedOfflinePage(current))||Response.error();
      }finally{clearTimeout(timer);}
    })());
    return;
  }

  /* 远程 API 入口配置：必须 network-first。
     同源资源默认是 cache-first，若把 api-endpoints.json 缓存住，
     "改一份 JSON 就能全量切换后端入口" 的应急通道会失效。 */
  if (url.pathname.endsWith('/api-endpoints.json')) {
    event.respondWith((async () => {
      try { return await fetch(req, { cache: 'reload' }); }
      catch (_) { return (await caches.match(req)) || Response.error(); }
    })());
    return;
  }

  /* 题库数据文件：network-first（2026-10-06 改用「边缘友好」写法）。
   ⚠️ 这里曾长期写着 fetch(req, { cache: "reload" }) —— reload 会同时击穿
   **浏览器缓存与 Cloudflare 边缘缓存**，导致 /data/published.json 的
   cf-cache-status 恒为 DYNAMIC：每一个访客请求都真的回源计算，
   实测 TTFB 1.1～6 秒（国内还全部命中 LAX 洛杉矶机房），首屏极慢。

   改成"普通的no-cache 语义"后：
     · no-cache = 每次都校验（发版能生效），但**允许边缘用缓存响应**（校验走 304，不回源）；
     · 指纹没变 → 上层cloud.js 直接跳过全量下载，本来就不该发这个请求；
     · 指纹变了/缺失 → 发一次 no-cache 请求，边缘命中则 304、miss 才回源。
   配合 _worker.js 给 /data/*.json（不带 ?v= 的）下发的 s-maxage，热门访客几乎不再回源。 */
  const isDataJson = url.pathname === "/data/version.json" ||
    url.pathname === "/data/published.json" ||
    url.pathname === "/data/manifest.json" ||
    url.pathname.startsWith("/data/shards/");
  if (isDataJson) {
    event.respondWith((async () => {
      try {
        /* cache: "no-cache" 而非 "reload"：前者仍会走协商缓存（304），
           后者才是硬性绕过所有缓存、强制回源。 */
        const net = await fetch(req, { cache: "no-cache" });
        /* 离线兜底：缓存最近一份好数据。
           version.json 永不缓存 —— 它是「要不要重新下载」的判据，必须实时，
           一旦被缓存就会一直误判成「没更新」。
           published / manifest / shards 都缓存：离线时仍能看题库与答案。
           （2026-10-07 修正：原先只缓存 published.json，导致离线打开题目拿不到分片。） */
        if (net && net.ok && url.pathname !== "/data/version.json") {
          const cache = await caches.open(CACHE);
          cache.put(req, net.clone()).catch(() => {});
        }
        return net;
      } catch (_) {
        /* 离线：version.json 失败让上层走全量兜底；published.json 回退最近缓存 */
        return (await caches.match(req)) || Response.error();
      }
    })());
    return;
  }

  /* ⚠️ 这里原本还有一段「分片 cache-first」的分支，2026-10-07 删掉了：
     上面 isDataJson 的判定里已经包含 `/data/shards/`（走 network-first），
     所以那段代码永远执行不到 —— 是死代码。
     更要紧的是它的存在会误导人以为分片走的是 cache-first：
     分片 URL **不带版本号**，若真按 cache-first 走，题库更新后用户会一直拿到旧答案。
     现在分片统一由上面的 network-first 处理（内容始终新鲜），
     同时在那里做了离线缓存兜底。 */

  /* 文档方向数据（2026-10-06）：从 APP_SHELL 移到运行时缓存。
   这 7 个文件合计约 547KB gzip，占首屏总量一半以上，改由 js/docs-loader.js
   在空闲时预热 / 点进教程页时按需加载。走 cache-first：
   进过一次技术教程页后即长期缓存，离线照常可看。 */
  if (url.pathname === "/js/docs-data.js" || url.pathname.indexOf("/js/docs/") === 0) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const net = await fetch(req);
        if (net && net.ok) {
          const cache = await caches.open(CACHE);
          cache.put(req, net.clone()).catch(() => {});
        }
        return net;
      } catch (_) {
        return Response.error();
      }
    })());
    return;
  }

  // 重试与普通请求共享同版本缓存。失效的 HTML 响应不能当作脚本保存。
  if ((url.pathname.startsWith("/js/") || url.pathname.startsWith("/vendor/")) &&
      url.pathname.endsWith(".js") && !LARGE_ASSETS_MIN[url.pathname] &&
      url.searchParams.get("v") === VERSION) {
    event.respondWith((async () => {
      const key = url.origin + url.pathname + "?v=" + VERSION;
      const cache = await caches.open(CACHE).catch(() => null);
      const hit = cache && await cache.match(key).catch(() => null);
      if (isScript(hit) && !url.searchParams.has("r")) return hit;
      try {
        const res = await fetch(req);
        if (!isScript(res)) return isScript(hit) ? hit : res;
        if (cache) {
          const write = cache.put(key, res.clone()).catch(() => {});
          event.waitUntil(write);
        }
        return res;
      } catch (_) {
        return isScript(hit) ? hit : Response.error();
      }
    })());
    return;
  }

  // 同源静态资源：cache-first + 运行时补缓存
  event.respondWith((async () => {
    const cached = await caches.match(req);
    /* 大库损坏缓存自愈：缓存存在但明显被截断（短于下限），丢弃缓存回源重抓 */
    if (cached) {
      const minLen = LARGE_ASSETS_MIN[url.pathname];
      if (minLen && cached.headers) {
        const len = Number(cached.headers.get("content-length") || 0);
        if (len && len < minLen) {
          try { const cache = await caches.open(CACHE); await cache.delete(req); } catch (_) {}
        } else {
          return cached;
        }
      } else {
        return cached;
      }
    }
    try {
      const net = await fetch(req);
      if (net && net.ok) {
        /* 校验大库字节数：明显被截断（短于下限）的响应不写入缓存 */
        const minLen = LARGE_ASSETS_MIN[url.pathname];
        if (minLen) {
          const len = Number(net.headers.get("content-length") || 0);
          if (len && len < minLen) return net;
        }
        const cache = await caches.open(CACHE);
        cache.put(req, net.clone()).catch(() => {});
      }
      return net;
    } catch (_) {
      return cached || Response.error();
    }
  })());
});
