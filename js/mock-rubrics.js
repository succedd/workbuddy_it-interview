/* 原创专属考点；规则关键词只是复盘提示。 */
window.InterviewRubrics = {
  "1": {
    "criteria": [
      {
        "label": "基本类型值比较与转换",
        "any": [
          "数值提升",
          "基本类型",
          "拆箱"
        ]
      },
      {
        "label": "引用比较对象身份而不是内容",
        "any": [
          "同一个对象",
          "同一对象",
          "对象身份",
          "引用相等"
        ]
      },
      {
        "label": "equals 默认与重写",
        "any": [
          "逻辑相等",
          "Object",
          "重写"
        ]
      },
      {
        "label": "处理 null",
        "any": [
          "Objects.equals",
          "null",
          "空指针"
        ]
      },
      {
        "label": "hashCode 合同",
        "any": [
          "hashCode",
          "哈希"
        ]
      }
    ],
    "followup": {
      "prompt": "两个业务 ID 相同但不同对象进入 HashSet，为什么可能出现重复？",
      "reference": "若只重写 equals 没有重写 hashCode，对象可能被分配到不同哈希桶；集合不保证对所有桶逐个比较。让 equals 与 hashCode 基于相同的稳定业务键并测试一致性。",
      "criteria": [
        {
          "label": "hashCode 与 equals 一致",
          "any": [
            "hashCode",
            "哈希桶"
          ]
        },
        {
          "label": "稳定业务键/单元测试",
          "any": [
            "稳定",
            "业务键",
            "单测"
          ]
        }
      ]
    }
  },
  "5": {
    "criteria": [
      {
        "label": "JMM可见性与hb",
        "any": [
          "happens-before",
          "可见",
          "同一字段"
        ]
      },
      {
        "label": "复合操作非原子",
        "any": [
          "i++",
          "丢更新",
          "组合"
        ]
      },
      {
        "label": "适用与不变量",
        "any": [
          "AtomicInteger",
          "同步",
          "发布"
        ]
      }
    ],
    "followup": {
      "prompt": "volatile List&lt;String&gt; list 中的元素并发增删会自动线程安全吗？",
      "reference": "不会。volatile 保证引用本身的同步可见性，不为 List 的复合修改提供互斥；需选择线程安全集合或同步策略。",
      "criteria": [
        {
          "label": "引用与对象差别",
          "any": [
            "引用",
            "复合修改"
          ]
        },
        {
          "label": "并发机制",
          "any": [
            "互斥",
            "线程安全集合",
            "同步"
          ]
        }
      ]
    }
  },
  "12": {
    "criteria": [
      {
        "label": "传统CPython限制",
        "any": [
          "CPython",
          "解释器锁",
          "GIL"
        ]
      },
      {
        "label": "I/O与CPU区别",
        "any": [
          "CPU",
          "I/O"
        ]
      },
      {
        "label": "free-threaded构建",
        "any": [
          "free-threaded",
          "3.13"
        ]
      },
      {
        "label": "并发仍需保护",
        "any": [
          "线程安全",
          "业务复合操作",
          "协调"
        ]
      }
    ],
    "followup": {
      "prompt": "启用了 free-threaded CPython 后，多线程修改共享字典的“检查再写入”一定原子吗？",
      "reference": "不一定。移除GIL不代表业务复合操作原子，需采用锁、队列或明确定义的并发策略；检查扩展兼容及运行配置。",
      "criteria": [
        {
          "label": "复合操作非原子",
          "any": [
            "复合",
            "不一定",
            "非原子"
          ]
        },
        {
          "label": "同步策略",
          "any": [
            "队列",
            "并发策略",
            "同步策略"
          ]
        }
      ]
    }
  },
  "34": {
    "criteria": [
      {
        "label": "联合索引顺序",
        "any": [
          "最左",
          "前缀",
          "键顺序"
        ]
      },
      {
        "label": "缺中间列的范围",
        "any": [
          "缺失",
          "a对应范围"
        ]
      },
      {
        "label": "后续列仍可能过滤",
        "any": [
          "下推",
          "过滤",
          "覆盖"
        ]
      },
      {
        "label": "实测计划",
        "any": [
          "EXPLAIN",
          "读量"
        ]
      }
    ],
    "followup": {
      "prompt": "索引(a,b,c)，WHERE a=? AND c=?，为什么有时计划仍显示Using index condition？",
      "reference": "a可用来定位索引扫描范围，中间b缺失；c可能用于索引条件下推，在索引层过滤而减少回表，并非完全失效。",
      "criteria": [
        {
          "label": "前缀范围定位",
          "any": [
            "范围",
            "定位"
          ]
        },
        {
          "label": "ICP非完全失效",
          "any": [
            "下推",
            "索引层",
            "回表"
          ]
        }
      ]
    }
  },
  "36": {
    "criteria": [
      {
        "label": "循环锁等待",
        "any": [
          "循环等待",
          "锁链",
          "死锁"
        ]
      },
      {
        "label": "死锁现场与错误码",
        "any": [
          "SHOW ENGINE INNODB STATUS",
          "1213",
          "data_lock_waits"
        ]
      },
      {
        "label": "一致加锁及短事务",
        "any": [
          "加锁顺序",
          "更新顺序",
          "短事务"
        ]
      },
      {
        "label": "完整事务回滚和重试",
        "any": [
          "整个事务",
          "完整事务",
          "退避"
        ]
      },
      {
        "label": "业务幂等与校验",
        "any": [
          "幂等",
          "业务键",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "受害事务第一条 UPDATE 已成功，第二条失败：只重试第二条 SQL 可以吗？",
      "reference": "不能假定第一条仍已提交。InnoDB 的死锁受害事务被回滚；应检查错误码和客户端事务状态，重新开启事务执行整个业务单元，配合唯一业务标识、有限退避和最终对账。",
      "criteria": [
        {
          "label": "受害事务整笔回滚",
          "any": [
            "回滚",
            "事务失败"
          ]
        },
        {
          "label": "完整有限重试与幂等",
          "any": [
            "整个事务",
            "整个业务单元",
            "从头",
            "幂等",
            "唯一业务标识",
            "有限退避"
          ]
        }
      ]
    }
  },
  "44": {
    "criteria": [
      {
        "label": "缓存与DB非原子",
        "any": [
          "不是天然",
          "原子",
          "并发读"
        ]
      },
      {
        "label": "失效失败与旧回填",
        "any": [
          "失效可能失败",
          "回填",
          "旧值"
        ]
      },
      {
        "label": "补偿及版本治理",
        "any": [
          "outbox",
          "CDC",
          "版本"
        ]
      },
      {
        "label": "按一致性目标选策略",
        "any": [
          "强一致",
          "绕过",
          "数据库权威"
        ]
      },
      {
        "label": "验证窗口",
        "any": [
          "并发",
          "断网",
          "失败测试"
        ]
      }
    ],
    "followup": {
      "prompt": "数据库提交后缓存删除失败，TTL设为1小时能保证1小时内用户拿到新值吗？",
      "reference": "不保证立刻拿到新值，且并发旧回填可能改变有效时间。应记录失效任务可重试，校验版本或读权威库以满足一致性要求。",
      "criteria": [
        {
          "label": "不能靠TTL保证",
          "any": [
            "不保证",
            "旧回填"
          ]
        },
        {
          "label": "失效重试和版本",
          "any": [
            "重试",
            "校验版本",
            "权威库"
          ]
        }
      ]
    }
  },
  "49": {
    "criteria": [
      {
        "label": "绑定冲突证据",
        "any": [
          "EADDRINUSE",
          "地址已占用",
          "绑定失败"
        ]
      },
      {
        "label": "精准端口定位",
        "any": [
          "ss",
          "netstat"
        ]
      },
      {
        "label": "进程归属",
        "any": [
          "PID",
          "归属",
          "进程"
        ]
      },
      {
        "label": "先摘流量/安全停机",
        "any": [
          "优雅停机",
          "摘除",
          "授权"
        ]
      },
      {
        "label": "启动与请求回验",
        "any": [
          "健康检查",
          "实际请求",
          "回验"
        ]
      }
    ],
    "followup": {
      "prompt": "监听 127.0.0.1:8080，本机请求正常，但其他机器连接失败。还应先杀掉占端口进程吗？",
      "reference": "不应。服务已打开本地监听，只绑定回环地址，先确认预期对外入口及监听地址；授权后调整配置或通过代理，并保留访问控制。",
      "criteria": [
        {
          "label": "本地监听与远端可达不同",
          "any": [
            "回环",
            "127.0.0.1",
            "监听地址"
          ]
        },
        {
          "label": "安全变更和验证",
          "any": [
            "代理",
            "访问控制",
            "验证"
          ]
        }
      ]
    }
  },
  "56": {
    "criteria": [
      {
        "label": "先按事件区分阶段",
        "any": [
          "describe",
          "Events",
          "PodScheduled"
        ]
      },
      {
        "label": "单节点 requests 与约束",
        "any": [
          "requests",
          "污点",
          "亲和"
        ]
      },
      {
        "label": "镜像/Registry 凭据",
        "any": [
          "ImagePullBackOff",
          "imagePullSecrets",
          "Registry"
        ]
      },
      {
        "label": "不盲目删除或扩容",
        "any": [
          "回滚",
          "修正",
          "资源碎片"
        ]
      },
      {
        "label": "Ready 与业务验证",
        "any": [
          "Ready",
          "EndpointSlice",
          "错误率"
        ]
      }
    ],
    "followup": {
      "prompt": "集群 CPU 利用率只有 20%，为什么 requests=4 核的 Pod 仍可能 Pending？",
      "reference": "调度基于单节点的可分配容量减去已有 Pod 请求和约束，而不是全局实时 CPU 利用率。各节点只能提供 2 核或受亲和/污点限制时即调度失败；查看 FailedScheduling 事件和 allocated resources。",
      "criteria": [
        {
          "label": "按各节点已请求资源",
          "any": [
            "requests",
            "可分配",
            "单节点"
          ]
        },
        {
          "label": "调度约束和事件",
          "any": [
            "污点",
            "亲和",
            "FailedScheduling"
          ]
        }
      ]
    }
  },
  "77": {
    "criteria": [
      {
        "label": "代理边界与自调用",
        "any": [
          "自调用",
          "this",
          "外部代理"
        ]
      },
      {
        "label": "版本及可见性差异",
        "any": [
          "Spring 6",
          "类代理",
          "接口代理"
        ]
      },
      {
        "label": "回滚依据与异常状态",
        "any": [
          "rollbackFor",
          "受检异常",
          "rollback-only"
        ]
      },
      {
        "label": "事务资源与线程边界",
        "any": [
          "事务管理器",
          "数据源",
          "线程绑定"
        ]
      },
      {
        "label": "可复现事务验收",
        "any": [
          "独立事务读",
          "回滚验证",
          "测试环境"
        ]
      }
    ],
    "followup": {
      "prompt": "Spring 6类代理下，外层REQUIRED调用同类内层REQUIRES_NEW并随后抛异常，内层一定独立提交吗？",
      "reference": "不一定，默认代理模式的同类自调用绕过内层事务拦截；可能仍参与外层物理事务，外层回滚一起撤销。通过外部独立Service代理调用，在隔离库分别测试内外提交状态和连接使用。",
      "criteria": [
        {
          "label": "内层传播未被拦截",
          "any": [
            "自调用",
            "绕过代理"
          ]
        },
        {
          "label": "验证独立提交",
          "any": [
            "独立Service",
            "隔离库",
            "回滚"
          ]
        }
      ]
    }
  },
  "79": {
    "criteria": [
      {
        "label": "分清绑定和文本替换",
        "any": [
          "PreparedStatement",
          "参数绑定",
          "占位符"
        ]
      },
      {
        "label": "动态标识符白名单",
        "any": [
          "固定片段",
          "白名单",
          "choose"
        ]
      },
      {
        "label": "拒绝原始SQL输入",
        "any": [
          "未知值拒绝",
          "任意SQL",
          "非法输入"
        ]
      },
      {
        "label": "普通值仍绑定",
        "any": [
          "#{",
          "绑定参数",
          "LIKE"
        ]
      },
      {
        "label": "测试真实语义",
        "any": [
          "隔离测试库",
          "预编译参数",
          "注入测试"
        ]
      }
    ],
    "followup": {
      "prompt": "需要按用户传来的 `sort` 排序，能用 `ORDER BY #{sort}` 代替列名吗？",
      "reference": "通常不能，绑定参数是值而不是SQL标识符；把客户端枚举映射到有限代码定义的列和方向（如 MyBatis choose 固定片段），未知值拒绝，实际输入不拼入SQL语法。",
      "criteria": [
        {
          "label": "参数不能代表标识符",
          "any": [
            "列名",
            "标识符",
            "SQL语法"
          ]
        },
        {
          "label": "安全映射",
          "any": [
            "choose",
            "白名单",
            "枚举"
          ]
        }
      ]
    }
  },
  "86": {
    "criteria": [
      {
        "label": "建库保留元信息与权限",
        "any": [
          "切块",
          "来源",
          "权限"
        ]
      },
      {
        "label": "检索与重排",
        "any": [
          "Top-K",
          "向量检索",
          "重排"
        ]
      },
      {
        "label": "上下文与引用拒答",
        "any": [
          "引用",
          "证据不足",
          "拒答"
        ]
      },
      {
        "label": "分段定位故障",
        "any": [
          "检索不到",
          "重排",
          "上下文截断"
        ]
      },
      {
        "label": "依据核验与授权",
        "any": [
          "忠实度",
          "Recall@K",
          "权限过滤"
        ]
      }
    ],
    "followup": {
      "prompt": "两个文档分别写生产15秒、测试30秒，检索只命中测试手册。生产问题怎样答？",
      "reference": "说明缺少生产环境的可信依据，不可把测试值当生产配置；重新检索正确环境并核对来源、版本、权限；若需真实生效值，读取授权的运行时配置。",
      "criteria": [
        {
          "label": "不跨环境推断",
          "any": [
            "证据不足",
            "拒答",
            "测试不是生产",
            "缺少生产环境的可信依据",
            "不可把测试值当生产配置"
          ]
        },
        {
          "label": "核实生产证据",
          "any": [
            "生产手册",
            "运行时配置",
            "权限"
          ]
        }
      ]
    }
  },
  "87": {
    "criteria": [
      {
        "label": "任务材料和目标",
        "any": [
          "脱敏日志",
          "明确目标",
          "时间范围"
        ]
      },
      {
        "label": "事实推测区分",
        "any": [
          "待确认",
          "区分事实",
          "证据"
        ]
      },
      {
        "label": "结构化和可验证输出",
        "any": [
          "字段",
          "JSON Schema",
          "程序校验"
        ]
      },
      {
        "label": "权限不是Prompt保证",
        "any": [
          "白名单",
          "批准",
          "最小权限"
        ]
      },
      {
        "label": "固定样本回归",
        "any": [
          "固定模型",
          "测试集",
          "评价指标"
        ]
      }
    ],
    "followup": {
      "prompt": "结构化输出JSON完全符合schema，能否直接执行其中描述的线上重启动作？",
      "reference": "不能。格式正确不代表事实、目标或权限正确。程序验证操作与资源范围、允许工具、审批及变更条件；未授权不执行。隔离测试、保留审计记录。",
      "criteria": [
        {
          "label": "格式不等于安全",
          "any": [
            "schema",
            "格式正确",
            "事实"
          ]
        },
        {
          "label": "程序权限控制",
          "any": [
            "白名单",
            "审批",
            "不执行"
          ]
        }
      ]
    }
  },
  "106": {
    "criteria": [
      {
        "label": "核心→队列→上限→拒绝",
        "any": [
          "corePoolSize",
          "队列",
          "maximumPoolSize"
        ]
      },
      {
        "label": "队列不同与极限",
        "any": [
          "有界队列",
          "无界队列",
          "SynchronousQueue"
        ]
      },
      {
        "label": "拒绝策略语义",
        "any": [
          "AbortPolicy",
          "CallerRunsPolicy",
          "丢弃"
        ]
      },
      {
        "label": "资源背压与隔离",
        "any": [
          "下游连接池",
          "限流",
          "背压"
        ]
      },
      {
        "label": "压测指标",
        "any": [
          "队列长度",
          "拒绝计数",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "core=2,max=4,队列容量2，初始无线程，所有运行任务都阻塞，第7个execute任务怎样处理？大线程池都能解决吗？",
      "reference": "前两个运行，3/4排队，5/6扩容运行，第7触发拒绝。增大线程数不一定改善，可能把压力传给下游连接池、内存与CPU，应看拒绝、排队及实际吞吐，设计有界队列、背压与明确拒绝处理。",
      "criteria": [
        {
          "label": "第七个拒绝",
          "any": [
            "第7",
            "拒绝",
            "饱和"
          ]
        },
        {
          "label": "下游/背压",
          "any": [
            "连接池",
            "排队",
            "背压"
          ]
        }
      ]
    }
  },
  "133": {
    "criteria": [
      {
        "label": "以指标与执行计划为依据",
        "any": [
          "慢查询",
          "EXPLAIN",
          "扫描行数"
        ]
      },
      {
        "label": "索引/SQL的条件化选择",
        "any": [
          "联合索引",
          "覆盖索引",
          "ICP"
        ]
      },
      {
        "label": "保持结果语义",
        "any": [
          "半开区间",
          "ORDER BY",
          "稳定排序"
        ]
      },
      {
        "label": "生产读写安全",
        "any": [
          "EXPLAIN ANALYZE会执行",
          "隔离环境",
          "变更授权",
          "EXPLAIN ANALYZE` 会执行",
          "先获授权",
          "隔离验证"
        ]
      },
      {
        "label": "比较优化前后及回归",
        "any": [
          "P95",
          "执行时间",
          "结果一致"
        ]
      }
    ],
    "followup": {
      "prompt": "查询 `YEAR(create_time)=2024`，拟改为 `BETWEEN '2024-01-01' AND '2024-12-31'`。这在DATETIME下等价吗？生产怎样回验？",
      "reference": "不是。12月31日午夜后记录可能遗漏。改为 >=2024-01-01 AND <2025-01-01，明确类型/时区；隔离库对比边界及结果、计划、扫描行数和P95；授权后分阶段变更并回滚。",
      "criteria": [
        {
          "label": "半开区间与末日漏数",
          "any": [
            "半开",
            "12月31日",
            "2025-01-01"
          ]
        },
        {
          "label": "回验与安全",
          "any": [
            "隔离",
            "结果一致",
            "授权"
          ]
        }
      ]
    }
  },
  "142": {
    "criteria": [
      {
        "label": "过期与内存淘汰区别",
        "any": [
          "TTL",
          "过期删除",
          "惰性"
        ]
      },
      {
        "label": "内存压力相关指标",
        "any": [
          "INFO memory",
          "evicted_keys",
          "maxmemory"
        ]
      },
      {
        "label": "策略适用范围",
        "any": [
          "allkeys",
          "volatile",
          "noeviction"
        ]
      },
      {
        "label": "关键数据隔离",
        "any": [
          "隔离",
          "会话",
          "持久化"
        ]
      },
      {
        "label": "验证错误、命中及数据完整",
        "any": [
          "命中率",
          "写错误",
          "完整性"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么 Redis 使用 volatile-lru，但达到 maxmemory 后仍可能拒写？",
      "reference": "volatile 策略只淘汰带过期时间的 key。若没有足够可淘汰候选，行为可能类似 noeviction；检查带 TTL 的 key 数量与内存分布，不能随意给关键数据追加 TTL。",
      "criteria": [
        {
          "label": "volatile只处理带TTL key",
          "any": [
            "带过期",
            "TTL",
            "过期时间"
          ]
        },
        {
          "label": "候选不足导致拒写",
          "any": [
            "noeviction",
            "拒写",
            "候选"
          ]
        }
      ]
    }
  },
  "143": {
    "criteria": [
      {
        "label": "复制异步与PSYNC",
        "any": [
          "异步",
          "PSYNC"
        ]
      },
      {
        "label": "全量/部分同步条件",
        "any": [
          "backlog",
          "offset",
          "全量"
        ]
      },
      {
        "label": "主客观下线",
        "any": [
          "主观下线",
          "客观下线",
          "quorum"
        ]
      },
      {
        "label": "多数授权故障转移",
        "any": [
          "多数授权",
          "副本提升"
        ]
      },
      {
        "label": "数据丢失边界及验收",
        "any": [
          "数据差异",
          "未复制",
          "数据丢失"
        ]
      }
    ],
    "followup": {
      "prompt": "quorum设2且有5个Sentinel，2个判定主节点不可用，能保证立刻发生故障转移吗？",
      "reference": "不能。客观下线达到quorum后还需哨兵多数授权等条件；例如5个中需多数参与授权，此外受副本可用性和网络时延影响。",
      "criteria": [
        {
          "label": "quorum不同于多数授权",
          "any": [
            "多数授权",
            "多数"
          ]
        },
        {
          "label": "其他切换前提",
          "any": [
            "副本可用",
            "网络",
            "条件"
          ]
        }
      ]
    }
  },
  "160": {
    "criteria": [
      {
        "label": "流量控制作用",
        "any": [
          "rwnd",
          "接收窗口"
        ]
      },
      {
        "label": "拥塞控制作用",
        "any": [
          "cwnd",
          "拥塞窗口"
        ]
      },
      {
        "label": "瓶颈约束和算法差异",
        "any": [
          "较小",
          "SACK",
          "CUBIC",
          "BBR"
        ]
      },
      {
        "label": "测量证据",
        "any": [
          "抓取",
          "ss -ti",
          "延迟"
        ]
      }
    ],
    "followup": {
      "prompt": "接收窗口还有很大余量，但路径丢包与排队严重，发送速率为何仍可能下降？",
      "reference": "网络反馈触发拥塞控制限制 cwnd 或发送速率，即使 rwnd 足够大也受网络路径限制；还需区分误码、拥塞和应用其他限制。",
      "criteria": [
        {
          "label": "流量窗口不是唯一",
          "any": [
            "rwnd",
            "接收窗口"
          ]
        },
        {
          "label": "拥塞路径限制",
          "any": [
            "cwnd",
            "拥塞控制",
            "路径"
          ]
        }
      ]
    }
  },
  "186": {
    "criteria": [
      {
        "label": "检索增强生成机制",
        "any": [
          "检索",
          "外部知识"
        ]
      },
      {
        "label": "索引与在线检索",
        "any": [
          "分块",
          "索引",
          "重排"
        ]
      },
      {
        "label": "权限与版本",
        "any": [
          "权限",
          "版本"
        ]
      },
      {
        "label": "幻觉/错误边界",
        "any": [
          "检索错",
          "幻觉",
          "不足"
        ]
      },
      {
        "label": "可测评估",
        "any": [
          "Recall@K",
          "引用准确",
          "测试"
        ]
      }
    ],
    "followup": {
      "prompt": "已经检索到正确文档，但回答仍错，应从哪里复查？",
      "reference": "区分检索命中与生成忠实性：核对实际传入段落、版本、截断与上下文冲突，再看生成是否引用正确；不只调整向量库。",
      "criteria": [
        {
          "label": "实际输入依据",
          "any": [
            "实际传入",
            "上下文",
            "截断"
          ]
        },
        {
          "label": "生成忠实与验证",
          "any": [
            "引用",
            "忠实",
            "生成"
          ]
        }
      ]
    }
  },
  "208": {
    "criteria": [
      {
        "label": "理解反复退出与退避",
        "any": [
          "退避",
          "CrashLoopBackOff"
        ]
      },
      {
        "label": "状态及上一实例日志",
        "any": [
          "--previous",
          "lastState"
        ]
      },
      {
        "label": "退出原因与OOM区别",
        "any": [
          "OOMKilled",
          "退出码"
        ]
      },
      {
        "label": "探针及配置核对",
        "any": [
          "startupProbe",
          "Liveness",
          "Readiness"
        ]
      },
      {
        "label": "隔离复现回退",
        "any": [
          "回滚",
          "隔离环境",
          "rollout"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么 kubectl logs 的当前输出可能为空，而 --previous 有关键日志？",
      "reference": "容器不断重启，当前实例可能刚启动；上一次退出的容器日志可能保留，需要同时核对 lastState 和事件。",
      "criteria": [
        {
          "label": "当前与上一实例区别",
          "any": [
            "上一实例",
            "--previous",
            "上一次退出",
            "当前实例"
          ]
        },
        {
          "label": "状态交叉验证",
          "any": [
            "lastState",
            "事件"
          ]
        }
      ]
    }
  },
  "375": {
    "criteria": [
      {
        "label": "挂载和 inode",
        "any": [
          "挂载点",
          "df -i",
          "inode"
        ]
      },
      {
        "label": "目录定位范围",
        "any": [
          "du",
          "find",
          "-xdev"
        ]
      },
      {
        "label": "已删除仍打开取证",
        "any": [
          "lsof",
          "unlink",
          "fd"
        ]
      },
      {
        "label": "保留策略与安全处置",
        "any": [
          "保留",
          "归档",
          "扩容"
        ]
      },
      {
        "label": "回验业务与空间",
        "any": [
          "错误率",
          "回验",
          "空间变化"
        ]
      }
    ],
    "followup": {
      "prompt": "旧日志被删除后 df 仍100%，du 也看不到它，为什么重建同名空文件不能释放空间？",
      "reference": "旧 inode 仍被进程打开，重建同名会创建/指向另一个文件；必须由原进程关闭对应fd，先用 lsof +L1 确认，再协调日志重新打开或滚动重启。",
      "criteria": [
        {
          "label": "旧对象仍被引用",
          "any": [
            "inode",
            "fd",
            "引用"
          ]
        },
        {
          "label": "不误截断且安全释放",
          "any": [
            "lsof",
            "重新打开",
            "滚动重启"
          ]
        }
      ]
    }
  },
  "381": {
    "criteria": [
      {
        "label": "容器主进程生命周期",
        "any": [
          "主进程",
          "PID 1",
          "Exited(0)"
        ]
      },
      {
        "label": "状态与日志取证",
        "any": [
          "docker inspect",
          "docker logs",
          "docker events"
        ]
      },
      {
        "label": "区分OOM证据",
        "any": [
          "OOMKilled",
          "cgroup",
          "ExitCode"
        ]
      },
      {
        "label": "保护数据卷和回退",
        "any": [
          "数据卷",
          "备份",
          "digest"
        ]
      },
      {
        "label": "业务检查而非只看running",
        "any": [
          "健康检查",
          "真实请求",
          "重启数"
        ]
      }
    ],
    "followup": {
      "prompt": "镜像里启动脚本执行 service start 后马上成功退出，为什么容器也结束？",
      "reference": "服务被脚本放到后台而作为容器主进程的脚本已经退出。需要用前台运行方式，通常用 exec 将服务作为主进程以正确接收停止信号；如果本来是批处理任务，Exited(0) 是正常结果。",
      "criteria": [
        {
          "label": "后台化主进程退出",
          "any": [
            "后台",
            "主进程",
            "脚本退出"
          ]
        },
        {
          "label": "前台或exec启动",
          "any": [
            "前台",
            "exec",
            "信号"
          ]
        }
      ]
    }
  },
  "382": {
    "criteria": [
      {
        "label": "层缓存顺序与锁文件",
        "any": [
          "锁文件",
          "COPY",
          "依赖层"
        ]
      },
      {
        "label": "BuildKit缓存与跨Runner",
        "any": [
          "cache mount",
          "BuildKit",
          "cache-from"
        ]
      },
      {
        "label": "multi-stage及小上下文",
        "any": [
          "multi-stage",
          "dockerignore",
          "运行镜像"
        ]
      },
      {
        "label": "凭据secret mount",
        "any": [
          "secret mount",
          "ARG",
          "token"
        ]
      },
      {
        "label": "可复现和信任边界",
        "any": [
          "digest",
          "锁定",
          "缓存污染"
        ]
      }
    ],
    "followup": {
      "prompt": "把私有 token 用 ARG 传入并在后一条 RUN 删除，为什么仍不安全？",
      "reference": "构建参数、构建日志、镜像历史或较早的不可变层可能保留 secret，后一层删除不能清除旧层数据。使用受控 secret mount，避免将内容复制进产物；若已泄漏，撤销轮换 token 并审查相关缓存和制品。",
      "criteria": [
        {
          "label": "旧层或历史仍留token",
          "any": [
            "旧层",
            "历史",
            "日志"
          ]
        },
        {
          "label": "secret mount与轮换",
          "any": [
            "secret mount",
            "轮换",
            "撤销"
          ]
        }
      ]
    }
  },
  "448": {
    "criteria": [
      {
        "label": "稳定支付动作键",
        "any": [
          "动作",
          "payment_operation_id",
          "业务唯一"
        ]
      },
      {
        "label": "事务内原子去重与扣减",
        "any": [
          "同一事务",
          "唯一索引",
          "账本"
        ]
      },
      {
        "label": "处理重复与未知响应",
        "any": [
          "未决",
          "查询",
          "参数"
        ]
      },
      {
        "label": "提交后确认",
        "any": [
          "提交",
          "ACK",
          "确认"
        ]
      },
      {
        "label": "重试以及对账补偿",
        "any": [
          "对账",
          "死信",
          "补偿"
        ]
      }
    ],
    "followup": {
      "prompt": "扣款服务提交成功但回执在返回前丢失，消息重投怎么办？",
      "reference": "同一支付动作ID重投，通过业务数据库唯一约束和同事务已提交状态认领；若外部服务结果不明，使用原幂等号查询状态并对账，不能重新生成新号盲扣，确认真实完成后 ACK。",
      "criteria": [
        {
          "label": "复用原动作ID",
          "any": [
            "动作ID",
            "幂等号",
            "唯一"
          ]
        },
        {
          "label": "查确定状态再确认",
          "any": [
            "查询状态",
            "已提交",
            "对账"
          ]
        }
      ]
    }
  },
  "623": {
    "criteria": [
      {
        "label": "需求和SLO",
        "any": [
          "SLO",
          "预算",
          "租户"
        ]
      },
      {
        "label": "检索及重排",
        "any": [
          "分块",
          "混合检索",
          "重排"
        ]
      },
      {
        "label": "权限与版本前置",
        "any": [
          "权限",
          "撤回",
          "知识版本"
        ]
      },
      {
        "label": "缓存隔离及最小日志",
        "any": [
          "缓存键",
          "脱敏",
          "留存"
        ]
      },
      {
        "label": "可信评测和回退",
        "any": [
          "Recall@K",
          "引用",
          "灰度",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "两个租户问的是同一个问题，怎样避免复用缓存时产生越权引用？",
      "reference": "缓存键包含租户、权限范围、知识版本及必要上下文；撤回权限或文档时失效，并在答复返回前核验引用权限。用交叉租户与撤权测试验证，不储存不必要的敏感内容。",
      "criteria": [
        {
          "label": "隔离与版本",
          "any": [
            "租户",
            "权限范围",
            "知识版本"
          ]
        },
        {
          "label": "撤权验证",
          "any": [
            "撤回",
            "失效",
            "核验引用"
          ]
        }
      ]
    }
  },
  "791": {
    "criteria": [
      {
        "label": "正类及混淆矩阵",
        "any": [
          "TP",
          "FP",
          "FN"
        ]
      },
      {
        "label": "精确率召回率含义与计算",
        "any": [
          "Precision",
          "精确率",
          "Recall",
          "召回率"
        ]
      },
      {
        "label": "F1及不平衡",
        "any": [
          "F1",
          "不平衡",
          "PR"
        ]
      },
      {
        "label": "回归指标",
        "any": [
          "MAE",
          "RMSE",
          "R²"
        ]
      },
      {
        "label": "成本阈值及独立评估",
        "any": [
          "阈值",
          "验证集",
          "错误成本"
        ]
      }
    ],
    "followup": {
      "prompt": "模型在1000条中有10条正样本，它全部预测为负，准确率99%，能直接上线吗？",
      "reference": "不能，正类召回为0，精确率分母为0，应明确约定；结合误报漏报成本、PR曲线、阈值及独立数据评估。",
      "criteria": [
        {
          "label": "不能只看accuracy",
          "any": [
            "召回",
            "漏报",
            "不平衡"
          ]
        },
        {
          "label": "下一步证据",
          "any": [
            "PR",
            "阈值",
            "验证"
          ]
        }
      ]
    }
  },
  "819": {
    "criteria": [
      {
        "label": "来源和真实故障层证据",
        "any": [
          "同一源",
          "超时",
          "拒绝"
        ]
      },
      {
        "label": "Service selector/port与EndpointSlice",
        "any": [
          "selector",
          "EndpointSlice",
          "ready"
        ]
      },
      {
        "label": "真实集群域与DNS",
        "any": [
          "DNS",
          "集群域",
          "namespace"
        ]
      },
      {
        "label": "Service数据面及策略两端方向",
        "any": [
          "kube-proxy",
          "数据面",
          "NetworkPolicy"
        ]
      },
      {
        "label": "安全修复与业务回验",
        "any": [
          "权限",
          "复测",
          "请求"
        ]
      }
    ],
    "followup": {
      "prompt": "Pod IP直连成功，Service DNS能解析但VIP连接失败，如何继续？",
      "reference": "从相同源核对Service port/targetPort/protocol及ready端点，确认实际代理模式或其它数据面、源egress和目标ingress策略、节点差异；获准只读查规则，不直接清空或重启。",
      "criteria": [
        {
          "label": "准确缩小至Service路径",
          "any": [
            "端口",
            "数据面",
            "EndpointSlice"
          ]
        },
        {
          "label": "不破坏策略与同源验证",
          "any": [
            "NetworkPolicy",
            "同源",
            "只读"
          ]
        }
      ]
    }
  },
  "822": {
    "criteria": [
      {
        "label": "Deployment/ReplicaSet关系",
        "any": [
          "ReplicaSet",
          "Deployment"
        ]
      },
      {
        "label": "正确配置不可用及额外副本",
        "any": [
          "maxUnavailable",
          "maxSurge"
        ]
      },
      {
        "label": "readiness/startup/liveness区别",
        "any": [
          "readiness",
          "startup",
          "liveness"
        ]
      },
      {
        "label": "进度观测和回滚",
        "any": [
          "rollout status",
          "rollout undo"
        ]
      },
      {
        "label": "数据兼容与业务验证",
        "any": [
          "数据库",
          "兼容",
          "错误率"
        ]
      }
    ],
    "followup": {
      "prompt": "maxSurge=1、maxUnavailable=0 时，新 Pod 始终 readiness 失败，Deployment 会怎样？",
      "reference": "Deployment 会尝试增加一个新副本，但不能以降低可用副本数的方式释放旧实例；更新可能停滞并出现 ProgressDeadlineExceeded。控制器不会自动把所有失败发布回滚，需定位探针/启动或容量后人工回退或修复。",
      "criteria": [
        {
          "label": "旧副本保持及更新停滞",
          "any": [
            "旧副本",
            "停滞",
            "ProgressDeadlineExceeded"
          ]
        },
        {
          "label": "人工处理而非自动回滚",
          "any": [
            "人工回退",
            "rollout undo",
            "修复"
          ]
        }
      ]
    }
  },
  "828": {
    "criteria": [
      {
        "label": "明确处理中及权威库存",
        "any": [
          "待确认",
          "PENDING",
          "库存"
        ]
      },
      {
        "label": "原子条件扣减",
        "any": [
          "UPDATE",
          "条件更新",
          "原子"
        ]
      },
      {
        "label": "订单事件可靠发布与幂等",
        "any": [
          "Outbox",
          "事件ID",
          "幂等"
        ]
      },
      {
        "label": "预留状态机和取消竞态",
        "any": [
          "预占",
          "取消",
          "支付"
        ]
      },
      {
        "label": "故障恢复验证",
        "any": [
          "并发",
          "重复",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "订单状态pending收到库存成功，但支付超时任务同时取消。能直接无条件释放库存吗？",
      "reference": "不能。根据订单/预占唯一ID、可验证支付状态和状态机原子转换，仅释放仍未确认且可取消预留；处理消息重复乱序和未知支付结果，恢复对账。",
      "criteria": [
        {
          "label": "状态机防重复与错误释放",
          "any": [
            "状态",
            "预占",
            "取消"
          ]
        },
        {
          "label": "查实支付与对账",
          "any": [
            "未知",
            "确认",
            "对账"
          ]
        }
      ]
    }
  },
  "829": {
    "criteria": [
      {
        "label": "Outbox同库本地事务",
        "any": [
          "同一事务",
          "Outbox",
          "消息表"
        ]
      },
      {
        "label": "half message和回查状态",
        "any": [
          "半消息",
          "回查",
          "Unknown"
        ]
      },
      {
        "label": "未知结果与持久证据",
        "any": [
          "事务结果",
          "稳定ID",
          "超时"
        ]
      },
      {
        "label": "消费原子幂等",
        "any": [
          "幂等",
          "去重",
          "本地事务"
        ]
      },
      {
        "label": "积压补偿及故障回验",
        "any": [
          "对账",
          "重试",
          "告警"
        ]
      }
    ],
    "followup": {
      "prompt": "本地业务已提交，RocketMQ回查连接一直失败或Outbox relay在收到确认后退出，是否能宣称最终保证成功？",
      "reference": "不可无条件保证；需按具体事务消息回查限制恢复并核对持久事务结果，Outbox保留待发状态并可能重复投递；下游按稳定事件ID幂等，监控积压和对账。",
      "criteria": [
        {
          "label": "结果未知及恢复",
          "any": [
            "回查",
            "待发",
            "持久"
          ]
        },
        {
          "label": "幂等和对账",
          "any": [
            "事件ID",
            "幂等",
            "对账"
          ]
        }
      ]
    }
  },
  "837": {
    "criteria": [
      {
        "label": "load含运行/不可中断任务",
        "any": [
          "D状态",
          "不可中断",
          "可运行"
        ]
      },
      {
        "label": "按时间窗口观察队列",
        "any": [
          "vmstat",
          "1/5/15",
          "run queue"
        ]
      },
      {
        "label": "定位 I/O 和进程",
        "any": [
          "iostat",
          "pidstat",
          "wchan"
        ]
      },
      {
        "label": "PSI 区分资源受阻",
        "any": [
          "PSI",
          "/proc/pressure"
        ]
      },
      {
        "label": "按指标止血和验证",
        "any": [
          "限流",
          "暂停",
          "P99",
          "await"
        ]
      }
    ],
    "followup": {
      "prompt": "iostat 显示某 NVMe 的 %util 约 100%，能否直接认定磁盘带宽已用尽？",
      "reference": "不能。%util 近似反映设备 I/O 请求活动时间；并行设备可能在高 util 下仍有吞吐余量。必须结合 await、队列、读写吞吐、设备能力与业务延迟判定。",
      "criteria": [
        {
          "label": "util不等同吞吐饱和",
          "any": [
            "活动时间",
            "并行",
            "吞吐"
          ]
        },
        {
          "label": "结合等待和队列验证",
          "any": [
            "await",
            "队列",
            "延迟"
          ]
        }
      ]
    }
  },
  "883": {
    "criteria": [
      {
        "label": "上一实例 reason/logs",
        "any": [
          "OOMKilled",
          "lastState",
          "--previous"
        ]
      },
      {
        "label": "容器与宿主限制区分",
        "any": [
          "cgroup",
          "limit",
          "宿主机"
        ]
      },
      {
        "label": "JVM heap 外开销",
        "any": [
          "metaspace",
          "线程栈",
          "直接内存"
        ]
      },
      {
        "label": "回滚/修复根因",
        "any": [
          "回滚",
          "泄漏",
          "Xmx"
        ]
      },
      {
        "label": "按相同负载验证",
        "any": [
          "重启数",
          "GC",
          "压测"
        ]
      }
    ],
    "followup": {
      "prompt": "只设置 -Xmx1024m、容器 limit=1GiB，为什么仍可能 OOMKilled？",
      "reference": "堆可用上限几乎吃满整个容器限额，native/直接内存、线程栈等仍需内存；内存限制还可能计入其他进程与部分文件缓存。根据真实占用留冗余，压测验证，并定位异常增长来源。",
      "criteria": [
        {
          "label": "堆非进程总占用",
          "any": [
            "直接内存",
            "线程栈",
            "native"
          ]
        },
        {
          "label": "预留余量并压测",
          "any": [
            "余量",
            "冗余",
            "压测"
          ]
        }
      ]
    }
  },
  "884": {
    "criteria": [
      {
        "label": "selector 与实际标签",
        "any": [
          "selector",
          "标签"
        ]
      },
      {
        "label": "EndpointSlice ready条件",
        "any": [
          "EndpointSlice",
          "conditions",
          "ready"
        ]
      },
      {
        "label": "Pod/Service 端口核对",
        "any": [
          "targetPort",
          "Pod IP",
          "ClusterIP"
        ]
      },
      {
        "label": "逐层区分 DNS、网络策略、数据面",
        "any": [
          "DNS",
          "NetworkPolicy",
          "kube-proxy"
        ]
      },
      {
        "label": "业务恢复验证",
        "any": [
          "真实调用",
          "5xx",
          "超时"
        ]
      }
    ],
    "followup": {
      "prompt": "标签匹配且 EndpointSlice ready=true，Pod IP 直连成功，但 Service VIP 访问失败，下一步怎么缩小？",
      "reference": "核对 Service 端口/协议及实际源和目标网络策略、kube-proxy 或其他 Service 数据面实现状态，检查节点间差异和 conntrack；从同一源做对照，避免直接重启整个集群。",
      "criteria": [
        {
          "label": "校验 Service port 和协议",
          "any": [
            "port",
            "协议"
          ]
        },
        {
          "label": "检查数据面与节点区别",
          "any": [
            "kube-proxy",
            "数据面",
            "conntrack",
            "网络策略"
          ]
        }
      ]
    }
  },
  "885": {
    "criteria": [
      {
        "label": "区分unauthorized其他错误",
        "any": [
          "unauthorized",
          "凭证",
          "镜像"
        ]
      },
      {
        "label": "核对同namespace和ServiceAccount",
        "any": [
          "命名空间",
          "ServiceAccount",
          "namespace"
        ]
      },
      {
        "label": "凭证安全最小权限",
        "any": [
          "短期",
          "最小权限",
          "dockerconfigjson"
        ]
      },
      {
        "label": "模板spec实际引用",
        "any": [
          "imagePullSecrets",
          "template"
        ]
      },
      {
        "label": "运行证据与轮换",
        "any": [
          "Events",
          "Ready",
          "轮换"
        ]
      }
    ],
    "followup": {
      "prompt": "能否把仓库用户名和密码写在部署YAML或命令历史中来快速修复？",
      "reference": "不应。使用审批秘密管理流程、受保护文件创建同命名空间Secret，只给目标仓库拉取权限，模板引用；检查类型/事件而非打印data，并轮换泄露凭证。",
      "criteria": [
        {
          "label": "秘密不进明文仓库或日志",
          "any": [
            "最小权限",
            "明文",
            "Secret"
          ]
        },
        {
          "label": "正确模板与验证",
          "any": [
            "imagePullSecrets",
            "Events",
            "Ready",
            "模板引用",
            "检查类型/事件"
          ]
        }
      ]
    }
  },
  "888": {
    "criteria": [
      {
        "label": "删除时间与优雅终止",
        "any": [
          "deletionTimestamp",
          "grace",
          "preStop"
        ]
      },
      {
        "label": "节点与finalizer",
        "any": [
          "finalizer",
          "节点",
          "控制器"
        ]
      },
      {
        "label": "检查存储与实际进程",
        "any": [
          "数据卷",
          "存储卷",
          "容器进程",
          "旧实例"
        ]
      },
      {
        "label": "强删的API与真实状态区别",
        "any": [
          "API server",
          "kubelet",
          "双写"
        ]
      },
      {
        "label": "验证业务和数据",
        "any": [
          "业务错误率",
          "数据保护",
          "替代副本"
        ]
      }
    ],
    "followup": {
      "prompt": "失联节点上的数据库 StatefulSet Pod 卡在 Terminating，直接强删会有什么风险？",
      "reference": "控制面不等待旧容器停止，可能创建同身份的新Pod；旧进程仍在写或卷未隔离时会发生双写，先确认节点和数据隔离再由负责人决定。",
      "criteria": [
        {
          "label": "强删不证明旧容器已停",
          "any": [
            "旧容器",
            "旧进程",
            "控制面"
          ]
        },
        {
          "label": "同身份双写隔离",
          "any": [
            "双写",
            "数据卷",
            "存储卷",
            "隔离"
          ]
        }
      ]
    }
  },
  "890": {
    "criteria": [
      {
        "label": "唯一所有者与代次",
        "any": [
          "唯一",
          "owner",
          "令牌"
        ]
      },
      {
        "label": "原子获取与同主范围",
        "any": [
          "Lua",
          "原子",
          "HSET"
        ]
      },
      {
        "label": "重入次数与安全释放",
        "any": [
          "重入",
          "计数",
          "HINCRBY"
        ]
      },
      {
        "label": "租约与丢锁风险",
        "any": [
          "TTL",
          "租期",
          "故障转移"
        ]
      },
      {
        "label": "业务正确性保障",
        "any": [
          "fencing",
          "条件更新",
          "约束"
        ]
      }
    ],
    "followup": {
      "prompt": "A 线程暂停至租期结束，B 已获锁时 A 恢复。为什么不能靠解锁返回值保证库存正确？",
      "reference": "先说明所有者校验防误删；但 TTL 过期后旧持有者可能仍执行，必须让权威资源以条件更新、事务约束或校验 fencing token 拒绝重复/陈旧写入。",
      "criteria": [
        {
          "label": "识别旧执行者",
          "any": [
            "TTL",
            "过期",
            "陈旧"
          ]
        },
        {
          "label": "资源端保护",
          "any": [
            "fencing",
            "条件更新",
            "事务"
          ]
        }
      ]
    }
  },
  "965": {
    "criteria": [
      {
        "label": "前序首节点定根",
        "any": [
          "根A",
          "A是根",
          "前序"
        ]
      },
      {
        "label": "中序划分左右",
        "any": [
          "左子树",
          "中序"
        ]
      },
      {
        "label": "后序左右根正确序列",
        "any": [
          "D E B C A",
          "DEBCA"
        ]
      }
    ],
    "followup": {
      "prompt": "如果节点值有重复，还能保证前序和中序唯一还原树吗？",
      "reference": "仅用重复节点值的序列可能不唯一；需要区分节点身份或使用额外约束。",
      "criteria": [
        {
          "label": "重复导致不唯一",
          "any": [
            "重复",
            "不唯一"
          ]
        },
        {
          "label": "唯一身份或约束",
          "any": [
            "身份",
            "约束"
          ]
        }
      ]
    }
  },
  "1079": {
    "criteria": [
      {
        "label": "rate平均每秒速率与重置",
        "any": [
          "rate",
          "重置",
          "增长率"
        ]
      },
      {
        "label": "irate最近两个样本",
        "any": [
          "irate",
          "两个样本"
        ]
      },
      {
        "label": "increase窗口增长总量",
        "any": [
          "increase",
          "总量"
        ]
      },
      {
        "label": "先rate后聚合",
        "any": [
          "先rate",
          "先计算",
          "sum"
        ]
      },
      {
        "label": "窗口/采样与验证",
        "any": [
          "采样间隔",
          "压测",
          "窗口"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么不能先对所有 Counter 求和，再对合计做 rate？",
      "reference": "不同实例独立重启，聚合后的总值可能下降、回升或被其他实例抵消，导致无法准确识别每个计数器重置。应该逐序列 rate，再按服务等业务维度聚合。",
      "criteria": [
        {
          "label": "聚合可能掩盖重置",
          "any": [
            "掩盖",
            "Counter reset",
            "重置"
          ]
        },
        {
          "label": "逐序列rate再求和",
          "any": [
            "逐序列",
            "先rate",
            "每个实例"
          ]
        }
      ]
    }
  },
  "1130": {
    "criteria": [
      {
        "label": "冷暖条件与实际入口",
        "any": [
          "缓存",
          "无痕",
          "入口"
        ]
      },
      {
        "label": "网络/重定向/验证证据",
        "any": [
          "TTFB",
          "304",
          "Waterfall"
        ]
      },
      {
        "label": "实际SW与HTTP区分",
        "any": [
          "Service Worker",
          "ETag",
          "memory cache"
        ]
      },
      {
        "label": "Main线程与首屏指标",
        "any": [
          "FCP",
          "LCP",
          "Long Task"
        ]
      },
      {
        "label": "对比验证及隐私",
        "any": [
          "复测",
          "弱网",
          "脱敏"
        ]
      }
    ],
    "followup": {
      "prompt": "资源全部显示200但用户等8秒才出现首页，能直接说后端慢吗？",
      "reference": "不能。区分缓存来源、document下载、关键资源、真实主线程执行/布局绘制及数据等待，并用FCP/LCP可交互时点交叉验证。",
      "criteria": [
        {
          "label": "分段证据",
          "any": [
            "Timing",
            "Main",
            "FCP"
          ]
        },
        {
          "label": "相关性不等于根因",
          "any": [
            "验证",
            "缓存",
            "首屏"
          ]
        }
      ]
    }
  },
  "1132": {
    "criteria": [
      {
        "label": "curl累计时间指标",
        "any": [
          "time_namelookup",
          "time_connect",
          "time_appconnect"
        ]
      },
      {
        "label": "用差值拆段且识别TTFB边界",
        "any": [
          "差值",
          "累计",
          "time_starttransfer"
        ]
      },
      {
        "label": "地区/DNS/CDN对照",
        "any": [
          "地区",
          "DNS",
          "CDN"
        ]
      },
      {
        "label": "保留SNI证书与受控排查",
        "any": [
          "--resolve",
          "SNI",
          "证书校验"
        ]
      },
      {
        "label": "联合源站日志与业务回归",
        "any": [
          "upstream",
          "trace ID",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "time_starttransfer=2s，time_appconnect=0.2s，是否能断言数据库用了 1.8s？",
      "reference": "不能。差值还包含请求发送、网络、网关排队/回源、应用线程与业务逻辑、其他依赖。关联请求 ID、网关 upstream 时间及应用 Trace/SQL 指标才能进一步拆分。",
      "criteria": [
        {
          "label": "TTFB不等于数据库时间",
          "any": [
            "请求发送",
            "网络",
            "网关排队"
          ]
        },
        {
          "label": "链路日志进一步拆分",
          "any": [
            "Trace",
            "upstream",
            "SQL指标"
          ]
        }
      ]
    }
  },
  "1133": {
    "criteria": [
      {
        "label": "生命周期与首次未受控",
        "any": [
          "install",
          "waiting",
          "activate"
        ]
      },
      {
        "label": "HTTP与CacheStorage边界",
        "any": [
          "Cache API",
          "HTTP",
          "freshness"
        ]
      },
      {
        "label": "有界导航回退及完整版本",
        "any": [
          "网络优先",
          "完整",
          "版本"
        ]
      },
      {
        "label": "保护私有数据及活动编辑",
        "any": [
          "私有",
          "草稿",
          "skipWaiting"
        ]
      },
      {
        "label": "真实跨代/弱网络测试",
        "any": [
          "弱网",
          "离线",
          "多tab"
        ]
      }
    ],
    "followup": {
      "prompt": "新SW准备好时另一个Tab正在录屏，可以立即skipWaiting并清空老缓存再强刷吗？",
      "reference": "不能。先检查活跃任务，确保新旧完整资源可共存，待安全时点启用；只清无引用旧版本，不能清用户学习/草稿。测试多tab及旧代离线重连。",
      "criteria": [
        {
          "label": "安全启用不强刷",
          "any": [
            "录屏",
            "等待",
            "完整版本",
            "检查活跃任务",
            "安全时点启用",
            "新旧完整资源可共存"
          ]
        },
        {
          "label": "验证数据保留",
          "any": [
            "多tab",
            "离线",
            "草稿"
          ]
        }
      ]
    }
  },
  "1145": {
    "criteria": [
      {
        "label": "同一不可变制品逐级晋级",
        "any": [
          "digest",
          "一次构建",
          "制品"
        ]
      },
      {
        "label": "自动测试和人工门禁",
        "any": [
          "门禁",
          "审批",
          "staging"
        ]
      },
      {
        "label": "环境权限和凭据作用域",
        "any": [
          "受保护环境",
          "最小权限",
          "凭据"
        ]
      },
      {
        "label": "并行部署控制",
        "any": [
          "resource_group",
          "序列化",
          "旧部署"
        ]
      },
      {
        "label": "灰度回退及数据兼容",
        "any": [
          "灰度",
          "回退",
          "migration"
        ]
      }
    ],
    "followup": {
      "prompt": "同一个提交在 staging 测试通过，生产 job 又执行 docker build，为什么仍有风险？",
      "reference": "依赖、基础镜像、构建参数或外部网络可能变化，得到的镜像不再是已测试的二进制制品。将 staging 验证过的不可变 digest 晋级到 prod，环境差异通过受控配置而非重新构建注入。",
      "criteria": [
        {
          "label": "重新构建产生不确定性",
          "any": [
            "依赖变化",
            "基础镜像",
            "不同产物"
          ]
        },
        {
          "label": "晋级已测不可变digest",
          "any": [
            "digest",
            "一次构建",
            "不可变"
          ]
        }
      ]
    }
  },
  "1154": {
    "criteria": [
      {
        "label": "Kafka内部事务处理offset和输出",
        "any": [
          "sendOffsetsToTransaction",
          "Kafka事务",
          "offset"
        ]
      },
      {
        "label": "read_committed只读已提交事务",
        "any": [
          "read_committed",
          "已提交"
        ]
      },
      {
        "label": "MySQL外部副作用不自动原子",
        "any": [
          "MySQL",
          "外部系统",
          "原子域"
        ]
      },
      {
        "label": "业务幂等与本地事务",
        "any": [
          "唯一键",
          "幂等",
          "本地事务"
        ]
      },
      {
        "label": "Outbox及崩溃验证",
        "any": [
          "Outbox",
          "CDC",
          "重投"
        ]
      }
    ],
    "followup": {
      "prompt": "Kafka 消费者事务提交成功，但 MySQL 更新失败，Kafka Exactly-Once 是否保证库存已扣减？",
      "reference": "不保证，MySQL 不在同一个 Kafka 事务内。采用本地事务提交库存及去重+Outbox，确认数据库成功再提交消费位移；遇到故障让消息重投并依赖幂等处理与对账，不能仅依赖 Kafka 事务。",
      "criteria": [
        {
          "label": "外部数据库不在 Kafka事务",
          "any": [
            "MySQL",
            "外部",
            "不保证"
          ]
        },
        {
          "label": "本地事务+幂等与位移",
          "any": [
            "Outbox",
            "幂等",
            "位移"
          ]
        }
      ]
    }
  },
  "1155": {
    "criteria": [
      {
        "label": "恢复位移",
        "any": [
          "提交位移",
          "offset",
          "__consumer_offsets"
        ]
      },
      {
        "label": "处理成功与提交分离",
        "any": [
          "业务完成",
          "位移未提交"
        ]
      },
      {
        "label": "重复消费幂等",
        "any": [
          "幂等",
          "去重"
        ]
      },
      {
        "label": "缺少或无效位移重置",
        "any": [
          "auto.offset.reset",
          "位移不可用"
        ]
      }
    ],
    "followup": {
      "prompt": "数据库写入成功，但提交 offset 前消费者宕机，重启后可能发生什么？",
      "reference": "可能从之前已提交位移重读这条消息；业务侧基于唯一业务键等幂等处理，再在正确时点提交。",
      "criteria": [
        {
          "label": "重复消费原因",
          "any": [
            "重读",
            "重复",
            "已提交位移"
          ]
        },
        {
          "label": "幂等与提交",
          "any": [
            "幂等",
            "唯一键"
          ]
        }
      ]
    }
  },
  "1180": {
    "criteria": [
      {
        "label": "KV缓存历史key/value",
        "any": [
          "key/value",
          "KV Cache",
          "历史 token"
        ]
      },
      {
        "label": "token数条件下增长",
        "any": [
          "token数",
          "线性"
        ]
      },
      {
        "label": "架构精度与批量",
        "any": [
          "KV头",
          "量化",
          "精度",
          "批量"
        ]
      },
      {
        "label": "推理显存其他组成",
        "any": [
          "权重",
          "运行时",
          "中间激活"
        ]
      }
    ],
    "followup": {
      "prompt": "两个模型层数相同，为什么 GQA 模型的 KV Cache 可能更小？",
      "reference": "GQA 使用较少 KV 头共享给多个query头；在其余条件相同时，历史token每层缓存更少。",
      "criteria": [
        {
          "label": "GQA减少KV头",
          "any": [
            "KV 头",
            "KV头",
            "共享"
          ]
        },
        {
          "label": "其余条件相同",
          "any": [
            "其余条件",
            "相同"
          ]
        }
      ]
    }
  },
  "1207": {
    "criteria": [
      {
        "label": "采集/表达式/通知三段",
        "any": [
          "Targets",
          "采集",
          "Alertmanager"
        ]
      },
      {
        "label": "分母、标签和空数据验证",
        "any": [
          "分母",
          "空数据",
          "标签"
        ]
      },
      {
        "label": "Counter先rate后聚合",
        "any": [
          "rate",
          "Counter",
          "sum"
        ]
      },
      {
        "label": "pending/firing与for",
        "any": [
          "pending",
          "firing",
          "for"
        ]
      },
      {
        "label": "低流量门槛和验证",
        "any": [
          "最小请求量",
          "低流量",
          "测试通知"
        ]
      }
    ],
    "followup": {
      "prompt": "Prometheus 已显示 firing，但值班人员手机仍没有通知，优先改 expr 还是检查哪里？",
      "reference": "expr 已触发，应先核实 Prometheus 到 Alertmanager 的发送是否成功，再核查 Alertmanager 的路由匹配、静默/抑制、接收器与下游通知渠道状态；用测试通知证明链路恢复。",
      "criteria": [
        {
          "label": "已触发不改表达式",
          "any": [
            "firing",
            "expr"
          ]
        },
        {
          "label": "检查通知路由抑制及渠道",
          "any": [
            "route",
            "silence",
            "inhibition",
            "receiver",
            "路由匹配",
            "静默",
            "抑制",
            "接收器",
            "通知渠道"
          ]
        }
      ]
    }
  },
  "1227": {
    "criteria": [
      {
        "label": "异步复制与旧主写入风险",
        "any": [
          "异步复制",
          "双主",
          "网络分区"
        ]
      },
      {
        "label": "Sentinel 和具体角色取证",
        "any": [
          "ROLE",
          "INFO replication",
          "offset"
        ]
      },
      {
        "label": "隔离旧主及保留对账",
        "any": [
          "隔离",
          "备份",
          "对账"
        ]
      },
      {
        "label": "min replicas和可用性取舍",
        "any": [
          "min-replicas-to-write",
          "min-replicas-max-lag"
        ]
      },
      {
        "label": "验证故障切换和数据",
        "any": [
          "故障演练",
          "数据丢失",
          "复制延迟"
        ]
      }
    ],
    "followup": {
      "prompt": "设置 min-replicas-to-write=1 是否保证切换时零数据丢失？",
      "reference": "不保证。该设置根据已连接副本和最近 ACK 延迟判断能否接受写，单次写仍可能尚未到新主副本。收紧阈值会减少风险但可能在副本故障时拒写；必须核对一致性目标与对账恢复策略。",
      "criteria": [
        {
          "label": "异步 ACK 不是单写强确认",
          "any": [
            "异步",
            "ACK",
            "单次写"
          ]
        },
        {
          "label": "风险与可用性取舍",
          "any": [
            "拒写",
            "可用性",
            "对账"
          ]
        }
      ]
    }
  },
  "1250": {
    "criteria": [
      {
        "label": "Broker与框架重试边界",
        "any": [
          "Spring",
          "默认",
          "初次"
        ]
      },
      {
        "label": "区分永久与暂态错误",
        "any": [
          "非可重试",
          "退避",
          "反序列化"
        ]
      },
      {
        "label": "恢复器及DLT成功才推进",
        "any": [
          "DeadLetter",
          "DLT",
          "确认"
        ]
      },
      {
        "label": "顺序与poll约束",
        "any": [
          "顺序",
          "max.poll.interval",
          "分区"
        ]
      },
      {
        "label": "幂等告警及对账",
        "any": [
          "幂等",
          "补偿",
          "告警"
        ]
      }
    ],
    "followup": {
      "prompt": "DefaultErrorHandler恢复器把死信发出但Broker未确认或回调失败，能直接提交当前offset吗？",
      "reference": "不能默认为已可靠移交，要让恢复失败可见并保留待处理状态，按实际AckMode确认，在授权环境测试DLT不可用时不跳过，业务幂等并补偿。",
      "criteria": [
        {
          "label": "死信未确认不可推进",
          "any": [
            "确认",
            "恢复失败",
            "offset"
          ]
        },
        {
          "label": "验证与补偿",
          "any": [
            "幂等",
            "对账",
            "告警"
          ]
        }
      ]
    }
  },
  "1252": {
    "criteria": [
      {
        "label": "send语义和异步结果",
        "any": [
          "Future",
          "回调",
          "异步"
        ]
      },
      {
        "label": "新旧SpringAPI版本",
        "any": [
          "CompletableFuture",
          "whenComplete",
          "addCallback"
        ]
      },
      {
        "label": "重试/总时限与max.block边界",
        "any": [
          "delivery.timeout.ms",
          "retry",
          "max.block.ms"
        ]
      },
      {
        "label": "acks/minISR与幂等限制",
        "any": [
          "min.insync.replicas",
          "acks",
          "幂等"
        ]
      },
      {
        "label": "未知结果处理和验证",
        "any": [
          "超时",
          "未知",
          "Outbox",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "Producer因delivery.timeout.ms超时，是否能判定Broker肯定没有写并直接生成新业务ID重发？",
      "reference": "不能，原写入可能成功但确认丢失。记录原稳定事件ID与待确认状态，按业务幂等和可恢复Outbox/对账处理重投；同时检查实际错误和配置。",
      "criteria": [
        {
          "label": "未知结果不可断言未写",
          "any": [
            "超时",
            "未知",
            "确认"
          ]
        },
        {
          "label": "使用稳定ID防副作用",
          "any": [
            "幂等",
            "事件ID",
            "对账"
          ]
        }
      ]
    }
  },
  "1253": {
    "criteria": [
      {
        "label": "Rebalance原因与消费组状态",
        "any": [
          "Rebalance",
          "consumer-groups",
          "lag"
        ]
      },
      {
        "label": "区分poll及心跳/session",
        "any": [
          "max.poll.interval.ms",
          "session timeout",
          "heartbeat"
        ]
      },
      {
        "label": "批次和下游背压",
        "any": [
          "max.poll.records",
          "背压",
          "分区热点"
        ]
      },
      {
        "label": "正确提交offset及幂等",
        "any": [
          "offset",
          "幂等",
          "提前提交"
        ]
      },
      {
        "label": "恢复验证及部署演练",
        "any": [
          "lag",
          "滚动发布",
          "重平衡次数"
        ]
      }
    ],
    "followup": {
      "prompt": "将 max.poll.interval.ms 从 5 分钟调到 1 小时就能解决重复消费吗？",
      "reference": "只能减少某些 poll timeout，无法解决进程失败、下游卡顿、分区变更或 offset 提交与业务副作用不原子的重复问题；长超时还会延长处理失效检测。缩短批次、修复下游并保证业务幂等与正确提交。",
      "criteria": [
        {
          "label": "仅缓解poll超时的边界",
          "any": [
            "poll",
            "超时",
            "失效检测"
          ]
        },
        {
          "label": "下游修复和幂等提交",
          "any": [
            "背压",
            "幂等",
            "offset"
          ]
        }
      ]
    }
  },
  "1347": {
    "criteria": [
      {
        "label": "慢日志与实际瓶颈",
        "any": [
          "慢查询",
          "rows_examined",
          "锁等待"
        ]
      },
      {
        "label": "计划关键字段",
        "any": [
          "EXPLAIN",
          "rows",
          "filtered",
          "key"
        ]
      },
      {
        "label": "ANALYZE实际执行边界",
        "any": [
          "EXPLAIN ANALYZE",
          "实际执行",
          "受控"
        ]
      },
      {
        "label": "复合索引与选择性",
        "any": [
          "复合索引",
          "user_id",
          "created_at"
        ]
      },
      {
        "label": "写入成本与压测",
        "any": [
          "写入成本",
          "P95",
          "压测"
        ]
      }
    ],
    "followup": {
      "prompt": "EXPLAIN 估计 100 行，但 EXPLAIN ANALYZE 实际处理 100 万行，如何判断原因？",
      "reference": "核对统计信息过时、列分布倾斜、关联性、函数/隐式类型转换和查询参数差异；在受控条件下更新统计（例如 ANALYZE TABLE）或改索引/SQL，复查计划与实际耗时，不直接强制固定计划。",
      "criteria": [
        {
          "label": "统计偏差/数据倾斜",
          "any": [
            "统计信息",
            "倾斜",
            "选择性"
          ]
        },
        {
          "label": "受控更新统计和复核",
          "any": [
            "ANALYZE TABLE",
            "复查",
            "实际耗时"
          ]
        }
      ]
    }
  },
  "1406": {
    "criteria": [
      {
        "label": "召回覆盖",
        "any": [
          "召回",
          "候选覆盖"
        ]
      },
      {
        "label": "粗排和精排目标",
        "any": [
          "粗排",
          "精排"
        ]
      },
      {
        "label": "列表重排",
        "any": [
          "重排",
          "多样性"
        ]
      },
      {
        "label": "串行耗时正确",
        "any": [
          "1600ms",
          "2400ms",
          "800ms"
        ]
      },
      {
        "label": "批量实测非理论",
        "any": [
          "批大小",
          "P99",
          "资源竞争"
        ]
      }
    ],
    "followup": {
      "prompt": "粗排2000条、单条0.15毫秒，若都串行，能在50毫秒内完成吗？",
      "reference": "不能，仅粗排串行2000×0.15=300毫秒，超过50毫秒。可以测试批处理与并行、缩小候选或模型开销，但仍需用P99等真实延迟与质量确认。",
      "criteria": [
        {
          "label": "单位算术",
          "any": [
            "300毫秒",
            "300ms"
          ]
        },
        {
          "label": "批量与真实延迟",
          "any": [
            "批处理",
            "P99",
            "并行"
          ]
        }
      ]
    }
  },
  "1434": {
    "criteria": [
      {
        "label": "区分历史快照和实际游标",
        "any": [
          "SQL_ID",
          "child cursor",
          "plan hash"
        ]
      },
      {
        "label": "实际执行统计与估算",
        "any": [
          "DISPLAY_CURSOR",
          "ALLSTATS",
          "A-Rows"
        ]
      },
      {
        "label": "分析基数读等待",
        "any": [
          "基数",
          "逻辑读",
          "等待"
        ]
      },
      {
        "label": "验证好的plan hash再加载",
        "any": [
          "plan_hash_value",
          "已验证",
          "手工加载"
        ]
      },
      {
        "label": "监控回归和授权边界",
        "any": [
          "回退",
          "授权",
          "许可"
        ]
      }
    ],
    "followup": {
      "prompt": "同一SQL_ID有多个 child cursor，怎么避免把慢计划也装进 baseline？",
      "reference": "首先按实际执行指标比较代表性参数、定位已验证好的 plan_hash_value，再按正确游标来源加载选定计划；手工加载不会自动证明它更快，变更后回验并保留回退。",
      "criteria": [
        {
          "label": "明确目标计划",
          "any": [
            "plan_hash_value",
            "child cursor"
          ]
        },
        {
          "label": "证明与回退",
          "any": [
            "实际执行",
            "回验",
            "回退"
          ]
        }
      ]
    }
  },
  "1555": {
    "criteria": [
      {
        "label": "Trace与父Span上下文",
        "any": [
          "Trace ID",
          "Span ID",
          "traceparent"
        ]
      },
      {
        "label": "inject/extract与代理/异步",
        "any": [
          "inject",
          "extract",
          "消息元数据"
        ]
      },
      {
        "label": "关联日志及导出取证",
        "any": [
          "日志关联",
          "collector",
          "exporter"
        ]
      },
      {
        "label": "head/tail取舍",
        "any": [
          "head sampling",
          "tail sampling",
          "采样"
        ]
      },
      {
        "label": "baggage与隐私边界",
        "any": [
          "baggage",
          "个人数据",
          "信任边界"
        ]
      }
    ],
    "followup": {
      "prompt": "将每个用户的 ID 放入 Prometheus label，并同时做 baggage，有什么风险？",
      "reference": "大量唯一值会产生高基数时间序列，增加存储和查询成本；baggage 会跨服务边界传播，可能暴露个人信息。用低基数业务维度做指标；如确需受控排障，在授权且最小化的日志/trace 允许字段中记录脱敏标识。",
      "criteria": [
        {
          "label": "高基数成本",
          "any": [
            "高基数",
            "时间序列"
          ]
        },
        {
          "label": "跨界隐私和最小化",
          "any": [
            "隐私",
            "脱敏",
            "个人信息",
            "最小化"
          ]
        }
      ]
    }
  },
  "1604": {
    "criteria": [
      {
        "label": "共同可见评分",
        "any": [
          "共同评分",
          "pairs"
        ]
      },
      {
        "label": "相似度归一",
        "any": [
          "余弦",
          "cosine"
        ]
      },
      {
        "label": "正确加权平均",
        "any": [
          "权重和",
          "/den"
        ]
      },
      {
        "label": "避免已评分",
        "any": [
          "未观察",
          "R[uid][i]!=0"
        ]
      },
      {
        "label": "边界与评估",
        "any": [
          "冷启动",
          "时间划分"
        ]
      }
    ],
    "followup": {
      "prompt": "同一候选两个近邻评分5、3，相似度0.8和0.2。加权均值是多少？只有相似度0.2的一个邻居给4分呢？",
      "reference": "前者(0.8×5+0.2×3)/(0.8+0.2)=4.6，后者(0.2×4)/0.2=4。权重和为0或无邻居时应明确回退。",
      "criteria": [
        {
          "label": "归一结果",
          "any": [
            "4.6"
          ]
        },
        {
          "label": "单邻居和零权重",
          "any": [
            "0.2×4",
            "权重和为0",
            "无邻居"
          ]
        }
      ]
    }
  },
  "1614": {
    "criteria": [
      {
        "label": "区分阻塞死锁膨胀",
        "any": [
          "阻塞",
          "死锁",
          "MVCC"
        ]
      },
      {
        "label": "锁链取证",
        "any": [
          "pg_stat_activity",
          "pg_blocking_pids",
          "pg_locks"
        ]
      },
      {
        "label": "旧行和autovacuum指标",
        "any": [
          "n_dead_tup",
          "autovacuum",
          "长事务"
        ]
      },
      {
        "label": "协调事务和维护风险",
        "any": [
          "rollback",
          "强锁",
          "VACUUM FULL"
        ]
      },
      {
        "label": "验证等待和增长趋势",
        "any": [
          "查询延迟",
          "死元组",
          "表大小"
        ]
      }
    ],
    "followup": {
      "prompt": "普通 VACUUM 执行成功，但 df 看到的磁盘占用没下降，是故障吗？",
      "reference": "不一定。普通 VACUUM 主要将旧行版本释放成表内可复用空间，通常不会像重写表那样明显归还操作系统空间。真正需要缩小文件时评估额外空间、强锁、维护窗口和备份，再选适合的重写/维护方案。",
      "criteria": [
        {
          "label": "普通VACUUM回收内部空间",
          "any": [
            "可复用",
            "表内",
            "内部空间"
          ]
        },
        {
          "label": "FULL强锁与维护窗",
          "any": [
            "VACUUM FULL",
            "强锁",
            "维护窗口"
          ]
        }
      ]
    }
  },
  "1629": {
    "criteria": [
      {
        "label": "首访与导航分段",
        "any": [
          "TTFB",
          "LCP",
          "hydration"
        ]
      },
      {
        "label": "服务端到下游证据",
        "any": [
          "请求ID",
          "链路",
          "Nitro"
        ]
      },
      {
        "label": "重复请求版本边界",
        "any": [
          "useAsyncData",
          "useFetch",
          "payload"
        ]
      },
      {
        "label": "性能优化与共享缓存隔离",
        "any": [
          "个性化",
          "缓存",
          "lazy"
        ]
      },
      {
        "label": "弱网多账号回验",
        "any": [
          "弱网",
          "账号",
          "时延"
        ]
      }
    ],
    "followup": {
      "prompt": "服务端接口90ms，浏览器仍等4秒，直接开启共享缓存就能解决吗？",
      "reference": "不能。先按同请求区分连接、HTML、静态资源、hydration和重复请求；公共页面才可按规则缓存，用户身份数据不共享；优化后测首访、返回和多账号。",
      "criteria": [
        {
          "label": "定位证据",
          "any": [
            "TTFB",
            "hydration",
            "请求"
          ]
        },
        {
          "label": "缓存安全",
          "any": [
            "私有",
            "个性化",
            "多账号"
          ]
        }
      ]
    }
  },
  "1635": {
    "criteria": [
      {
        "label": "区分heap/external/RSS",
        "any": [
          "heapUsed",
          "external",
          "RSS"
        ]
      },
      {
        "label": "等量负载与GC基线",
        "any": [
          "GC",
          "平台",
          "同等负载"
        ]
      },
      {
        "label": "证据引用路径",
        "any": [
          "retained size",
          "引用",
          "快照"
        ]
      },
      {
        "label": "安全隔离与脱敏",
        "any": [
          "暂停",
          "隔离",
          "敏感数据"
        ]
      },
      {
        "label": "修复及验证",
        "any": [
          "TTL",
          "清理",
          "回测"
        ]
      }
    ],
    "followup": {
      "prompt": "heapUsed空闲后稳定但RSS不断增加，能断言JS对象泄漏并立刻在生产抓两次快照吗？",
      "reference": "不能。RSS包括原生分配、Buffer/外部内存、分配器等；查external与arrayBuffers、原生指标，必要时获准隔离副本采集并防快照停顿及泄露。",
      "criteria": [
        {
          "label": "堆与RSS不同",
          "any": [
            "external",
            "原生",
            "Buffer"
          ]
        },
        {
          "label": "取证风险",
          "any": [
            "隔离",
            "快照",
            "授权"
          ]
        }
      ]
    }
  },
  "1646": {
    "criteria": [
      {
        "label": "Profiler确认瓶颈",
        "any": [
          "Profiler",
          "等待",
          "trace"
        ]
      },
      {
        "label": "并发及prefetch",
        "any": [
          "prefetch",
          "AUTOTUNE",
          "interleave"
        ]
      },
      {
        "label": "缓存随机性语义",
        "any": [
          "cache",
          "shuffle",
          "随机增强"
        ]
      },
      {
        "label": "形状与数据完整性",
        "any": [
          "batch",
          "shard",
          "drop_remainder"
        ]
      },
      {
        "label": "相同条件对比吞吐内存",
        "any": [
          "吞吐",
          "样本",
          "内存"
        ]
      }
    ],
    "followup": {
      "prompt": "缓存放在随机数据增强之后的第一轮吞吐很快，应该保留吗？",
      "reference": "需要先确认期望语义：cache后会复用首次缓存的增强结果；需每轮变化则将随机增强移到cache之后并核对shuffle、重复与内存。",
      "criteria": [
        {
          "label": "识别随机结果固定",
          "any": [
            "随机增强",
            "缓存",
            "固定"
          ]
        },
        {
          "label": "调整及验证",
          "any": [
            "cache后",
            "样本",
            "吞吐"
          ]
        }
      ]
    }
  },
  "1693": {
    "criteria": [
      {
        "label": "分级授权与及时遏制",
        "any": [
          "授权",
          "分级",
          "隔离"
        ]
      },
      {
        "label": "可信证据、哈希和保管",
        "any": [
          "证据",
          "哈希",
          "保管"
        ]
      },
      {
        "label": "识别受影响范围与假设",
        "any": [
          "范围",
          "身份",
          "假设"
        ]
      },
      {
        "label": "可信重建与凭据治理",
        "any": [
          "重建",
          "凭据",
          "入口"
        ]
      },
      {
        "label": "恢复验证与复盘",
        "any": [
          "恢复",
          "验证",
          "复盘"
        ]
      }
    ],
    "followup": {
      "prompt": "疑似横向扩散正在持续，但还未拿到完整内存镜像。应该先做什么？",
      "reference": "优先按授权预案及时隔离、保护业务及数据，同时尽可能保存已有只读证据；由可信管理路径收集最小必要材料，记录未取到的证据及原因，不无限延误遏制。",
      "criteria": [
        {
          "label": "持续危害时优先遏制",
          "any": [
            "隔离",
            "遏制",
            "预案"
          ]
        },
        {
          "label": "同步保全及记记录",
          "any": [
            "证据",
            "保全",
            "记录"
          ]
        }
      ]
    }
  },
  "2031": {
    "criteria": [
      {
        "label": "健康颜色取决于主副分片",
        "any": [
          "主分片",
          "副本",
          "red",
          "yellow"
        ]
      },
      {
        "label": "分片原因与磁盘诊断",
        "any": [
          "allocation/explain",
          "_cat/shards",
          "水位"
        ]
      },
      {
        "label": "内存和写线程池分开诊断",
        "any": [
          "heap",
          "GC",
          "thread_pool",
          "rejected"
        ]
      },
      {
        "label": "安全恢复与限流",
        "any": [
          "限流",
          "快照",
          "恢复节点"
        ]
      },
      {
        "label": "业务写入/搜索回归",
        "any": [
          "写入成功率",
          "查询",
          "分片恢复"
        ]
      }
    ],
    "followup": {
      "prompt": "allocation explain 显示没有有效主分片副本，能直接分配空主分片让集群变绿吗？",
      "reference": "这可能永久丢失原分片数据，只能在确认无可恢复副本与快照、明确业务影响、授权并备份现状后作为最后手段；先恢复原节点、验证快照和重建索引来源。",
      "criteria": [
        {
          "label": "空主分片的数据丢失风险",
          "any": [
            "丢失",
            "空主分片",
            "永久"
          ]
        },
        {
          "label": "优先恢复可用副本与快照",
          "any": [
            "快照",
            "有效副本",
            "恢复原节点"
          ]
        }
      ]
    }
  },
  "2135": {
    "criteria": [
      {
        "label": "正确loss logits",
        "any": [
          "from_logits=True"
        ]
      },
      {
        "label": "梯度记录范围",
        "any": [
          "GradientTape",
          "梯度"
        ]
      },
      {
        "label": "预热真实更新",
        "any": [
          "LearningRateSchedule",
          "optimizer.iterations"
        ]
      },
      {
        "label": "裁剪在更新前",
        "any": [
          "clip_by_global_norm"
        ]
      },
      {
        "label": "梯度边界",
        "any": [
          "None",
          "nonfinite"
        ]
      }
    ],
    "followup": {
      "prompt": "base_lr=0.002，预热20个step，采用示例(step+1)/20的schedule，step 0、19、20的学习率？",
      "reference": "step 0是0.0001，step 19达到0.002，之后保持0.002；schedule读optimizer迭代步数。若混合精度先按API恢复梯度尺度再裁剪。",
      "criteria": [
        {
          "label": "线性预热数值",
          "any": [
            "0.0001",
            "0.002"
          ]
        },
        {
          "label": "优化器步数或scale",
          "any": [
            "迭代步数",
            "梯度尺度"
          ]
        }
      ]
    }
  },
  "2211": {
    "criteria": [
      {
        "label": "序列维倒数第二",
        "any": [
          "shape[-2]",
          "倒数第二维"
        ]
      },
      {
        "label": "因果下三角",
        "any": [
          "tril",
          "下三角"
        ]
      },
      {
        "label": "softmax前屏蔽",
        "any": [
          "masked_fill",
          "负无穷"
        ]
      },
      {
        "label": "缓存偏移",
        "any": [
          "缓存",
          "位置偏移"
        ]
      },
      {
        "label": "数值例",
        "any": [
          "[1,2,4]",
          "1.,2.,4."
        ]
      }
    ],
    "followup": {
      "prompt": "V每个位置分别为2、4、9，Q/K全0，无padding，因果注意力输出三位置是什么？",
      "reference": "第一位置2，第二位置平均(2+4)/2=3，第三位置(2+4+9)/3=5。原因是下三角保留可见位置并在每行softmax归一。",
      "criteria": [
        {
          "label": "正确输出",
          "any": [
            "2，第二位置",
            "第三位置",
            "=5"
          ]
        },
        {
          "label": "可见及归一化",
          "any": [
            "下三角",
            "softmax"
          ]
        }
      ]
    }
  },
  "2301": {
    "criteria": [
      {
        "label": "确定超时在哪一跳",
        "any": [
          "上游",
          "逐跳",
          "网关日志"
        ]
      },
      {
        "label": "upstream计时区分阶段",
        "any": [
          "upstream_connect_time",
          "upstream_response_time",
          "upstream_header_time"
        ]
      },
      {
        "label": "核对应用与依赖",
        "any": [
          "连接池",
          "线程池",
          "慢SQL",
          "链路追踪"
        ]
      },
      {
        "label": "有证据止血和回退",
        "any": [
          "摘除",
          "回滚",
          "限流"
        ]
      },
      {
        "label": "超时非幂等与业务验证",
        "any": [
          "幂等",
          "POST",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "一笔扣款请求收到 504，业务方能立刻重新扣款吗？",
      "reference": "不能。上游可能已执行成功但响应未按时到达。按原业务订单号查询状态，或用同一幂等键安全重放；服务端唯一键/去重记录与事务保证不会多次扣款，未解决时走对账补偿。",
      "criteria": [
        {
          "label": "504不证明没有执行",
          "any": [
            "已经执行",
            "未知",
            "响应"
          ]
        },
        {
          "label": "同幂等键/状态查询",
          "any": [
            "幂等键",
            "查询状态",
            "对账"
          ]
        }
      ]
    }
  }
};
