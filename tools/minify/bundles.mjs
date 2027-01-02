import { minify } from "terser";
import fs from "node:fs";
import path from "node:path";
import { Script } from "node:vm";

// 仅压缩发布目录。保留源码和独立文件，供弱网降级及源码同步检查使用。
export async function minifyBundles(dist) {
  for (const part of ["fast", "core", "app", "extra"]) {
    const file = path.join(dist, "js", "bundle", "bundle-" + part + ".js");
    const input = fs.readFileSync(file, "utf8");
    const { code } = await minify(input, {
      // Leave the app bundles untouched. Compact the growing public tool directory
      // without property mangling, inlining, unused-code removal or reordering.
      compress: part === "fast" ? { defaults: false, booleans: true, conditionals: true, join_vars: true, sequences: true } : false,
      mangle: { keep_fnames: true, keep_classnames: true },
      format: { comments: "some" }
    });
    if (!code) throw new Error("压缩后内容为空 " + file);
    new Script(code, { filename: file });
    fs.writeFileSync(file, code);
    console.log("[OK] " + part + " JS " + Buffer.byteLength(input) + " -> " + Buffer.byteLength(code));
  }
}
