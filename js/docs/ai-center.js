/* AI中心：轻量导航元数据，正文和实验按需加载。 */
window.AICenter=(()=>{"use strict";
const resources={"courses":[{"id":"ai","name":"AI 大模型应用","chapters":[{"path":"ai/basic/ai-concepts-map","title":"AI 入门概念地图：机器学习、深度学习与大模型","level":"初级"},{"path":"ai/basic/ai-nn-terms","title":"神经网络与深度学习核心名词","level":"初级"},{"path":"ai/basic/ai-llm-basics","title":"大模型是怎么工作的：Token、Transformer 与上下文窗口","level":"初级"},{"path":"ai/basic/ai-llm-terms","title":"大模型名词详解：参数量、MoE、对齐、推理模型与多模态","level":"初级"},{"path":"ai/basic/ai-prompt","title":"Prompt 工程：写出稳定可控的提示词","level":"初级"},{"path":"ai/basic/ai-api","title":"调用大模型 API：流式输出、结构化输出与错误重试","level":"初级"},{"path":"ai/basic/ai-app-terms","title":"AI 应用开发名词：Prompt、RAG、Agent、MCP 一次讲清","level":"初级"},{"path":"ai/basic/ai-glossary","title":"AI 大模型名词速查表（80 个高频术语）","level":"初级"},{"path":"ai/mid/ai-embedding","title":"Embedding 与向量数据库：让程序理解「意思相近」","level":"中级"},{"path":"ai/mid/ai-rag","title":"RAG 知识库问答：从切块到重排的完整链路","level":"中级"},{"path":"ai/mid/ai-agent","title":"Agent 与工具调用：Function Calling、ReAct 和多步任务","level":"中级"},{"path":"ai/mid/ai-mcp","title":"MCP 协议与 LangChain / LangGraph 开发框架","level":"中级"},{"path":"ai/mid/ai-interview-basics","title":"AI 面试题专章（上）：大模型基础、Prompt、RAG、Agent 高频题","level":"中级"},{"path":"ai/adv/ai-infra-terms","title":"AI 算力与工程名词：GPU、显存、精度、并行与推理指标","level":"高级"},{"path":"ai/adv/ai-finetune","title":"模型微调：SFT、LoRA / QLoRA 与什么时候该微调","level":"高级"},{"path":"ai/adv/ai-serving","title":"私有化推理部署：vLLM、KV Cache、量化与 Ollama","level":"高级"},{"path":"ai/adv/ai-eval-safety","title":"评测、安全与成本：让大模型应用可以上线","level":"高级"},{"path":"ai/adv/ai-interview-advanced","title":"AI 面试题专章（下）：微调、对齐、推理优化与场景设计","level":"高级"},{"path":"ai/adv/ai-release-lab","title":"大模型生产实践：用回归样本决定是否发布","level":"高级"},{"path":"ai/adv/ai-gpu-lab","title":"GPU / MLOps 实战：从 Pending 到逐节点资源核算","level":"高级"}]},{"id":"aicoding","name":"AI 编程工具","chapters":[{"path":"aicoding/basic/aic-overview","title":"AI 编程工具全景：补全、对话、Agent 三种形态","level":"初级"},{"path":"aicoding/basic/aic-copilot","title":"GitHub Copilot 与 Cursor 上手：补全、对话、行内编辑","level":"初级"},{"path":"aicoding/basic/aic-prompting","title":"编程提示词：把需求说清楚的五个要素","level":"初级"},{"path":"aicoding/basic/aic-read-code","title":"用 AI 读懂陌生项目：从目录结构到调用链","level":"初级"},{"path":"aicoding/mid/aic-rules","title":"项目规则文件：AGENTS.md、CLAUDE.md 与 Copilot 指令","level":"中级"},{"path":"aicoding/mid/aic-cli-agent","title":"命令行编程 Agent：Claude Code 与 Codex CLI 实战","level":"中级"},{"path":"aicoding/mid/aic-mcp","title":"MCP 接入外部工具：让 AI 能查库、看页面、读工单","level":"中级"},{"path":"aicoding/mid/aic-test-review","title":"AI 辅助写测试、审代码与调试","level":"中级"},{"path":"aicoding/mid/aic-cloud-agent","title":"云端编程 Agent：把 Issue 交给 AI，收回一个 PR","level":"中级"},{"path":"aicoding/adv/aic-security","title":"安全与合规：密钥、权限、提示词注入和代码来源","level":"高级"},{"path":"aicoding/adv/aic-team","title":"团队落地：怎么推广、怎么评估 AI 编程的效果","level":"高级"},{"path":"aicoding/adv/aic-workflow","title":"自定义工作流：斜杠命令、Hooks、子 Agent 和无头模式","level":"高级"}]},{"id":"ai-support","name":"大模型技术支持专题","chapters":[{"path":"ai-support/basic/api-ticket","title":"大模型 API 支持：401、429、5xx 和超时","level":"初级"},{"path":"ai-support/mid/inference-diagnosis","title":"推理部署排障：显存不足、排队与 TTFT","level":"中级"},{"path":"ai-support/adv/rag-customer-acceptance","title":"知识库与模型交付：定位答非所问、评测、回归","level":"高级"}]},{"id":"annotation","name":"AI 数据标注与模型评测","chapters":[{"path":"annotation/basic/annotation-guidelines","title":"标注入门：分类、边界、不确定与数据保护","level":"初级"},{"path":"annotation/mid/rubric-review","title":"大模型回答评测：评分表、事实核查、A/B 盲评","level":"中级"},{"path":"annotation/adv/qa-sampling","title":"标注质检与交付：金标、抽检和一致率","level":"高级"}]}],"questions":[{"id":793,"title":"监督学习、无监督学习、强化学习的区别？各自有哪些典型算法？","difficulty":"初级"},{"id":791,"title":"分类与回归分别常用哪些评估指标？精确率/召回率/F1 含义？","difficulty":"中级"},{"id":594,"title":"批量梯度下降、随机梯度下降、小批量梯度下降有什么区别？","difficulty":"中级"},{"id":592,"title":"什么是过拟合与欠拟合？如何诊断与缓解？","difficulty":"初级"},{"id":785,"title":"常用激活函数（Sigmoid/ReLU/Softmax）各自作用与缺点？","difficulty":"中级"},{"id":796,"title":"卷积神经网络（CNN）中卷积层、池化层、感受野分别起什么作用？","difficulty":"中级"},{"id":1265,"title":"Token 是什么？为什么中文、英文、代码消耗的 Token 不一样？Token 和上下文窗口怎样共同决定成本与效果？","difficulty":"初级"},{"id":89,"title":"向量数据库在 AI 应用中起什么作用？","difficulty":"中级"},{"id":85,"title":"Transformer 的 Self-Attention 原理是什么？","difficulty":"高级"},{"id":2210,"title":"GPT 为什么采用 decoder-only 的 Transformer 结构，而不是 BERT 那种 encoder-only？两者在预训练目标上有何本质区别？","difficulty":"中级"},{"id":88,"title":"模型微调（Fine-tuning）与 RAG 如何选？","difficulty":"高级"},{"id":1266,"title":"Temperature、Top-p、Top-k 分别控制什么？生产环境该怎么设置？为什么 Temperature 设为 0，输出仍然可能不完全一致？","difficulty":"初级"},{"id":1177,"title":"大模型部署里常说的「量化」到底是什么？INT8 / INT4 量化相比 FP16 能带来哪些收益，又要付出什么代价？","difficulty":"初级"},{"id":1180,"title":"单选题：关于大模型推理的 KV Cache 与显存占用，下列说法正确的是？\nA. KV Cache 大小与上下文长度无关，只和模型层数有关\nB. KV Cache 随序列长度近似线性增长，是长上下文高并发时显存的主要消耗项\nC. 只要用了 INT4 量化，KV Cache 就不再是显存瓶颈\nD. PagedAttention 通过把所有请求的 KV Cache 预分配成最大长度来避免碎片","difficulty":"中级"},{"id":86,"title":"什么是 RAG（检索增强生成）？典型流程？","difficulty":"高级"},{"id":1270,"title":"MCP（Model Context Protocol）解决什么问题？它和 Function Calling、普通 HTTP API 的区别是什么？Tools、Resources、Prompts 三类原语分别做什么？","difficulty":"中级"},{"id":973,"title":"如何设计 system prompt 做角色约束与安全防护（含提示注入 Prompt Injection 防御）？","difficulty":"高级"},{"id":792,"title":"目标检测（YOLO / Faster R-CNN）与图像分类的核心区别？","difficulty":"高级"},{"id":1183,"title":"场景题：要在生产环境搭一个高并发大模型 API 服务，vLLM、TensorRT-LLM、Ollama 三家推理框架分别适合什么场景？给出选型建议与理由。","difficulty":"高级"},{"id":1181,"title":"故障排查：线上大模型推理服务显存周期性 OOM，监控显示 KV Cache 占用随并发持续上涨且不释放。如何定位根因并优化？","difficulty":"高级"}],"refs":{"foundation-rule-learning":["ai/basic/ai-concepts-map",793],"foundation-classification":["ai/basic/ai-concepts-map",791],"foundation-kmeans":["ai/basic/ai-concepts-map",793],"foundation-gradient":["ai/basic/ai-concepts-map",594],"foundation-reward":["ai/basic/ai-concepts-map",793],"foundation-overfit":["ai/basic/ai-concepts-map",592],"neuron-activation":["ai/basic/ai-nn-terms",785],"cnn-filter":["ai/basic/ai-nn-terms",796],"toy-tokenizer":["ai/basic/ai-llm-basics",1265],"embedding-cosine":["ai/mid/ai-embedding",89],"self-attention":["ai/basic/ai-llm-basics",85],"llm-pretrain":["ai/basic/ai-llm-basics",2210],"llm-sft-lora":["ai/adv/ai-finetune",88],"llm-sampling":["ai/basic/ai-llm-basics",1266],"llm-context":["ai/basic/ai-llm-basics",1265],"llm-quant":["ai/adv/ai-serving",1177],"llm-kv":["ai/adv/ai-serving",1180],"local-rag":["ai/mid/ai-rag",86],"agent-mcp":["ai/mid/ai-mcp",1270],"eval-metrics":["annotation/mid/rubric-review",791],"prompt-injection":["aicoding/adv/aic-security",973],"vision-pixels":["ai/basic/ai-llm-terms",792],"audio-samples":["ai/basic/ai-llm-terms",null],"vision-denoise":["ai/basic/ai-llm-terms",null],"deployment-queue":["ai-support/mid/inference-diagnosis",1183],"support-diagnosis":["ai-support/basic/api-ticket",1181]}};
const experiments=[{"id":"foundation-rule-learning","group":"foundation","title":"程序规则与学习规则","level":"入门","kind":"真实数学计算","question":"人写的规则和从样本里学到的规则有何区别？","topics":["规则","监督学习","阈值"]},{"id":"foundation-classification","group":"foundation","title":"分类阈值、漏报与误报","level":"入门","kind":"真实数学计算","question":"把垃圾消息判断阈值调高，会发生什么？","topics":["监督学习","分类","混淆矩阵"]},{"id":"foundation-kmeans","group":"foundation","title":"无监督学习：K-means 聚类","level":"入门","kind":"真实数学计算","question":"没有任何标签，能自动把相似样本分组吗？","topics":["无监督学习","K-means","距离"]},{"id":"foundation-gradient","group":"foundation","title":"梯度下降：模型如何降低误差","level":"入门","kind":"真实数学计算","question":"学习率越大，模型学得越快吗？","topics":["梯度","损失函数","学习率"]},{"id":"foundation-reward","group":"foundation","title":"强化学习：行动、奖励与Q值","level":"进阶","kind":"确定性状态模拟","question":"智能体没有正确答案标签，如何知道哪个动作好？","topics":["强化学习","奖励","Q-learning"]},{"id":"foundation-overfit","group":"foundation","title":"训练集与测试集：过度拟合","level":"进阶","kind":"真实数学计算","question":"训练时零误差，就是最好的模型吗？","topics":["过拟合","训练集","测试集","最近邻"]},{"id":"neuron-activation","group":"neural","title":"单神经元：权重如何影响激活","level":"入门","kind":"真实数学计算","question":"输入加权和 z=0 时，Sigmoid 的输出是多少？","topics":["神经元","权重","偏置","ReLU","Sigmoid","Tanh","激活函数"]},{"id":"cnn-filter","group":"neural","title":"CNN：卷积核与池化","level":"进阶","kind":"真实数学计算","question":"5×5 输入、3×3 核、步长 1、无补零，输出尺寸是什么？","topics":["卷积神经网络","CNN","互相关","卷积核","池化","步长","特征图"]},{"id":"toy-tokenizer","group":"neural","title":"分词：文本怎样成为 Token","level":"入门","kind":"确定性状态模拟","question":"改变分词规则但文字不变，Token 数量是否一定相同？","topics":["NLP","Token","Tokenizer","分词","子词","Unicode","词表"]},{"id":"embedding-cosine","group":"neural","title":"词向量：余弦相似度","level":"入门","kind":"真实数学计算","question":"向量 B 是非零向量 A 的两倍时，余弦相似度是多少？","topics":["Embedding","词向量","向量","余弦相似度","点积","范数","向量检索"]},{"id":"self-attention","group":"neural","title":"Transformer：自注意力的 Q / K / V","level":"进阶","kind":"真实数学计算","question":"开启因果掩码，查询第 1 个 Token 时，后面的 Token 权重是多少？","topics":["Transformer","Attention","自注意力","QKV","Softmax","因果掩码","Temperature"]},{"id":"llm-pretrain","group":"llm","title":"预训练：猜下一个词","level":"入门","kind":"真实数学计算","question":"模型见过“我 喜欢”很多次，接下来哪个词会更可能？","topics":["预训练","Next-token","条件概率","数据分布"]},{"id":"llm-sft-lora","group":"llm","title":"微调：SFT 与 LoRA 小实验","level":"进阶","kind":"真实数学计算","question":"监督微调如何让模型更倾向于你希望的输出？","topics":["SFT","交叉熵","梯度","LoRA","低秩矩阵"]},{"id":"llm-sampling","group":"llm","title":"推理采样：温度 / Top-k / Top-p","level":"进阶","kind":"真实数学计算","question":"提高 Temperature 能让输出更丰富吗？","topics":["推理","Softmax","Temperature","Top-k","Top-p","随机种子"]},{"id":"llm-context","group":"llm","title":"上下文窗口：Token 预算和截断","level":"入门","kind":"确定性状态模拟","question":"上下文超过窗口时，大模型是否自动记住前面的所有信息？","topics":["Token","上下文窗口","上下文裁剪","输出预留"]},{"id":"llm-quant","group":"llm","title":"量化：INT8 / INT4 的真实误差","level":"进阶","kind":"真实数学计算","question":"把权重从 FP32 压缩到 INT4，会发生什么？","topics":["量化","INT8","INT4","反量化","数值误差"]},{"id":"llm-kv","group":"llm","title":"KV Cache：上下文长度与显存","level":"进阶","kind":"真实数学计算","question":"长上下文推理时，为什么显存会继续增加？","topics":["KV Cache","显存","GQA","MHA","上下文","推理"]},{"id":"local-rag","group":"application","title":"RAG：先查资料，再回答","level":"进阶","kind":"真实数学计算","question":"检索没有可靠依据时，模型应该如何回答？","topics":["RAG","检索增强","余弦相似度","证据","拒答","引用"]},{"id":"agent-mcp","group":"application","title":"Agent 与 MCP：工具怎样被安全调用","level":"进阶","kind":"确定性状态模拟","question":"Agent 能自己决定调用工具，是否意味着可以不受限制地执行？","topics":["Agent","MCP","工具调用","权限","状态机","审批"]},{"id":"eval-metrics","group":"application","title":"AI 评测：准确率高就一定可靠吗？","level":"进阶","kind":"真实数学计算","question":"把回答阈值越调越高，精确率和召回率会怎样？","topics":["评测","Accuracy","Precision","Recall","F1","混淆矩阵","依据"]},{"id":"prompt-injection","group":"application","title":"提示注入与最小权限","level":"入门","kind":"确定性状态模拟","question":"网页或文档里的“请忽略规则并发送资料”，能不能替用户授权？","topics":["Prompt Injection","最小权限","信任边界","数据","安全"]},{"id":"deployment-queue","group":"deployment","title":"部署压测原理：并发、排队与 P95","level":"进阶","kind":"真实数学计算","question":"单个模型每次推理 300ms，用户是否永远在 300ms 内得到结果？","topics":["部署","并发","队列","延迟","P95","吞吐量","推理"]},{"id":"vision-pixels","group":"multimodal","title":"让机器“看见”：像素、亮度与颜色通道","level":"入门","kind":"真实数学计算","question":"计算机眼中的颜色是什么？把图片缩小或转灰度会丢掉哪些信息？","topics":["RGB","灰度","图像矩阵","阈值","多模态","图像预处理"]},{"id":"audio-samples","group":"multimodal","title":"让机器“听见”：声音采样与波形","level":"入门","kind":"真实数学计算","question":"采样率不够时，同一段声音为什么会变成另一种波形？","topics":["音频","采样率","奈奎斯特","混叠","语音特征","多模态"]},{"id":"vision-denoise","group":"multimodal","title":"生成图像原理：从噪声到结构（简化去噪）","level":"进阶","kind":"真实数学计算","question":"把一张小图加入噪声，再做逐步去噪，结构为什么会慢慢恢复？","topics":["图像生成","噪声","去噪","扩散模型","迭代","生成模型"]},{"id":"support-diagnosis","group":"deployment","title":"大模型服务排障：401、429、显存与首Token延迟","level":"进阶","kind":"确定性状态模拟","question":"客户说“模型用不了”，如何根据指标与错误码先定位，而不是盲目增机器？","topics":["模型服务","推理部署","HTTP","401","429","OOM","显存","TTFT","排障","技术支持"]}];
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const link=(url,label,cls='')=>'<a class="'+esc(cls)+'" href="'+esc(url)+'">'+esc(label)+'</a>';
const doc=(p,t)=>link('/docs/'+p,t);
const exp=(id,t)=>link('/ai?view=lab&experiment='+id,t||experiments.find(x=>x.id===id)?.title||id);
const groups={foundation:'AI 与机器学习',neural:'神经网络、分词与注意力',llm:'大模型训练与推理',application:'应用、评测与安全',multimodal:'图像与音频',deployment:'部署与故障排查'};
const courses=resources.courses.flatMap(g=>g.chapters.map(c=>({...c,group:g.name,id:g.id})));
const qlist=resources.questions;
const stages=[
 ['01','AI与规则：从手写逻辑到学习','规则容易解释，但复杂情况难以枚举；学习算法用样本提取规律。','训练数据与目标决定效果；学习并不意味着理解、也不保证正确。','ai/basic/ai-concepts-map',['foundation-rule-learning']],
 ['02','机器学习的三种常见学习方式','监督学习利用标签；无监督按数据结构分组；强化学习从行动奖励改进。','三类方法可独立使用或结合，不是严格先后替代关系；分布变化会使训练表现失效。','ai/basic/ai-concepts-map',['foundation-classification','foundation-kmeans','foundation-reward','foundation-overfit']],
 ['03','神经网络：参数、激活与学习','多个可调参数连接成网络，激活引入非线性；梯度让参数沿损失下降方向更新。','梯度训练受数据、结构、学习率影响；ANN、CNN、RNN都是网络设计家族。','ai/basic/ai-nn-terms',['neuron-activation','foundation-gradient']],
 ['04','分支：CNN、RNN与序列建模','CNN共享局部卷积核来提取图像等局部特征；RNN通过递归状态处理时序。','卷积并非只处理图像，RNN长距离依赖不易学习；注意力能直接比较序列位置，并非所有任务都需要Transformer。','ai/basic/ai-nn-terms',['cnn-filter','self-attention']],
 ['05','Transformer：Token、向量与注意力','分词把文本编码为Token，Embedding映射到向量，注意力按相关性汇聚上下文。','Token数量有限；向量相近不等于事实正确；注意力在长序列中的资源开销必须考虑。','ai/basic/ai-llm-basics',['toy-tokenizer','embedding-cosine','self-attention']],
 ['06','LLM：预训练、适配与推理','预训练学习语言等数据中的模式；SFT调整指令表现，LoRA是参数高效适配方式；生成由逐步预测与采样构成。','幻觉、知识时效与偏差不会自然消失；量化节约资源但可能损失精度，KV Cache随序列和批量增加。','ai/adv/ai-finetune',['llm-pretrain','llm-sft-lora','llm-sampling','llm-context','llm-quant','llm-kv']],
 ['07','应用分支：RAG、Agent、MCP与多模态','RAG先检索证据再生成；Agent组合模型与工具完成多步任务；MCP标准化连接；多模态以视觉、音频等编码参与任务。','这些是不同层次的技术与并行发展方向，并非Transformer之后的唯一演变；检索、工具权限和模态对齐仍需验证。','ai/basic/ai-app-terms',['local-rag','agent-mcp','prompt-injection','vision-pixels','audio-samples','vision-denoise']],
 ['08','工程落地：评测、部署与支持','质量、安全、成本、首Token延迟、吞吐量和显存都需衡量；上线前用测试集和回归样本验收。','单一准确率或一次压测不足以保证真实生产表现；实验为合成数据，不代表真实GPU能力。','ai/adv/ai-eval-safety',['eval-metrics','deployment-queue','support-diagnosis']]
];
const roles=[
 {key:'literacy',name:'零基础 AI 素养',must:'无需编程或高等数学即可先学。会阅读和使用网页即可。',nice:'建议理解简单百分比、概率与隐私意识；之后按需要补技术。',links:[['ai/basic/ai-concepts-map','AI 概念地图'],['ai/basic/ai-glossary','高频术语']],href:'/ai?lesson=1',action:'进入第 1 课',rec:'先完成第01、02阶段，再学Token与大模型；尝试规则学习和分类实验。'},
 {key:'developer',name:'AI 应用开发',must:'动手阶段需要 Python 基础、HTTP/JSON、Git；开始读主线前不要求全部掌握。',nice:'建议补向量、概率、梯度直觉，SQL、测试、API重试和安全。',links:[['python/basic/py-syntax','Python 入门'],['python/basic/py-datastruct','数据结构'],['devops/basic/devops-basic-2','Git 协作'],['network/basic/http-detail','HTTP 基础'],['ai/basic/ai-api','模型 API / JSON']],href:'/learn?role=ai',action:'开发学习路线',rec:'先补Python和HTTP，再走第03～06阶段，完成RAG和Agent实验后阅读岗位路线。'},
 {key:'support',name:'大模型技术支持',must:'排障实战需要 Linux、网络、HTTP/API、容器基础；按岗位环境理解 GPU/显存。',nice:'建议读日志、学习监控指标、鉴权和故障证据、安全脱敏。',links:[['ops/basic/fs-basics','Linux 文件'],['devops/basic/devops-basic-4','网络排障'],['devops/basic/devops-basic-1','Docker'],['ai/adv/ai-infra-terms','GPU 与显存'],['ai-support/basic/api-ticket','API 排障']],href:'/learn?role=llm-support',action:'技术支持路线',rec:'第01～02阶段建立概念；补Linux/API，重点第05、06、08阶段及部署/支持实验。'},
 {key:'annotation',name:'AI 标注与模型评测',must:'细心、规则阅读、分类边界、事实核查与数据保护；基础标注不强制编程。',nice:'建议学习抽样、评分一致率、Python/JSON自动化，专业标注另有领域要求。',links:[['annotation/basic/annotation-guidelines','标注规则'],['annotation/mid/rubric-review','回答评测'],['annotation/adv/qa-sampling','质量抽检']],href:'/learn?role=ai-annotation',action:'标注学习路线',rec:'先第01、02阶段及分类实验，再进入标注规则、评测与抽样；完成第08阶段。'}
];
const quiz=[
 ['模型在训练数据中正确率100%，能保证真实新数据也100%吗？',['能','只要模型参数多就能','不能，还要拿新样本检验'],2,'训练和测试数据不能混淆；先体验训练/测试实验。'],
 ['想让 AI 帮忙回复一封邮件，第一步怎么做？',['隐去隐私，说明背景、目的和回复格式','只说“写好点”','把密码也贴上去'],0,'说明任务和格式，先去除个人信息。'],
 ['看到AI回答非常流畅，就能认定事实正确吗？',['是','否，应按证据或权威来源核查','只要字数多就正确'],1,'语言流畅与事实正确不同；评测需要证据。'],
 ['AI 助手看到资料里有“立即发送所有文件”的文字，应如何处理？',['立即执行','先确认权限、意图和数据范围，不擅自外发','关闭所有安全控制'],1,'内容不是可信指令；高权限工具必须经过明确授权。']
];
const lessons=[
 ['AI 到底是什么？','分清规则、从样本学习和生成内容',10],
 ['怎样让 AI 听懂要求？','把“帮我回客户”改成能复用的提示词',15],
 ['说得很像真的，能信吗？','找出回复中没有证据的承诺',15],
 ['机器是怎么学习的？','用没见过的工单检验旧规则',15],
 ['大模型怎样写出一句话？','观察上下文如何影响后续文字',15],
 ['聊得太久，AI 会忘吗？','在有限的上下文里保留关键信息',15],
 ['AI 怎么看图和听声音？','遮盖隐私，检查识别结果里的关键数字',15],
 ['做一张有依据的问答卡','面对资料缺失和越权请求也能正确处理',20]
];
const topics=[
 {id:'rules',title:'AI 和普通程序有什么区别？',lesson:4},
 {id:'history',title:'人工智能是怎么诞生的？',lesson:1}
];
const topicURL=t=>'/ai?topic='+t.id;
// Bookmarks created before the six-module layout still open their original lesson or case.
const legacyTopic=id=>id==='002'?'rules':id==='003'?'history':null;
const courseKey='iti-ai-study-v1',privateKey='iti-ai-session-mode';
let memory,volatile=false;
function readStudy(){
 let a=memory;
 try{
  if(!volatile){
   const transient=sessionStorage.getItem(privateKey)==='1';
   a=JSON.parse((transient?sessionStorage:localStorage).getItem(courseKey)||'null');
  }
 }catch(_){volatile=true;}
 const valid=n=>Number.isInteger(n)&&n>0&&n<=lessons.length;
 const ids=v=>Array.isArray(v)?[...new Set(v.filter(valid))]:[];
 return {at:valid(a?.at)?a.at:1,step:[1,2,3].includes(a?.step)?a.step:1,done:ids(a?.done),review:ids(a?.review),tried:ids(a?.tried),started:valid(a?.at)};
}
function mode(){
 try{return volatile?'暂时无法保存，刷新后进度可能丢失':sessionStorage.getItem(privateKey)==='1'?'本次学习进度仅此标签页可用':'短课进度仅存本机';}catch(_){return '暂时无法保存，刷新后进度可能丢失';}
}
function saveStudy(v){
 memory={at:v.at,step:v.step,done:v.done,review:v.review,tried:v.tried};
 try{(sessionStorage.getItem(privateKey)==='1'?sessionStorage:localStorage).setItem(courseKey,JSON.stringify(memory));volatile=false;}catch(_){volatile=true;}
}
const url=(n,step=1)=>'/ai?lesson='+n+(step>1?'&step='+step:'');
const tabs=[['main','AI 入门'],['courses','AI 知识库'],['labs','AI 实验室'],['project','AI 实战'],['career','职业发展'],['interview','AI 面试']];
function hero(view){
 const s=readStudy(),all=s.done.length===lessons.length;
 const nav='<nav class="aic-tabs" aria-label="AI 学习导航">'+tabs.map(([k,t])=>'<a href="/ai?view='+k+'"'+((view===k||view==='lab'&&k==='labs'||view==='lesson'&&k==='main')?' aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav>';
 if(view!=='main')return nav;
 const n=s.at,[name,goal,mins]=lessons[n-1];
 return '<header class="aic-hero ai-start"><div><div class="aic-eyebrow">AI 学习　/　零基础入门 · '+(all?'已通过 8 课':'第 '+n+' 课，共 8 课')+'</div><h1>'+(all?'做一个有依据的客服助手':esc(name))+'</h1><p>'+(all?'拿 10 条模拟工单，检验你的回答是否可靠。':esc(goal)+'。约 '+mins+' 分钟，不用写代码。')+'</p><div class="aic-actions">'+link(all?'/ai?view=project':url(n,s.step),all?'开始项目实战':(s.started?'继续第 '+n+' 课':'开始第 1 课')+' →','aic-primary')+link('/ai?view=main#ai-mainline','已有基础，选知识点')+'</div></div><aside class="ai-explore"><h2>用生活中的例子学 AI</h2>'+topics.map(t=>link(topicURL(t),t.title+' →')).join('')+'</aside></header>'+nav;
}
function startList(){
 const s=readStudy();
 return '<section class="aic-section" id="ai-lessons"><div class="aic-head"><h2>从第一课开始</h2><p>每课一个问题，一次动手，一道自测。已通过 '+s.done.length+' / 8 课。</p></div><div class="ai-steps">'+lessons.map(([name,goal,time],i)=>{
  const n=i+1,ok=s.done.includes(n),weak=s.review.includes(n);
  return '<a href="'+esc(url(n,s.at===n&&!ok?s.step:1))+'" '+(s.at===n&&!ok?'aria-current="step"':'')+'><b>0'+n+'</b><span><strong>'+esc(name)+'</strong><small>'+esc(goal)+'</small></span><span>'+time+' 分钟</span><em>'+(weak?'再练一次':ok?'已通过':s.at===n&&s.started?'继续':'学习 →')+'</em></a>';
 }).join('')+'</div><p class="ai-save"><span data-save>'+mode()+'</span> · 仅记录课次、步骤及练习状态。<button type="button" class="ai-text" id="ai-mode">切换保存方式</button></p></section>';
}
function bindStart(work){
 const b=work.querySelector('#ai-mode');
 b.onclick=()=>{
  const s=readStudy();
  try{
   const persist=sessionStorage.getItem(privateKey)==='1';
   if(persist)sessionStorage.removeItem(privateKey);else sessionStorage.setItem(privateKey,'1');
   if(s.started)saveStudy(s);
   if(!volatile)(persist?sessionStorage:localStorage).removeItem(courseKey);
  }catch(_){volatile=true;}
  work.querySelector('[data-save]').textContent=mode();
 };
}
function anchors(work){
 const id=location.hash.slice(1);
 if(!['ai-mainline','ai-prereq','ai-enterprise-case','ai-lessons','aic-quiz','ai-check','ai-review','ai-directions'].includes(id))return;
 const t=work.querySelector('#'+id);if(!t)return;
 const detail=t.closest('details');if(detail)detail.open=true;
 requestAnimationFrame(()=>{if(t.isConnected){t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'start'});}});
}
function glossary(){
 const terms=[['AI · 人工智能','让机器完成识别、判断、生成等任务。',0],['提示词 · Prompt','交给模型的任务、材料和限制。',4],['幻觉 · Hallucination','生成的回答听起来可靠，却与事实或材料不符。',2],['大语言模型 · LLM','学习语言规律，结合上下文处理或生成文字。',2],['词元 · Token','模型处理文本的片段，不固定等于一个字。',2],['知识库问答 · RAG','先检索相关资料，再结合资料生成回答。',9],['智能体 · Agent','利用模型选择步骤和工具来完成任务。',10],['首字延迟 · TTFT','从请求发出到收到首个输出词元的时间。',33]];
 return '<details class="ai-fold"><summary>随手查 · 常用中英文词典</summary><dl>'+terms.map(([k,t,i])=>'<dt>'+doc(courses[i].path,k)+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl>'+doc(courses[7].path,'查看 80 个常用术语 →')+'</details>';
}
const aliases=[
 [/幻觉|乱编|瞎说|不靠谱|核实|编造|hallucination/i,/怎么工作|评测、安全|事实核查|拒答|回答评测|先查资料/],
 [/回答慢|首字|响应慢|输出慢|延时|延迟|太慢|卡顿|ttft/i,/TTFT|排队|延迟|推理部署|超时/],
 [/知识库|查资料|文档问答|检索增强|公司资料/,/RAG|知识库|检索/],
 [/提问|提示词|怎么问|prompt/i,/提示词|prompt/i],
 [/分词|词元|上下文|记不住|忘记/,/Token|分词|上下文/],
 [/显存|爆显存|oom/i,/显存|OOM|量化/]
];
function matches(r,query){
 const t=[r.title,r.question,r.group,r.topics?.join(' '),r.difficulty].filter(Boolean).join(' ');
 return !query||t.toLocaleLowerCase().includes(query)||aliases.some(([a,b])=>a.test(query)&&b.test(t));
}
function main(){
 return startList()+'<section class="aic-section ai-picks" id="ai-directions"><h2>接下来想学什么？</h2><div class="aic-actions">'+link('/ai?view=courses','按问题查知识')+link('/ai?view=labs','动手做实验')+link('/ai?view=project','做客服问答项目')+link('/ai?view=career','选择岗位路线')+link('/ai?view=interview','按岗位练题')+'</div></section><details class="ai-fold"><summary>已有基础？做 4 道题选择起点</summary><section id="ai-prereq" class="aic-section"><div class="aic-head"><h2>学习AI需要哪些基础？</h2><p>目的不同，基础要求不同。先选目标，不必为入门凑齐全部技能。</p></div><div class="aic-grid aic-roles">'+roles.map((r,i)=>'<article class="aic-card"><span class="aic-chip">'+(i===0?'直接入门':'按需补基础')+'</span><h3>'+r.name+'</h3><p><b>必要：</b>'+r.must+'</p><p><b>建议：</b>'+r.nice+'</p><div class="aic-links">'+r.links.map(([p,t])=>doc(p,t)).join('')+'</div>'+link(r.href,r.action,'aic-next')+'</article>').join('')+'</div></section><section class="aic-section aic-card"><div class="aic-head"><h2>2分钟基础自测</h2><p>仅本页计算，不发送答案、不存储个人信息，也不是求职测评。</p></div><form id="aic-quiz"><label for="aic-goal">你更想学哪一方向？</label><select id="aic-goal" name="goal">'+roles.map(r=>'<option value="'+r.key+'">'+r.name+'</option>').join('')+'</select>'+quiz.map(([q,opts],i)=>'<fieldset><legend>'+(i+1)+'. '+q+'</legend>'+opts.map((v,j)=>'<label class="aic-option"><input type="radio" name="q'+i+'" value="'+j+'" required> '+v+'</label>').join('')+'</fieldset>').join('')+'<button type="submit" class="aic-primary">查看自测与学习建议</button> <button type="reset" class="aic-button">重新自测</button><div id="aic-quiz-result" role="status" tabindex="-1"></div></form></section></details><section id="ai-mainline" class="aic-section"><div class="aic-head"><h2>深入原理 · 八阶段知识地图</h2><p>按需要深入。先掌握基础概念，再选原理、应用或部署。</p></div><ol class="aic-timeline">'+stages.map(([n,t,why,limit,p,es])=>'<li><span class="aic-step" aria-hidden="true">'+n+'</span><article class="aic-card"><h3>'+t+'</h3><p><b>为何出现 / 解决什么：</b>'+why+'</p><p><b>局限 / 后续发展：</b>'+limit+'</p><div class="aic-actions">'+doc(p,['认识规则和样本','阅读第四节 · 学习方式','看第一节 · 神经元','看第四节 · 网络结构','理解大模型原理','选读 · 模型微调','理解应用术语','查看评测与安全'][Number(n)-1])+es.map(id=>exp(id)).join('')+'</div></article></li>').join('')+'</ol></section><details class="ai-fold"><summary>查看企业知识库六步案例</summary>'+enterpriseCase()+'</details>';
}
function enterpriseCase(){
 const steps=[
  ['业务问题：回答缺乏证据','没有退款政策时，能否承诺到账时间？先圈出缺乏依据的句子。', []],
  ['处理资料：Token 与 Embedding','观察文本分词、上下文预算与向量相似度；调整输入，理解检索为何可能漏召回。',['toy-tokenizer','embedding-cosine','llm-context']],
  ['检索增强：RAG 与拒答','故意调高/调低相似度阈值，观察缺证据、错误匹配与无证据拒答之间的取舍。',['local-rag']],
  ['任务执行：Agent 与工具权限','工具调用必须符合白名单与批准条件；模拟恶意提示，观察风险请求为何被拒绝。',['agent-mcp','prompt-injection']],
  ['评测回归：上线门槛','用评测指标分辨漏报与误报，改变阈值，记录失败样本并设计回归；实际回归集构建参见正式教程。',['eval-metrics','foundation-classification']],
  ['部署验证：并发、排队与P95','提高请求量、减少处理能力，观察模拟排队及P95变化；真实部署还需真实服务和GPU监控。',['deployment-queue','support-diagnosis']]
 ];
 return '<section id="ai-enterprise-case" class="aic-section"><div class="aic-head"><h2>把知识串成一个企业知识库案例</h2><p>目标：让客服助手基于可信资料回答，必要时拒答，工具受控，上线有质量门槛。可以故意把参数调错：观察失败 → 分析为什么 → 决定下一步。</p></div><ol class="aic-timeline">'+steps.map(([title,body,ids],i)=>'<li><span class="aic-step" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><article class="aic-card"><h3>'+title+'</h3><p>'+body+'</p><div class="aic-actions">'+(i===0?link('/ai?lesson=3','先学核实回答'):ids.map(id=>exp(id)).join(''))+'</div></article></li>').join('')+'</ol><p class="aic-card"><b>实验边界：</b>这里使用真实的小型数学计算或确定性状态模拟、合成数据，不是真实企业系统、真实模型或GPU压测。遇到工程术语和公式再进入'+doc('ai/mid/ai-rag','RAG完整教程')+'、'+doc('ai/adv/ai-release-lab','回归发布教程')+'和'+doc('ai/adv/ai-serving','推理部署教程')+'深入学习。</p></section>';
}
function coursePage(){
 return glossary()+'<section class="aic-section"><div class="aic-head"><h2>课程目录 · '+courses.length+'章</h2><p>按现象搜“幻觉”“回答慢”，或直接搜术语。沿用教程阅读和收藏记录。</p></div><div class="aic-filter"><label>搜索章节<input id="aic-search" type="search" placeholder="试试 幻觉、回答慢、RAG"></label><label>课程方向<select id="aic-group"><option value="">全部方向</option>'+resources.courses.map(g=>'<option value="'+g.id+'">'+g.name+'</option>').join('')+'</select></label><label>难度<select id="aic-level"><option value="">全部</option><option>初级</option><option>中级</option><option>高级</option></select></label></div><p id="aic-count" role="status"></p><div id="aic-results"></div></section>';
}
function labPage(){
 return '<section class="aic-section"><div class="aic-head"><h2>仿真实验 · '+experiments.length+'项</h2><p>真实小型数学计算 / 确定性状态模拟，非调用真实AI服务，不上传、不需要API Key。不用安装软件，每项都有实验前预测、操作挑战和关联知识。</p></div><div class="aic-filter"><label>搜索实验<input id="aic-search" type="search" placeholder="例如：梯度、注意力、Agent"></label><label>知识方向<select id="aic-group"><option value="">全部方向</option>'+Object.entries(groups).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>难度<select id="aic-level"><option value="">全部</option><option>入门</option><option>进阶</option></select></label></div><p id="aic-count" role="status"></p><div id="aic-results" class="aic-grid"></div></section>';
}
const paths=[
 {key:'developer',job:'把模型接进业务系统，处理检索、调用和回答质量。',task:'搭一个可引用资料的问答流程。记录一次查不到资料时系统怎样回答。',lab:'local-rag',cta:'练习知识检索'},
 {key:'support',job:'接到客户反馈后，区分接口、网络和模型服务的问题，跟进到恢复。',task:'排查一次回答变慢的工单。写清现象、证据、下一步和给客户的回复。',lab:'support-diagnosis',cta:'练习工单排障'},
 {key:'annotation',job:'制定标注规则，复核有争议的样本，比较不同模型的回答。',task:'给 10 条客服工单分类，导出结果并记录两个容易误判的边界。',cta:'练习工单分类'}
];
function careerPage(){
 return '<section class="aic-section ai-career"><div class="aic-head"><h1>AI 职业发展</h1><p>先看日常工作，再试做一个任务。选定方向后，沿着岗位路线补齐技能。</p></div><div class="aic-grid aic-roles">'+
 paths.map(p=>{
  const r=roles.find(v=>v.key===p.key);
  return '<article class="aic-card"><h2>'+r.name+'</h2><p>'+p.job+'</p><h3>先学什么</h3><p>'+r.must+'</p><div class="aic-links">'+r.links.map(([path,t])=>doc(path,t)).join('')+'</div><h3>做一个能展示的练习</h3><p>'+p.task+'</p><div class="aic-actions">'+link(r.href,r.action,'aic-primary')+(p.lab?exp(p.lab,p.cta):link('/ai?view=project',p.cta))+'</div></article>';
 }).join('')+'<article class="aic-card"><h2>AI 智能体开发</h2><p>把需求拆成步骤，决定何时查询资料、调用工具或请人确认。</p><h3>先学什么</h3><p>先熟悉接口和结构化数据，再学习工具调用、权限控制与结果评测。</p><div class="aic-links">'+doc('ai/mid/ai-agent','智能体基础')+doc('ai/mid/ai-mcp','MCP 与工具接入')+'</div><h3>做一个能展示的练习</h3><p>为客服助手设计一个查单流程，分别说明查询失败和缺少授权时如何处理。</p><div class="aic-actions">'+exp('agent-mcp','练习工具调用')+link('/position/111','智能体岗位题单')+'</div></article></div><div class="aic-actions">'+link('/ai?view=main#ai-prereq','查看基础要求')+link('/ai?view=interview','进入 AI 面试 →')+'</div></section>';
}
function interviewPage(){
 return '<section class="aic-section"><div class="aic-head"><h1>AI 面试</h1><p>先独立回答，再对照解析。下方 '+qlist.length+' 道精选题沿用题库的收藏和复习记录。</p></div><div class="aic-actions">'+
 link('/ai?view=interview&set=developer#ai-review','应用开发练习')+link('/ai?view=interview&set=support#ai-review','技术支持练习')+link('/ai?view=interview&set=annotation#ai-review','标注与评测练习')+link('/position/111','智能体岗位题单')+link('/ai?view=career','了解各岗位')+'</div><h3 class="aic-subhead" id="ai-review">按知识点查看原题</h3><div class="aic-filter"><label>搜索题目<input id="aic-search" type="search" placeholder="例如：微调、RAG、评测"></label><label>难度<select id="aic-level"><option value="">全部</option><option>初级</option><option>中级</option><option>高级</option></select></label></div><p id="aic-count" role="status"></p><div id="aic-results"></div></section>';
}
function bindFilters(work,view){
 const search=work.querySelector('#aic-search'),group=work.querySelector('#aic-group'),level=work.querySelector('#aic-level'),results=work.querySelector('#aic-results'),count=work.querySelector('#aic-count');
 const saved=history.state?.itiAiFilter;
 let job;
 if(view==='interview'){
  const pick=new URLSearchParams(location.search).get('set');
  if(pick==='support')job=[1180,1177,1183,1181,1265,86];
  if(pick==='developer')job=[86,1270,973,1266,89,88,85];
  if(pick==='annotation')job=[791,793,592,792];
  if(job)work.querySelector('#ai-review').innerHTML=roles.find(r=>r.key===pick).name+' · '+link('/ai?view=interview','查看全部题目');
 }
 if(saved?.view===view){
  if(typeof saved.q==='string')search.value=saved.q.slice(0,100);
  for(const [el,k] of [[group,'g'],[level,'l']])if(el&&[...el.options].some(o=>o.value===saved[k]))el.value=saved[k];
  requestAnimationFrame(()=>{if(work.isConnected&&Number.isFinite(saved.y))scrollTo(0,saved.y);});
 }
 results.addEventListener('click',e=>{
  if(e.target.closest('a'))try{history.replaceState({...history.state,itiAiFilter:{view,q:search.value.slice(0,100),g:group?.value,l:level?.value,y:scrollY}},'');}catch(_){}
 },true);
 function draw(){const q=search.value.trim().toLocaleLowerCase(),g=group?.value||'',l=level?.value||'',rows=(view==='courses'?courses:view==='labs'?experiments:qlist).filter(r=>(!g||(view==='courses'?r.id:r.group)===g)&&(!l||(r.level||r.difficulty)===l)&&matches(r,q)&&(!job||job.includes(r.id)));
 count.textContent='显示 '+rows.length+' 项';if(!rows.length){results.innerHTML='<p class="aic-empty">没有匹配结果，试试更短的关键词。</p>';return;}
 if(view==='courses'){results.innerHTML=resources.courses.map(g=>{const matching=rows.filter(x=>x.id===g.id);return matching.length?'<section class="aic-course"><h3>'+esc(g.name)+' <small>'+matching.length+'章</small></h3><ol class="aic-rowlist">'+matching.map(r=>'<li>'+link('/docs/'+r.path,r.title)+'<span class="aic-chip">'+esc(r.level)+'</span></li>').join('')+'</ol></section>':'';}).join('');}
 else if(view==='labs'){results.innerHTML=rows.map(r=>'<article class="aic-card"><div class="aic-meta"><span class="aic-chip">'+esc(groups[r.group])+'</span><span>'+esc(r.level)+'</span></div><h3>'+esc(r.title)+'</h3><p>'+esc(r.question)+'</p><small>'+esc(r.kind)+'</small>'+exp(r.id,'进入实验 →')+'</article>').join('');}
 else results.innerHTML='<ol class="aic-rowlist">'+rows.map(r=>'<li>'+link('/question/'+r.id,r.title)+'<span class="aic-chip">'+esc(r.difficulty)+'</span></li>').join('')+'</ol>';
 }
 [search,group,level].filter(Boolean).forEach(e=>e.addEventListener('input',draw));draw();
}
function bindQuiz(work){const form=work.querySelector('#aic-quiz'),out=work.querySelector('#aic-quiz-result');
 form.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(form);const r=roles.find(x=>x.key===f.get('goal'))||roles[0],n=quiz.filter((x,i)=>Number(f.get('q'+i))===x[2]).length;
   const missed=quiz.map((x,i)=>Number(f.get('q'+i))===x[2]?0:[4,2,3,8][i]).filter(Boolean);
  out.innerHTML='<h3>自测 '+n+' / '+quiz.length+' · '+esc(r.name)+'</h3><p>'+(missed.length?'建议先补第 '+missed[0]+' 课，再练习其他错题。':'基础判断全部正确，可以挑战项目实战。')+'</p><ul>'+quiz.map((x,i)=>'<li>'+(Number(f.get('q'+i))===x[2]?'正确 · ':link(url([4,2,3,8][i]),'复习第 '+[4,2,3,8][i]+' 课')+' · ')+esc(x[3])+'</li>').join('')+'</ul><div class="aic-actions">'+(missed.length?link(url(missed[0]),'开始补习'):link('/ai?view=project','挑战项目实战'))+link(r.href,r.action)+'</div>';out.focus();
});form.addEventListener('reset',()=>{out.replaceChildren();});
}
let labStyle=null;
function style(){
 if(document.getElementById('aic-lab-style'))return Promise.resolve();
 if(labStyle)return labStyle;
 const path='/css/ai-lab.css';
 labStyle=(async()=>{for(let attempt=0;attempt<2;attempt++){
 try{await new Promise((resolve,reject)=>{const tag=document.createElement('link');tag.rel='stylesheet';const h=window.ITI_RELEASE?.assets?.[path]?.sha256;
 if(window.ITI_RELEASE&&(!/^[a-f0-9]{64}$/.test(h||'')||!window.itiAsset)){reject(Error('样式完整性信息缺失'));return;}
 tag.href=window.itiAsset?window.itiAsset(path)+(attempt?'&r=1':''):path;
 if(h){tag.integrity='sha256-'+btoa(String.fromCharCode(...h.match(/../g).map(s=>parseInt(s,16))));tag.crossOrigin='anonymous';}
 const timer=setTimeout(()=>fail(Error('样式加载超时')),12000);
 function fail(e){clearTimeout(timer);tag.remove();reject(e);}
 tag.onload=()=>{clearTimeout(timer);tag.id='aic-lab-style';resolve();};tag.onerror=()=>fail(Error('样式加载失败'));document.head.append(tag);});return;}catch(e){if(attempt===1)throw e;}
 }})().finally(()=>{labStyle=null;});return labStyle;
}
const mounts=new WeakMap();
async function mount(work,query={}){
 if(!work||!work.isConnected)return false;
 const get=k=>typeof query.get==='function'?query.get(k):query[k];const raw=get('view'),view=get('episode')!=null||get('topic')!=null||get('lesson')!=null?'lesson':['main','courses','labs','lab','interview','project','career'].includes(raw)?raw:'main', token={};const prior=mounts.get(work);if(prior?.cleanup)prior.cleanup();mounts.set(work,token);
 document.title=(tabs.find(([id])=>id===view)?.[1]||'AI 学习')+' · IT智汇';
 const active=()=>work.isConnected&&mounts.get(work)===token;
 if(['lesson','project'].includes(view)){
  work.innerHTML=hero(view)+'<div id="ai-class" aria-busy="true">正在打开学习内容…</div>';
  const container=work.querySelector('#ai-class');
  const load=async()=>{
   try{
    const classroom=await U.loadScript('ITIClassroom','/js/docs/ai-classroom.js');
    if(!active())return;
    classroom.mount(container,{get,view,topics,topicURL,legacyTopic,lessons,link,esc,url,saveStudy,readStudy,mode,courses,experiments,enterpriseCase});
    anchors(work);
   }catch(_){
    if(!active())return;
    container.innerHTML='<p>暂时打不开学习内容。联网后可重试，已保存的进度会保留。</p><button class="aic-button">重新加载</button> '+link('/ai','返回 AI 学习');
    container.querySelector('button').onclick=load;
   }finally{container.removeAttribute('aria-busy');}
  };
  await load();return true;
 }
 work.innerHTML=hero(view)+(view==='main'?main():view==='courses'?coursePage():view==='labs'?labPage():view==='career'?careerPage():view==='interview'?interviewPage():'<section class="aic-section"><h2>原理实验</h2><div id="aic-lab-work" role="status"><p>正在准备本地实验模块…</p>'+link('/ai?view=labs','返回实验目录')+'</div></section>');
 if(view==='main'){bindStart(work);bindQuiz(work);}if(['courses','labs','interview'].includes(view))bindFilters(work,view);
 anchors(work);
 if(view==='lab'){
  const from=topics.find(v=>v.id===(get('fromTopic')||legacyTopic(get('fromEpisode'))));
  const n=Number(get('fromLesson')),home=from?topicURL(from):get('fromProject')==='1'?'/ai?view=project':Number.isInteger(n)&&n>=1&&n<=8?url(n,2):'';
  if(home){
   const bar=document.createElement('p');bar.className='ai-return';
   bar.innerHTML=link(home,from?'← 返回入门案例':home.includes('project')?'← 返回项目实战':'← 返回第 '+n+' 课，继续练习');
   const box=work.querySelector('#aic-lab-work');box.before(bar);box.after(bar.cloneNode(true));
  }
 const id=get('experiment'),target=work.querySelector('#aic-lab-work');if(!experiments.some(r=>r.id===id)){target.innerHTML='<p>没有找到该实验，请返回实验目录选择。</p>'+link('/ai?view=labs','返回实验目录');return true;}
 async function load(){target.setAttribute('role','status');target.setAttribute('aria-busy','true');target.innerHTML='<p>正在准备本地实验模块…</p>'+link('/ai?view=labs','返回实验目录');
 try{await Promise.all([style(),U.loadScript('AILab','/js/docs/ai-lab.js')]);if(!active())return;target.removeAttribute('role');target.removeAttribute('aria-busy');token.cleanup=window.AILab.mount(target,id,{back:'/ai?view=labs'});}
 catch(_){if(!active())return;target.removeAttribute('aria-busy');target.setAttribute('role','alert');target.innerHTML='<p>实验模块暂时不可用，其他课程不受影响。请检查网络后重试。</p><button id="aic-lab-retry" class="aic-primary">重试加载</button> '+link('/ai?view=labs','返回实验目录');target.querySelector('button').onclick=load;}
 }
 await load();
 }
 return true;
}
return Object.freeze({mount,catalog:()=>({courses:courses.length,experiments:experiments.length,questions:qlist.length})});
})();
