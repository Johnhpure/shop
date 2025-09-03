import { User, UserRole, Shop, ShopStatus, Product, ProductStatus, ProductCategory, Order, OrderStatus, Dictionary, DictionaryType, DictionaryItem, PlatformOrder, PlatformOrderFilter, PlatformOrderListItem, PlatformOrderStats, PlatformOrderOperation, AddressInfo, ShopOption } from './types';
import { produce } from 'immer';

// USERS
let users: User[] = [
  { id: 'user-1', phone: '13800138000', role: UserRole.MERCHANT, name: '张三' },
  { id: 'user-2', phone: '13900139000', role: UserRole.MERCHANT, name: '李四' },
  { id: 'user-3', phone: '13700137000', role: UserRole.MERCHANT, name: '王五（店铺全封禁）' },
  { id: 'admin-1', phone: '18800188000', role: UserRole.PLATFORM_ADMIN, name: '平台管理员' },
];

// SHOPS
let shops: Shop[] = [
  { id: 'shop-1', ownerPhone: '13800138000', name: '张三的潮流服装店', logo: 'https://picsum.photos/id/1025/100/100', status: ShopStatus.NORMAL, description: '最新最潮的服装，尽在这里。', announcement: '全场8折优惠！', contact: '13800138000', address: '广东省深圳市南山区科兴科学园', defaultProfitShare: 15, category: '服饰鞋包', categories: ['男装', '女装', '鞋包', '配饰'], reviewStatus: 'approved', lastReviewAt: '2023-12-01 10:00' },
  { id: 'shop-2', ownerPhone: '13800138000', name: '张三的美味零食铺', logo: 'https://picsum.photos/id/30/100/100', status: ShopStatus.NORMAL, description: '全球精选零食，满足你的味蕾。', announcement: '满100减10！', contact: '13800138000', address: '广东省深圳市福田区华强北', defaultProfitShare: 20, category: '食品饮料', categories: ['膨化食品', '糖果', '进口食品'], reviewStatus: 'pending', needsImprovement: true, improvementNote: '请重新上传清晰的店铺门头照，当前照片模糊不清', improvementSentAt: '2023-12-15 14:30' },
  { id: 'shop-3', ownerPhone: '13900139000', name: '李四的数码小站', logo: 'https://picsum.photos/id/0/100/100', status: ShopStatus.BANNED, description: '各种新奇数码产品。', announcement: '新店开业，敬请期待。', contact: '13900139000', address: '北京市朝阳区三里屯', defaultProfitShare: 10, category: '数码家电', categories: ['手机', '电脑', '数码配件'], reviewStatus: 'rejected', reviewNotes: '店铺资料严重不符合要求', lastReviewAt: '2023-12-10 16:20' },
  { id: 'shop-4', ownerPhone: '13700137000', name: '王五的违规店铺A', logo: 'https://picsum.photos/id/50/100/100', status: ShopStatus.BANNED, description: '该店铺因违规已被封禁。', announcement: '封禁中', contact: '13700137000', address: '未知地址', defaultProfitShare: 10, category: '其他', categories: ['其他'], reviewStatus: 'rejected', reviewNotes: '多次违规，资料造假', lastReviewAt: '2023-12-08 09:15' },
  { id: 'shop-5', ownerPhone: '13700137000', name: '王五的违规店铺B', logo: 'https://picsum.photos/id/60/100/100', status: ShopStatus.BANNED, description: '该店铺因违规已被封禁。', announcement: '封禁中', contact: '13700137000', address: '未知地址', defaultProfitShare: 10, category: '其他', categories: ['其他'], reviewStatus: 'rejected', reviewNotes: '资料不实', lastReviewAt: '2023-12-08 09:20' },
  // 添加更多不同地区的店铺数据
  { id: 'shop-6', ownerPhone: '15600156000', name: '上海小雅美妆专营店', logo: 'https://picsum.photos/id/200/100/100', status: ShopStatus.NORMAL, description: '专业美妆护肤，品质保证。', announcement: '新品上市，买一送一！', contact: '15600156000', address: '上海市浦东新区陆家嘴金融中心', defaultProfitShare: 18, category: '美妆护肤', categories: ['化妆品', '护肤品', '美妆工具'], reviewStatus: 'approved', lastReviewAt: '2023-12-12 15:30' },
  { id: 'shop-7', ownerPhone: '18700187000', name: '杭州西湖茶叶行', logo: 'https://picsum.photos/id/300/100/100', status: ShopStatus.NORMAL, description: '正宗西湖龙井，传承茶文化。', announcement: '春茶上新，预定有礼！', contact: '18700187000', address: '浙江省杭州市西湖区龙井村', defaultProfitShare: 22, category: '食品饮料', categories: ['茶叶', '茶具', '礼品茶'], reviewStatus: 'pending' },
  { id: 'shop-8', ownerPhone: '19800198000', name: '成都川味小食馆', logo: 'https://picsum.photos/id/400/100/100', status: ShopStatus.NORMAL, description: '地道川味，麻辣鲜香。', announcement: '双11大促，满200减50！', contact: '19800198000', address: '四川省成都市锦江区春熙路', defaultProfitShare: 25, category: '食品饮料', categories: ['川味小食', '调料', '特色零食'], reviewStatus: 'approved', lastReviewAt: '2023-12-14 11:20' },
  { id: 'shop-9', ownerPhone: '13500135000', name: '西安古城文玩店', logo: 'https://picsum.photos/id/500/100/100', status: ShopStatus.NORMAL, description: '传统文玩，收藏精品。', announcement: '限时特价，收藏良机！', contact: '13500135000', address: '陕西省西安市莲湖区回民街', defaultProfitShare: 30, category: '工艺品', categories: ['文玩', '古董', '收藏品'], reviewStatus: 'pending' },
  { id: 'shop-10', ownerPhone: '17700177000', name: '南京金陵书香阁', logo: 'https://picsum.photos/id/600/100/100', status: ShopStatus.NORMAL, description: '书香墨韵，文化传承。', announcement: '新书首发，签名版限量！', contact: '17700177000', address: '江苏省南京市秦淮区夫子庙', defaultProfitShare: 20, category: '图书文具', categories: ['图书', '文具', '字画'], reviewStatus: 'rejected', reviewNotes: '营业执照不清晰，请重新上传', needsImprovement: true, improvementNote: '请重新上传清晰的营业执照和门头照', improvementSentAt: '2023-12-16 10:15' },
];

// PRODUCT CATEGORIES
let productCategories: ProductCategory[] = [
  // 平台字典分类（转换为ProductCategory格式）
  { id: 'dict-2-1', name: '服饰鞋包', shopId: 'platform', level: 1 },
  { id: 'dict-2-2', name: '男装', shopId: 'platform', parentId: 'dict-2-1', level: 2 },
  { id: 'dict-2-3', name: '女装', shopId: 'platform', parentId: 'dict-2-1', level: 2 },
  { id: 'dict-2-4', name: '数码家电', shopId: 'platform', level: 1 },
  { id: 'dict-2-5', name: '手机', shopId: 'platform', parentId: 'dict-2-4', level: 2 },

  // 店铺自定义分类
  { id: 'cat-1', name: 'T恤', shopId: 'shop-1', parentId: 'dict-2-2', level: 2 },
  { id: 'cat-2', name: '裤子', shopId: 'shop-1', parentId: 'dict-2-2', level: 2 },
  { id: 'cat-3', name: '膨化食品', shopId: 'shop-2', level: 1 },
  { id: 'cat-4', name: '糖果', shopId: 'shop-2', level: 1 },
];

// PRODUCTS
let products: Product[] = [
  { id: 'prod-1', shopId: 'shop-1', name: '简约纯棉印花T恤', categoryId: 'cat-1', categoryPath: '服饰鞋包 > 男装 > T恤', price: 99, profitShare: 15, stock: 100, status: ProductStatus.ON_SALE, images: ['https://picsum.photos/id/102/400/400', 'https://picsum.photos/id/103/400/400'], description: '100%纯棉，舒适透气', sales: 120 },
  { id: 'prod-2', shopId: 'shop-1', name: '潮流工装长裤', categoryId: 'cat-2', categoryPath: '服饰鞋包 > 男装 > 裤子', price: 199, profitShare: 15, stock: 50, status: ProductStatus.NOT_ON_SALE, images: ['https://picsum.photos/id/201/400/400'], description: '多口袋设计，时尚实用', sales: 30 },
  { id: 'prod-3', shopId: 'shop-1', name: '审核中商品示例', categoryId: 'cat-1', categoryPath: '服饰鞋包 > 男装 > T恤', price: 89, profitShare: 16, stock: 200, status: ProductStatus.IN_REVIEW, images: ['https://picsum.photos/id/202/400/400'], description: '这是一个正在审核中的商品', sales: 0 },
  { id: 'prod-4', shopId: 'shop-2', name: '进口薯片大礼包', categoryId: 'cat-3', categoryPath: '膨化食品', price: 59, profitShare: 20, stock: 200, status: ProductStatus.ON_SALE, images: ['https://picsum.photos/id/305/400/400'], description: '包含三种口味，一次满足', sales: 500 },
  { id: 'prod-5', shopId: 'shop-2', name: '手工水果硬糖', categoryId: 'cat-4', categoryPath: '糖果', price: 29, profitShare: 25, stock: 300, status: ProductStatus.REJECTED, rejectionReason: '商品图片不清晰，请重新上传。', images: ['https://picsum.photos/id/306/400/400'], description: '纯天然水果制作', sales: 10 },
  { id: 'prod-6', shopId: 'shop-2', name: '待审核的巧克力', categoryId: 'cat-4', categoryPath: '糖果', price: 79, profitShare: 20, stock: 100, status: ProductStatus.IN_REVIEW, images: ['https://picsum.photos/id/307/400/400'], description: '比利时进口巧克力', sales: 0 },
];

// ORDERS
let orders: Order[] = [
    { id: 'order-1', shopId: 'shop-1', createdAt: '2023-12-15 10:30', items: [{ productId: 'prod-1', productName: '简约纯棉印花T恤', productImage: 'https://picsum.photos/id/102/100/100', quantity: 2, price: 99 }], totalAmount: 198, buyer: { name: '刘女士', phone: '13512345678', address: '广东省广州市天河区珠江新城金穗路123号' }, status: OrderStatus.TO_BE_SHIPPED },
    { id: 'order-2', shopId: 'shop-1', createdAt: '2023-12-14 14:00', items: [{ productId: 'prod-2', productName: '潮流工装长裤', productImage: 'https://picsum.photos/id/201/100/100', quantity: 1, price: 199 }], totalAmount: 199, buyer: { name: '王先生', phone: '13687654321', address: '上海市浦东新区陆家嘴环路456号' }, status: OrderStatus.SHIPPED, logistics: { company: '顺丰速运', trackingNumber: 'SF123456789' } },
    { id: 'order-3', shopId: 'shop-2', createdAt: '2023-12-13 11:00', items: [{ productId: 'prod-4', productName: '进口薯片大礼包', productImage: 'https://picsum.photos/id/305/100/100', quantity: 1, price: 59 }], totalAmount: 59, buyer: { name: '赵小姐', phone: '13711112222', address: '北京市海淀区中关村大街789号' }, status: OrderStatus.COMPLETED },
    { id: 'order-4', shopId: 'shop-2', createdAt: '2023-12-12 09:00', items: [{ productId: 'prod-5', productName: '手工水果硬糖', productImage: 'https://picsum.photos/id/306/100/100', quantity: 3, price: 29 }], totalAmount: 87, buyer: { name: '孙先生', phone: '13933334444', address: '浙江省杭州市西湖区文三路101号' }, status: OrderStatus.CANCELLED },
    { id: 'order-5', shopId: 'shop-1', createdAt: '2023-12-16 12:00', items: [{ productId: 'prod-1', productName: '简约纯棉印花T恤', productImage: 'https://picsum.photos/id/102/100/100', quantity: 1, price: 99 }], totalAmount: 99, buyer: { name: '周女士', phone: '13155556666', address: '江苏省南京市玄武区中山路202号' }, status: OrderStatus.TO_BE_SHIPPED },
    
    // 添加更多不同地区和时间的订单数据
    { id: 'order-6', shopId: 'shop-6', createdAt: '2023-12-10 08:30', items: [{ productId: 'prod-7', productName: '高端面霜套装', productImage: 'https://picsum.photos/id/400/100/100', quantity: 1, price: 299 }], totalAmount: 299, buyer: { name: '陈女士', phone: '15912345678', address: '上海市黄浦区南京西路303号' }, status: OrderStatus.COMPLETED },
    { id: 'order-7', shopId: 'shop-7', createdAt: '2023-12-09 16:45', items: [{ productId: 'prod-8', productName: '西湖龙井特级茶叶', productImage: 'https://picsum.photos/id/500/100/100', quantity: 2, price: 188 }], totalAmount: 376, buyer: { name: '李先生', phone: '18634567890', address: '浙江省宁波市鄞州区钱湖南路404号' }, status: OrderStatus.SHIPPED, logistics: { company: '中通快递', trackingNumber: 'ZTO987654321' } },
    { id: 'order-8', shopId: 'shop-8', createdAt: '2023-12-08 13:20', items: [{ productId: 'prod-9', productName: '川味麻辣小食礼盒', productImage: 'https://picsum.photos/id/600/100/100', quantity: 3, price: 78 }], totalAmount: 234, buyer: { name: '张先生', phone: '17734567891', address: '四川省重庆市渝北区龙溪路505号' }, status: OrderStatus.TO_BE_SHIPPED },
    { id: 'order-9', shopId: 'shop-9', createdAt: '2023-12-07 10:15', items: [{ productId: 'prod-10', productName: '古董收藏手串', productImage: 'https://picsum.photos/id/700/100/100', quantity: 1, price: 588 }], totalAmount: 588, buyer: { name: '马女士', phone: '13098765432', address: '陕西省西安市雁塔区小寨路606号' }, status: OrderStatus.COMPLETED },
    { id: 'order-10', shopId: 'shop-10', createdAt: '2023-12-06 15:30', items: [{ productId: 'prod-11', productName: '古典文学全集', productImage: 'https://picsum.photos/id/800/100/100', quantity: 1, price: 268 }], totalAmount: 268, buyer: { name: '杨先生', phone: '15678901234', address: '江苏省苏州市工业园区现代大道707号' }, status: OrderStatus.REFUNDED },
    
    // 近期订单
    { id: 'order-11', shopId: 'shop-1', createdAt: '2023-12-18 09:45', items: [{ productId: 'prod-1', productName: '简约纯棉印花T恤', productImage: 'https://picsum.photos/id/102/100/100', quantity: 3, price: 99 }], totalAmount: 297, buyer: { name: '吴女士', phone: '13123456789', address: '广东省深圳市宝安区新安路808号' }, status: OrderStatus.PENDING_PAYMENT },
    { id: 'order-12', shopId: 'shop-2', createdAt: '2023-12-17 14:20', items: [{ productId: 'prod-4', productName: '进口薯片大礼包', productImage: 'https://picsum.photos/id/305/100/100', quantity: 2, price: 59 }], totalAmount: 118, buyer: { name: '刘先生', phone: '18765432109', address: '北京市朝阳区国贸大厦909号' }, status: OrderStatus.TO_BE_SHIPPED },
    { id: 'order-13', shopId: 'shop-6', createdAt: '2023-12-16 11:10', items: [{ productId: 'prod-7', productName: '高端面霜套装', productImage: 'https://picsum.photos/id/400/100/100', quantity: 1, price: 299 }, { productId: 'prod-12', productName: '精华液套装', productImage: 'https://picsum.photos/id/401/100/100', quantity: 1, price: 399 }], totalAmount: 698, buyer: { name: '赵女士', phone: '13987654321', address: '上海市静安区江宁路1010号' }, status: OrderStatus.SHIPPED, logistics: { company: '圆通速递', trackingNumber: 'YTO555666777' } },
    { id: 'order-14', shopId: 'shop-7', createdAt: '2023-12-15 16:00', items: [{ productId: 'prod-8', productName: '西湖龙井特级茶叶', productImage: 'https://picsum.photos/id/500/100/100', quantity: 1, price: 188 }], totalAmount: 188, buyer: { name: '钱先生', phone: '15012345678', address: '浙江省温州市鹿城区人民路1111号' }, status: OrderStatus.COMPLETED },
    { id: 'order-15', shopId: 'shop-8', createdAt: '2023-12-14 12:30', items: [{ productId: 'prod-9', productName: '川味麻辣小食礼盒', productImage: 'https://picsum.photos/id/600/100/100', quantity: 1, price: 78 }], totalAmount: 78, buyer: { name: '孙女士', phone: '17845678912', address: '四川省成都市高新区天府大道1212号' }, status: OrderStatus.CANCELLED },
];

// DICTIONARIES
let dictionaries: Dictionary[] = [
  {
    id: 'dict-1',
    name: '物流公司',
    identifier: 'logistics_companies',
    type: DictionaryType.LIST,
    description: '系统支持的物流公司列表',
    items: [
      { id: 'dict-item-1-1', label: '顺丰速运', value: 'SF', status: 'enabled', order: 1 },
      { id: 'dict-item-1-2', label: '中通快递', value: 'ZTO', status: 'enabled', order: 2 },
      { id: 'dict-item-1-3', label: '圆通速递', value: 'YTO', status: 'enabled', order: 3 },
      { id: 'dict-item-1-4', label: '韵达快递', value: 'YUNDA', status: 'disabled', order: 4 },
    ]
  },
  {
    id: 'dict-2',
    name: '店铺分类',
    identifier: 'shop_categories',
    type: DictionaryType.TREE,
    description: '平台店铺的主营类目',
    items: [
      { id: 'dict-item-2-1', label: '服饰鞋包', value: 'clothing', status: 'enabled', order: 1 },
      { id: 'dict-item-2-2', label: '男装', value: 'men_clothing', parentId: 'dict-item-2-1', status: 'enabled', order: 1 },
      { id: 'dict-item-2-3', label: '女装', value: 'women_clothing', parentId: 'dict-item-2-1', status: 'enabled', order: 2 },
      { id: 'dict-item-2-4', label: '数码家电', value: 'electronics', status: 'enabled', order: 2 },
      { id: 'dict-item-2-5', label: '手机', value: 'mobile', parentId: 'dict-item-2-4', status: 'enabled', order: 1 },
    ]
  }
];


// --- API Simulation --- //
const api = {
  login: async (phone: string, code: string, role: UserRole): Promise<User | null> => {
    console.log(`Login attempt: ${phone}, ${code}, ${role}`);
    await new Promise(res => setTimeout(res, 500));
    const user = users.find(u => u.phone === phone && u.role === role);
    if (user && code === '123456') { // Mock code
      return user;
    }
    return null;
  },
  getShopsByOwner: async (phone: string): Promise<Shop[]> => {
    await new Promise(res => setTimeout(res, 500));
    return shops.filter(s => s.ownerPhone === phone);
  },
  getShopById: async (shopId: string): Promise<Shop | undefined> => {
     await new Promise(res => setTimeout(res, 300));
     return shops.find(s => s.id === shopId);
  },
  updateShop: async (shopData: Shop): Promise<Shop> => {
    await new Promise(res => setTimeout(res, 500));
    shops = produce(shops, draft => {
        const index = draft.findIndex(s => s.id === shopData.id);
        if (index !== -1) {
            draft[index] = shopData;
        }
    });
    return shopData;
  },
  getProductsByShop: async (shopId: string): Promise<Product[]> => {
    await new Promise(res => setTimeout(res, 500));
    return products.filter(p => p.shopId === shopId);
  },
  getProductById: async (productId: string): Promise<Product | undefined> => {
    await new Promise(res => setTimeout(res, 300));
    return products.find(p => p.id === productId);
  },
  // 辅助函数：生成分类路径
  generateCategoryPath: (categoryId: string): string => {
    const category = productCategories.find(c => c.id === categoryId);
    if (!category) return '';

    if (!category.parentId) {
      return category.name;
    }

    const parentCategory = productCategories.find(c => c.id === category.parentId);
    if (!parentCategory) return category.name;

    return `${parentCategory.name} > ${category.name}`;
  },

  saveProduct: async (productData: Partial<Product>): Promise<Product> => {
    await new Promise(res => setTimeout(res, 500));

    // 生成分类路径
    let categoryPath = '';
    if (productData.categoryId) {
      categoryPath = api.generateCategoryPath(productData.categoryId);
    }

    const productWithPath = { ...productData, categoryPath };

    if (productData.id) {
        products = produce(products, draft => {
            const index = draft.findIndex(p => p.id === productData.id);
            if (index !== -1) {
                draft[index] = { ...draft[index], ...productWithPath };
            }
        });
        const savedProduct = products.find(p => p.id === productData.id);
        if (!savedProduct) throw new Error("Product not found after save");
        return savedProduct;
    } else {
        const newProduct = {
            id: `prod-${Date.now()}`,
            sales: 0,
            status: ProductStatus.IN_REVIEW,
            ...productWithPath
        } as Product;
        products = produce(products, draft => {
            draft.push(newProduct);
        });
        return newProduct;
    }
  },
  updateProductStatus: async (productId: string, status: ProductStatus): Promise<Product> => {
    await new Promise(res => setTimeout(res, 300));
    products = produce(products, draft => {
        const index = draft.findIndex(p => p.id === productId);
        if (index !== -1) {
            draft[index].status = status;
        }
    });
    const updatedProduct = products.find(p => p.id === productId);
    if (!updatedProduct) throw new Error("Product not found after update");
    return updatedProduct;
  },
  getProductCategoriesByShop: async (shopId: string): Promise<ProductCategory[]> => {
    await new Promise(res => setTimeout(res, 300));
    return productCategories.filter(c => c.shopId === shopId);
  },
  getPlatformCategories: async (): Promise<ProductCategory[]> => {
    await new Promise(res => setTimeout(res, 300));
    return productCategories.filter(c => c.shopId === 'platform');
  },
  getAllCategoriesForShop: async (shopId: string): Promise<ProductCategory[]> => {
    await new Promise(res => setTimeout(res, 500));
    const platformCategories = productCategories.filter(c => c.shopId === 'platform');
    const shopCategories = productCategories.filter(c => c.shopId === shopId);
    return [...platformCategories, ...shopCategories];
  },
  saveProductCategory: async (category: Partial<ProductCategory>): Promise<ProductCategory> => {
    await new Promise(res => setTimeout(res, 300));
    const newCategory = {
      id: `cat-${Date.now()}`,
      ...category
    } as ProductCategory;
    productCategories = produce(productCategories, draft => {
      draft.push(newCategory);
    });
    return newCategory;
  },
  getOrdersByShop: async (shopId: string): Promise<Order[]> => {
    await new Promise(res => setTimeout(res, 500));
    return orders.filter(o => o.shopId === shopId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  shipOrder: async (orderId: string, logistics: any): Promise<Order> => {
    await new Promise(res => setTimeout(res, 500));
    orders = produce(orders, draft => {
        const index = draft.findIndex(o => o.id === orderId);
        if (index !== -1) {
            draft[index].status = OrderStatus.SHIPPED;
            draft[index].logistics = logistics;
        }
    });
    const updatedOrder = orders.find(o => o.id === orderId);
    if (!updatedOrder) throw new Error("Order not found after update");
    return updatedOrder;
  },
  // Platform APIs
  getAllShops: async (): Promise<Shop[]> => {
    await new Promise(res => setTimeout(res, 500));
    return shops;
  },
  updateShopStatus: async (shopId: string, status: ShopStatus): Promise<Shop> => {
    await new Promise(res => setTimeout(res, 500));
    shops = produce(shops, draft => {
        const index = draft.findIndex(s => s.id === shopId);
        if (index !== -1) {
            draft[index].status = status;
        }
    });
    const updatedShop = shops.find(s => s.id === shopId);
    if (!updatedShop) throw new Error("Shop not found after update");
    return updatedShop;
  },
  getAllProductsForReview: async (): Promise<Product[]> => {
    await new Promise(res => setTimeout(res, 500));
    return products.filter(p => [ProductStatus.IN_REVIEW, ProductStatus.REJECTED].includes(p.status));
  },
  reviewProduct: async (productId: string, approved: boolean, reason?: string): Promise<Product> => {
    await new Promise(res => setTimeout(res, 500));
    products = produce(products, draft => {
        const index = draft.findIndex(p => p.id === productId);
        if (index !== -1) {
            draft[index].status = approved ? ProductStatus.NOT_ON_SALE : ProductStatus.REJECTED;
            if (!approved) {
                draft[index].rejectionReason = reason;
            } else {
                delete draft[index].rejectionReason;
            }
        }
    });
    const updatedProduct = products.find(p => p.id === productId);
    if (!updatedProduct) throw new Error("Product not found after review");
    return updatedProduct;
  },
  getDictionaries: async (): Promise<Dictionary[]> => {
    await new Promise(res => setTimeout(res, 500));
    return dictionaries;
  },
  updateDictionary: async (dictionary: Dictionary): Promise<Dictionary> => {
    await new Promise(res => setTimeout(res, 500));
    dictionaries = produce(dictionaries, draft => {
        const index = draft.findIndex(d => d.id === dictionary.id);
        if (index !== -1) {
            draft[index] = dictionary;
        }
    });
    return dictionary;
  },

  // 平台端订单管理API
  
  // 地址解析函数
  parseAddress: (address: string): AddressInfo => {
    const addressPattern = /^([^省市自治区]+(?:省|市|自治区|特别行政区))([^市区县]+(?:市|区|县|旗))?([^区县街道]+(?:区|县|街道|镇|乡))?/;
    const match = address.match(addressPattern);
    
    if (match) {
        const province = match[1] || '';
        const city = match[2] || '';
        const district = match[3] || '';
        
        return {
            province,
            city,
            district,
            full: address
        };
    }
    
    // 处理直辖市的情况
    const municipalityPattern = /^(北京市|上海市|天津市|重庆市)([^区县街道]+(?:区|县))?/;
    const municipalityMatch = address.match(municipalityPattern);
    
    if (municipalityMatch) {
        const province = municipalityMatch[1];
        const district = municipalityMatch[2] || '';
        
        return {
            province,
            city: province,
            district,
            full: address
        };
    }
    
    return {
        province: '',
        city: '',
        district: '',
        full: address
    };
  },

  // 生成商品预览文本
  generateItemsPreview: (items: Order['items']): string => {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0].productName;
    return `${items[0].productName} 等${items.length}件商品`;
  },

  // 生成订单统计数据
  generateOrderStats: (filteredOrders: Order[]): PlatformOrderStats => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const todayOrders = filteredOrders.filter(o => o.createdAt.startsWith(today));
    
    const statusCounts = filteredOrders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 地区统计
    const regionCounts: Record<string, number> = {};
    filteredOrders.forEach(order => {
      const addressInfo = api.parseAddress(order.buyer.address);
      const region = addressInfo.province;
      if (region) {
        regionCounts[region] = (regionCounts[region] || 0) + 1;
      }
    });

    const topRegions = Object.entries(regionCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([region, count]) => ({ region, count }));

    const totalAmount = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const todayAmount = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    return {
      totalOrders: filteredOrders.length,
      todayOrders: todayOrders.length,
      pendingOrders: statusCounts[OrderStatus.PENDING_PAYMENT] || 0,
      shippedOrders: statusCounts[OrderStatus.SHIPPED] || 0,
      completedOrders: statusCounts[OrderStatus.COMPLETED] || 0,
      cancelledOrders: statusCounts[OrderStatus.CANCELLED] || 0,
      refundedOrders: statusCounts[OrderStatus.REFUNDED] || 0,
      totalAmount,
      todayAmount,
      averageOrderAmount: filteredOrders.length > 0 ? totalAmount / filteredOrders.length : 0,
      topRegions,
      riskOrdersCount: 0, // 暂时设为0，后续可扩展
      disputeOrdersCount: 0 // 暂时设为0，后续可扩展
    };
  },

  // 获取平台订单列表
  getPlatformOrders: async (filter: PlatformOrderFilter): Promise<{
    orders: PlatformOrderListItem[];
    total: number;
    stats: PlatformOrderStats;
  }> => {
    await new Promise(res => setTimeout(res, 500));
    
    let filtered = orders;
    
    // 店铺筛选
    if (filter.shopIds?.length) {
      filtered = filtered.filter(o => filter.shopIds!.includes(o.shopId));
    }
    
    // 状态筛选
    if (filter.status?.length) {
      filtered = filtered.filter(o => filter.status!.includes(o.status));
    }
    
    // 地区筛选
    if (filter.province) {
      filtered = filtered.filter(o => {
        const addressInfo = api.parseAddress(o.buyer.address);
        return addressInfo.province === filter.province;
      });
    }
    
    if (filter.city) {
      filtered = filtered.filter(o => {
        const addressInfo = api.parseAddress(o.buyer.address);
        return addressInfo.city === filter.city;
      });
    }
    
    if (filter.district) {
      filtered = filtered.filter(o => {
        const addressInfo = api.parseAddress(o.buyer.address);
        return addressInfo.district === filter.district;
      });
    }
    
    // 时间范围筛选
    if (filter.dateRange) {
      filtered = filtered.filter(o => {
        const orderDate = o.createdAt.split(' ')[0];
        return orderDate >= filter.dateRange!.start && orderDate <= filter.dateRange!.end;
      });
    }
    
    // 金额范围筛选
    if (filter.amountRange) {
      filtered = filtered.filter(o =>
        o.totalAmount >= filter.amountRange!.min &&
        o.totalAmount <= filter.amountRange!.max
      );
    }
    
    // 关键词搜索
    if (filter.keyword) {
      const keyword = filter.keyword.toLowerCase();
      filtered = filtered.filter(o =>
        o.id.toLowerCase().includes(keyword) ||
        o.buyer.name.toLowerCase().includes(keyword) ||
        o.buyer.phone.includes(keyword) ||
        o.items.some(item => item.productName.toLowerCase().includes(keyword))
      );
    }
    
    // 排序（按创建时间倒序）
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // 分页
    const start = (filter.page - 1) * filter.pageSize;
    const paginatedOrders = filtered.slice(start, start + filter.pageSize);
    
    // 生成统计数据
    const stats = api.generateOrderStats(filtered);
    
    // 转换为列表项格式
    const orderListItems = paginatedOrders.map(order => {
      const shop = shops.find(s => s.id === order.shopId);
      const addressInfo = api.parseAddress(order.buyer.address);
      
      return {
        id: order.id,
        shopId: order.shopId,
        shopName: shop?.name || '未知店铺',
        createdAt: order.createdAt,
        totalAmount: order.totalAmount,
        status: order.status,
        buyerName: order.buyer.name,
        buyerPhone: order.buyer.phone,
        buyerRegion: addressInfo.province,
        itemsPreview: api.generateItemsPreview(order.items),
        riskLevel: 'low',
        hasDispute: false
      };
    });
    
    return {
      orders: orderListItems,
      total: filtered.length,
      stats
    };
  },

  // 获取平台订单详情
  getPlatformOrderDetail: async (orderId: string): Promise<PlatformOrder | null> => {
    await new Promise(res => setTimeout(res, 300));
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;
    
    const shop = shops.find(s => s.id === order.shopId);
    const shopAddress = shop?.address || '';
    
    return {
      ...order,
      shopName: shop?.name || '未知店铺',
      shopRegion: api.parseAddress(shopAddress),
      buyerRegion: api.parseAddress(order.buyer.address),
      platformNotes: '',
      platformOperations: [],
      riskLevel: 'low',
      tags: [],
      disputeStatus: 'none'
    };
  },

  // 获取店铺选项
  getShopOptions: async (): Promise<ShopOption[]> => {
    await new Promise(res => setTimeout(res, 300));
    return shops.map(shop => ({
      id: shop.id,
      name: shop.name,
      region: api.parseAddress(shop.address).province
    }));
  },

  // 添加订单备注
  addOrderNote: async (orderId: string, note: string): Promise<PlatformOrderOperation> => {
    await new Promise(res => setTimeout(res, 300));
    const operation: PlatformOrderOperation = {
      id: `op-${Date.now()}`,
      orderId,
      operation: 'note',
      operator: '平台管理员',
      operatorId: 'admin-1',
      content: note,
      createdAt: new Date().toISOString()
    };
    return operation;
  },

  // 更新订单风险等级
  updateOrderRiskLevel: async (orderId: string, level: 'low' | 'medium' | 'high', reason: string): Promise<void> => {
    await new Promise(res => setTimeout(res, 300));
    // 在实际实现中，这里会更新数据库
    console.log(`订单 ${orderId} 风险等级已更新为 ${level}，原因：${reason}`);
  },

  // 平台更新订单状态
  updateOrderStatusForPlatform: async (orderId: string, status: OrderStatus, reason: string): Promise<Order> => {
    await new Promise(res => setTimeout(res, 500));
    orders = produce(orders, draft => {
      const index = draft.findIndex(o => o.id === orderId);
      if (index !== -1) {
        draft[index].status = status;
        if (!draft[index].notes) {
          draft[index].notes = '';
        }
        draft[index].notes += `\n[平台操作] 状态变更为${status}，原因：${reason}`;
      }
    });
    const updatedOrder = orders.find(o => o.id === orderId);
    if (!updatedOrder) throw new Error("订单未找到");
    return updatedOrder;
  },

  // 平台取消订单
  cancelOrderForPlatform: async (orderId: string, reason: string): Promise<Order> => {
    return api.updateOrderStatusForPlatform(orderId, OrderStatus.CANCELLED, reason);
  },

  // 店铺资料审核相关API
  
  // 发送整改提醒
  sendImprovementNotice: async (shopId: string, notice: string): Promise<Shop> => {
    await new Promise(res => setTimeout(res, 500));
    shops = produce(shops, draft => {
      const index = draft.findIndex(s => s.id === shopId);
      if (index !== -1) {
        draft[index].needsImprovement = true;
        draft[index].improvementNote = notice;
        draft[index].improvementSentAt = new Date().toISOString();
        draft[index].improvementReadAt = undefined; // 重置已读状态
      }
    });
    const updatedShop = shops.find(s => s.id === shopId);
    if (!updatedShop) throw new Error("店铺未找到");
    return updatedShop;
  },

  // 标记整改提醒已读
  markImprovementNoticeRead: async (shopId: string): Promise<Shop> => {
    await new Promise(res => setTimeout(res, 300));
    shops = produce(shops, draft => {
      const index = draft.findIndex(s => s.id === shopId);
      if (index !== -1) {
        draft[index].improvementReadAt = new Date().toISOString();
      }
    });
    const updatedShop = shops.find(s => s.id === shopId);
    if (!updatedShop) throw new Error("店铺未找到");
    return updatedShop;
  },

  // 完成整改（重新提交资料）
  submitShopImprovement: async (shopId: string): Promise<Shop> => {
    await new Promise(res => setTimeout(res, 500));
    shops = produce(shops, draft => {
      const index = draft.findIndex(s => s.id === shopId);
      if (index !== -1) {
        draft[index].needsImprovement = false;
        draft[index].improvementNote = undefined;
        draft[index].improvementSentAt = undefined;
        draft[index].improvementReadAt = undefined;
        draft[index].reviewStatus = 'pending'; // 重新提交审核
      }
    });
    const updatedShop = shops.find(s => s.id === shopId);
    if (!updatedShop) throw new Error("店铺未找到");
    return updatedShop;
  },

  // 获取商户需要整改的店铺列表
  getShopsNeedingImprovement: async (ownerPhone: string): Promise<Shop[]> => {
    await new Promise(res => setTimeout(res, 300));
    return shops.filter(s => s.ownerPhone === ownerPhone && s.needsImprovement && !s.improvementReadAt);
  }
};

export default api;