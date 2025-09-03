
import React, { useState, createContext, useContext, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { User, Shop, ShopStatus } from './types';
import api from './mockData';
import LoginPage from './pages/LoginPage';
import MerchantLayout from './pages/Merchant/MerchantLayout';
import PlatformLayout from './pages/Platform/PlatformLayout';
import { Modal } from './components/SharedUI';
import { AlertTriangleIcon } from './components/Icons';

type AuthContextType = {
    user: User | null;
    login: (user: User) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const login = (userData: User) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = useMemo(() => ({ user, login, logout }), [user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


const BannedUserHandler: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isBanned, setIsBanned] = useState(false);

    React.useEffect(() => {
        if (user) {
            api.getShopsByOwner(user.phone).then(shops => {
                const allBanned = shops.length > 0 && shops.every(s => s.status === ShopStatus.BANNED);
                setIsBanned(allBanned);
            });
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    return (
        <Modal
            isOpen={isBanned}
            onClose={() => {}} // Non-closable
            title="账号已被封禁"
            size="sm"
            footer={
                <button onClick={handleLogout} className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700">
                    确定
                </button>
            }
        >
            <div className="text-center">
                <AlertTriangleIcon className="mx-auto h-12 w-12 text-red-500" />
                <p className="mt-4 text-slate-600">
                    抱歉，由于您名下所有店铺均已被封禁，您的商家账号已被限制登录。
                </p>
            </div>
        </Modal>
    );
};


const ProtectedRoute: React.FC<{ children: React.ReactNode; role: 'merchant' | 'platform' }> = ({ children, role }) => {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        const from = role === 'merchant' ? '/' : '/platform/login';
        return <Navigate to={from} state={{ from: location }} replace />;
    }

    if (role === 'merchant' && user.role !== 'MERCHANT') {
        return <Navigate to="/platform/login" replace />;
    }

    if (role === 'platform' && user.role !== 'PLATFORM_ADMIN') {
        return <Navigate to="/" replace />;
    }
    
    if(user.role === 'MERCHANT') {
       return <> <BannedUserHandler/> {children} </>
    }


    return <>{children}</>;
};

function App() {
    return (
        <AuthProvider>
            <HashRouter>
                <Routes>
                    <Route path="/" element={<LoginPage isPlatform={false} />} />
                    <Route path="/platform/login" element={<LoginPage isPlatform={true} />} />
                    
                    <Route path="/merchant/*" element={
                        <ProtectedRoute role="merchant">
                           <MerchantLayout />
                        </ProtectedRoute>
                    } />

                    <Route path="/platform/*" element={
                        <ProtectedRoute role="platform">
                            <PlatformLayout />
                        </ProtectedRoute>
                    } />
                </Routes>
            </HashRouter>
        </AuthProvider>
    );
}

export default App;
