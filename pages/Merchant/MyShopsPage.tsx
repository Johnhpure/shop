import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMerchant } from './MerchantLayout';
import api from '../../mockData';
import { Shop, ShopStatus, Dictionary, DictionaryItem } from '../../types';
import { Card, CardHeader, CardBody, Button, Modal, Input } from '../../components/SharedUI';
import { SettingsIcon, PackageIcon, CameraIcon, XIcon } from '../../components/Icons';

const ShopSettingsModal: React.FC<{ shop: Shop | null; onClose: () => void; onSave: () => void }> = ({ shop, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Shop>>({});
    const [availableCategories, setAvailableCategories] = useState<DictionaryItem[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (shop) {
            setFormData(shop);
        }
    }, [shop]);

    useEffect(() => {
        // 获取可用的店铺分类选项
        const fetchCategories = async () => {
            const dictionaries = await api.getDictionaries();
            const shopCategoriesDict = dictionaries.find(d => d.identifier === 'shop_categories');
            if (shopCategoriesDict) {
                // 获取所有分类项，包括子分类
                const allCategories = shopCategoriesDict.items.filter(item => item.status === 'enabled');
                setAvailableCategories(allCategories);
            }
        };
        fetchCategories();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const inputType = (e.target as HTMLInputElement).type;
        setFormData(prev => ({ 
            ...prev, 
            [name]: inputType === 'number' ? (value === '' ? '' : Number(value)) : value 
        }));
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setFormData(prev => ({ ...prev, logo: event.target.result as string }));
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCategoryChange = (category: string, checked: boolean) => {
        const currentCategories = formData.categories || [];
        let newCategories: string[];

        if (checked) {
            // 添加分类，最多4个
            if (currentCategories.length < 4) {
                newCategories = [...currentCategories, category];
            } else {
                return; // 已达到最大数量
            }
        } else {
            // 移除分类
            newCategories = currentCategories.filter(c => c !== category);
        }

        setFormData(prev => ({ ...prev, categories: newCategories }));
    };

    const removeCategory = (categoryToRemove: string) => {
        const currentCategories = formData.categories || [];
        const newCategories = currentCategories.filter(c => c !== categoryToRemove);
        setFormData(prev => ({ ...prev, categories: newCategories }));
    };

    const handleSave = async () => {
        if (shop) {
            await api.updateShop(formData as Shop);
            onSave();
        }
    };

    if (!shop) return null;

    return (
        <Modal isOpen={!!shop} onClose={onClose} title={`店铺设置 - ${shop.name}`} size="lg">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">店铺头像</label>
                    <div className="flex items-center space-x-4">
                         <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <img src={formData.logo} alt="logo" className="w-20 h-20 rounded-full object-cover border-2 border-slate-200" />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-all">
                               <CameraIcon className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />
                            </div>
                        </div>
                        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>更换头像</Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoChange}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700">店铺简介</label>
                    <textarea name="description" value={formData.description || ''} onChange={handleChange} rows={3} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700">店铺公告</label>
                    <textarea name="announcement" value={formData.announcement || ''} onChange={handleChange} rows={2} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700">联系方式</label>
                    <Input name="contact" value={formData.contact || ''} onChange={handleChange} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700">店铺默认让利比例 (%)</label>
                    <Input name="defaultProfitShare" type="number" value={String(formData.defaultProfitShare || '')} onChange={handleChange} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        店铺分类 (最多选择4个)
                        <span className="text-xs text-slate-500 ml-2">
                            已选择: {(formData.categories || []).length}/4
                        </span>
                    </label>
                    <div className="space-y-2">
                        {/* 已选择的分类标签 */}
                        {(formData.categories || []).length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                                {(formData.categories || []).map(category => (
                                    <span key={category} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                                        {category}
                                        <button
                                            type="button"
                                            onClick={() => removeCategory(category)}
                                            className="ml-2 text-blue-600 hover:text-blue-800"
                                        >
                                            <XIcon className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                        {/* 分类选择复选框 */}
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-300 rounded-md p-3">
                            {availableCategories.map(category => {
                                const isSelected = (formData.categories || []).includes(category.label);
                                const isDisabled = !isSelected && (formData.categories || []).length >= 4;

                                return (
                                    <label key={category.id} className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            disabled={isDisabled}
                                            onChange={(e) => handleCategoryChange(category.label, e.target.checked)}
                                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                                        />
                                        <span className={`text-sm ${isDisabled && !isSelected ? 'text-slate-400' : 'text-slate-700'}`}>
                                            {category.label}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                        {availableCategories.length === 0 && (
                            <p className="text-sm text-slate-500 text-center py-4">加载分类选项中...</p>
                        )}
                    </div>
                </div>
                <div className="p-2 bg-slate-100 rounded-md">
                    <p className="text-sm text-slate-600"><span className="font-medium">店铺名称:</span> {shop.name} (不可修改)</p>
                    <p className="text-sm text-slate-600"><span className="font-medium">店铺地址:</span> {shop.address} (不可修改)</p>
                </div>
            </div>
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button variant="primary" onClick={handleSave}>保存</Button>
            </div>
        </Modal>
    );
};

const MyShopsPage: React.FC = () => {
    const { shops, switchShop, refreshShops } = useMerchant();
    const navigate = useNavigate();
    const [editingShop, setEditingShop] = useState<Shop | null>(null);

    const handleManageProducts = (shop: Shop) => {
        if (shop.status === ShopStatus.NORMAL) {
            switchShop(shop.id);
            navigate('/merchant/products');
        }
    };
    
    const handleSaveSettings = () => {
        setEditingShop(null);
        refreshShops(); // Refresh shops data after saving
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">我的店铺</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shops.map(shop => (
                    <Card key={shop.id} className="flex flex-col">
                        <CardBody className="flex-1">
                            <div className="flex items-start space-x-4">
                                <img className="w-16 h-16 rounded-lg object-cover" src={shop.logo} alt={shop.name} />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg font-semibold text-slate-900">{shop.name}</h3>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${shop.status === ShopStatus.NORMAL ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {shop.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 mt-1">{shop.description}</p>
                                </div>
                            </div>
                        </CardBody>
                        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end space-x-2">
                            <Button variant="secondary" onClick={() => setEditingShop(shop)} className="flex items-center space-x-1">
                                <SettingsIcon className="w-4 h-4" />
                                <span>店铺设置</span>
                            </Button>
                            <Button
                                onClick={() => handleManageProducts(shop)}
                                disabled={shop.status === ShopStatus.BANNED}
                                className="flex items-center space-x-1"
                            >
                                <PackageIcon className="w-4 h-4" />
                                <span>管理商品</span>
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
            <ShopSettingsModal shop={editingShop} onClose={() => setEditingShop(null)} onSave={handleSaveSettings} />
        </div>
    );
};

export default MyShopsPage;