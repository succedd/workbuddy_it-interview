/* 合并题只允许一步到达已发布题目；生成前检查全部映射，不能覆盖正常题号。 */
function questionRedirects(data) {
  const removed = data.removedQuestions ?? {};
  if (typeof removed !== "object" || Array.isArray(removed)) throw new Error("removedQuestions 应为映射表");
  const questions = new Map(data.questions.map(q => [String(q.id), q]));
  const valid = id => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const pairs = Object.entries(removed);
  for (const [from, to] of pairs) {
    if (!valid(from) || !["string", "number"].includes(typeof to) || !valid(to) ||
        questions.has(from) || questions.get(String(to))?.status !== "published") {
      throw new Error(`无效的合并题跳转：${from} → ${to}`);
    }
  }
  return pairs;
}

function redirectPage(id, legacy = false) {
  const target = `https://itinterview.com.cn/${legacy ? "#/question" : "q"}/${id}`;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>题目已合并 · IT面试题库</title>
  <link rel="canonical" href="${target}">
  <meta name="robots" content="noindex,follow">
  <meta http-equiv="refresh" content="0; url=${target}">
  <script>location.replace("${target}");</script>
</head>
<body>
  <p>这道题与另一道重复题已合并，正在跳转…</p>
  <p><a href="${target}">如果没有自动跳转，请点这里</a></p>
</body>
</html>
`;
}

module.exports = { questionRedirects, redirectPage };
