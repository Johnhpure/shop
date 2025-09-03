import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../../mockData';
import { OrderStatus, PlatformOrderFilter, PlatformOrderListItem, PlatformOrderStats, PlatformOrder, ShopOption } from '../../types';
import { Card, CardHeader, Input, Table, Button, Spinner } from '../../components/SharedUI';
import { SearchIcon, EyeIcon, FileTextIcon, StoreIcon, UserIcon, PackageIcon, TruckIcon, XCircleIcon } from '../../components/Icons';

// 统计卡片组件
const StatCard: React.FC<{ title: string; value: string | number; className?: string }> = ({ title, value, className = '' }) => (
    <div className={`bg-white p-6 rounded-lg shadow ${className}`}>
        <h3 className="text-sm font-medium text-slate-500 mb-2">{title}</h3>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
);

// 订单详情弹窗组件 - 使用自定义宽度
const OrderDetailModal: React.FC<{ order: PlatformOrder | null; onClose: () => void }> = ({ order, onClose }) => {
    if (!order) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-6xl mx-8 max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-600 bg-white rounded-full p-1 shadow-md"
                >
                    <XCircleIcon className="w-6 h-6" />
                </button>
                
                <div className="max-h-[90vh] overflow-y-auto">
                    {/* 订单头部 */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 border-b border-blue-100">
                        <div className="flex items-center justify-between pr-12">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">订单详情</h2>
                                <div className="flex items-center space-x-4">
                                    <span className="text-lg font-mono text-slate-700">#{order.id}</span>
                                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                                        order.status === OrderStatus.TO_BE_SHIPPED ? 'bg-yellow-100 text-yellow-800' :
                                        order.status === OrderStatus.SHIPPED ? 'bg-blue-100 text-blue-800' :
                                        order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                                        order.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                                        order.status === OrderStatus.REFUNDED ? 'bg-purple-100 text-purple-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-slate-600">订单金额</p>
                                <p className="text-3xl font-bold text-blue-600">¥{order.totalAmount.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 space-y-8">
                        {/* 订单基本信息卡片 */}
                        <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
                            <div className="flex items-center mb-6">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                                    <FileTextIcon className="w-6 h-6 text-blue-600" />
                                </div>
                                <h4 className="text-xl font-semibold text-slate-900">订单信息</h4>
                            </div>
                            <div className="grid grid-cols-4 gap-8">
                                <div>
                                    <span className="block text-sm text-slate-600 mb-2">订单号</span>
                                    <span className="font-medium text-slate-900 font-mono text-lg">{order.id}</span>
                                </div>
                                <div>
                                    <span className="block text-sm text-slate-600 mb-2">创建时间</span>
                                    <span className="font-medium text-slate-900">{order.createdAt}</span>
                                </div>
                                <div>
                                    <span className="block text-sm text-slate-600 mb-2">订单状态</span>
                                    <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${
                                        order.status === OrderStatus.TO_BE_SHIPPED ? 'bg-yellow-100 text-yellow-800' :
                                        order.status === OrderStatus.SHIPPED ? 'bg-blue-100 text-blue-800' :
                                        order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                                        order.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                                        order.status === OrderStatus.REFUNDED ? 'bg-purple-100 text-purple-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-sm text-slate-600 mb-2">订单金额</span>
                                    <span className="font-bold text-blue-600 text-xl">¥{order.totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            {/* 店铺信息卡片 */}
                            <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                                        <StoreIcon className="w-6 h-6 text-green-600" />
                                    </div>
                                    <h4 className="text-xl font-semibold text-slate-900">店铺信息</h4>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">店铺名称</span>
                                        <span className="font-medium text-slate-900 text-lg">{order.shopName}</span>
                                    </div>
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">店铺地区</span>
                                        <span className="font-medium text-slate-900">
                                            {order.shopRegion.province} {order.shopRegion.city}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* 买家信息卡片 */}
                            <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                                        <UserIcon className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <h4 className="text-xl font-semibold text-slate-900">买家信息</h4>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">买家姓名</span>
                                        <span className="font-medium text-slate-900 text-lg">{order.buyer.name}</span>
                                    </div>
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">联系电话</span>
                                        <span className="font-medium text-slate-900 font-mono">{order.buyer.phone}</span>
                                    </div>
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">收货地址</span>
                                        <div className="p-4 bg-slate-50 rounded-lg border">
                                            <p className="text-slate-900 leading-relaxed">{order.buyer.address}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 商品信息卡片 */}
                        <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
                            <div className="flex items-center mb-6">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                                    <PackageIcon className="w-6 h-6 text-orange-600" />
                                </div>
                                <h4 className="text-xl font-semibold text-slate-900">商品信息</h4>
                            </div>
                            <div className="space-y-6">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex items-center p-6 bg-slate-50 rounded-lg border">
                                        <div className="flex-shrink-0">
                                            <img src={item.productImage} alt={item.productName} className="w-20 h-20 rounded-lg object-cover border-2 border-white shadow-sm" />
                                        </div>
                                        <div className="ml-6 flex-1">
                                            <h5 className="font-semibold text-slate-900 mb-2 text-lg">{item.productName}</h5>
                                            <div className="grid grid-cols-2 gap-6">
                                                <p className="text-slate-600">数量: <span className="font-medium text-slate-900">{item.quantity}</span></p>
                                                <p className="text-slate-600">单价: <span className="font-medium text-slate-900">¥{item.price.toFixed(2)}</span></p>
                                            </div>
                                        </div>
                                        <div className="text-right ml-6">
                                            <p className="text-sm text-slate-600 mb-1">小计</p>
                                            <p className="font-bold text-slate-900 text-xl">¥{(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    </div>
                                ))}
                                <div className="border-t border-slate-200 pt-6 flex justify-end">
                                    <div className="text-right">
                                        <p className="text-slate-600 mb-2 text-lg">订单总计</p>
                                        <p className="text-3xl font-bold text-blue-600">¥{order.totalAmount.toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 物流信息卡片 */}
                        {order.logistics && (
                            <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mr-4">
                                        <TruckIcon className="w-6 h-6 text-indigo-600" />
                                    </div>
                                    <h4 className="text-xl font-semibold text-slate-900">物流信息</h4>
                                </div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">物流公司</span>
                                        <span className="font-medium text-slate-900 text-lg">{order.logistics.company}</span>
                                    </div>
                                    <div>
                                        <span className="block text-sm text-slate-600 mb-2">运单号</span>
                                        <span className="font-medium text-slate-900 font-mono text-lg">{order.logistics.trackingNumber}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 平台操作区域 */}
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-8">
                            <div className="flex items-center justify-between">
                                <h4 className="text-xl font-semibold text-slate-900">平台操作</h4>
                                <div className="flex space-x-4">
                                    <Button variant="secondary" size="md">
                                        <FileTextIcon className="w-4 h-4 mr-2" />
                                        添加备注
                                    </Button>
                                    <Button variant="primary" size="md">
                                        更新状态
                                    </Button>
                                </div>
                            </div>
                            {order.platformNotes && (
                                <div className="mt-6 p-4 bg-white rounded-lg border">
                                    <p className="text-slate-700">{order.platformNotes}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PlatformOrderManagementPage: React.FC = () => {
    const [orders, setOrders] = useState<PlatformOrderListItem[]>([]);
    const [stats, setStats] = useState<PlatformOrderStats | null>(null);
    const [shops, setShops] = useState<ShopOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<PlatformOrder | null>(null);

    // 筛选条件状态
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus[]>([]);
    const [shopFilter, setShopFilter] = useState<string[]>([]);
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    
    // 当前筛选条件
    const currentFilter: PlatformOrderFilter = useMemo(() => ({
        keyword: searchTerm,
        status: statusFilter.length > 0 ? statusFilter : undefined,
        shopIds: shopFilter.length > 0 ? shopFilter : undefined,
        province: selectedProvince || undefined,
        city: selectedCity || undefined,
        district: selectedDistrict || undefined,
        page: 1,
        pageSize: 20
    }), [searchTerm, statusFilter, shopFilter, selectedProvince, selectedCity, selectedDistrict]);

    // 获取订单数据
    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const result = await api.getPlatformOrders(currentFilter);
            setOrders(result.orders);
            setStats(result.stats);
        } catch (error) {
            console.error('获取订单数据失败:', error);
        }
        setLoading(false);
    }, [currentFilter]);

    // 获取店铺选项
    const fetchShops = useCallback(async () => {
        try {
            const shopOptions = await api.getShopOptions();
            setShops(shopOptions);
        } catch (error) {
            console.error('获取店铺选项失败:', error);
        }
    }, []);

    useEffect(() => {
        fetchShops();
    }, [fetchShops]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // 查看订单详情
    const handleViewOrder = async (orderId: string) => {
        try {
            const orderDetail = await api.getPlatformOrderDetail(orderId);
            setSelectedOrder(orderDetail);
        } catch (error) {
            console.error('获取订单详情失败:', error);
        }
    };

    // 获取地区数据
    const { provinces, cities, districts } = useMemo(() => {
        const provinceSet = new Set<string>();
        const cityMap = new Map<string, Set<string>>();
        const districtMap = new Map<string, Set<string>>();

        orders.forEach(order => {
            if (order.buyerRegion) {
                provinceSet.add(order.buyerRegion);
            }
        });

        return {
            provinces: Array.from(provinceSet).sort(),
            cities: selectedProvince ? Array.from(cityMap.get(selectedProvince) || []).sort() : [],
            districts: selectedCity ? Array.from(districtMap.get(`${selectedProvince}-${selectedCity}`) || []).sort() : []
        };
    }, [orders, selectedProvince, selectedCity]);

    // 重置筛选
    const handleResetFilter = () => {
        setSearchTerm('');
        setStatusFilter([]);
        setShopFilter([]);
        setSelectedProvince('');
        setSelectedCity('');
        setSelectedDistrict('');
    };

    if (loading && !orders.length) return <Spinner />;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">订单管理</h1>
            
            {/* 统计卡片 */}
            {stats && (
                <div className="grid grid-cols-4 gap-6">
                    <StatCard title="总订单数" value={stats.totalOrders} />
                    <StatCard title="今日订单" value={stats.todayOrders} />
                    <StatCard title="待处理订单" value={stats.pendingOrders} />
                    <StatCard title="订单总金额" value={`¥${stats.totalAmount.toFixed(2)}`} />
                </div>
            )}

            {/* 筛选和列表 */}
            <Card>
                <CardHeader title="订单列表">
                    <div className="mt-4 space-y-4">
                        {/* 第一行筛选 */}
                        <div className="flex space-x-4">
                            {/* 店铺筛选 */}
                            <select
                                value={shopFilter.join(',')}
                                onChange={(e) => setShopFilter(e.target.value ? e.target.value.split(',') : [])}
                                className="border border-slate-300 rounded-md shadow-sm p-2 min-w-32"
                            >
                                <option value="">全部店铺</option>
                                {shops.map(shop => (
                                    <option key={shop.id} value={shop.id}>{shop.name}</option>
                                ))}
                            </select>

                            {/* 状态筛选 */}
                            <select
                                value={statusFilter.join(',')}
                                onChange={(e) => setStatusFilter(e.target.value ? e.target.value.split(',') as OrderStatus[] : [])}
                                className="border border-slate-300 rounded-md shadow-sm p-2"
                            >
                                <option value="">全部状态</option>
                                {Object.values(OrderStatus).map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>

                            {/* 地区筛选 */}
                            <select
                                value={selectedProvince}
                                onChange={(e) => {
                                    setSelectedProvince(e.target.value);
                                    setSelectedCity('');
                                    setSelectedDistrict('');
                                }}
                                className="border border-slate-300 rounded-md shadow-sm p-2"
                            >
                                <option value="">全部省份</option>
                                {provinces.map(province => (
                                    <option key={province} value={province}>{province}</option>
                                ))}
                            </select>
                        </div>

                        {/* 第二行：搜索和操作 */}
                        <div className="flex space-x-4">
                            <div className="flex-1">
                                <Input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="搜索订单号、买家信息或商品名称"
                                    icon={<SearchIcon className="w-5 h-5" />}
                                />
                            </div>
                            <Button variant="secondary" onClick={handleResetFilter}>
                                重置筛选
                            </Button>
                        </div>

                        {/* 筛选结果统计 */}
                        <div className="text-sm text-slate-600">
                            共找到 <span className="font-medium text-slate-900">{orders.length}</span> 个订单
                        </div>
                    </div>
                </CardHeader>

                {/* 订单表格 */}
                <Table headers={['订单信息', '店铺', '买家信息', '商品信息', '金额', '状态', '操作']}>
                    {orders.map(order => (
                        <tr key={order.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{order.id}</div>
                                    <div className="text-sm text-slate-500">{order.createdAt}</div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{order.shopName}</div>
                                    <div className="text-sm text-slate-500">{order.buyerRegion}</div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{order.buyerName}</div>
                                    <div className="text-sm text-slate-500">{order.buyerPhone}</div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-slate-900">{order.itemsPreview}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                                ¥{order.totalAmount.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    order.status === OrderStatus.TO_BE_SHIPPED ? 'bg-yellow-100 text-yellow-800' :
                                    order.status === OrderStatus.SHIPPED ? 'bg-blue-100 text-blue-800' :
                                    order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                                    order.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                                    order.status === OrderStatus.REFUNDED ? 'bg-purple-100 text-purple-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {order.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                <button
                                    onClick={() => handleViewOrder(order.id)}
                                    className="text-blue-600 hover:text-blue-900 flex items-center"
                                >
                                    <EyeIcon className="w-4 h-4 mr-1" />
                                    详情
                                </button>
                            </td>
                        </tr>
                    ))}
                </Table>

                {orders.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <div className="text-slate-500">没有找到符合条件的订单</div>
                    </div>
                )}
            </Card>

            {/* 订单详情弹窗 */}
            <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </div>
    );
};

export default PlatformOrderManagementPage;