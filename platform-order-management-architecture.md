# 平台端订单管理功能架构设计

## 1. 需求分析

### 1.1 核心需求确认
- **权限范围**：平台管理员需要对订单进行直接操作
- **展示优先级**：订单金额、店铺信息、商品名称、发货状态
- **功能定位**：运营管理和监控，具备完整操作权限

### 1.2 与商户端差异分析
| 维度 | 商户端 | 平台端 |
|------|--------|--------|
| 数据范围 | 单店铺订单 | 全平台订单 |
| 操作权限 | 商户订单处理 | 平台管理+直接操作 |
| 筛选维度 | 状态、时间 | 店铺、地区、状态、时间 |
| 展示重点 | 订单处理流程 | 运营监控+异常处理 |

## 2. 数据模型设计

### 2.1 扩展 Order 类型
```typescript
// 扩展现有 Order 类型
export interface PlatformOrder extends Order {
  shopName: string;           // 店铺名称（方便展示）
  shopRegion: {               // 店铺地区信息
    province: string;
    city: string;
    district: string;
  };
  platformNotes?: string;     // 平台备注
  platformOperations?: PlatformOrderOperation[]; // 平台操作记录
  riskLevel?: 'low' | 'medium' | 'high';  // 风险等级
  tags?: string[];            // 订单标签
  disputeStatus?: 'none' | 'pending' | 'resolved'; // 纠纷状态
}

// 平台操作记录
export interface PlatformOrderOperation {
  id: string;
  orderId: string;
  operation: 'note' | 'risk_level' | 'status_change' | 'cancel';
  operator: string;           // 操作员
  operatorId: string;
  content: string;            // 操作内容
  createdAt: string;
}
```

### 2.2 新增类型定义
```typescript
// 平台订单筛选条件
export interface PlatformOrderFilter {
  shopIds?: string[];         // 店铺筛选
  province?: string;          // 省份筛选
  city?: string;             // 城市筛选
  district?: string;         // 区县筛选
  status?: OrderStatus[];     // 状态筛选
  dateRange?: {              // 时间范围
    start: string;
    end: string;
  };
  amountRange?: {            // 金额范围
    min: number;
    max: number;
  };
  keyword?: string;          // 关键词搜索
  riskLevel?: string;        // 风险等级
  disputeStatus?: string;    // 纠纷状态
  page: number;
  pageSize: number;
}

// 平台订单列表项（精简展示）
export interface PlatformOrderListItem {
  id: string;
  shopId: string;
  shopName: string;
  createdAt: string;
  totalAmount: number;
  status: OrderStatus;
  buyerName: string;
  buyerPhone: string;
  buyerRegion: string;       // 买家地区（精简）
  itemsPreview: string;      // 商品预览（如"T恤 等2件商品"）
  riskLevel?: string;
  hasDispute: boolean;
}

// 统计数据
export interface PlatformOrderStats {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  shippedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  refundedOrders: number;
  totalAmount: number;
  todayAmount: number;
  averageOrderAmount: number;
  topRegions: Array<{region: string; count: number}>;
  riskOrdersCount: number;
  disputeOrdersCount: number;
}
```

## 3. 功能模块架构

### 3.1 模块组织结构
```
PlatformOrderManagementPage/
├── components/
│   ├── OrderFilters/              # 筛选组件
│   │   ├── ShopSelector.tsx      # 店铺选择器
│   │   ├── RegionSelector.tsx    # 地区选择器
│   │   ├── DateRangeSelector.tsx # 时间范围选择器
│   │   └── StatusSelector.tsx    # 状态选择器
│   ├── OrderStats/               # 统计组件
│   │   └── OrderStatsCards.tsx   # 统计卡片
│   ├── OrderList/                # 列表组件
│   │   ├── OrderTable.tsx        # 订单表格
│   │   └── OrderTableRow.tsx     # 表格行
│   ├── OrderDetail/              # 详情组件
│   │   ├── OrderDetailModal.tsx  # 详情弹窗
│   │   └── PlatformOperations.tsx # 平台操作面板
│   └── OrderActions/             # 操作组件
│       ├── OrderStatusActions.tsx # 状态操作
│       └── OrderNoteModal.tsx    # 备注弹窗
└── PlatformOrderManagementPage.tsx # 主页面
```

### 3.2 核心功能模块

#### 3.2.1 筛选模块
- **店铺筛选**：支持多选，搜索，显示店铺名称和ID
- **地区筛选**：三级联动（省-市-区），复用现有地址解析逻辑
- **时间筛选**：支持快捷选择（今天、昨天、本周、本月）和自定义范围
- **状态筛选**：多选状态，显示每个状态的订单数量
- **关键词搜索**：支持订单号、买家信息、商品名称搜索

#### 3.2.2 统计展示模块
- **概览卡片**：显示关键指标（总订单数、今日订单、待处理等）
- **金额统计**：总金额、今日金额、平均订单金额
- **地区分布**：top5 地区订单数量
- **风险监控**：风险订单数、纠纷订单数

#### 3.2.3 列表展示模块
- **表格展示**：订单号、店铺、买家、商品预览、金额、状态、时间
- **排序功能**：支持按时间、金额、状态排序
- **分页功能**：服务端分页，每页20条
- **批量操作**：支持批量导出、批量标记等

#### 3.2.4 详情查看模块
- **完整订单信息**：买家、商品、物流、支付等完整信息
- **平台操作面板**：添加备注、修改状态、标记风险等
- **操作历史**：显示所有平台操作记录
- **关联数据**：店铺信息、商品详情等

#### 3.2.5 平台操作模块
- **状态管理**：可强制修改订单状态（取消、退款等）
- **备注管理**：添加平台内部备注，不对商户和买家可见
- **风险标记**：标记高风险订单，设置风险等级和原因
- **操作记录**：记录所有平台操作，包括操作人、时间、内容

## 4. UI界面设计

### 4.1 整体布局
基于 `PlatformShopManagementPage.tsx` 的成熟模式：

```
┌─────────────────────────────────────────┐
│ 平台端订单管理                             │
├─────────────────────────────────────────┤
│ [筛选区域]                               │
│ 店铺选择 | 地区选择 | 时间范围 | 状态筛选    │
│ 关键词搜索                | [导出] [重置]  │
├─────────────────────────────────────────┤
│ [统计卡片区域]                            │
│ 总订单 | 今日订单 | 待处理 | 总金额        │
├─────────────────────────────────────────┤
│ [订单列表]                               │
│ 表格展示，支持排序和分页                   │
└─────────────────────────────────────────┘
```

### 4.2 关键组件设计

#### 4.2.1 筛选区域
```jsx
// 两行布局
<div className="space-y-4">
  {/* 第一行：主要筛选 */}
  <div className="flex space-x-4">
    <ShopSelector />      {/* 店铺多选 */}
    <RegionSelector />    {/* 三级地区选择 */}
    <DateRangeSelector /> {/* 时间范围 */}
    <StatusSelector />    {/* 状态多选 */}
  </div>
  
  {/* 第二行：搜索和操作 */}
  <div className="flex space-x-4">
    <Input placeholder="搜索订单号/买家信息/商品名称" />
    <Button>导出订单</Button>
    <Button variant="secondary">重置筛选</Button>
  </div>
</div>
```

#### 4.2.2 统计卡片
```jsx
<div className="grid grid-cols-4 gap-4">
  <StatCard title="总订单数" value={stats.totalOrders} />
  <StatCard title="今日订单" value={stats.todayOrders} />
  <StatCard title="待处理" value={stats.pendingOrders} trend="up" />
  <StatCard title="总金额" value={`¥${stats.totalAmount}`} />
</div>
```

#### 4.2.3 订单表格
```jsx
<Table headers={[
  '订单信息',      // 订单号 + 时间
  '店铺',         // 店铺名称 + 地区
  '买家信息',      // 买家姓名 + 地区
  '商品信息',      // 商品预览
  '金额',         // 订单金额
  '状态',         // 订单状态 + 风险标识
  '操作'          // 查看详情 + 快速操作
]}>
  {/* 表格行内容 */}
</Table>
```

### 4.3 交互设计要点
1. **筛选条件持久化**：刷新页面保持筛选状态
2. **快捷操作**：常用操作（查看详情、添加备注）放在显眼位置
3. **状态指示**：用颜色和图标清晰区分订单状态和风险等级
4. **响应式设计**：适配不同屏幕尺寸

## 5. API接口设计

### 5.1 核心接口定义

```typescript
// 获取平台订单列表
getPlatformOrders(filter: PlatformOrderFilter): Promise<{
  orders: PlatformOrderListItem[];
  total: number;
  stats: PlatformOrderStats;
}>

// 获取订单详情
getPlatformOrderDetail(orderId: string): Promise<PlatformOrder>

// 获取店铺选项（用于筛选）
getShopOptions(): Promise<Array<{id: string; name: string; region: string}>>

// 平台订单操作
addOrderNote(orderId: string, note: string): Promise<PlatformOrderOperation>
updateOrderRiskLevel(orderId: string, level: string, reason: string): Promise<void>
updateOrderStatus(orderId: string, status: OrderStatus, reason: string): Promise<Order>
cancelOrder(orderId: string, reason: string): Promise<Order>

// 导出订单
exportOrders(filter: PlatformOrderFilter): Promise<{downloadUrl: string}>

// 获取操作记录
getOrderOperations(orderId: string): Promise<PlatformOrderOperation[]>
```

### 5.2 Mock API 实现（在 mockData.ts 中）

```typescript
// 扩展现有 orders 数据
const platformOrders: PlatformOrder[] = orders.map(order => ({
  ...order,
  shopName: shops.find(s => s.id === order.shopId)?.name || '',
  shopRegion: parseAddress(shops.find(s => s.id === order.shopId)?.address || ''),
  platformOperations: [],
  riskLevel: 'low',
  tags: [],
  disputeStatus: 'none'
}));

// API 实现
const api = {
  // 现有 API...
  
  getPlatformOrders: async (filter: PlatformOrderFilter) => {
    await new Promise(res => setTimeout(res, 500));
    
    let filtered = platformOrders;
    
    // 应用筛选逻辑
    if (filter.shopIds?.length) {
      filtered = filtered.filter(o => filter.shopIds!.includes(o.shopId));
    }
    
    if (filter.status?.length) {
      filtered = filtered.filter(o => filter.status!.includes(o.status));
    }
    
    // 其他筛选逻辑...
    
    // 分页
    const start = (filter.page - 1) * filter.pageSize;
    const paginatedOrders = filtered.slice(start, start + filter.pageSize);
    
    // 生成统计数据
    const stats = generateOrderStats(filtered);
    
    return {
      orders: paginatedOrders.map(order => ({
        id: order.id,
        shopId: order.shopId,
        shopName: order.shopName,
        createdAt: order.createdAt,
        totalAmount: order.totalAmount,
        status: order.status,
        buyerName: order.buyer.name,
        buyerPhone: order.buyer.phone,
        buyerRegion: parseAddress(order.buyer.address).province,
        itemsPreview: generateItemsPreview(order.items),
        riskLevel: order.riskLevel,
        hasDispute: order.disputeStatus !== 'none'
      })),
      total: filtered.length,
      stats
    };
  },
  
  // 其他 API 实现...
};
```

## 6. 系统架构图

```mermaid
graph TB
    A[PlatformOrderManagementPage] --> B[OrderFilters]
    A --> C[OrderStats]
    A --> D[OrderTable]
    A --> E[OrderDetailModal]
    
    B --> B1[ShopSelector]
    B --> B2[RegionSelector]
    B --> B3[DateRangeSelector]
    B --> B4[StatusSelector]
    
    D --> D1[OrderTableRow]
    D1 --> D2[OrderActions]
    
    E --> E1[OrderInfo]
    E --> E2[PlatformOperations]
    E --> E3[OperationHistory]
    
    F[API Layer] --> F1[getPlatformOrders]
    F --> F2[getPlatformOrderDetail]
    F --> F3[Platform Operations APIs]
    
    G[Data Layer] --> G1[PlatformOrder]
    G --> G2[PlatformOrderFilter]
    G --> G3[PlatformOrderStats]
    
    A --> F
    F --> G
```

## 7. 实现建议与注意事项

### 7.1 技术实现建议

1. **组件复用**
   - 最大化复用 `SharedUI` 组件库
   - 复用 `PlatformShopManagementPage` 的筛选模式
   - 复用现有的地址解析逻辑

2. **性能优化**
   - 实现虚拟滚动处理大量订单数据
   - 使用 React.memo 优化表格行渲染
   - 筛选防抖处理，避免频繁 API 调用
   - 分页加载，避免一次性加载大量数据

3. **状态管理**
   - 使用 useState 管理筛选条件
   - 使用 useCallback 优化事件处理函数
   - 筛选条件同步到 URL，支持分享和书签

4. **数据处理**
   - 后端分页，前端只处理当前页数据
   - 统计数据服务端计算，减少前端计算压力
   - 实现数据缓存策略，提高用户体验

### 7.2 开发优先级

1. **第一阶段**：基础功能
   - 订单列表展示
   - 基本筛选功能（店铺、状态、时间）
   - 订单详情查看

2. **第二阶段**：增强功能
   - 完整筛选功能（地区、关键词、金额范围）
   - 统计数据展示
   - 平台操作功能（备注、状态修改）

3. **第三阶段**：高级功能
   - 风险管理功能
   - 批量操作
   - 数据导出
   - 操作历史记录

### 7.3 注意事项

1. **权限控制**
   - 确保只有平台管理员可以访问
   - 敏感操作需要二次确认
   - 记录所有操作日志

2. **数据安全**
   - 敏感信息脱敏处理
   - API 访问频率限制
   - 数据导出权限控制

3. **用户体验**
   - 加载状态友好提示
   - 操作结果及时反馈
   - 错误处理用户友好

4. **扩展性考虑**
   - 预留自定义筛选字段
   - 支持插件式功能扩展
   - API 版本化管理

## 8. 文件结构规划

```
pages/Platform/
├── PlatformOrderManagementPage.tsx          # 主页面
└── components/
    ├── OrderFilters/
    │   ├── index.tsx                        # 筛选组件入口
    │   ├── ShopSelector.tsx                 # 店铺选择器
    │   ├── RegionSelector.tsx               # 地区选择器
    │   ├── DateRangeSelector.tsx            # 时间选择器
    │   └── StatusSelector.tsx               # 状态选择器
    ├── OrderStats/
    │   ├── index.tsx                        # 统计组件入口
    │   └── StatCard.tsx                     # 统计卡片
    ├── OrderList/
    │   ├── index.tsx                        # 列表组件入口
    │   ├── OrderTable.tsx                   # 订单表格
    │   └── OrderTableRow.tsx                # 表格行
    ├── OrderDetail/
    │   ├── index.tsx                        # 详情组件入口
    │   ├── OrderDetailModal.tsx             # 详情弹窗
    │   └── PlatformOperations.tsx           # 平台操作
    └── OrderActions/
        ├── OrderStatusActions.tsx           # 状态操作
        ├── OrderNoteModal.tsx               # 备注弹窗
        └── RiskLevelModal.tsx               # 风险等级设置
```

---

## 总结

本架构设计基于现有项目结构，充分复用了成熟的组件和设计模式。核心特点：

1. **需求对齐**：满足平台管理员的直接操作需求，重点展示关键信息
2. **架构清晰**：模块化设计，职责分离，易于维护和扩展
3. **技术成熟**：基于现有技术栈，降低开发风险
4. **用户友好**：优秀的交互设计和性能优化
5. **可扩展性**：预留扩展接口，支持功能演进

该设计方案可以作为开发实施的详细指导，确保平台端订单管理功能的高质量交付。