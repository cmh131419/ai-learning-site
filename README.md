# AI 落地学习站

面向 **Codex（AI 工程搭档）· WorkBuddy（桌面智能工作台）· FDE（企业 AI 应用落地）· DeepSeek Harness（AI 智能体框架）** 的学习型网站。
「不做懂很多的人，做一个真正用起来的人」——每条路径都从小白视角出发：先搞懂，再动手，最后做出能用的东西。

## 快速开始

**方式一（最简单）：** 直接用浏览器打开 `index.html` 即可，无需安装任何环境。

**方式二：** 用任意静态服务器运行（可选）：

```bash
# Node.js
npx serve .
# 或 Python
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

## 内容总览

| 模块 | 内容 |
|---|---|
| **Codex 路径**（10 课） | 参考《Codex 橙皮书》整理：认识 Codex、安装与安全、AGENTS.md / Skill / MCP / Git、标准工作流、实战交付 |
| **WorkBuddy 路径**（10 课） | 五步进阶：核心概念 → 基础操作（Ask/Plan/Craft）→ Skill/专家/连接器 → 高阶技巧与避坑 → 实战案例 |
| **FDE 路径**（12 课） | 基于七大核心能力框架：角色思维 → 企业诊断 → 方案设计与交付 → GEO 获客、30 天计划与案例沉淀 |
| **DeepSeek Harness 路径**（11 课） | 下载安装与使用教程：认识 dsh → npx / 免安装版 / 源码构建 → 首次配置（密钥/工作区/插件）→ Codex 联动与避坑 |
| **实战案例库**（5 例） | TP50 点胶机、制造业 AI 获客、企业知识库、电商 AI 短视频、坤达康 GEO/FDE 样板 |
| **组合工作流** | Codex × WorkBuddy × FDE 三步协作法 + 联合实战闭环 |

## 功能

- **课程结构**：每节课含「学习目标 → 课程内容 → 本节要点 → 小节测验」
- **学习进度**：标记完成，自动统计路径与总进度（浏览器 localStorage 保存）
- **小节测验**：选择题即时反馈 + 答案解析
- **课程搜索**：首页可搜索全部课程
- **案例库 / 组合工作流**：独立页面，可随时扩展
- **深色/浅色模式**：右上角切换，自动记忆偏好
- **上/下一课导航** + 课程侧边栏

## 目录结构

```
ai-learning-site/
├── index.html          # 页面骨架
├── css/
│   └── style.css       # 样式（含深色模式）
└── js/
    ├── content.js      # 课程数据 v3（43 课 + 5 案例 + 组合工作流）
    └── app.js          # 路由 / 渲染 / 进度 / 测验 / 搜索
```

## 内容来源

- 「陈木火 AI企业落地资产库 v1.0」：FDE 七大核心能力、30 天训练计划、交付流程、解决方案库、真实案例、Codex 永久记忆库工作流
- 个人学习网站 muhuo.netlify.app：Codex 橙皮书 10 阶段路线、WorkBuddy 五步教程与案例、组合工作流
- DeepSeek Harness：官方 README（deepseek-ai/deepseek-harness）、ai-indeed 安装教程、社区免安装版与 dsh-codex-connect 插件文档

## 自定义扩展

编辑 `js/content.js`：

- `TRACKS` 数组：增删路径、模块、课程（含测验）
- `CASES` 数组：增删实战案例（id / 痛点 / 方案 / 步骤 / 结果）
- `COMBO` 对象：调整组合工作流步骤与实战清单

```js
// 课程结构示例
{
  id: "track-id", title: "路径名", subtitle: "副标题", icon: "🤖", color: "#6366f1",
  desc: "路径介绍", tags: ["标签"],
  modules: [{
    title: "模块名",
    lessons: [{
      id: "lesson-id", title: "课程名",
      objectives: ["目标1"],
      sections: [{ h: "小节标题", p: "段落", list: ["要点"], code: "代码", tip: "提示" }],
      summary: ["本节要点"],
      quiz: [{ q: "题目", options: ["A", "B", "C"], answer: 1, explain: "解析" }]
    }]
  }]
}
```
