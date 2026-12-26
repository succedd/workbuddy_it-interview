import {packPrevious} from "./release-assets.mjs";
import path from "node:path";
const [prev,current,out="release-history"]=process.argv.slice(2);
if(!prev||!current)throw Error("Usage: node tools/pack-previous-release.mjs previous-dist current-dist [output]");
packPrevious(path.resolve(prev),path.resolve(current),path.resolve(out));
