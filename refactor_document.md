# 🏥 月子中心小程序重构方案 v2.0

## 技术栈迁移：原生微信小程序 → UniApp + Vue 3

> **当前状态**：原生微信小程序（WXML / WXSS / JS + Vant Weapp + wux-weapp）  
> **目标状态**：UniApp + Vue 3 Composition API + `<script setup>` + Pinia  
> **文档版本**：v2.0 | 更新时间：2026-03-18

---

## 一、项目现状诊断

### 1.1 项目概览

本项目是一款 **月子中心综合管理小程序**（"宝妈小叮当管理版"），涵盖 C 端展示、客资销售、护理记录、产后康复、房态管理、员工管理、数据分析等完整业务链。

| 维度 | 现状 |
|------|------|
| 技术框架 | 原生微信小程序（Vanilla WXML/WXSS/JS） |
| UI 组件库 | `@vant/weapp@^1.11.7` + `wux-weapp@^3.11.3` |
| 渲染引擎 | Skyline（glass-easel） |
| 主包页面数 | **92 个路由**（严重超载） |
| 分包数量 | 6 个分包 |
| API 接口数 | **400+ 接口定义**（全部堆积在 [config/api.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/config/api.js) 单文件中） |
| 状态管理 | [app.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/app.js) 的 `globalData`（原始方式） |
| 请求封装 | [utils/request.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/request.js)（基于 `wx.request` 的简单 Promise 封装） |
| 环境配置 | [utils/appConfig.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/appConfig.js)（test / production 双环境） |

### 1.2 目录结构现状

```
applet/                           ← 项目根目录
├── app.js                        ← 全局入口（含 globalData、Scene 解析、分享配置）
├── app.json                      ← 路由配置（92条主包路由 + 6个分包）
├── app.wxss                      ← 全局样式
├── config/
│   └── api.js                    ← ⚠️ 400+接口定义全部在此文件（29KB）
├── utils/
│   ├── appConfig.js              ← 环境配置（test/production）
│   ├── auth.js                   ← 登录认证逻辑（含大量注释死代码）
│   ├── request.js                ← 请求工具封装
│   ├── util.js                   ← 通用工具函数（极少）
│   ├── dateTimePicker.js         ← 日期选择器工具
│   ├── dataTimePiceker.js        ← ⚠️ 拼写错误的重复文件
│   ├── basePoint.js              ← 埋点基础
│   └── no-data.wxml              ← ⚠️ 模板文件放错位置
├── components/                   ← 公共组件（13个）
│   ├── bottomTab/                ← 旧版底部导航
│   ├── custom-tab-bar/           ← 自定义 TabBar
│   ├── customMenu/               ← 自定义菜单
│   ├── empty/                    ← 空状态组件
│   ├── guest-card/               ← 客户卡片
│   ├── movableArea/              ← ⚠️ 被误注册为页面路由
│   ├── navigation/               ← ⚠️ 被误注册为页面路由
│   ├── navigation-bar/           ← 导航栏组件
│   ├── newBottomTab/             ← ⚠️ 被误注册为页面路由（与 bottomTab 重复）
│   ├── newBottomTabs/            ← ⚠️ 被误注册为页面路由（第三版底部导航）
│   ├── svg-icon/                 ← SVG 图标组件
│   ├── swiper-limited-load/      ← 限量加载轮播
│   └── wxParse/                  ← 富文本解析
├── pages/                        ← 主包页面（40个子目录）
│   ├── freshIndex/               ← 当前入口首页
│   ├── loginEntrance/            ← 登录入口
│   ├── newLogin/                 ← 新版登录（7个页面）
│   ├── register/                 ← ⚠️ 旧版注册（已废弃）
│   ├── newTailAfter/             ← 新版售后跟进
│   ├── tailAfter/                ← ⚠️ 旧版售后（已废弃）
│   ├── clientList/               ← 客户列表模块
│   ├── guestCapital/             ← 客资管理
│   ├── newRoom/                  ← 房间管理
│   ├── newsRoom/                 ← 房态展示
│   ├── newSalesSection/          ← 销售模块
│   ├── dataAnalysis/             ← 数据分析
│   ├── management/               ← 管理模块（多个子页面）
│   └── ... 其余 27 个业务目录
├── sub-pages/                    ← 分包目录
│   ├── demos/                    ← ⚠️ 语义错误！含产康核心业务（42页面）
│   ├── packageA-sub/             ← 无语义命名（签约/客档/门店菜单，11页面）
│   ├── nurse-sub/                ← 护理业务（23页面，冗余嵌套 nurse/nurse/）
│   ├── guest-capital-sub/        ← 客资分包（21页面）
│   ├── sales-section-sub/        ← 销售分包（14页面）
│   └── boss-terminal-sub/        ← 老板端（5页面）
├── packageA/pages/               ← ⚠️ 孤立分包，页面被误放入主包 pages 数组
├── wxs/                          ← WXS 脚本
├── wxcharts.js                   ← 图表库（71KB 单文件）
└── miniprogram_npm/              ← npm 构建产物
```

### 1.3 核心问题清单

#### 🔴 严重问题

| 编号 | 问题 | 影响 |
|------|------|------|
| P1 | **主包 92 个路由极度超载** | 随时突破 2MB 限制，冷启动极慢 |
| P2 | **组件被误注册为页面** | `navigation`、`bottomTab`、`newBottomTab`、`newBottomTabs`、`movableArea` 共 5 个组件路由占用主包空间 |
| P3 | **分包页面泄漏到主包** | `packageA/pages/*` 的 3 个页面被写入主包 `pages` 数组 |
| P4 | **API 层单文件巨石** | [config/api.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/config/api.js) 29KB、426 行，400+ 接口定义无模块化 |
| P5 | **新旧版本并存** | `tailAfter` vs `newTailAfter`、[login](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/auth.js#97-158) vs `newLogin`、`salesSection` vs `newSalesSection` |

#### 🟠 中等问题

| 编号 | 问题 | 影响 |
|------|------|------|
| P6 | **`demos` 语义污染** | 产康完整业务线（42 个页面）藏在 `demos` 文件夹 |
| P7 | **嵌套冗余** | `nurse-sub/nurse/baby/...` 三层套娃目录 |
| P8 | **底部导航组件三版共存** | `bottomTab` / `newBottomTab` / `newBottomTabs` 未清理 |
| P9 | **auth.js 大量死代码** | [authorize()](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/auth.js#159-209) 函数整体被注释，[login()](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/auth.js#97-158) 引用不存在的 `WXAPI` |

#### 🟡 轻度问题

| 编号 | 问题 | 影响 |
|------|------|------|
| P10 | **命名不规范** | `newsRoom`（多余 s）vs `newRoom`、`packageA` 无语义 |
| P11 | **重复文件** | [dateTimePicker.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/dateTimePicker.js) 和 [dataTimePiceker.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/dataTimePiceker.js)（拼写错误） |
| P12 | **文件放错位置** | [utils/no-data.wxml](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/no-data.wxml) 应属于 components |
| P13 | **无状态管理方案** | 全局状态散落在 `app.js globalData` |
| P14 | **无 CSS 预处理器** | 原生 WXSS，无变量/混入/继承能力 |

---

## 二、业务域分析

根据 [app.json](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/app.json) 路由和 [config/api.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/config/api.js) 接口定义，项目业务可拆分为以下 **7 个业务域**：

### 2.1 业务域划分

```mermaid
graph TB
    A[月子中心小程序] --> B[🏠 C端展示]
    A --> C[👥 客资管理 CRM]
    A --> D[💰 销售签约]
    A --> E[👶 护理记录]
    A --> F[🧘 产后康复]
    A --> G[🏨 房态管理]
    A --> H[📊 数据中台]

    B --> B1[会所主页]
    B --> B2[宝妈社区]
    B --> B3[朋友圈动态]
    B --> B4[个人中心]

    C --> C1[客资线索]
    C --> C2[客户列表]
    C --> C3[客户跟进]
    C --> C4[渠道管理]
    C --> C5[公海管理]

    D --> D1[签约管理]
    D --> D2[订单管理]
    D --> D3[合同管理]

    E --> E1[宝宝护理]
    E --> E2[宝妈护理]
    E --> E3[查房记录]
    E --> E4[表单配置]

    F --> F1[产康项目]
    F --> F2[卡类套餐]
    F --> F3[产康客资]
    F --> F4[预约服务]
    F --> F5[康复师管理]

    G --> G1[房间列表]
    G --> G2[房型管理]
    G --> G3[套餐管理]
    G --> G4[房态看板]

    H --> H1[销售报表]
    H --> H2[渠道分析]
    H --> H3[员工管理]
    H --> H4[老板终端]
    H --> H5[系统配置]
```

### 2.2 业务域详细说明

| 业务域 | 核心功能 | 现有页面数 | API 接口数 | 用户角色 |
|--------|---------|-----------|-----------|---------|
| **C端展示** | 会所展示、宝妈社区、朋友圈、评价、签到 | ~20 | ~60 | 客户(宝妈) |
| **客资管理(CRM)** | 线索管理、客户跟进、标签分类、渠道、公海 | ~25 | ~40 | 销售 |
| **销售签约** | 签约、订单录入、合同管理、提醒 | ~15 | ~20 | 销售 |
| **护理记录** | 宝宝喂奶/护理/用药/洗澡/尿布、宝妈护理/查房 | ~23 | ~50 | 护理师 |
| **产后康复** | 产康项目/套餐、产康客资、预约/签退、请假 | ~28 | ~30 | 产康师/管理员 |
| **房态管理** | 房间/房型/套餐 CRUD、房态可视化 | ~17 | ~20 | 管理员 |
| **数据中台** | 数据分析、渠道统计、员工管理、系统配置 | ~30 | ~30 | 管理员/老板 |

---

## 三、目标架构设计（UniApp + Vue 3）

### 3.1 技术栈选型

| 层面 | 技术选型 | 替代项 |
|------|---------|-------|
| **项目管理** | pnpm v9 + Workspace（Monorepo 可选） | - |
| **框架** | Vue 3.4+ Composition API + `<script setup>` | - |
| **跨端** | UniApp 3.x（CLI 模式，Vite 驱动） | - |
| **UI 组件库** | uview-plus v3（替代 Vant Weapp + wux-weapp） | wot-design-uni |
| **状态管理** | Pinia（替代 `app.js globalData`） | - |
| **请求层** | 基于 `uni.request` 统一封装（拦截器模式） | - |
| **样式预处理** | SCSS（变量 / 混入 / 设计 Token） | - |
| **类型系统** | TypeScript（渐进迁移，可选） | - |
| **代码规范** | ESLint + Prettier + Husky + lint-staged | - |

### 3.2 目标目录结构

```
applet/                              ← 项目根目录
├── package.json                     ← 项目配置
├── pnpm-lock.yaml
├── .npmrc
├── .eslintrc.js                     ← ESLint 配置
├── .prettierrc                      ← Prettier 配置
├── .husky/                          ← Git Hooks
├── tsconfig.json                    ← TypeScript 配置（可选）
│
└── src/                             ← 源代码目录
    ├── App.vue                      ← 应用入口
    ├── main.js                      ← 主入口（或 main.ts）
    ├── manifest.json                ← UniApp 应用配置
    ├── pages.json                   ← 路由与分包配置
    ├── uni.scss                     ← UniApp 全局 SCSS 变量
    │
    ├── pages/                       ← 📦 主包（仅启动骨架页，目标 ≤ 500KB）
    │   ├── entry/
    │   │   └── index.vue            ← 首屏入口/启动页
    │   ├── login/
    │   │   ├── index.vue            ← 登录页
    │   │   ├── register.vue         ← 注册页
    │   │   └── employee-bind.vue    ← 员工绑定
    │   ├── tab-home/
    │   │   └── index.vue            ← 首页 Tab
    │   └── tab-mine/
    │       └── index.vue            ← 个人中心 Tab
    │
    ├── pkg-crm/                     ← 📦 分包：客资与销售
    │   ├── leads/                   ← 客资线索
    │   │   ├── list.vue
    │   │   ├── mk-list.vue          ← 公海客资
    │   │   ├── effective.vue        ← 有效客资
    │   │   ├── transaction.vue      ← 成交记录
    │   │   └── channel.vue          ← 渠道来源
    │   ├── clients/                 ← 客户管理
    │   │   ├── list.vue
    │   │   ├── add.vue
    │   │   ├── details.vue
    │   │   ├── update.vue
    │   │   ├── archive.vue          ← 客户存档
    │   │   └── follow-up.vue        ← 客户跟进
    │   ├── sales/                   ← 销售签约
    │   │   ├── index.vue
    │   │   ├── add-custom.vue
    │   │   ├── edit-custom.vue
    │   │   ├── follow-up.vue
    │   │   ├── view-detail.vue
    │   │   ├── order-manage.vue
    │   │   ├── order-add.vue
    │   │   ├── signing.vue
    │   │   ├── sign-details.vue
    │   │   ├── my-signing.vue
    │   │   └── remind.vue
    │   └── components/              ← 分包内业务组件
    │       ├── LeadCard.vue
    │       └── ClientCard.vue
    │
    ├── pkg-nurse/                   ← 📦 分包：护理业务
    │   ├── index.vue                ← 护理首页
    │   ├── baby/                    ← 宝宝护理
    │   │   ├── list.vue
    │   │   ├── add.vue
    │   │   ├── record-add.vue       ← 喂奶记录
    │   │   ├── pharmacy-add.vue     ← 用药记录
    │   │   ├── change-diapers.vue   ← 换尿布
    │   │   ├── bath-add.vue         ← 洗澡记录
    │   │   └── details.vue          ← 详情（合并多个 details 页）
    │   ├── mom/                     ← 宝妈护理
    │   │   ├── list.vue
    │   │   ├── add.vue
    │   │   ├── care-record.vue      ← 护理记录
    │   │   └── rounds-record.vue    ← 查房记录
    │   └── config/
    │       └── form-config.vue      ← 表单配置
    │
    ├── pkg-partum/                  ← 📦 分包：产后康复
    │   ├── courses/                 ← 产康项目
    │   │   ├── index.vue
    │   │   ├── project-add.vue
    │   │   ├── combo-add.vue
    │   │   └── meal-add.vue
    │   ├── care-programs/           ← 康复方案
    │   │   ├── list.vue
    │   │   ├── details.vue
    │   │   └── presenter.vue
    │   ├── ck-service/              ← 产康服务
    │   │   ├── project-list.vue
    │   │   ├── project-details.vue
    │   │   ├── accomplish.vue       ← 签退
    │   │   ├── reservation.vue      ← 预约
    │   │   └── service-log.vue      ← 服务日志
    │   ├── sales/                   ← 产康销售
    │   │   ├── index.vue
    │   │   ├── add.vue
    │   │   ├── order-entry.vue
    │   │   ├── order.vue
    │   │   └── details.vue
    │   └── leave/                   ← 请假管理
    │       ├── apply.vue
    │       └── list.vue
    │
    ├── pkg-room/                    ← 📦 分包：房态管理
    │   ├── map/                     ← 房态看板
    │   │   ├── index.vue
    │   │   ├── entrance.vue
    │   │   ├── full-screen.vue
    │   │   └── room-details.vue
    │   ├── config/                  ← 房型/套餐配置
    │   │   ├── room-list.vue
    │   │   ├── add-room.vue
    │   │   ├── update-room.vue
    │   │   ├── add-house-type.vue
    │   │   ├── update-house-type.vue
    │   │   ├── add-set-meal.vue
    │   │   └── update-set-meal.vue
    │   └── management/
    │       └── customer.vue         ← 入住客户管理
    │
    ├── pkg-service/                 ← 📦 分包：售后服务
    │   ├── follow-up/               ← 客户跟进
    │   │   ├── my-client.vue
    │   │   ├── add-client.vue
    │   │   ├── tag.vue
    │   │   ├── system-scheme.vue
    │   │   ├── expert-consult.vue
    │   │   ├── event-reminder.vue
    │   │   └── follow-up.vue
    │   ├── complaint/               ← 投诉管理
    │   │   ├── list.vue
    │   │   └── feedback.vue
    │   ├── evaluate/
    │   │   └── index.vue            ← 评价
    │   └── coupon/
    │       └── index.vue            ← 优惠券
    │
    ├── pkg-admin/                   ← 📦 分包：数据中台 & 管理
    │   ├── dashboard/               ← 数据看板
    │   │   ├── index.vue            ← 老板终端首页
    │   │   ├── data-analysis.vue
    │   │   ├── analysis-details.vue
    │   │   └── list.vue
    │   ├── reports/                 ← 统计报表
    │   │   ├── sales-section.vue
    │   │   ├── channel-analysis.vue
    │   │   ├── employee-analysis.vue
    │   │   ├── data-message.vue
    │   │   └── data-logging.vue
    │   ├── permissions/             ← 员工权限
    │   │   ├── employee-list.vue
    │   │   ├── employee-add.vue
    │   │   ├── employee-details.vue
    │   │   ├── employee-examine.vue
    │   │   └── tag-list.vue
    │   ├── tenant/                  ← 商户管理
    │   │   ├── menu.vue
    │   │   └── customer-menu.vue
    │   └── config/                  ← 系统配置
    │       ├── backstage.vue
    │       ├── install.vue
    │       ├── service-staff.vue
    │       └── believe-config.vue
    │
    ├── components/                  ← 🔧 全局公共组件
    │   ├── base/                    ← 基础组件
    │   │   ├── AppButton.vue
    │   │   ├── AppCard.vue
    │   │   ├── AppEmpty.vue
    │   │   └── AppLoading.vue
    │   ├── layout/                  ← 布局组件
    │   │   ├── CustomNavBar.vue     ← 合并原 navigation + navigation-bar
    │   │   ├── CustomTabBar.vue     ← 合并原三版 bottomTab
    │   │   └── PageContainer.vue    ← 安全区域 + 页面容器
    │   └── business/                ← 业务复用组件
    │       ├── GuestCard.vue        ← 客户卡片
    │       └── SvgIcon.vue          ← SVG 图标
    │
    ├── api/                         ← 🔌 API 请求层（按业务域拆分）
    │   ├── http.js                  ← uni.request 封装 + 拦截器
    │   ├── crm.js                   ← 客资与销售接口
    │   ├── nurse.js                 ← 护理接口
    │   ├── partum.js                ← 产康接口
    │   ├── room.js                  ← 房态接口
    │   ├── service.js               ← 售后接口
    │   ├── admin.js                 ← 管理后台接口
    │   └── common.js                ← 公共接口（登录、上传、用户信息）
    │
    ├── stores/                      ← 🗄️ Pinia 状态管理
    │   ├── index.js                 ← Pinia 初始化
    │   ├── useAuthStore.js          ← 认证状态（token / 用户信息）
    │   ├── useAppStore.js           ← 全局配置（门店信息 / 系统参数）
    │   ├── useCrmStore.js           ← 客资状态缓存
    │   └── useRoomStore.js          ← 房态状态缓存
    │
    ├── utils/                       ← 🛠️ 工具函数
    │   ├── auth.js                  ← 登录认证工具
    │   ├── date.js                  ← 日期处理（合并原两个 dateTimePicker）
    │   ├── format.js                ← 格式化工具
    │   └── storage.js               ← 本地存储封装
    │
    ├── config/                      ← ⚙️ 环境配置
    │   ├── env.js                   ← 环境变量（替代原 appConfig.js）
    │   └── constants.js             ← 全局常量
    │
    ├── styles/                      ← 🎨 全局样式
    │   ├── variables.scss           ← 设计 Token（颜色/间距/圆角）
    │   ├── mixins.scss              ← SCSS 混入
    │   ├── reset.scss               ← 样式重置
    │   └── common.scss              ← 全局通用样式
    │
    └── static/                      ← 📁 静态资源
        ├── images/
        ├── icons/
        └── fonts/
```

### 3.3 结构对比（新旧对照）

| 维度 | 现状 | 目标 | 改进 |
|------|------|------|------|
| **主包页面** | 92 个路由 | 6 个路由 | 减压 93.5% |
| **分包数量** | 6 个（语义混乱） | 6 个（按业务域清晰划分） | 语义明确 |
| **API 组织** | 1 个 29KB 文件 | 8 个按业务拆分文件 | 可维护性↑ |
| **组件管理** | 13 个散乱 + 5 个误注册 | 3 层分类（base/layout/business） | 复用性↑ |
| **状态管理** | globalData | Pinia 模块化 Store | 响应式 |
| **样式系统** | WXSS | SCSS + Design Token | 一致性↑ |
| **目录嵌套** | 最深 5 层 | 最深 3 层 | 清晰度↑ |

---

## 四、API 层重构设计

### 4.1 统一请求封装（`api/http.js`）

```javascript
// api/http.js
const ENV = require('@/config/env.js')

const http = {
  baseUrl: ENV.baseUrl,
  
  request(options) {
    const { url, method = 'GET', data = {}, header = {} } = options
    
    return new Promise((resolve, reject) => {
      const token = uni.getStorageSync('token')
      
      uni.request({
        url: this.baseUrl + url,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          'Clientid': '428a8310cd442757ae699df5d894f051',
          'content-language': 'zh_CN',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          ...header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            if (res.data.code === 401) {
              uni.removeStorageSync('token')
              uni.redirectTo({ url: '/pages/login/index' })
              return reject({ code: 401, msg: '登录已过期' })
            }
            resolve(res.data)
          } else {
            reject(res)
          }
        },
        fail: (err) => {
          uni.showToast({ title: '网络异常', icon: 'none' })
          reject(err)
        }
      })
    })
  },
  
  get(url, data) { return this.request({ url, method: 'GET', data }) },
  post(url, data) { return this.request({ url, method: 'POST', data }) },
  put(url, data) { return this.request({ url, method: 'PUT', data }) },
  del(url, data) { return this.request({ url, method: 'DELETE', data }) }
}

export default http
```

### 4.2 按业务域拆分接口文件

```javascript
// api/crm.js — 客资与销售接口示例
import http from './http'

// ————— 客资线索 —————
export const getWorkResult = () => http.get('mp/customer_track/get_work_result')
export const getLeadPage = (data) => http.get('mp/customer_track/my_page', data)
export const createCustomer = (data) => http.post('mp/customer_track/create_customer', data)
export const changeStage = (data) => http.post('mp/customer_track/change_stage', data)
export const changeTag = (data) => http.post('mp/customer_track/change_tag', data)
export const customerFollowUp = (data) => http.post('mp/customer_track/customer_follow_up', data)

// ————— 客户列表 —————
export const getClientList = (data) => http.get('mp/customer_track/all_page', data)
export const getClientDetail = (data) => http.get('mp/customer_track/customer_detail', data)

// ————— 公海 —————
export const getSeasPage = (data) => http.get('mp/customer_track/seasPage', data)
export const allocationCustomer = (data) => http.post('mp/customer_track/allocationCustomer', data)

// ————— 渠道 —————
export const getChannelPage = (data) => http.get('mp/customer/channel/page', data)
export const createChannel = (data) => http.post('mp/customer/channel/create', data)
```

### 4.3 API 拆分对照表

| 新文件 | 对应的原 [config/api.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/config/api.js) 接口范围 | 接口数量(约) |
|--------|--------------------------------|-------------|
| `api/common.js` | 登录(login_wx)、用户信息、文件上传、会所信息 | ~15 |
| `api/crm.js` | customer_track/*、customer_tag/*、customer/*、customer_stats/* | ~60 |
| `api/nurse.js` | baby/*、mother/*、field/config/* | ~50 |
| `api/partum.js` | nursing-postpartum/*、postpartum-*/*、postpartum-appointment/* | ~30 |
| `api/room.js` | room/*、suite/*、package/* | ~25 |
| `api/service.js` | complaint/*、room_feedback/*、coupon/*、taskNode/* | ~15 |
| `api/admin.js` | employee/*、employee_post/*、merchant/*、user_stats/*、analysis/* | ~30 |

---

## 五、公共基建层设计

### 5.1 Pinia Store 设计

```javascript
// stores/useAuthStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(uni.getStorageSync('token') || '')
  const userInfo = ref(uni.getStorageSync('userInfo') || null)
  const tenantId = ref(uni.getStorageSync('tenantId') || '194338')

  const isLoggedIn = computed(() => !!token.value)

  const setToken = (t) => {
    token.value = t
    uni.setStorageSync('token', t)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    uni.setStorageSync('userInfo', info)
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    uni.redirectTo({ url: '/pages/login/index' })
  }

  return { token, userInfo, tenantId, isLoggedIn, setToken, setUserInfo, logout }
})
```

### 5.2 全局 SCSS Design Token

```scss
// styles/variables.scss
// —— 色彩系统 ——
$primary: #1a6ef3;
$primary-light: #e8f0fe;
$primary-gradient: linear-gradient(135deg, #1a6ef3 0%, #6c9cf8 100%);
$success: #52c41a;
$warning: #faad14;
$danger: #ff4d4f;

// —— 文字色 ——
$text-primary: #222222;
$text-secondary: #666666;
$text-placeholder: #999999;
$text-disabled: #cccccc;

// —— 背景色 ——
$bg-page: #f5f5f5;
$bg-card: #ffffff;

// —— 圆角 ——
$radius-sm: 8rpx;
$radius-md: 16rpx;
$radius-lg: 24rpx;
$radius-full: 999rpx;

// —— 间距 ——
$spacing-xs: 8rpx;
$spacing-sm: 16rpx;
$spacing-md: 24rpx;
$spacing-lg: 32rpx;
$spacing-xl: 48rpx;

// —— 阴影 ——
$shadow-card: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
$shadow-modal: 0 8rpx 24rpx rgba(0, 0, 0, 0.12);
```

---

## 六、路由映射速查表

### 主包路由映射

| 旧路由 | 新路由 |
|--------|--------|
| `pages/freshIndex/index` | `pages/tab-home/index` |
| `pages/loginEntrance/loginEntrance` | `pages/entry/index` |
| `pages/newLogin/login/login` | `pages/login/index` |
| `pages/newLogin/register/register` | `pages/login/register` |
| `pages/newLogin/employeeRegister/*` | `pages/login/employee-bind` |

### 分包路由映射（部分核心）

| 旧路由 | 新路由 | 分包 |
|--------|--------|------|
| `pages/clientList/list/list` | `pkg-crm/clients/list` | pkg-crm |
| `pages/guestCapital/index` | `pkg-crm/leads/list` | pkg-crm |
| `sub-pages/sales-section-sub/.../signing` | `pkg-crm/sales/signing` | pkg-crm |
| `sub-pages/guest-capital-sub/.../clientDetails` | `pkg-crm/clients/details` | pkg-crm |
| `sub-pages/nurse-sub/nurse/baby/babyList/index` | `pkg-nurse/baby/list` | pkg-nurse |
| `sub-pages/nurse-sub/nurse/bama/bamaList/index` | `pkg-nurse/mom/list` | pkg-nurse |
| `sub-pages/demos/partumcare/index/index` | `pkg-partum/courses/index` | pkg-partum |
| `sub-pages/demos/partumcare/ckend/ckproject/index` | `pkg-partum/ck-service/project-list` | pkg-partum |
| `pages/newRoom/roomList/roomList` | `pkg-room/config/room-list` | pkg-room |
| `pages/newsRoom/index/index` | `pkg-room/map/index` | pkg-room |
| `pages/newTailAfter/myClient/myClient` | `pkg-service/follow-up/my-client` | pkg-service |
| `pages/complaint/complaintList/complaint` | `pkg-service/complaint/list` | pkg-service |
| `sub-pages/boss-terminal-sub/.../index/index` | `pkg-admin/dashboard/index` | pkg-admin |
| `pages/management/newDataAnalysis/*` | `pkg-admin/dashboard/data-analysis` | pkg-admin |
| `pages/newLogin/employeeManagement/*` | `pkg-admin/permissions/employee-list` | pkg-admin |
| `packageA/pages/TenantMenu/index` | `pkg-admin/tenant/menu` | pkg-admin |

---

## 七、废弃页面清单

### ✅ 确定废弃

| 废弃路径 | 理由 |
|---------|------|
| `pages/tailAfter/*`（6 页面） | 全部由 `newTailAfter` 替代 |
| `pages/register/register` | 由 `newLogin/register` 替代 |
| `pages/index/index` | 疑为旧版废弃首页 |
| `pages/logs/logs` | 调试日志页 |
| `components/movableArea/movableArea` | 组件误注册为页面 |
| `components/navigation/navigation` | 组件误注册为页面 |
| `components/bottomTab/bottomTab` | 组件误注册为页面 |
| `components/newBottomTab/newBottomTab` | 组件误注册为页面 |
| `components/newBottomTabs/newBottomTab` | 组件误注册为页面 |
| [utils/dataTimePiceker.js](file:///Users/redbin/Documents/%E6%A7%BF%E5%A2%A8%E5%B7%A5%E4%BD%9C%E5%8C%BA/applet/utils/dataTimePiceker.js) | 拼写错误的重复文件 |

### ⚠️ 待确认废弃（需与业务方确认）

| 路径 | 需确认项 |
|------|---------|
| `pages/seeding/*`、`seedingDetails/*`、`seedingList/*` | "种草" 模块是否仍在使用？ |
| `pages/internalRhyme/internalRhyme` | 功能定位不明，是否废弃？ |
| `pages/excellentMom/*`（4 页面） | 优质宝妈模块保留还是合入护理？ |
| `pages/newMomDetails`、`newPostpartum` | 是否归入 `pkg-nurse`？ |
| `pages/salesSection/*`（旧版） | 是否已完全被 `newSalesSection` 替代？ |
| `pages/clientele/list`、`clientTab/tagList` | 是否与 `clientList` 功能重复？ |
| `pages/motherSpeak` | 功能定位不明 |
| `pages/test` | 测试页面是否需要保留？ |

---

## 八、pages.json 完整配置

```json
{
  "pages": [
    { "path": "pages/entry/index", "style": { "navigationBarTitleText": "" } },
    { "path": "pages/login/index", "style": { "navigationBarTitleText": "登录" } },
    { "path": "pages/login/register", "style": { "navigationBarTitleText": "注册" } },
    { "path": "pages/login/employee-bind", "style": { "navigationBarTitleText": "员工绑定" } },
    { "path": "pages/tab-home/index", "style": { "navigationBarTitleText": "首页" } },
    { "path": "pages/tab-mine/index", "style": { "navigationBarTitleText": "个人中心" } }
  ],
  "subPackages": [
    {
      "root": "pkg-crm",
      "pages": [
        { "path": "leads/list" }, { "path": "leads/mk-list" },
        { "path": "leads/effective" }, { "path": "leads/transaction" }, { "path": "leads/channel" },
        { "path": "clients/list" }, { "path": "clients/add" }, { "path": "clients/details" },
        { "path": "clients/update" }, { "path": "clients/archive" }, { "path": "clients/follow-up" },
        { "path": "sales/index" }, { "path": "sales/add-custom" }, { "path": "sales/edit-custom" },
        { "path": "sales/follow-up" }, { "path": "sales/view-detail" }, { "path": "sales/order-manage" },
        { "path": "sales/order-add" }, { "path": "sales/signing" }, { "path": "sales/sign-details" },
        { "path": "sales/my-signing" }, { "path": "sales/remind" }
      ]
    },
    {
      "root": "pkg-nurse",
      "pages": [
        { "path": "index" },
        { "path": "baby/list" }, { "path": "baby/add" }, { "path": "baby/record-add" },
        { "path": "baby/pharmacy-add" }, { "path": "baby/change-diapers" },
        { "path": "baby/bath-add" }, { "path": "baby/details" },
        { "path": "mom/list" }, { "path": "mom/add" },
        { "path": "mom/care-record" }, { "path": "mom/rounds-record" },
        { "path": "config/form-config" }
      ]
    },
    {
      "root": "pkg-partum",
      "pages": [
        { "path": "courses/index" }, { "path": "courses/project-add" },
        { "path": "courses/combo-add" }, { "path": "courses/meal-add" },
        { "path": "care-programs/list" }, { "path": "care-programs/details" },
        { "path": "care-programs/presenter" },
        { "path": "ck-service/project-list" }, { "path": "ck-service/project-details" },
        { "path": "ck-service/accomplish" }, { "path": "ck-service/reservation" },
        { "path": "ck-service/service-log" },
        { "path": "sales/index" }, { "path": "sales/add" },
        { "path": "sales/order-entry" }, { "path": "sales/order" }, { "path": "sales/details" },
        { "path": "leave/apply" }, { "path": "leave/list" }
      ]
    },
    {
      "root": "pkg-room",
      "pages": [
        { "path": "map/index" }, { "path": "map/entrance" },
        { "path": "map/full-screen" }, { "path": "map/room-details" },
        { "path": "config/room-list" }, { "path": "config/add-room" },
        { "path": "config/update-room" }, { "path": "config/add-house-type" },
        { "path": "config/update-house-type" }, { "path": "config/add-set-meal" },
        { "path": "config/update-set-meal" },
        { "path": "management/customer" }
      ]
    },
    {
      "root": "pkg-service",
      "pages": [
        { "path": "follow-up/my-client" }, { "path": "follow-up/add-client" },
        { "path": "follow-up/tag" }, { "path": "follow-up/system-scheme" },
        { "path": "follow-up/expert-consult" }, { "path": "follow-up/event-reminder" },
        { "path": "follow-up/follow-up" },
        { "path": "complaint/list" }, { "path": "complaint/feedback" },
        { "path": "evaluate/index" }, { "path": "coupon/index" }
      ]
    },
    {
      "root": "pkg-admin",
      "pages": [
        { "path": "dashboard/index" }, { "path": "dashboard/data-analysis" },
        { "path": "dashboard/analysis-details" }, { "path": "dashboard/list" },
        { "path": "reports/sales-section" }, { "path": "reports/channel-analysis" },
        { "path": "reports/employee-analysis" }, { "path": "reports/data-message" },
        { "path": "reports/data-logging" },
        { "path": "permissions/employee-list" }, { "path": "permissions/employee-add" },
        { "path": "permissions/employee-details" }, { "path": "permissions/employee-examine" },
        { "path": "permissions/tag-list" },
        { "path": "tenant/menu" }, { "path": "tenant/customer-menu" },
        { "path": "config/backstage" }, { "path": "config/install" },
        { "path": "config/service-staff" }, { "path": "config/believe-config" }
      ]
    }
  ],
  "tabBar": {
    "custom": true,
    "list": [
      { "pagePath": "pages/tab-home/index", "text": "首页" },
      { "pagePath": "pages/tab-mine/index", "text": "我的" }
    ]
  },
  "globalStyle": {
    "navigationBarTextStyle": "black",
    "navigationBarTitleText": "",
    "navigationBarBackgroundColor": "#ffffff",
    "backgroundColor": "#f5f5f5",
    "onReachBottomDistance": 50
  }
}
```

---

## 九、迁移实施路线

### 渐进式 4 阶段（共 12 周）

```mermaid
gantt
    title 重构实施时间线
    dateFormat  YYYY-MM-DD
    section 阶段一
    环境搭建与废弃清理       :a1, 2026-04-01, 14d
    section 阶段二
    公共基建迁移             :a2, after a1, 14d
    section 阶段三
    分包逐步迁移             :a3, after a2, 42d
    section 阶段四
    全局收尾与质量保障       :a4, after a3, 14d
```

### 阶段一：环境搭建与废弃清理（第 1–2 周）

- [ ] 初始化 UniApp 项目（CLI 模式 + Vite）
- [ ] 配置 pnpm + 工程化工具链（ESLint / Prettier / Husky）
- [ ] 建立 `src/` 目录骨架
- [ ] 废弃确认与清理（确认清单中的页面）
- [ ] 配置环境变量（`config/env.js`）

### 阶段二：公共基建迁移（第 3–4 周）

- [ ] 封装 `api/http.js` 统一请求层
- [ ] 创建 Pinia stores（`useAuthStore` / `useAppStore` 优先）
- [ ] 迁移重写全局公共组件（`CustomNavBar` / `CustomTabBar` / `AppEmpty`）
- [ ] 建立 SCSS 设计 Token 系统
- [ ] 迁移 utils 工具函数

### 阶段三：分包逐步迁移（第 5–10 周）

迁移优先级（按主包减压效果排序）：

| 优先级 | 分包 | 理由 |
|--------|------|------|
| 1️⃣ | `pkg-admin` | 报表分析类优先迁出，最快解除 2MB 超限风险 |
| 2️⃣ | `pkg-room` | 合并 `newRoom` + `newsRoom`，消除主包热点模块 |
| 3️⃣ | `pkg-crm` | 整合三个现有分包，统一客资销售域 |
| 4️⃣ | `pkg-service` | 废弃旧版 `tailAfter`，新版迁入 |
| 5️⃣ | `pkg-partum` | 从 `demos` 剥离，恢复正确语义 |
| 6️⃣ | `pkg-nurse` | 去除套娃层，扁平化目录 |

**每个页面迁移步骤（标准流程）**：

1. 在新路径创建 `.vue` 文件
2. 将 WXML → `<template>`、WXSS → `<style lang="scss" scoped>`、JS → `<script setup>`
3. `wx.*` API 全局替换为 `uni.*`
4. `pages.json` 注册新路由
5. 验证功能正常
6. 移除旧文件

### 阶段四：全局收尾与质量保障（第 11–12 周）

- [ ] 删除所有旧版文件和目录
- [ ] 主包体积验证（目标 ≤ 500KB）
- [ ] 全路由走查（无 404）
- [ ] E2E 冒烟测试：登录 → 首页 → 各业务页
- [ ] 性能对比测试（冷启动时间）

---

## 十、关键代码规范示例

### 10.1 Vue 3 页面结构规范

```vue
<!-- pkg-crm/clients/list.vue -->
<template>
  <view class="client-list">
    <CustomNavBar title="客户列表" />
    <scroll-view scroll-y class="list-scroll" @scrolltolower="loadMore">
      <view v-for="item in clientList" :key="item.id" class="card-item">
        <GuestCard :data="item" @click="toDetail(item.id)" />
      </view>
      <AppEmpty v-if="!loading && !clientList.length" text="暂无客户数据" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getClientList } from '@/api/crm'

const clientList = ref([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  const res = await getClientList()
  clientList.value = res.data || []
  loading.value = false
})

const toDetail = (id) => {
  uni.navigateTo({ url: `/pkg-crm/clients/details?id=${id}` })
}
</script>

<style lang="scss" scoped>
.client-list {
  background: $bg-page;
  min-height: 100vh;
}
.list-scroll {
  padding: $spacing-md;
}
.card-item {
  margin-bottom: $spacing-sm;
}
</style>
```

### 10.2 Pinia Store 使用规范

```javascript
// 在页面中使用 Store
import { useAuthStore } from '@/stores/useAuthStore'

const authStore = useAuthStore()

// 读取状态
if (authStore.isLoggedIn) {
  // 已登录逻辑
}

// 修改状态
authStore.setToken('new_token_value')
authStore.logout()
```

### 10.3 API 调用规范

```javascript
// 统一 API 调用方式
import { getClientList, createCustomer } from '@/api/crm'

// GET 请求
const res = await getClientList({ page: 1, size: 20 })

// POST 请求
const result = await createCustomer({
  name: '张三',
  phone: '13800138000',
  source: 'wechat'
})
```

---

## 附录：命名规范

### 文件命名

| 类型 | 规范 | 示例 |
|------|------|------|
| **页面文件** | kebab-case | `order-manage.vue` |
| **组件文件** | PascalCase | `GuestCard.vue` |
| **Store 文件** | camelCase + use 前缀 | `useAuthStore.js` |
| **API 文件** | camelCase | `crm.js` |
| **工具函数** | camelCase | `date.js` |
| **样式文件** | kebab-case | `variables.scss` |

### 路由路径

| 规范 | 示例 |
|------|------|
| 全小写 + 连字符 | `/pkg-crm/clients/list` |
| 分包以 `pkg-` 为前缀 | `pkg-nurse`、`pkg-partum` |
| 目录最多 2 层嵌套 | `分包/模块/页面` |

---

*文档版本：v2.0 | 生成时间：2026-03-18 | 技术栈：UniApp + Vue 3 + Pinia*
