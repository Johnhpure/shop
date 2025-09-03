
import React, { useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../App';
import { StoreIcon, PackageIcon, BookOpenIcon, ListOrderedIcon, LogOutIcon } from '../../components/Icons';
import PlatformShopManagementPage from './PlatformShopManagementPage';
import PlatformShopDetailPage from './PlatformShopDetailPage';
import PlatformProductReviewPage from './PlatformProductReviewPage';
import PlatformDictionaryManagementPage from './PlatformDictionaryManagementPage';
import PlatformOrderManagementPage from './PlatformOrderManagementPage';

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 sticky top-0 z-30">
            <h1 className="font-semibold text-lg text-slate-800">平台管理</h1>
            <div className="flex items-center space-x-4">
                <span className="text-slate-600">你好, {user?.name}</span>
                <button
                    onClick={() => {
                        logout();
                        navigate('/platform/login');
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
        { name: '店铺管理', path: '/platform/shops', icon: <StoreIcon className="w-5 h-5" /> },
        { name: '订单管理', path: '/platform/orders', icon: <ListOrderedIcon className="w-5 h-5" /> },
        { name: '商品审核', path: '/platform/products/review', icon: <PackageIcon className="w-5 h-5" /> },
        { name: '字典管理', path: '/platform/system/dictionaries', icon: <BookOpenIcon className="w-5 h-5" /> },
    ];

    return (
        <aside className="w-56 bg-white border-r border-slate-200 flex flex-col fixed h-full">
            <div className="h-16 flex items-center justify-center border-b border-slate-200">
                <StoreIcon className="h-8 w-auto text-blue-600" />
                <span className="ml-2 text-xl font-bold text-slate-800">平台后台</span>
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

const PlatformLayout: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if(location.pathname === '/platform' || location.pathname === '/platform/'){
            navigate('/platform/shops', {replace: true});
        }
    }, [location.pathname, navigate]);

    return (
        <div className="flex h-screen bg-slate-50">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-56">
                <Header />
                <main className="flex-1 p-6 overflow-y-auto">
                    <Routes>
                        <Route path="shops" element={<PlatformShopManagementPage />} />
                        <Route path="shops/:shopId" element={<PlatformShopDetailPage />} />
                        <Route path="orders" element={<PlatformOrderManagementPage />} />
                        <Route path="products/review" element={<PlatformProductReviewPage />} />
                        <Route path="system/dictionaries" element={<PlatformDictionaryManagementPage />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

export default PlatformLayout;
