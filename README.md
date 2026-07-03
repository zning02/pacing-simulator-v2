# 广告预算 Pacing 曲线模拟器

一个纯前端的广告预算节奏模拟工具，帮助投放运营、增长分析师和预算 owner 模拟不同消耗节奏对剩余天数、转化成本和超耗风险的影响。

## 技术栈

- Vue 3 + TypeScript
- Vite
- Element Plus
- Pinia (状态管理)
- Vue Router
- ECharts (数据可视化)
- localStorage (数据持久化)

## 项目结构

```
├── src/
│   ├── components/        # 通用组件
│   ├── data/              # Seed 数据
│   ├── pages/             # 页面组件
│   │   ├── DashboardPage.vue      # 数据概览
│   │   ├── CampaignsPage.vue      # 活动管理
│   │   ├── SimulationPage.vue     # 消耗模拟沙盒
│   │   ├── PacingPage.vue         # Pacing 曲线分析
│   │   ├── ThresholdPage.vue      # 阈值配置
│   │   ├── AlertsPage.vue         # 风险预警
│   │   └── ExportPage.vue         # 方案导出
│   ├── router/            # 路由配置
│   ├── services/         # 数据服务层
│   ├── stores/           # Pinia 状态管理
│   ├── types/            # TypeScript 类型定义
│   ├── utils/            # 工具函数
│   │   ├── calculations.ts        # 领域计算
│   │   ├── export.ts              # 导出功能
│   │   └── format.ts              # 格式化工具
│   ├── App.vue
│   └── main.ts
├── tests/                # 测试代码
│   ├── unit/
│   └── fixtures/
├── package.json
├── vite.config.ts
└── README.md
```

## 核心功能模块

1. **活动预算输入** - 创建和管理投放活动
2. **消耗曲线沙盒** - 模拟不同预算调整方案
3. **剩余天数模拟** - 计算剩余预算和天数
4. **转化成本对比** - 分析 CPA 趋势
5. **预算重分配拖拽** - 交互式调整预算
6. **异常阈值配置** - 设置过快/过慢/CPA 阈值
7. **模拟结果卡片** - 可视化展示模拟结果
8. **方案导出** - 导出 JSON/CSV 报告

## 核心数据实体

1. **投放活动** - 活动名、目标、周期
2. **日预算** - 日期、预算、已消耗
3. **消耗点** - 时间、金额、转化数
4. **模拟方案** - 名称、预算变更、备注
5. **阈值规则** - 过快线、过慢线、CPA 上限
6. **转化成本** - 日期、成本、趋势
7. **风险提示** - 类型、等级、建议

## 领域专属规则

1. 日预算不能小于当天已消耗金额
2. 剩余预算为负时自动标记超耗风险
3. CPA 超过目标值 20% 时降低推荐追加预算
4. 预算重分配后总预算必须保持不变或说明增补来源

## 安装与启动

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 数据初始化

首次启动时会自动初始化 Seed 数据。Seed 数据包含：

- 7 个投放活动（覆盖不同状态：投放中、已暂停、已结束、待投放）
- 20 条日预算记录
- 20 条消耗点记录
- 4 个模拟方案
- 5 条阈值规则
- 15 条转化成本记录
- 7 条风险预警

## 重置数据

在浏览器控制台执行以下代码可重置所有数据：

```javascript
// 方法1: 清除 localStorage 并重新加载
localStorage.clear();
location.reload();

// 方法2: 使用存储服务
import { resetSeedData } from './src/services/storage';
resetSeedData();
```

## 页面说明

### 1. 数据概览 (Dashboard)
展示当前选中活动的关键指标，包括总消耗、转化、CPA、剩余预算，以及 Pacing 节奏分析和风险预警。

### 2. 活动管理 (Campaigns)
管理投放活动，支持新增、编辑、删除活动，查看活动统计和消耗进度。

### 3. 消耗模拟 (Simulation)
核心功能模块 - 预算调整沙盒。可以：
- 选择模拟天数（3-14天）
- 添加/移除日期调整
- 拖拽重新分配预算
- 实时预览模拟结果
- 保存为模拟方案

### 4. Pacing 曲线 (Pacing)
使用 ECharts 可视化展示：
- 累计消耗曲线（理想 vs 实际）
- 日消耗对比柱状图
- 详细的日报明细

### 5. 阈值配置 (Threshold)
配置预警规则：
- 过快线（默认 120%）
- 过慢线（默认 80%）
- CPA 目标值
- CPA 上限
- 支持全局规则和活动专属规则

### 6. 风险预警 (Alerts)
查看和管理风险预警，按等级（低/中/高/紧急）和类型（超耗/过快/过慢/CPA过高/预算不足）筛选。

### 7. 方案导出 (Export)
导出功能：
- 导出活动报告（JSON）
- 导出日报表（CSV）
- 管理模拟方案（查看、审核、导出）

## 验收标准

- [x] 页面可基于 Seed 数据完成新增、编辑、流转
- [x] 支持计算、异常提示、统计查看
- [x] 支持导出 JSON/CSV 报告
- [x] 不依赖真实外部服务
- [x] 不包含登录注册鉴权
- [x] 使用 localStorage 持久化数据

## 开发说明

本项目为纯前端项目，所有数据存储在浏览器 localStorage 中。重启浏览器后数据会保留，如需重置请清除 localStorage。
