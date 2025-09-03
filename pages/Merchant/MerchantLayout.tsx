
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../App';
import api from '../../mockData';
import { Shop, ShopStatus } from '../../types';
import { StoreIcon, PackageIcon, ListOrderedIcon, LogOutIcon, ChevronDownIcon, AlertTriangleIcon } from '../../components/Icons';
import { Modal, Button } from '../../components/SharedUI';
import MyShopsPage from './MyShopsPage';
import ProductManagementPage from './ProductManagementPage';
import OrderManagementPage from './OrderManagementPage';

type MerchantContextType = {
    shops: Shop[];
    currentShop: Shop | null;
    switchShop: (shopId: string) => void;
    refreshShops: () => void;
};

const MerchantContext = createContext<MerchantContextType | null>(null);
export const useMerchant = () => {
    const context = useContext(MerchantContext);
    if (!context) throw new Error('useMerchant must be used within a MerchantProvider');
    return context;
};

// 整改提醒弹窗组件
const ImprovementReminderModal: React.FC<{
    shop: Shop | null;
    onClose: () => void;
    onConfirm: () => void
}> = ({ shop, onClose, onConfirm }) => {
    if (!shop || !shop.needsImprovement || shop.improvementReadAt) return null;

    return (
        <Modal isOpen={!!shop} onClose={() => {}} title="店铺资料整改提醒" size="lg">
            <div className="text-center">
                <AlertTriangleIcon className="mx-auto h-16 w-16 text-orange-500 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-4">您的店铺需要整改</h3>
                
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-orange-900 mb-2">整改要求</h4>
                    <p className="text-slate-700 leading-relaxed">{shop.improvementNote}</p>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-lg mb-6">
                    <h4 className="font-medium text-slate-900 mb-2">整改说明</h4>
                    <ul className="text-sm text-slate-600 space-y-1 text-left">
                        <li>• 请根据上述要求重新上传或修改店铺资料</li>
                        <li>• 整改完成后点击"已完成整改"按钮</li>
                        <li>• 系统将重新审核您的店铺资料</li>
                    </ul>
                </div>
                
                <div className="text-sm text-slate-500 mb-6">
                    整改提醒发送时间：{shop.improvementSentAt ? new Date(shop.improvementSentAt).toLocaleString() : ''}
                </div>
            </div>
            
            <div className="flex justify-center space-x-4">
                <Button variant="secondary" onClick={onClose}>
                    稍后处理
                </Button>
                <Button variant="primary" onClick={onConfirm}>
                    已完成整改
                </Button>
            </div>
        </Modal>
    );
};

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const { shops, currentShop, switchShop } = useMerchant();
    const [isDropdownOpen, setDropdownOpen] = useState(false);
    const navigate = useNavigate();

    const handleSwitchShop = (shop: Shop) => {
        if (shop.status === ShopStatus.NORMAL) {
            switchShop(shop.id);
        }
        setDropdownOpen(false);
    };

    return (
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 sticky top-0 z-30">
            <div className="relative">
                <button
                    onClick={() => setDropdownOpen(!isDropdownOpen)}
                    className="flex items-center space-x-2 text-slate-700 hover:text-blue-600"
                >
                    <span className="font-semibold text-lg">{currentShop?.name || '选择店铺'}</span>
                    <ChevronDownIcon className={`w-5 h-5 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isDropdownOpen && (
                    <div className="absolute mt-2 w-64 bg-white rounded-md shadow-lg z-40">
                        <ul className="py-1">
                            {shops.map(shop => (
                                <li key={shop.id}>
                                    <button
                                        onClick={() => handleSwitchShop(shop)}
                                        disabled={shop.status === ShopStatus.BANNED}
                                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed flex justify-between items-center"
                                    >
                                        <span>{shop.name}</span>
                                        {shop.status === ShopStatus.BANNED && <span className="text-xs text-red-500">(已封禁)</span>}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
            <div className="flex items-center space-x-4">
                <span className="text-slate-600">你好, {user?.name}</span>
                <button
                    onClick={() => {
                        logout();
                        navigate('/');
                    }}
                    className="flex items-center text-slate-500 hover:text-red-600"
                    title="退出登录"
                >
                    <LogOutIcon className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

const Sidebar: React.FC = () => {
    const navLinks = [
        { name: '我的店铺', path: '/merchant/shops', icon: <StoreIcon className="w-5 h-5" /> },
        { name: '商品管理', path: '/merchant/products', icon: <PackageIcon className="w-5 h-5" /> },
        { name: '订单管理', path: '/merchant/orders', icon: <ListOrderedIcon className="w-5 h-5" /> },
    ];

    return (
        <aside className="w-56 bg-white border-r border-slate-200 flex flex-col fixed h-full">
            <div className="h-16 flex items-center justify-center border-b border-slate-200">
                <StoreIcon className="h-8 w-auto text-blue-600" />
                <span className="ml-2 text-xl font-bold text-slate-800">商家后台</span>
            </div>
            <nav className="flex-1 px-4 py-6">
                <ul className="space-y-2">
                    {navLinks.map(link => (
                        <li key={link.name}>
                            <NavLink
                                to={link.path}
                                className={({ isActive }) =>
                                    `flex items-center space-x-3 px-4 py-2 rounded-md text-sm font-medium ${
                                        isActive
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`
                                }
                            >
                                {link.icon}
                                <span>{link.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

const MerchantLayout: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [shops, setShops] = useState<Shop[]>([]);
    const [currentShop, setCurrentShop] = useState<Shop | null>(null);
    const [loading, setLoading] = useState(true);
    const [improvementShop, setImprovementShop] = useState<Shop | null>(null);

    const fetchShops = async () => {
        if (user) {
            setLoading(true);
            const userShops = await api.getShopsByOwner(user.phone);
            setShops(userShops);
            const normalShops = userShops.filter(s => s.status === ShopStatus.NORMAL);

            const savedShopId = localStorage.getItem('currentShopId');
            const savedShop = savedShopId ? normalShops.find(s => s.id === savedShopId) : null;
            
            if (savedShop) {
                setCurrentShop(savedShop);
            } else if (normalShops.length > 0) {
                setCurrentShop(normalShops[0]);
                localStorage.setItem('currentShopId', normalShops[0].id);
            } else {
                 setCurrentShop(null);
                 localStorage.removeItem('currentShopId');
            }
            setLoading(false);
            
            // 检查是否有需要整改的店铺
            const needsImprovementShops = await api.getShopsNeedingImprovement(user.phone);
            if (needsImprovementShops.length > 0) {
                setImprovementShop(needsImprovementShops[0]); // 显示第一个需要整改的店铺
            }
        }
    };
    
    useEffect(() => {
        fetchShops();
    }, [user]);

    useEffect(() => {
        if(location.pathname === '/merchant' || location.pathname === '/merchant/'){
            navigate('/merchant/shops', {replace: true});
        }
    }, [location.pathname, navigate]);


    const switchShop = (shopId: string) => {
        const newShop = shops.find(s => s.id === shopId);
        if (newShop) {
            setCurrentShop(newShop);
            localStorage.setItem('currentShopId', shopId);
        }
    };
    
    const refreshShops = () => {
        fetchShops();
    };

    // 处理整改提醒 - 稍后处理
    const handleImprovementLater = async () => {
        if (improvementShop) {
            await api.markImprovementNoticeRead(improvementShop.id);
            setImprovementShop(null);
        }
    };

    // 处理整改提醒 - 已完成整改
    const handleImprovementCompleted = async () => {
        if (improvementShop) {
            await api.submitShopImprovement(improvementShop.id);
            setImprovementShop(null);
            fetchShops(); // 刷新店铺数据
        }
    };

    if (loading) {
        return <div className="flex h-screen items-center justify-center">加载中...</div>;
    }

    return (
        <MerchantContext.Provider value={{ shops, currentShop, switchShop, refreshShops }}>
            <div className="flex h-screen bg-slate-50">
                <Sidebar />
                <div className="flex-1 flex flex-col ml-56">
                    <Header />
                    <main className="flex-1 p-6 overflow-y-auto">
                        <Routes>
                            <Route path="shops" element={<MyShopsPage />} />
                            <Route path="products" element={<ProductManagementPage />} />
                            <Route path="orders" element={<OrderManagementPage />} />
                        </Routes>
                    </main>
                </div>
                
                {/* 整改提醒弹窗 */}
                <ImprovementReminderModal
                    shop={improvementShop}
                    onClose={handleImprovementLater}
                    onConfirm={handleImprovementCompleted}
                />
            </div>
        </MerchantContext.Provider>
    );
};

export default MerchantLayout;
