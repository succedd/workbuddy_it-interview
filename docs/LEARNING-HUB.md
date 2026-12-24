# IT智汇学习中心（2026-12-24）
## 入口
- `/learn`：岗位成长路线、每日精选、模拟练习、学习入口。
- `/learn?role=devops|java|frontend|ai|dba|testing|llm-support|bigdata-support|ai-annotation`：每个岗位三个阶段（基础、实战、进阶），每阶段含原站教程深链和项目验收任务。
- `/learn?lab=linux|sql|docker|k8s|llm-support|bigdata-support|ai-annotation`：只读模拟证据判断，非真实系统模拟器，不执行命令。
- `/learn?section=practice`：情景练习列表。
## 招聘需求来源
九条路线参考 BOSS 直聘公开搜索索引的岗位技能描述（检索日期 2026-12-24），相关链接全部见 `js/learn-hub.js` 的 sources 字段。不抓取账户限制内容、不保存招聘者信息、无岗位数量/薪资统计；并不保证仍在招。技能的学习顺序、项目与验收要求为本站整理，不照搬 JD，不保证录取。需定期人工复核真实岗位需求；新增方向先核实公开样本及教程目录深链；有独立题库时核对岗位 ID。大模型技术支持、大数据技术支持关联现有相近岗位题单并明确标注；AI 数据标注尚未建立专用题库，先提供对应模拟练习与教程。
## 页面导航
一级导航固定为首页、IT学习、IT面试、IT工具。面试页面在下方呈现面试功能导航，手机保留抽屉和题库快捷入口。首页卡片与页脚遵循同一学习→面试→工具顺序。
## 数据
每日精选从已发布且含专用追问 rubric 的题目中，按本机当地日期确定性轮换。阅读历史、收藏、错题、刷题计划沿用原站。新增阶段勾选及模拟情景完成记录使用浏览器 localStorage (`iti_learn_hub_v1`)，不自动上传；刷新保留、清理站点存储会清除；阶段自我记录不等于职业能力认证。
## 回归
- `python tools/bundle-js.py --write` / `python tools/bundle-css.py --write`
- `node tools/pages-guard-test.mjs`：94 项通过。
- `node tools/learn-hub-browser-test.cjs`：150 项通过，涵盖入口、9条路线、对应教程/岗位存在性、阶段记录、模拟练习、每日题、五视口、暗色主题及旧工具。
- `node tools/build-pages.mjs`：发布数据版本 130，2290 道有效已发布题，未修改题库数据；含 42 个合并题重定向，站点地图 2723 条。
- 设置环境变量 `ITI_LEARN_QA_DIST=1` 重跑浏览器测试，确认 minify 后正式构建正式构建同样 150 项通过。
