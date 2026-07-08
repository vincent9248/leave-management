# 员工请假管理系统

纯前端员工请假管理 SPA，基于 React + TypeScript + Vite + Tailwind CSS 构建。数据在内存中（刷新重置），无需后端服务。

## 功能特性

| 功能 | 说明 |
|---|---|
| 👥 **员工选择** | 进入系统时选择身份，支持切换员工 |
| 📅 **月历视图** | 按月展示所有员工休假，颜色区分类型，今天高亮 |
| ➕ **新建请假** | 弹窗选择起止日期、类型、原因 |
| ✏️ **修改假期** | 点击进行中的休假卡片编辑 |
| 🔄 **延长假期** | 输入天数确认；日历 hover 结束日期点击「+」进入延长模式 |
| ❌ **取消假期** | 二次确认后作废 |
| ⚠️ **冲突检测** | 实时检测同一员工日期重叠，冲突时禁用提交 |
| 🔍 **筛选搜索** | 按部门、类型、日期筛选，支持姓名/部门搜索 |
| 📊 **全局总览** | 统计卡片 + 按员工分组的当前休假列表 |
| 📥 **CSV 导出** | 一键导出记录（Excel 可直接打开） |
| 👤 **员工管理** | 添加/编辑/删除员工，删除时自动取消其进行中请假 |
| 📈 **年度统计** | 总天数、进行中/已结束/已取消计数、类型分布图 |

## 技术栈

| 层面 | 技术 |
|---|---|
| 框架 | React 18 + TypeScript |
| 构建 | Vite 8 |
| 样式 | Tailwind CSS v4 |
| 图标 | lucide-react |
| 状态管理 | Zustand |
| 日期处理 | date-fns |

## 项目结构

```
leave-management/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.tsx                  # 入口
    ├── App.tsx                   # 主路由 + 标签页导航
    ├── index.css                 # Tailwind 入口
    ├── types/index.ts            # 类型 + 常量
    ├── store/useStore.ts         # Zustand 全局状态
    ├── utils/
    │   ├── helpers.ts            # 日期工具 + 模拟数据
    │   └── exportCsv.ts          # CSV 导出
    └── components/
        ├── EmployeeSelect.tsx    # 员工选择页
        ├── Layout.tsx            # 全局布局
        ├── Calendar.tsx          # 月历 + 延长模式
        ├── LeaveForm.tsx         # 新建/编辑弹窗
        ├── LeaveCard.tsx         # 请假卡片
        ├── LeaveList.tsx         # 当前休假 + 筛选
        ├── HistoryList.tsx       # 历史记录
        ├── Stats.tsx             # 年度统计
        ├── FilterBar.tsx         # 筛选控件
        ├── OverviewView.tsx      # 全局总览 + CSV
        └── EmployeeManager.tsx   # 员工增删改
```

## 快速开始

### 前置要求

- Node.js >= 18
- npm

### 安装与运行

```bash
npm install
npm run dev
# 浏览器打开 http://localhost:5173
```

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录，可用任意静态服务器部署：

```bash
npx serve dist
# 或
npx http-server dist -p 8080
```

## 使用说明

### 1. 选择员工

打开系统后点击你的姓名即可进入。

### 2. 查看日历

- 日历上彩色圆点条表示该日有员工休假
- 底部图例说明颜色对应的请假类型
- 左右箭头切换月份

### 3. 新建请假

点击「新建请假」→ 选择日期、类型、原因 → 提交。

日期冲突时实时黄色警告，提交按钮自动禁用。

### 4. 修改 / 延长 / 取消

在「当前休假」列表中：

- **修改**：点击卡片打开编辑弹窗
- **延长**：点击「延长」输入天数
- **取消**：点击「取消」→ 二次确认

### 5. 日历延长模式

Hover 休假结束日期 → 出现「+」按钮 → 点击进入延长模式 → 再点后续任一日期即延长到该日。

### 6. 筛选搜索

点击漏斗图标展开筛选栏 → 按部门、类型、日期范围筛选，或搜索姓名/部门关键词。

### 7. 全局总览

顶部切换到「全局总览」→ 查看统计卡片、按员工分组列表 → 点「导出 CSV」下载数据。

### 8. 员工管理

顶部切换到「员工管理」→ 添加/编辑/删除员工 → 点「切换」切换到该员工身份。

## 数据模型

### Employee（员工）

```typescript
{
  id: string
  name: string
  department: string
  color: string   // 日历显示颜色
}
```

### LeaveRecord（请假记录）

```typescript
{
  id: string
  employeeId: string
  startDate: string     // YYYY-MM-DD
  endDate: string       // YYYY-MM-DD
  type: LeaveType       // annual | personal | sick | comp | other
  reason: string
  status: LeaveStatus   // active | completed | cancelled
  createdAt: string
  updatedAt: string
}
```

### 请假类型

| 标识 | 中文 |
|---|---|
| annual | 年假 |
| personal | 事假 |
| sick | 病假 |
| comp | 调休 |
| other | 其他 |

## 开发说明

### 模拟数据

`src/utils/helpers.ts` 中预置了 5 名员工和 5 条请假记录作为演示。刷新页面重置到初始状态，如需持久化可接入 localStorage 或后端 API。

### 状态管理

使用 Zustand 管理全局状态，所有变更集中在 `src/store/useStore.ts`。组件通过 `useStore` hook 读取和操作。

### 样式约定

- 主色调：Indigo (#4F46E5)
- 圆角：xl (12px)
- 响应式：xl 断点三栏，小屏垂直堆叠
