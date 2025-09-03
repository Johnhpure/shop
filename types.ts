
export enum UserRole {
  MERCHANT = 'MERCHANT',
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
}

export enum ShopStatus {
  NORMAL = '正常',
  BANNED = '已封禁',
}

export interface Shop {
  id: string;
  name: string;
  logo: string;
  status: ShopStatus;
  description: string;
  announcement: string;
  contact: string;
  address: string;
  defaultProfitShare: number;
  category: string;
  ownerPhone: string;
  categories: string[]; // 店铺分类，最多4个
  // 新增：资料审核相关字段
  reviewStatus?: 'pending' | 'approved' | 'rejected'; // 审核状态
  reviewNotes?: string; // 审核备注
  lastReviewAt?: string; // 最后审核时间
  needsImprovement?: boolean; // 是否需要整改
  improvementNote?: string; // 整改提醒内容
  improvementSentAt?: string; // 整改提醒发送时间
  improvementReadAt?: string; // 整改提醒查看时间
}

export enum ProductStatus {
  ON_SALE = '已上架',
  NOT_ON_SALE = '未上架',
  IN_REVIEW = '审核中',
  REJECTED = '审核拒绝',
}

export interface ProductCategory {
  id: string;
  name: string;
  shopId: string;
  parentId?: string; // 支持层级分类
  level?: number; // 分类层级：1表示一级，2表示二级
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  categoryId: string; // 分类ID
  categoryPath?: string; // 分类完整路径，如"服饰鞋包 > 男装"
  price: number;
  profitShare: number;
  stock: number;
  status: ProductStatus;
  images: string[];
  description: string;
  rejectionReason?: string;
  sales: number;
}

export enum OrderStatus {
  PENDING_PAYMENT = '待付款',
  TO_BE_SHIPPED = '待发货',
  SHIPPED = '待收货',
  COMPLETED = '已完成',
  CANCELLED = '已取消',
  REFUNDED = '已退款',
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
}

export interface LogisticsInfo {
  company: string;
  trackingNumber: string;
}

export interface Order {
  id: string;
  shopId: string;
  createdAt: string;
  items: OrderItem[];
  totalAmount: number;
  buyer: {
    name: string;
    phone: string;
    address: string;
  };
  status: OrderStatus;
  logistics?: LogisticsInfo;
  notes?: string;
}

export interface User {
  id: string;
  phone: string;
  role: UserRole;
  name: string;
}

export enum DictionaryType {
  LIST = '列表',
  TREE = '树',
}

export interface DictionaryItem {
  id: string;
  label: string;
  value: string;
  status: 'enabled' | 'disabled';
  parentId?: string;
  order: number;
}

export interface Dictionary {
  id: string;
  name: string;
  identifier: string;
  type: DictionaryType;
  description: string;
  items: DictionaryItem[];
}

// 平台端订单管理相关类型定义

// 地址信息
export interface AddressInfo {
  province: string;
  city: string;
  district: string;
  full: string;
}

// 平台操作记录
export interface PlatformOrderOperation {
  id: string;
  orderId: string;
  operation: 'note' | 'risk_level' | 'status_change' | 'cancel';
  operator: string;           // 操作员姓名
  operatorId: string;         // 操作员ID
  content: string;            // 操作内容
  createdAt: string;
}

// 扩展的平台订单类型
export interface PlatformOrder extends Order {
  shopName: string;           // 店铺名称
  shopRegion: AddressInfo;    // 店铺地区信息
  buyerRegion: AddressInfo;   // 买家地区信息
  platformNotes?: string;     // 平台备注
  platformOperations?: PlatformOrderOperation[]; // 平台操作记录
  riskLevel?: 'low' | 'medium' | 'high';  // 风险等级
  tags?: string[];            // 订单标签
  disputeStatus?: 'none' | 'pending' | 'resolved'; // 纠纷状态
}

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

// 平台订单统计数据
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

// 店铺选项（用于筛选）
export interface ShopOption {
  id: string;
  name: string;
  region: string;
}
