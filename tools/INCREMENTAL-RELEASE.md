# 智能增量发布
- 仅前端发布时修改 release-info.json 的 version / previous / date，并在 records 首位增加经核实的当版记录（第一条版本/日期必须匹配；标题与 changes 自动成为增量提示），统一 index.html、sw.js、screen-recorder.html 标识，重新生成 JS/CSS bundle。
- 旧正式 dist 保留在独立目录（可从上次正式构建重建，但不得把题库私有备份或模型装入公开静态保留目录）。
- 先在本机云端候选执行 ITI_PREPARE_HISTORY=1 node tools/build-pages.mjs，仅用于估算当前哈希、禁止在 CI 用这个模式。
- node tools/pack-previous-release.mjs /path/to/previous-dist dist 生成 release-history/上一代版本/metadata.json 以及 public/ 下的逐个公开 JS/CSS/HTML 文本，自动只保存白名单中变化的上一代字节与两份公开壳文档。然后 node tools/build-pages.mjs 再正式构建，构建验证上一代每个哈希都有同哈希的新副本或存档；缺失直接失败，不接受混版本。
- 提交 release-info、公开静态保留目录、变动源码和自动生成 bundle；禁止提交整个 dist、数据私有备份或模型副本。Cloudflare 构建独立产生物理指纹资源；同路径不同内容不能伪装成旧字节。公开静态保留目录支持上一个版本线上冷请求；更早已缓存资源继续从本机按指纹读取，未缓存的旧功能可能需要先保存工作后更新，不会加载错误版本。
- 题库数据发布保留既有条件检测和分片，无需改变前端版本/公开静态保留目录。首次迁移可能需要一次完整关键资源准备；后续仅缺少/变化的文件需下载。

- records 为首页三条、完整日志与更新弹窗的唯一事实来源；使用 featured 标出重要记录、按日期新到旧排列。旧记录如无确切版本填 null，不推测。首页仅注入精选摘要，完整历史在进入 /updates 时按 SHA 指纹加载 /js/docs/update-history-data.js；发布前运行 node tools/recent-updates-test.cjs 和真实浏览器验收。

- 用户撤回公开联系信息时，tools/retired-public-assets.mjs 对旧版指定路径设置精确退役策略；上一代元数据剔除这些资产并分别记录退役哈希，构建拒绝旧字节复现，线上旧路径/哈希返回410且不缓存。已打开标签的本机缓存仍可继续，不主动清空用户缓存或学习记录。更早已公开Git提交/第三方缓存不能通过本次普通发布自动撤回。
