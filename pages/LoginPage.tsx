
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import api from '../mockData';
import { useAuth } from '../App';
import { UserIcon, LockIcon, StoreIcon } from '../components/Icons';
import { Input, Button } from '../components/SharedUI';

const LoginPage: React.FC<{ isPlatform: boolean }> = ({ isPlatform }) => {
    const [phone, setPhone] = useState(isPlatform ? '18800188000' : '13800138000');
    const [code, setCode] = useState('123456');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleGetCode = () => {
        if (phone.length !== 11) {
            setError('请输入有效的11位手机号');
            return;
        }
        setError('');
        setCountdown(60);
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const user = await api.login(phone, code, isPlatform ? UserRole.PLATFORM_ADMIN : UserRole.MERCHANT);

        setLoading(false);
        if (user) {
            login(user);
            const targetPath = isPlatform ? '/platform/shops' : '/merchant/shops';
            navigate(targetPath);
        } else {
            setError('手机号或验证码错误');
        }
    };

    const title = isPlatform ? '平台总后台' : '商家端后台';
    const role = isPlatform ? UserRole.PLATFORM_ADMIN : UserRole.MERCHANT;

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center items-center">
                   <StoreIcon className="h-12 w-auto text-blue-600"/>
                   <h2 className="ml-4 text-center text-3xl font-extrabold text-slate-900">拼好拼</h2>
                </div>
                <h3 className="mt-2 text-center text-xl text-slate-600">{title}</h3>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                                手机号
                            </label>
                            <div className="mt-1">
                                <Input 
                                  value={phone} 
                                  onChange={(e) => setPhone(e.target.value)} 
                                  placeholder="请输入手机号"
                                  icon={<UserIcon className="w-5 h-5"/>}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="code" className="block text-sm font-medium text-slate-700">
                                验证码
                            </label>
                            <div className="mt-1 flex items-center space-x-2">
                                <Input 
                                    value={code} 
                                    onChange={(e) => setCode(e.target.value)} 
                                    placeholder="请输入验证码"
                                    icon={<LockIcon className="w-5 h-5"/>}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={handleGetCode}
                                    disabled={countdown > 0}
                                    className="w-40"
                                >
                                    {countdown > 0 ? `${countdown}秒后重试` : '获取验证码'}
                                </Button>
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                        <div>
                            <Button type="submit" className="w-full flex justify-center" disabled={loading}>
                                {loading ? '登录中...' : '登 录'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
