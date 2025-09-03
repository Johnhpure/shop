import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../mockData';
import { Shop, ShopStatus, Product, Order, ProductStatus, OrderStatus } from '../../types';
import { Card, CardHeader, Button, Spinner, Modal, Table } from '../../components/SharedUI';
import { ArrowLeftIcon, StoreIcon, PhoneIcon, MapPinIcon, UserIcon, PackageIcon, ListOrderedIcon } from '../../components/Icons';

const BanShopModal: React.FC<{ shop: Shop | null; onClose: () => void; onConfirm: () => void }> = ({ shop, onClose, onConfirm }) => {
    if (!shop) return null;
    const isBanning = shop.status === ShopStatus.NORMAL;
    return (
        <Modal isOpen={!!shop} onClose={onClose} title={isBanning ? '封禁店铺' : '解封店铺'}>
            <p>
                你确定要
                <span className={`font-bold ${isBanning ? 'text-red-600' : 'text-green-600'}`}>
                    {isBanning ? '封禁' : '解封'}
                </span>
                店铺 "{shop.name}" 吗?
            </p>
            {isBanning && (
                <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700">封禁原因</label>
                    <textarea rows={3} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" placeholder="请输入封禁原因"></textarea>
                </div>
            )}
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button variant={isBanning ? 'danger' : 'primary'} onClick={onConfirm}>确认</Button>
            </div>
        </Modal>
    );
};

const ProductActionModal: React.FC<{ 
    product: Product | null; 
    action: 'approve' | 'reject' | 'toggle_sale' | null;
    onClose: () => void; 
    onConfirm: (reason?: string) => void 
}> = ({ product, action, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');

    if (!product || !action) return null;

    const getTitle = () => {
        switch (action) {
            case 'approve': return '审核通过';
            case 'reject': return '审核拒绝';
            case 'toggle_sale': return product.status === ProductStatus.ON_SALE ? '下架商品' : '上架商品';
            default: return '';
        }
    };

    const getConfirmText = () => {
        switch (action) {
            case 'approve': return '通过';
            case 'reject': return '拒绝';
            case 'toggle_sale': return product.status === ProductStatus.ON_SALE ? '下架' : '上架';
            default: return '确认';
        }
    };

    const needsReason = action === 'reject';

    return (
        <Modal isOpen={true} onClose={onClose} title={getTitle()}>
            <p>你确定要{getTitle()}商品 "{product.name}" 吗？</p>
            {needsReason && (
                <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700">拒绝原因</label>
                    <textarea 
                        rows={3} 
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" 
                        placeholder="请输入拒绝原因"
                    />
                </div>
            )}
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button 
                    variant={action === 'reject' ? 'danger' : 'primary'} 
                    onClick={() => onConfirm(reason)}
                    disabled={needsReason && !reason.trim()}
                >
                    {getConfirmText()}
                </Button>
            </div>
        </Modal>
    );
};

const OrderActionModal: React.FC<{ 
    order: Order | null; 
    action: 'cancel' | null;
    onClose: () => void; 
    onConfirm: (reason?: string) => void 
}> = ({ order, action, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');

    if (!order || !action) return null;

    return (
        <Modal isOpen={true} onClose={onClose} title="取消订单">
            <p>你确定要取消订单 "{order.id}" 吗？</p>
            <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700">取消原因</label>
                <textarea 
                    rows={3} 
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" 
                    placeholder="请输入取消原因"
                />
            </div>
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button 
                    variant="danger" 
                    onClick={() => onConfirm(reason)}
                    disabled={!reason.trim()}
                >
                    确认取消
                </Button>
            </div>
        </Modal>
    );
};

const PlatformShopDetailPage: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const [shop, setShop] = useState<Shop | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionShop, setActionShop] = useState<Shop | null>(null);
    const [activeTab, setActiveTab] = useState<'info' | 'products' | 'orders'>('info');
    const [productAction, setProductAction] = useState<{ product: Product; action: 'approve' | 'reject' | 'toggle_sale' } | null>(null);
    const [orderAction, setOrderAction] = useState<{ order: Order; action: 'cancel' } | null>(null);

    useEffect(() => {
        const fetchShopDetails = async () => {
            if (!shopId) return;
            setLoading(true);
            try {
                const [shopData, productsData, ordersData] = await Promise.all([
                    api.getShopById(shopId),
                    api.getProductsByShop(shopId),
                    api.getOrdersByShop(shopId)
                ]);
                setShop(shopData || null);
                setProducts(productsData);
                setOrders(ordersData);
            } catch (error) {
                console.error('获取店铺详情失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchShopDetails();
    }, [shopId]);

    const handleToggleBan = async () => {
        if (actionShop) {
            const newStatus = actionShop.status === ShopStatus.NORMAL ? ShopStatus.BANNED : ShopStatus.NORMAL;
            try {
                const updatedShop = await api.updateShopStatus(actionShop.id, newStatus);
                setShop(updatedShop);
                setActionShop(null);
            } catch (error) {
                console.error('更新店铺状态失败:', error);
            }
        }
    };

    const handleProductAction = async (reason?: string) => {
        if (!productAction) return;
        
        try {
            let updatedProduct: Product;
            const { product, action } = productAction;
            
            switch (action) {
                case 'approve':
                    updatedProduct = await api.reviewProduct(product.id, true);
                    break;
                case 'reject':
                    updatedProduct = await api.reviewProduct(product.id, false, reason);
                    break;
                case 'toggle_sale':
                    const newStatus = product.status === ProductStatus.ON_SALE ? ProductStatus.NOT_ON_SALE : ProductStatus.ON_SALE;
                    updatedProduct = await api.updateProductStatus(product.id, newStatus);
                    break;
                default:
                    return;
            }
            
            setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
            setProductAction(null);
        } catch (error) {
            console.error('操作商品失败:', error);
        }
    };

    const handleOrderAction = async (reason?: string) => {
        if (!orderAction || !reason) return;
        
        try {
            // 这里应该调用取消订单的API，但mockData中没有这个接口，所以我们模拟一下
            console.log(`取消订单 ${orderAction.order.id}，原因：${reason}`);
            setOrders(prev => prev.map(o => 
                o.id === orderAction.order.id 
                ? { ...o, status: OrderStatus.CANCELLED } 
                : o
            ));
            setOrderAction(null);
        } catch (error) {
            console.error('取消订单失败:', error);
        }
    };

    if (loading) return <Spinner />;

    if (!shop) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-semibold text-slate-600">店铺不存在</h2>
                <Button onClick={() => navigate('/platform/shops')} className="mt-4">
                    返回店铺列表
                </Button>
            </div>
        );
    }

    const tabs = [
        { id: 'info', label: '基本信息', icon: <StoreIcon className="w-4 h-4" /> },
        { id: 'products', label: '商品列表', icon: <PackageIcon className="w-4 h-4" /> },
        { id: 'orders', label: '订单列表', icon: <ListOrderedIcon className="w-4 h-4" /> },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="secondary"
                        onClick={() => navigate('/platform/shops')}
                        className="flex items-center"
                    >
                        <ArrowLeftIcon className="w-4 h-4 mr-2" />
                        返回
                    </Button>
                    <h1 className="text-2xl font-bold text-slate-800">店铺详情</h1>
                </div>
                <div className="flex space-x-2">
                    <Button
                        variant={shop.status === ShopStatus.NORMAL ? 'danger' : 'primary'}
                        onClick={() => setActionShop(shop)}
                    >
                        {shop.status === ShopStatus.NORMAL ? '封禁店铺' : '解封店铺'}
                    </Button>
                </div>
            </div>

            {/* 店铺基本信息卡片 */}
            <Card>
                <div className="p-6">
                    <div className="flex items-start space-x-6">
                        <div className="flex-shrink-0">
                            <img className="h-16 w-16 rounded-lg object-cover" src={shop.logo} alt={shop.name} />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-semibold text-slate-900">{shop.name}</h2>
                                    <p className="text-sm text-slate-500 mt-1">{shop.category}</p>
                                </div>
                                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                                    shop.status === ShopStatus.NORMAL ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    {shop.status}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Tab导航 */}
            <Card>
                <div className="border-b border-slate-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                }`}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {/* 基本信息Tab */}
                    {activeTab === 'info' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-slate-700">店铺名称</label>
                                    <p className="mt-1 text-sm text-slate-900">{shop.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700">主营类目</label>
                                    <p className="mt-1 text-sm text-slate-900">{shop.category}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700">商家手机号</label>
                                    <div className="mt-1 flex items-center text-sm text-slate-900">
                                        <PhoneIcon className="w-4 h-4 mr-1" />
                                        {shop.ownerPhone}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700">默认分成比例</label>
                                    <p className="mt-1 text-sm text-slate-900">{shop.defaultProfitShare}%</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-slate-700">店铺地址</label>
                                    <div className="mt-1 flex items-center text-sm text-slate-900">
                                        <MapPinIcon className="w-4 h-4 mr-1" />
                                        {shop.address}
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-slate-700">店铺描述</label>
                                    <p className="mt-1 text-sm text-slate-900">{shop.description}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-slate-700">店铺公告</label>
                                    <p className="mt-1 text-sm text-slate-900">{shop.announcement}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700">经营类目</label>
                                    <div className="mt-1 flex flex-wrap gap-1">
                                        {shop.categories.map((category, index) => (
                                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {category}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 商品列表Tab */}
                    {activeTab === 'products' && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h3 className="text-lg font-medium text-slate-900">商品列表 ({products.length})</h3>
                            </div>
                            {products.length > 0 ? (
                                <Table headers={['商品信息', '价格', '库存', '状态', '销量', '操作']}>
                                    {products.map(product => (
                                        <tr key={product.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-12 w-12">
                                                        <img className="h-12 w-12 rounded-lg object-cover" src={product.images[0]} alt={product.name} />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-slate-900">{product.name}</div>
                                                        <div className="text-sm text-slate-500">{product.categoryPath}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                ¥{product.price}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {product.stock}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    product.status === '已上架' ? 'bg-green-100 text-green-800' :
                                                    product.status === '审核中' ? 'bg-yellow-100 text-yellow-800' :
                                                    product.status === '审核拒绝' ? 'bg-red-100 text-red-800' :
                                                    'bg-slate-100 text-slate-800'
                                                }`}>
                                                    {product.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {product.sales}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                {product.status === ProductStatus.IN_REVIEW && (
                                                    <>
                                                        <button
                                                            onClick={() => setProductAction({ product, action: 'approve' })}
                                                            className="text-green-600 hover:text-green-900"
                                                        >
                                                            通过
                                                        </button>
                                                        <button
                                                            onClick={() => setProductAction({ product, action: 'reject' })}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            拒绝
                                                        </button>
                                                    </>
                                                )}
                                                {(product.status === ProductStatus.ON_SALE || product.status === ProductStatus.NOT_ON_SALE) && (
                                                    <button
                                                        onClick={() => setProductAction({ product, action: 'toggle_sale' })}
                                                        className="text-blue-600 hover:text-blue-900"
                                                    >
                                                        {product.status === ProductStatus.ON_SALE ? '下架' : '上架'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </Table>
                            ) : (
                                <div className="text-center text-slate-500 py-12">
                                    暂无商品
                                </div>
                            )}
                        </div>
                    )}

                    {/* 订单列表Tab */}
                    {activeTab === 'orders' && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h3 className="text-lg font-medium text-slate-900">订单列表 ({orders.length})</h3>
                            </div>
                            {orders.length > 0 ? (
                                <Table headers={['订单信息', '买家', '订单状态', '订单金额', '创建时间', '操作']}>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-slate-900">{order.id}</div>
                                                <div className="text-sm text-slate-500">
                                                    {order.items.map(item => item.productName).join(', ')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <UserIcon className="w-4 h-4 mr-1 text-slate-400" />
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-900">{order.buyer.name}</div>
                                                        <div className="text-sm text-slate-500">{order.buyer.phone}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    order.status === '已完成' ? 'bg-green-100 text-green-800' :
                                                    order.status === '待发货' ? 'bg-yellow-100 text-yellow-800' :
                                                    order.status === '待收货' ? 'bg-blue-100 text-blue-800' :
                                                    order.status === '已取消' ? 'bg-red-100 text-red-800' :
                                                    'bg-slate-100 text-slate-800'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                                                ¥{order.totalAmount}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                {order.createdAt}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                {(order.status === OrderStatus.TO_BE_SHIPPED || order.status === OrderStatus.SHIPPED) && (
                                                    <button
                                                        onClick={() => setOrderAction({ order, action: 'cancel' })}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        取消订单
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </Table>
                            ) : (
                                <div className="text-center text-slate-500 py-12">
                                    暂无订单
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Card>

            {/* 各种模态框 */}
            <BanShopModal shop={actionShop} onClose={() => setActionShop(null)} onConfirm={handleToggleBan} />
            
            <ProductActionModal 
                product={productAction?.product || null}
                action={productAction?.action || null}
                onClose={() => setProductAction(null)}
                onConfirm={handleProductAction}
            />
            
            <OrderActionModal 
                order={orderAction?.order || null}
                action={orderAction?.action || null}
                onClose={() => setOrderAction(null)}
                onConfirm={handleOrderAction}
            />
        </div>
    );
};

export default PlatformShopDetailPage;