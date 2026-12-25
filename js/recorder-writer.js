/* Explicit user-selected local files only. No network, no OPFS/hidden recovery
 * store, no auto-permission. File System Access writes may be transactional:
 * only successful close confirms commit. Never promise crash recovery. */
(() => {
  "use strict";
  const supported = () => window.isSecureContext && typeof window.showSaveFilePicker === "function";
  const containerOf = type => /^(?:video\/mp4|video\/webm)(?:;|$)/i.exec(type || "")?.[0].split(";")[0].toLowerCase() || "";
  const makeName = extension => {
    const d = new Date(), two = v => String(v).padStart(2, "0");
    return "IT智汇录屏_" + d.getFullYear() + two(d.getMonth()+1) + two(d.getDate()) + "_" +
      two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + "." + extension;
  };
  function createSink(handle, stream, container) {
    let queue = Promise.resolve(), error = null, status = "open", bytes = 0, pendingBytes = 0;
    let closePromise = null, abortPromise = null;
    const fail = reason => {
      if (!error) error = reason instanceof Error ? reason : new Error(String(reason));
      return error;
    };
    function write(blob) {
      if (status !== "open") return Promise.reject(error || new Error("文件输出已关闭"));
      if (!(blob instanceof Blob)) return Promise.reject(fail(new TypeError("只能写入录制片段 Blob")));
      if (blob.type && containerOf(blob.type) && containerOf(blob.type) !== container) {
        return Promise.reject(fail(new Error("实际录制容器与本机文件扩展名不一致，请停止并重新选择匹配的格式")));
      }
      if (!blob.size) return Promise.resolve(bytes);
      if (error) return Promise.reject(error);
      pendingBytes += blob.size;
      const job = queue.then(async () => {
        if (error) throw error;
        if (status === "aborted") throw new Error("文件输出已取消");
        try {
          await stream.write(blob);
          bytes += blob.size;
          return bytes;
        } catch (e) { throw fail(e); }
      }).finally(() => { pendingBytes -= blob.size; });
      // Internal tail settles so failure is handled even if the calling page
      // receives many dataavailable events before awaiting the prior one.
      queue = job.catch(e => { fail(e); });
      return job;
    }
    function abort() {
      if (abortPromise) return abortPromise;
      if (status === "closed") return Promise.resolve();
      if (status === "closing") return closePromise.then(() => {}, () => {});
      status = "aborted";
      abortPromise = queue.then(() => stream.abort?.()).catch(() => {});
      return abortPromise;
    }
    function close() {
      if (closePromise) return closePromise;
      if (status !== "open") return Promise.reject(error || new Error("文件输出已取消"));
      status = "closing";
      closePromise = (async () => {
        await queue;
        if (!bytes && !error) fail(new Error("没有录制数据，未提交空文件"));
        if (error) {
          status = "aborted";
          try { await stream.abort?.(); } catch (_) {}
          throw error;
        }
        try {
          await stream.close();
        } catch (e) {
          status = "aborted";
          try { await stream.abort?.(); } catch (_) {}
          throw fail(e);
        }
        status = "closed";
        // File is a disk-backed Blob; no arrayBuffer() or data URL conversion.
        // A post-commit read/preview failure DOES NOT mean the file vanished.
        try {
          const file = await handle.getFile();
          if (file.size !== bytes) {
            return {file:null, handle, bytes, saved:true, previewError:"本机文件已提交，但重新读取的大小不一致；请用系统播放器检查原文件。"};
          }
          return {file, handle, bytes, saved:true};
        } catch (_) {
          return {file:null, handle, bytes, saved:true, previewError:"本机文件已保存，但浏览器暂时无法读取预览；请在刚选择的位置打开文件。"};
        }
      })();
      return closePromise;
    }
    return {kind:"file",label:handle.name,container,handle,write,close,abort,
      get bytes(){return bytes;},get pendingBytes(){return pendingBytes;},get state(){return status;},get error(){return error;}};
  }
  async function pick(options = {}) {
    if (!supported()) throw new DOMException("当前浏览器不支持本机直写，请使用内存模式或分段下载","NotSupportedError");
    // The caller selects an actually supported recorder MIME first and locks
    // it for this file. Do not silently rename an MP4/WebM file after capture.
    const container = containerOf(options.mime || options.mimeType || "");
    if (!container) throw new TypeError("请先选择明确可用的 MP4 或 WebM 格式");
    const ext = container === "video/mp4" ? "mp4" : "webm";
    // This call must occur directly within a user click; no async work may
    // precede it. Cancellation before selection doesn't open a writable.
    const handle = await window.showSaveFilePicker({
      suggestedName: (() => { const supplied = String(options.filename || options.suggestedName || "").trim(); return supplied ? supplied.replace(/\.(?:mp4|webm)$/i, "") + "." + ext : makeName(ext); })(),
      types:[{description:ext === "mp4" ? "MP4 视频" : "WebM 视频",accept:{[container]:["."+ext]}}],
      excludeAcceptAllOption:true
    });
    if (!String(handle.name).toLowerCase().endsWith("."+ext)) throw new Error("所选文件扩展名与视频格式不符，请重新选择");
    const writable = await handle.createWritable({keepExistingData:false});
    return createSink(handle,writable,container);
  }
  window.RecorderWriter = Object.freeze({supported,pick});
})();
