/* Net-free Windows utility. Download files only after an explicit user click. */
window.CleanAwayGuide = function CleanAwayGuide(work) {
  const base = "/assets/hub/cleanaway-0.5.0";
  const files = [
    ["便携版 ZIP","CleanAway-0.5.0-Portable-x64.zip","64345E0444336C09F64A3E9C55728928DB6A888C6C9775174A09ABE3EF8B7017"],
    ["安装版 MSI","CleanAway-0.5.0-Setup-x64.msi","3DC0C1ADB060A03B9B954CBAE228DE984FBAAF7DDC41E6F71CEB442C4273FDA3"],
    ["主程序 EXE","CleanAway.exe","0121D1EA88EF93746C246ECED451D1D605CFCE61CD9D2F0CB0E010B6F1F66DC9"]
  ];
  const screens = [
    ["apps","软件卸载","选中软件后，可先预查相关文件，再决定是否启动原厂卸载程序。"],
    ["review","残留确认","逐项核对拟清理的内容。灰色项目仅供查看，应用数据需要单独勾选。"],
    ["scan","手动复查","用完整软件名再查一次。如果有同名备份，可直接进入恢复区。"]
  ];
  work.innerHTML = `<article class="ca-page">
    <div class="ca-intro">
      <div class="ca-lead">
        <strong>CleanAway　/　Windows 10、11 64 位</strong>
        <h2>卸载软件后，<br>看看还留下了什么</h2>
        <p>净卸调用软件自带的卸载程序，再检查相关目录、快捷方式和注册表记录。你可以逐项核对，决定哪些保留、哪些清理。</p>
        <div class="ca-files">
          <a id="ca-portable" href="${base}/${files[0][1]}" download="${files[0][1]}">${U.icon("download")}下载便携版 <small>ZIP · 128 KB</small></a>
          <a id="ca-setup" href="${base}/${files[1][1]}" download="${files[1][1]}">下载安装版 <small>MSI · 644 KB</small></a>
        </div>
        <p class="ca-environment">二选一即可。便携版解压后运行 CleanAway.exe，需要 .NET Framework 4.8 或更新版本。</p>
        <button id="ca-share" type="button">复制下载页链接</button><span id="ca-state" role="status"></span>
      </div>
      <figure>
        <a id="ca-image" href="${base}/apps.png" target="_blank" rel="noopener" aria-label="在新标签页查看示例原图"><img width="1100" height="720" src="${base}/apps.png" alt="净卸软件卸载界面示例"></a>
        <div class="ca-tabs" role="group" aria-label="查看界面示例">${screens.map(([,label],i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join("")}</div>
        <figcaption aria-live="polite">${screens[0][2]}</figcaption>
      </figure>
    </div>
    <aside id="ca-safety"><b>下载前请留意</b>　0.5.0 是未签名的预览版，Windows 可能提示发布者未知。请核对文件校验值，保留系统安全防护，使用普通用户权限运行。</aside>
    <details id="ca-verify"><summary>核对下载文件的 SHA-256</summary>
      <p>在文件所在目录打开 PowerShell，输入 Get-FileHash 和文件名，将输出与对应的值逐字比较。如有不同，请勿运行。校验值只能核对文件是否一致，不能证明发布者身份。</p>
      ${files.map(([label,name,hash])=>`<div class="ca-hash"><b>${label}</b> · ${name}<code>${hash}</code></div>`).join("")}
    </details>
    <section class="ca-steps"><h2>第一次使用</h2><ol>
      <li><b>先保存工作，备份重要资料</b>在「软件卸载」确认软件名、发布者和版本。点击「一键卸载」后有 4 秒可取消，部分软件还需在原厂窗口确认。</li>
      <li><b>对照路径，按需清理</b>双击候选项查看位置，建议保留默认备份。若仍发现程序文件，净卸会暂停后续卸载，锁定这款软件的清理选项。</li>
      <li><b>复查并保留恢复机会</b>同一次运行中可用「清理残留」重查原路径。恢复区只还原净卸备份的内容，无法撤销原厂卸载器的操作。</li>
    </ol></section>
    <details><summary>没有找到残留，就表示卸干净了吗？</summary><p>没有匹配只说明已检查的位置未发现相关项。自定义路径、部分商店应用和系统组件可能未覆盖。净卸不会停用或删除服务、计划任务和驱动。不要仅凭文件夹同名就删除个人资料。</p></details>
    <details><summary>软件清单和备份存在哪里？</summary><p>净卸在电脑本地处理，不向网站上传软件清单。卸载前的路径线索仅保留到退出。备份在 %LOCALAPPDATA%\\CleanAway\\Vault，仍会占用磁盘空间，卸载净卸后也会保留。选择永久删除则无法还原。</p></details>
  </article>`;
  const image = work.querySelector("#ca-image");
  const tabs = [...work.querySelectorAll(".ca-tabs button")];
  tabs.forEach((button,i)=>button.onclick=()=>{
    const [filename,label,note]=screens[i];
    tabs.forEach((tab,j)=>tab.setAttribute("aria-pressed",String(i===j)));
    image.href=base+"/"+filename+".png";
    image.firstElementChild.src=image.href;
    image.firstElementChild.alt="净卸"+label+"界面示例";
    work.querySelector("figcaption").textContent=note;
  });
  work.querySelector("#ca-share").onclick=async()=>{
    const message=work.querySelector("#ca-state"),link=location.origin+"/tools/cleanaway";
    try{await navigator.clipboard.writeText(link);message.textContent="已复制";}
    catch{message.textContent=link;}
  };
};
