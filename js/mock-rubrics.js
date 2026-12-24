/* 原创实战面试题可人工核对考点；规则关键词仅作复盘提示，不代表能力评分。 */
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
            "从头",
            "幂等"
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
            "receiver"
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
