const zh = {
  // === Common ===
  common: {
    save: "保存",
    cancel: "取消",
    close: "关闭",
    retry: "重试",
    add: "添加",
    edit: "编辑",
    delete: "删除",
    confirm: "确认",
    search: "搜索",
    copy: "复制",
    copied: "已复制",
    version: "版本",
    loading: "加载中...",
    user: "用户",
    settings: "设置",
  },

  // === Network & Errors ===
  error: {
    networkOffline: "网络已断开，部分功能不可用",
    networkRestored: "网络已恢复",
    networkFailed: "网络连接失败，请检查网络",
    authExpired: "登录已过期，请重新登录",
    requestFailed: "请求失败",
    serviceUnavailable: "服务暂不可用，请稍后重试",
    serverError: "服务器错误，请稍后重试",
    requestCancelled: "请求已取消",
    networkConnectionFailed: "网络连接失败",
    unknownError: "发生未知错误",
    somethingWrong: "出了点问题",
    unknownAppError: "应用遇到了一个未知错误",
    componentRenderError: "组件渲染异常",
    unknownComponent: "未知组件",
    incompleteData: "组件数据不完整",
    missingField: (key: string) => `缺少必填字段 "${key}"`,
    shouldBeArray: (key: string) => `"${key}" 应为数组`,
    shouldBeObject: (key: string) => `"${key}" 应为对象`,
    shouldBeString: (key: string) => `"${key}" 应为字符串`,
    shouldBeNumber: (key: string) => `"${key}" 应为数字`,
    cannotConnectBackend: "无法连接后端服务",
    noServicesAvailable: "暂无可用服务，请检查后端配置",
    loadHistoryFailed: "加载对话历史失败",
  },

  // === Chat ===
  chat: {
    newChat: "新对话",
    history: "历史对话",
    startNewChat: "开始新对话",
    askAnything: "询问任何问题...",
    queryWithServices: (count: number) => `使用 ${count} 个服务查询...`,
    stopGenerating: "停止生成",
    switchAuto: "切换 Auto",
    autoMode: "Auto 模式（AI 自动选择服务）",
    selectedServices: (count: number) => `已选 ${count} 个服务`,
    externalServices: "外部服务",
    greeting: "你好，今天想聊点什么？",
    regenerate: "重新生成",
    suggestionsLabel: "猜你想问",
    replyInInput: "在输入框回复 →",
    thinking: "思考中...",
    aiThinking: "AI 思考",
    synthesizing: "综合整理",
    queryService: "查询服务",
    plannedSteps: (count: number) => `规划了 ${count} 个步骤`,
    processing: "处理中...",
    collapseSidebar: "收起侧边栏",
    expandSidebar: "展开侧边栏",
    sourcesExpand: (count: number) => `引用来源 · ${count} 条`,
    sourcesCollapse: "收起来源",
    stepPlanner: "规划中...",
    stepExecutor: "执行中...",
  },

  // === Chat Suggestions ===
  suggestions: [
    { dot: "#f97316", label: "明天北京天气怎么样" },
    { dot: "#3b82f6", label: "对比 iPhone 16 Pro 和三星 S25 Ultra" },
    { dot: "#10b981", label: "帮我规划一个上海周末两日游" },
    { dot: "#8b5cf6", label: "2026 年最值得关注的 AI 产品有哪些" },
  ] as { dot: string; label: string }[],

  // === Time Formatting ===
  time: {
    today: "今天",
    yesterday: "昨天",
    daysAgo: (days: number) => `${days} 天前`,
    lastWeek: "上周",
  },

  // === Tab Bar ===
  tabs: {
    chat: "对话",
    skills: "能力",
    insights: "计划",
    profile: "关系",
  },

  // === Profile Page ===
  profile: {
    title: "用户中心",
    language: "语言",
    selectLanguage: "选择语言",
    current: "当前",
    stylePreference: "风格偏好",
    personaDescription: "人设描述",
    personaDescPlaceholder: "描述你的偏好和期望的交互方式...",
    styleTags: "风格标签",
    addTagPlaceholder: "添加标签...",
    editPersona: "编辑人设",
    saveSuccess: "保存成功",
  },

  // === Default Personas ===
  personas: {
    efficiency: {
      title: "效率达人",
      description: "注重效率，喜欢简洁明了的信息展示。",
      tags: ["简洁高效", "主动提醒", "日程规划", "智能分类"],
    },
    creative: {
      title: "创意模式",
      description: "希望AI能激发灵感，用更活泼有趣的方式交流。",
      tags: ["发散思维", "灵感激发", "趣味表达", "多元视角"],
    },
    learning: {
      title: "学习助手",
      description: "正在学习新知识，希望AI能耐心讲解概念。",
      tags: ["深入浅出", "知识梳理", "练习巩固", "进度追踪"],
    },
  },

  // === Desktop Settings Modal ===
  settings: {
    title: "设置",
    accountSettings: "账号设置",
    notificationManagement: "通知管理",
    privacySecurity: "隐私与安全",
    language: "语言",
    helpCenter: "帮助中心",
    personalInfo: "个人信息",
    nickname: "昵称",
    phone: "手机",
    email: "邮箱",
    unbound: "未绑定",
    securitySettings: "安全设置",
    changePassword: "修改密码",
    lastChanged: "上次修改: 30 天前",
    twoFactorAuth: "两步验证",
    notEnabled: "未开启",
    notifications: "消息通知",
    pushNotification: "推送通知",
    pushNotificationDesc: "接收应用推送消息",
    dealAlerts: "好价提醒",
    dealAlertsDesc: "关注商品降价时通知",
    priceAlerts: "价格预警",
    priceAlertsDesc: "达到目标价格时通知",
    newContent: "新内容推荐",
    newContentDesc: "感兴趣的评测和攻略",
    systemNotification: "系统通知",
    systemNotificationDesc: "版本更新和活动公告",
    dataPrivacy: "数据与隐私",
    dataCollection: "数据收集",
    dataCollectionDesc: "帮助我们改善产品体验",
    crashReport: "崩溃报告",
    crashReportDesc: "自动发送崩溃日志",
    personalizedRecommend: "个性化推荐",
    personalizedRecommendDesc: "基于使用习惯优化推荐",
    selectLanguage: "选择语言",
    faq: "常见问题",
    faqAiAssistant: "如何使用 AI 助手？",
    faqExternalServices: "外部服务是什么？",
    faqSwitchPersona: "如何切换 AI 人格？",
    about: "关于",
    version: "版本",
    termsOfService: "用户协议",
    privacyPolicy: "隐私政策",
  },

  // === Languages list ===
  languages: {
    "zh-CN": "简体中文",
    "en": "English",
  },

  // === Primitives ===
  primitives: {
    noData: "暂无数据",
    searchPlaceholder: "输入关键词重新搜索...",
    filterPlaceholder: "筛选...",
    all: "全部",
    notFound: (keyword: string) => `没有找到"${keyword}"相关内容`,
    noFilterResult: "没有符合条件的内容",
    clearFilter: "清除筛选",
    showing: (shown: number, total: number) => `显示 ${shown} / ${total} 条`,
    viewMore: "查看更多 →",
    view: "查看",
    viewOriginal: "查看原文 →",
    dataComparison: "数据对比",
    clearSort: "清除排序",
    price: "价",
    reviews: "条评价",
    default_: "默认",
    departureTime: "出发时间",
    duration: "耗时",
    hours: "小时",
    minutes: "分",
    viewDetails: "查看详情",
    options: "个选项",
    definition: "定义",
    knowledgePoint: "知识点",
    formula: "公式",
    comprehensive: "综合",
    nearest: "距离最近",
    highestRated: "评分最高",
    open: "营业中",
    closed: "已打烊",
    restaurant: "餐",
    hotel: "酒店",
    scenic: "景",
    parking: "停车",
    gasStation: "加油",
    hospital: "医",
    school: "学",
    navigate: "导航过去",
    learnMore: "了解更多",
    noNearbyPOI: "附近没有找到相关地点",
    nearbyPlaces: "附近地点",
    results: "个结果",
    noFilterPOI: "没有符合条件的地点",
    showingPOI: (shown: number, total: number) => `显示 ${shown} / ${total} 个`,
  },

  // === Weather ===
  weather: {
    sunny: "晴",
    cloudy: "多云",
    overcast: "阴",
    overcastAlt: "阴天",
    lightRain: "小雨",
    heavyRain: "大雨",
    thunderstorm: "雷阵雨",
    snow: "雪",
    sleet: "雨夹雪",
    fog: "雾",
    windy: "大风",
    haze: "霾",
    aqiExcellent: "优",
    aqiGood: "良",
    aqiLight: "轻度",
    aqiModerate: "中度",
    aqiHeavy: "重度",
    aqiSevere: "严重",
    feelsLike: "体感",
    humidity: "湿度",
    uvIndex: "紫外线",
    updated: "更新",
  },

  // === Skills Page (kept minimal - heavy content page) ===
  skills: {
    corePerception: "核心感知",
    lit: "已点亮",
    dependent: "已依赖",
    locked: "未解锁",
    insufficientPoints: "点数不足",
    canLight: "可点亮",
    litCount: (count: number) => `已点亮 ${count}`,
    example: "示例",
    consume: "消耗",
    points: (n: number) => `${n} 点`,
  },

  // === Insights Page ===
  insights: {
    title: "我的洞察",
    subtitle: "AI 对你的了解",
    weeklyMood: "本周心情",
    shoppingPreference: "购物偏好",
    importantDates: "重要日子",
    weeklyChats: "本周对话",
    savedAmount: "省钱金额",
    daysLater: "天后",
    happy: "开心",
    calm: "平静",
    low: "低落",
  },
};

export type Translations = {
  common: { [K in keyof typeof zh.common]: string };
  error: {
    [K in keyof typeof zh.error]: (typeof zh.error)[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : string;
  };
  chat: {
    [K in keyof typeof zh.chat]: (typeof zh.chat)[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : string;
  };
  suggestions: { dot: string; label: string }[];
  time: {
    [K in keyof typeof zh.time]: (typeof zh.time)[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : string;
  };
  tabs: { [K in keyof typeof zh.tabs]: string };
  profile: { [K in keyof typeof zh.profile]: string };
  personas: {
    [K in keyof typeof zh.personas]: {
      title: string;
      description: string;
      tags: readonly string[];
    };
  };
  settings: { [K in keyof typeof zh.settings]: string };
  languages: { [K in keyof typeof zh.languages]: string };
  primitives: {
    [K in keyof typeof zh.primitives]: (typeof zh.primitives)[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : string;
  };
  weather: { [K in keyof typeof zh.weather]: string };
  skills: {
    [K in keyof typeof zh.skills]: (typeof zh.skills)[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : string;
  };
  insights: { [K in keyof typeof zh.insights]: string };
};

export default zh;
