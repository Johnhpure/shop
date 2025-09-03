
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMerchant } from './MerchantLayout';
import api from '../../mockData';
import { Order, OrderStatus, LogisticsInfo } from '../../types';
import { Card, CardHeader, Tabs, Button, Modal, Spinner } from '../../components/SharedUI';

const ShippingModal: React.FC<{ order: Order | null; onClose: () => void; onShipped: () => void }> = ({ order, onClose, onShipped }) => {
    const [logistics, setLogistics] = useState<LogisticsInfo>({ company: '顺丰速运', trackingNumber: '' });

    const handleShip = async () => {
        if (order) {
            await api.shipOrder(order.id, logistics);
            onShipped();
        }
    };

    if (!order) return null;

    return (
        <Modal isOpen={!!order} onClose={onClose} title={`发货 - 订单号: ${order.id}`}>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700">物流公司</label>
                    <select
                        value={logistics.company}
                        onChange={(e) => setLogistics(prev => ({ ...prev, company: e.target.value }))}
                        className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2"
                    >
                        <option>顺丰速运</option>
                        <option>中通快递</option>
                        <option>圆通速递</option>
                        <option>无需物流</option>
                    </select>
                </div>
                {logistics.company !== '无需物流' && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700">运单号</label>
                        <input
                            type="text"
                            value={logistics.trackingNumber}
                            onChange={(e) => setLogistics(prev => ({ ...prev, trackingNumber: e.target.value }))}
                            className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2"
                        />
                    </div>
                )}
            </div>
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button variant="primary" onClick={handleShip}>确认发货</Button>
            </div>
        </Modal>
    );
};


const OrderManagementPage: React.FC = () => {
    const { currentShop } = useMerchant();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('全部');
    const [shippingOrder, setShippingOrder] = useState<Order | null>(null);

    const TABS = ['全部', ...Object.values(OrderStatus)];

    const fetchOrders = useCallback(async () => {
        if (currentShop) {
            setLoading(true);
            const data = await api.getOrdersByShop(currentShop.id);
            setOrders(data);
            setLoading(false);
        }
    }, [currentShop]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const filteredOrders = useMemo(() => {
        if (activeTab === '全部') return orders;
        return orders.filter(o => o.status === activeTab);
    }, [orders, activeTab]);
    
    const tabCounts = useMemo(() => {
        const counts: {[key: string]: number} = {};
        TABS.forEach(tab => {
            if (tab === '全部') {
                counts[tab] = orders.length;
            } else {
                counts[tab] = orders.filter(o => o.status === tab).length;
            }
        });
        return counts;
    }, [orders, TABS]);

    const handleShipped = () => {
        setShippingOrder(null);
        fetchOrders();
    };

    if (!currentShop) {
        return <div className="text-center text-slate-500">请先在顶部选择一个店铺</div>;
    }

    if (loading) {
        return <Spinner/>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">订单管理</h1>
            <Card>
                <CardHeader title="订单列表">
                    <Tabs
                        tabs={TABS.map(t => ({name: t, count: tabCounts[t]}))}
                        activeTab={activeTab}
                        onTabClick={setActiveTab}
                    />
                </CardHeader>
                <div className="space-y-4 p-4">
                    {filteredOrders.length === 0 ? (
                        <div className="text-center py-12 text-slate-500">没有订单</div>
                    ) : (
                        filteredOrders.map(order => (
                            <Card key={order.id} className="border">
                                <div className="bg-slate-50 p-3 flex justify-between items-center text-sm">
                                    <div>
                                        <span className="font-semibold text-slate-800">订单号: {order.id}</span>
                                        <span className="ml-4 text-slate-500">下单时间: {order.createdAt}</span>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        order.status === OrderStatus.TO_BE_SHIPPED ? 'bg-yellow-100 text-yellow-800' :
                                        order.status === OrderStatus.SHIPPED ? 'bg-blue-100 text-blue-800' :
                                        order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="p-4 divide-y">
                                    {order.items.map((item, index) => (
                                        <div key={index} className={`flex items-center space-x-4 ${index > 0 ? 'pt-4' : ''}`}>
                                            <img src={item.productImage} alt={item.productName} className="w-16 h-16 rounded"/>
                                            <div className="flex-1">
                                                <p className="font-semibold text-slate-800">{item.productName}</p>
                                                <p className="text-sm text-slate-500">x {item.quantity}</p>
                                            </div>
                                            <p className="text-sm text-slate-600">¥{item.price.toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 bg-slate-50 border-t flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-slate-600">买家: {order.buyer.name} ({order.buyer.phone})</p>
                                        <p className="text-xs text-slate-500">{order.buyer.address}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-slate-800">总计: ¥{order.totalAmount.toFixed(2)}</p>
                                        {order.status === OrderStatus.TO_BE_SHIPPED && (
                                            <Button size="sm" onClick={() => setShippingOrder(order)} className="mt-2">发货</Button>
                                        )}
                                        {order.status === OrderStatus.SHIPPED && (
                                            <Button size="sm" variant="secondary" onClick={() => setShippingOrder(order)} className="mt-2">修改物流</Button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </Card>
            <ShippingModal order={shippingOrder} onClose={() => setShippingOrder(null)} onShipped={handleShipped} />
        </div>
    );
};

export default OrderManagementPage;
