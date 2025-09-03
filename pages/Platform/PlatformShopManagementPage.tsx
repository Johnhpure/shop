
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../mockData';
import { Shop, ShopStatus } from '../../types';
import { Card, CardHeader, Input, Table, Button, Modal, Spinner } from '../../components/SharedUI';
import { SearchIcon } from '../../components/Icons';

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

// 整改提醒弹窗组件
const ImprovementNoticeModal: React.FC<{ shop: Shop | null; onClose: () => void; onSend: (notice: string) => void }> = ({ shop, onClose, onSend }) => {
    const [noticeContent, setNoticeContent] = useState('');

    const handleSend = () => {
        if (noticeContent.trim()) {
            onSend(noticeContent.trim());
            setNoticeContent('');
        }
    };

    if (!shop) return null;

    return (
        <Modal isOpen={!!shop} onClose={onClose} title={`发送整改提醒 - ${shop.name}`} size="lg">
            <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-900 mb-2">提醒说明</h4>
                    <p className="text-sm text-yellow-800">
                        发送整改提醒后，商户登录时将看到弹窗提醒，需要重新上传或修改相关资料。
                    </p>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">整改要求</label>
                    <textarea
                        rows={4}
                        value={noticeContent}
                        onChange={(e) => setNoticeContent(e.target.value)}
                        className="w-full border border-slate-300 rounded-md shadow-sm p-3"
                        placeholder="请详细说明需要商户整改的内容，例如：请重新上传清晰的店铺门头照、营业执照等..."
                    />
                </div>
                
                <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-medium text-slate-900 mb-2">常用整改要求模板</h4>
                    <div className="space-y-2">
                        <button
                            onClick={() => setNoticeContent('请重新上传清晰的店铺门头照，当前照片模糊不清，无法辨识店铺信息。')}
                            className="block w-full text-left p-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
                        >
                            • 门头照不清晰
                        </button>
                        <button
                            onClick={() => setNoticeContent('请重新上传清晰的营业执照，确保证件信息完整可见，照片无反光。')}
                            className="block w-full text-left p-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
                        >
                            • 营业执照不合格
                        </button>
                        <button
                            onClick={() => setNoticeContent('店铺描述信息不完整，请补充详细的经营范围和店铺特色介绍。')}
                            className="block w-full text-left p-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
                        >
                            • 店铺信息不完整
                        </button>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button variant="primary" onClick={handleSend} disabled={!noticeContent.trim()}>发送提醒</Button>
            </div>
        </Modal>
    );
};

interface AddressInfo {
    province: string;
    city: string;
    district: string;
    full: string;
}

// 地址解析函数
const parseAddress = (address: string): AddressInfo => {
    // 匹配格式：省份 + 城市 + 区县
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
    
    // 处理直辖市的情况（如"北京市朝阳区"）
    const municipalityPattern = /^(北京市|上海市|天津市|重庆市)([^区县街道]+(?:区|县))?/;
    const municipalityMatch = address.match(municipalityPattern);
    
    if (municipalityMatch) {
        const province = municipalityMatch[1];
        const district = municipalityMatch[2] || '';
        
        return {
            province,
            city: province, // 直辖市省和市相同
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
};

const PlatformShopManagementPage: React.FC = () => {
    const navigate = useNavigate();
    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [actionShop, setActionShop] = useState<Shop | null>(null);
    const [improvementShop, setImprovementShop] = useState<Shop | null>(null);

    const fetchShops = async () => {
        setLoading(true);
        const data = await api.getAllShops();
        setShops(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchShops();
    }, []);

    // 解析所有店铺地址信息
    const addressData = useMemo(() => {
        return shops.map(shop => ({
            ...shop,
            addressInfo: parseAddress(shop.address)
        }));
    }, [shops]);

    // 获取省份列表
    const provinces = useMemo(() => {
        const provinceSet = new Set<string>();
        addressData.forEach(shop => {
            if (shop.addressInfo.province) {
                provinceSet.add(shop.addressInfo.province);
            }
        });
        return Array.from(provinceSet).sort();
    }, [addressData]);

    // 根据选中省份获取城市列表
    const cities = useMemo(() => {
        if (!selectedProvince) return [];
        const citySet = new Set<string>();
        addressData.forEach(shop => {
            if (shop.addressInfo.province === selectedProvince && shop.addressInfo.city) {
                citySet.add(shop.addressInfo.city);
            }
        });
        return Array.from(citySet).sort();
    }, [addressData, selectedProvince]);

    // 根据选中省市获取区县列表
    const districts = useMemo(() => {
        if (!selectedProvince || !selectedCity) return [];
        const districtSet = new Set<string>();
        addressData.forEach(shop => {
            if (shop.addressInfo.province === selectedProvince && 
                shop.addressInfo.city === selectedCity && 
                shop.addressInfo.district) {
                districtSet.add(shop.addressInfo.district);
            }
        });
        return Array.from(districtSet).sort();
    }, [addressData, selectedProvince, selectedCity]);

    // 筛选店铺
    const filteredShops = useMemo(() => {
        return addressData
            .filter(s => searchTerm ? s.name.includes(searchTerm) || s.ownerPhone.includes(searchTerm) : true)
            .filter(s => statusFilter !== 'all' ? s.status === statusFilter : true)
            .filter(s => selectedProvince ? s.addressInfo.province === selectedProvince : true)
            .filter(s => selectedCity ? s.addressInfo.city === selectedCity : true)
            .filter(s => selectedDistrict ? s.addressInfo.district === selectedDistrict : true);
    }, [addressData, searchTerm, statusFilter, selectedProvince, selectedCity, selectedDistrict]);

    // 处理省份变化
    const handleProvinceChange = (province: string) => {
        setSelectedProvince(province);
        setSelectedCity('');
        setSelectedDistrict('');
    };

    // 处理城市变化
    const handleCityChange = (city: string) => {
        setSelectedCity(city);
        setSelectedDistrict('');
    };

    // 重置地址筛选
    const resetAddressFilter = () => {
        setSelectedProvince('');
        setSelectedCity('');
        setSelectedDistrict('');
    };

    const handleToggleBan = async () => {
        if (actionShop) {
            const newStatus = actionShop.status === ShopStatus.NORMAL ? ShopStatus.BANNED : ShopStatus.NORMAL;
            await api.updateShopStatus(actionShop.id, newStatus);
            setActionShop(null);
            fetchShops();
        }
    };

    const handleSendImprovementNotice = async (notice: string) => {
        if (improvementShop && notice.trim()) {
            await api.sendImprovementNotice(improvementShop.id, notice.trim());
            setImprovementShop(null);
            fetchShops();
        }
    };

    if (loading) return <Spinner/>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">店铺管理</h1>
            <Card>
                <CardHeader title="店铺列表">
                    <div className="mt-4 space-y-4">
                        {/* 搜索、状态筛选和地区筛选 */}
                        <div className="flex space-x-4">
                            <div className="flex-1">
                                <Input 
                                    value={searchTerm} 
                                    onChange={(e) => setSearchTerm(e.target.value)} 
                                    placeholder="搜索店铺名称或商家手机号"
                                    icon={<SearchIcon className="w-5 h-5"/>}
                                />
                            </div>
                            
                            <select 
                                value={statusFilter} 
                                onChange={(e) => setStatusFilter(e.target.value)} 
                                className="border border-slate-300 rounded-md shadow-sm p-2"
                            >
                                <option value="all">所有状态</option>
                                <option value={ShopStatus.NORMAL}>正常</option>
                                <option value={ShopStatus.BANNED}>已封禁</option>
                            </select>

                            <select
                                value={selectedProvince}
                                onChange={(e) => handleProvinceChange(e.target.value)}
                                className="border border-slate-300 rounded-md shadow-sm p-2"
                            >
                                <option value="">全部省份</option>
                                {provinces.map(province => (
                                    <option key={province} value={province}>{province}</option>
                                ))}
                            </select>

                            <select
                                value={selectedCity}
                                onChange={(e) => handleCityChange(e.target.value)}
                                disabled={!selectedProvince}
                                className="border border-slate-300 rounded-md shadow-sm p-2 disabled:bg-slate-100"
                            >
                                <option value="">全部城市</option>
                                {cities.map(city => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>

                            <select
                                value={selectedDistrict}
                                onChange={(e) => setSelectedDistrict(e.target.value)}
                                disabled={!selectedCity}
                                className="border border-slate-300 rounded-md shadow-sm p-2 disabled:bg-slate-100"
                            >
                                <option value="">全部区县</option>
                                {districts.map(district => (
                                    <option key={district} value={district}>{district}</option>
                                ))}
                            </select>

                            {(selectedProvince || selectedCity || selectedDistrict) && (
                                <button
                                    onClick={resetAddressFilter}
                                    className="px-3 py-2 text-sm text-blue-600 hover:text-blue-800 border border-blue-300 rounded-md hover:bg-blue-50"
                                >
                                    清除
                                </button>
                            )}
                        </div>

                        {/* 当前筛选条件显示 */}
                        {(selectedProvince || selectedCity || selectedDistrict) && (
                            <div className="text-sm text-slate-600">
                                当前地区筛选: 
                                {selectedProvince && <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{selectedProvince}</span>}
                                {selectedCity && <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{selectedCity}</span>}
                                {selectedDistrict && <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{selectedDistrict}</span>}
                            </div>
                        )}

                        {/* 筛选结果统计 */}
                        <div className="text-sm text-slate-600">
                            共找到 <span className="font-medium text-slate-900">{filteredShops.length}</span> 家店铺
                        </div>
                    </div>
                </CardHeader>
                <Table headers={['店铺信息', '主营类目', '商家手机号', '地址', '状态', '审核状态', '操作']}>
                    {filteredShops.map(shop => (
                        <tr key={shop.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10">
                                        <img className="h-10 w-10 rounded-full" src={shop.logo} alt={shop.name} />
                                    </div>
                                    <div className="ml-4">
                                        <div className="text-sm font-medium text-slate-900">{shop.name}</div>
                                        <div className="text-sm text-slate-500">
                                            {shop.addressInfo.province} {shop.addressInfo.city} {shop.addressInfo.district}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{shop.category}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{shop.ownerPhone}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 max-w-xs truncate">
                                {shop.address}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${shop.status === ShopStatus.NORMAL ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {shop.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex flex-col space-y-1">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        shop.reviewStatus === 'approved' ? 'bg-green-100 text-green-800' :
                                        shop.reviewStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        shop.reviewStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {shop.reviewStatus === 'approved' ? '已通过' :
                                         shop.reviewStatus === 'pending' ? '待审核' :
                                         shop.reviewStatus === 'rejected' ? '已驳回' : '未审核'}
                                    </span>
                                    {shop.needsImprovement && !shop.improvementReadAt && (
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-orange-100 text-orange-800">
                                            待整改
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex flex-col space-y-1">
                                    <div className="space-x-2">
                                        <button
                                            onClick={() => navigate(`/platform/shops/${shop.id}`)}
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            详情
                                        </button>
                                        <button
                                            onClick={() => setActionShop(shop)}
                                            className={shop.status === ShopStatus.NORMAL ? "text-red-600 hover:text-red-900" : "text-green-600 hover:text-green-900"}
                                        >
                                            {shop.status === ShopStatus.NORMAL ? '封禁' : '解封'}
                                        </button>
                                    </div>
                                    {shop.status === ShopStatus.NORMAL && (
                                        <button
                                            onClick={() => setImprovementShop(shop)}
                                            className="text-orange-600 hover:text-orange-900 text-xs"
                                        >
                                            发送整改提醒
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </Table>
                {filteredShops.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-slate-500">没有找到符合条件的店铺</div>
                    </div>
                )}
            </Card>
            <BanShopModal shop={actionShop} onClose={() => setActionShop(null)} onConfirm={handleToggleBan} />
            <ImprovementNoticeModal
                shop={improvementShop}
                onClose={() => setImprovementShop(null)}
                onSend={handleSendImprovementNotice}
            />
        </div>
    );
};

export default PlatformShopManagementPage;
