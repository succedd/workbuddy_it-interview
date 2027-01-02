/* Curated links only. No external code, audio or downloads on page load. */
window.ITSoftware = (() => {
  const repo = "https://github.com/cheng8214/LenoMusic";
  const tag = "v0.2.16";
  const mac = "v0.2.15.1-mac.1";
  const community = "https://github.com/skywong-55/LenoMusic-for-Mac";
  const files = [
    ["Windows", "x64 · 未签名", tag, "LenoMusic.exe", "12.8 MiB", "e6a252f22bb4563c11f420d88d1e0bee5619242ae6054aa0e30536f8e41be57e"],
    ["Linux", "x64 · glibc ≥ 2.35", tag, "LenoMusic-v0.2.16-linux-x64.tar.gz", "4.6 MiB", "f35bb44e6edc2c30f64925d3f04075d4217850bd9eeccea61bd1691e3f724bb7"],
    ["macOS", "Apple 芯片 · ARM", mac, "LenoMusic-ARM.dmg", "7.1 MiB", "81f0fe46f80b51765bdbae203b8a612ab94addd85120a982dd155a87386ee0b6"],
    ["macOS", "Intel 芯片", mac, "LenoMusic-Intel.dmg", "11.0 MiB", "cf151dc0bd1cda078d51bc751b0927478b84647293ca200c9037936086a7b4ee"]
  ];
  const categories = [
    ["音乐与音频", [
      ["lenomusic","LenoMusic","第三方","Windows · Linux · macOS","导入歌单、查看同步歌词，查找音乐库里的重复文件。","play"]
    ]],
    ["电脑与系统", [
      ["qingjian","清鉴","本站工具","Windows","电脑变慢或磁盘快满时，查看空间占用和开机启动项。","shield"],
      ["cleanaway","净卸","本站工具","Windows","调用软件自带的卸载程序，逐项核对剩余文件和设置。","download"]
    ]]
  ];
  const external = (href,text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
  function directory(){
    return `<div id="software-list">${categories.map(([group,items])=>`
      <section><h2>${group}</h2>
        ${items.map(([id,name,source,systems,description,icon])=>`
          <a class="sc-item" href="/tools/${id}">
            <span class="hub-icon hub-${id}" aria-hidden="true">${U.icon(icon)}</span>
            <span class="sc-copy"><strong>${name}</strong><small>${source}</small><span>${description}</span></span>
            <span class="sc-os">${systems}</span>${U.icon("chevronRight")}
          </a>`).join("")}
      </section>`).join("")}</div>`;
  }
  function lenomusic(){
    return `<article id="lm-page">
      <a class="lm-back" href="/tools/software">← 软件收藏</a>
      <header class="lm-intro">
        <div><h2>听歌时看歌词，整理歌单和音乐库</h2>
          <p>按歌名、歌手或专辑搜索，播放时跟着同步歌词听。也可以导入歌单，在音乐库里查找重复文件、按歌手或专辑归档。</p>
          <div class="lm-links">${external(repo,"作者 cheng8214")}${external(repo+"/releases/tag/"+tag,tag+" 发布说明")}</div>
        </div><div class="lm-disc" aria-hidden="true"></div>
      </header>
      <section id="lm-files"><h2>选择电脑系统</h2>
        <p>文件来自 GitHub 发布页。Mac 用户可打开苹果菜单，点「关于本机」查看芯片类型。</p>
        ${files.map(([os,cpu,version,name,size])=>`<div class="lm-file">
          <div><strong>${os}</strong><span>${cpu}</span></div>
          <div><b>${version===mac?"社区版 ":""}${version}</b><small>${name} · ${size}</small></div>
          <a href="${repo}/releases/download/${tag}/${name}" target="_blank" rel="noopener noreferrer" aria-label="从 GitHub 下载 ${os} ${cpu} 的 ${name}">${U.icon("download")}下载</a>
        </div>`).join("")}
        <p>两款 Mac 客户端由 ${external(community+"/releases/tag/"+mac,"skywong-55")} 维护，版本和功能可能与 Windows、Linux 不同。</p>
      </section>
      <details id="lm-verify"><summary>核对文件的 SHA-256</summary>
        <p>下载后可用系统工具计算校验值。若与下面的值不同，请勿运行。数值一致只能说明与收录时的发布文件相同。</p>
        ${files.map(([,,,name,,hash])=>`<div><b>${name}</b><code>${hash}</code></div>`).join("")}
      </details>
      <aside>Windows 版未签名，请保留系统安全防护。软件可联网更新音源模块。请遵守平台条款，仅下载和使用已获授权的内容。</aside>
    </article>`;
  }
  return {mount(work,tool){
    work.innerHTML = tool.id==="software" ? directory() : lenomusic();
  }};
})();
