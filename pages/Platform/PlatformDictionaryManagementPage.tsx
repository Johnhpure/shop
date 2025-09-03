import React, { useState, useEffect, useCallback } from 'react';
import api from '../../mockData';
import { Dictionary, DictionaryItem } from '../../types';
import { Card, CardHeader, Button, Table, Modal, Input, Spinner } from '../../components/SharedUI';
import { PlusCircleIcon } from '../../components/Icons';
import { produce } from 'immer';

const DictionaryItemModal: React.FC<{ 
    item: Partial<DictionaryItem> | null; 
    onClose: () => void; 
    onSave: (item: DictionaryItem) => void; 
    isProductCategory?: boolean;
    parentCategories?: DictionaryItem[];
}> = ({ item, onClose, onSave, isProductCategory = false, parentCategories = [] }) => {
    const [formData, setFormData] = useState<Partial<DictionaryItem>>({});
    
    useEffect(() => {
        setFormData(item || {});
    }, [item]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value}));
    }
    
    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value || undefined}));
    }
    
    const handleSave = () => {
        onSave(formData as DictionaryItem);
    }
    
    if(!item) return null;

    return (
        <Modal isOpen={!!item} onClose={onClose} title={item.id ? "编辑分类" : "新增分类"} size="lg">
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">分类名称</label>
                    <Input name="label" value={formData.label || ''} onChange={handleChange} placeholder="例如：男装、女装" />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">分类标识</label>
                    <Input name="value" value={formData.value || ''} onChange={handleChange} placeholder="例如：men_clothing" />
                </div>
                
                {isProductCategory && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">上级分类</label>
                        <select 
                            name="parentId"
                            value={formData.parentId || ''}
                            onChange={handleSelectChange}
                            className="w-full border border-slate-300 rounded-md shadow-sm p-2"
                        >
                            <option value="">选择上级分类（留空则为一级分类）</option>
                            {parentCategories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 mt-1">
                            如果不选择上级分类，将作为一级分类；选择上级分类后，将作为二级分类
                        </p>
                    </div>
                )}
                
                <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-medium text-slate-900 mb-2">分类层级说明</h4>
                    <ul className="text-sm text-slate-600 space-y-1">
                        <li>• 一级分类：如"服饰鞋包"、"数码家电"等大类</li>
                        <li>• 二级分类：如"男装"、"女装"、"手机"等细分类</li>
                        <li>• 商品发布时会选择二级分类，一级分类用于归档展示</li>
                    </ul>
                </div>
            </div>
            <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>取消</Button>
                <Button variant="primary" onClick={handleSave}>保存</Button>
            </div>
        </Modal>
    )
}

const DictionaryManager: React.FC<{ dictionary: Dictionary, onUpdate: (dict: Dictionary) => void }> = ({ dictionary, onUpdate }) => {
    const [editingItem, setEditingItem] = useState<Partial<DictionaryItem> | null>(null);
    
    // 判断是否为商品分类字典
    const isProductCategory = dictionary.identifier === 'shop_categories';
    
    // 获取父级分类选项（用于新增二级分类）
    const parentCategories = dictionary.items.filter(item => !item.parentId);
    
    // 组织层级结构
    const { topLevelItems, subItems } = React.useMemo(() => {
        const topLevel = dictionary.items.filter(item => !item.parentId);
        const subLevel = dictionary.items.filter(item => item.parentId);
        return { topLevelItems: topLevel, subItems: subLevel };
    }, [dictionary.items]);

    const handleSaveItem = (item: DictionaryItem) => {
        const updatedDict = produce(dictionary, draft => {
            if (item.id) {
                const index = draft.items.findIndex(i => i.id === item.id);
                if (index > -1) draft.items[index] = item;
            } else {
                draft.items.push({ ...item, id: `dict-item-${Date.now()}`, status: 'enabled', order: draft.items.length + 1 });
            }
        });
        onUpdate(updatedDict);
        setEditingItem(null);
    }
    
    const handleDeleteItem = (itemId: string) => {
        // 检查是否有子分类
        const hasChildren = dictionary.items.some(item => item.parentId === itemId);
        if (hasChildren) {
            alert("该分类下还有子分类，请先删除子分类");
            return;
        }
        
        if(window.confirm("确定要删除此分类吗？此操作不可恢复。")) {
            const updatedDict = produce(dictionary, draft => {
                draft.items = draft.items.filter(i => i.id !== itemId);
            });
            onUpdate(updatedDict);
        }
    }
    
    const toggleItemStatus = (itemId: string) => {
        const updatedDict = produce(dictionary, draft => {
            const item = draft.items.find(i => i.id === itemId);
            if(item) {
                item.status = item.status === 'enabled' ? 'disabled' : 'enabled';
            }
        });
        onUpdate(updatedDict);
    }

    if (isProductCategory) {
        // 商品分类特殊渲染 - 树形展示
        return (
            <Card className="mt-4">
                <CardHeader title={`${dictionary.name} (分层管理)`} actions={
                    <div className="flex space-x-2">
                        <Button onClick={() => setEditingItem({})} className="flex items-center space-x-1" size="sm">
                            <PlusCircleIcon className="w-4 h-4"/>
                            <span>新增一级分类</span>
                        </Button>
                        <Button onClick={() => setEditingItem({parentId: ''})} className="flex items-center space-x-1" variant="secondary" size="sm">
                            <PlusCircleIcon className="w-4 h-4"/>
                            <span>新增二级分类</span>
                        </Button>
                    </div>
                }>
                    <div className="space-y-2">
                        <p>{dictionary.description}</p>
                        <div className="text-sm text-slate-600">
                            <span className="font-medium">一级分类:</span> {topLevelItems.length}个 | 
                            <span className="font-medium ml-2">二级分类:</span> {subItems.length}个
                        </div>
                    </div>
                </CardHeader>
                
                <div className="p-6">
                    {topLevelItems.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">暂无分类，请先添加一级分类</p>
                    ) : (
                        <div className="space-y-4">
                            {topLevelItems.map(topItem => (
                                <div key={topItem.id} className="border border-slate-200 rounded-lg">
                                    {/* 一级分类 */}
                                    <div className="bg-slate-50 p-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-2 h-6 bg-blue-500 rounded"></div>
                                            <div>
                                                <p className="font-semibold text-slate-900 text-lg">{topItem.label}</p>
                                                <p className="text-sm text-slate-500">分类标识: {topItem.value}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                topItem.status === 'enabled' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                                {topItem.status === 'enabled' ? '启用' : '禁用'}
                                            </span>
                                            <button onClick={() => setEditingItem(topItem)} className="text-blue-600 hover:text-blue-900 text-sm">编辑</button>
                                            <button onClick={() => toggleItemStatus(topItem.id)} className="text-slate-600 hover:text-slate-900 text-sm">
                                                {topItem.status === 'enabled' ? '禁用' : '启用'}
                                            </button>
                                            <button onClick={() => handleDeleteItem(topItem.id)} className="text-red-600 hover:text-red-900 text-sm">删除</button>
                                        </div>
                                    </div>
                                    
                                    {/* 二级分类 */}
                                    <div className="p-4">
                                        {subItems.filter(subItem => subItem.parentId === topItem.id).length === 0 ? (
                                            <div className="text-center py-4">
                                                <p className="text-slate-500 text-sm mb-2">该分类下暂无子分类</p>
                                                <Button 
                                                    onClick={() => setEditingItem({parentId: topItem.id})} 
                                                    variant="secondary" 
                                                    size="sm"
                                                >
                                                    添加子分类
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center mb-3">
                                                    <p className="text-sm font-medium text-slate-700">
                                                        子分类 ({subItems.filter(subItem => subItem.parentId === topItem.id).length})
                                                    </p>
                                                    <Button 
                                                        onClick={() => setEditingItem({parentId: topItem.id})} 
                                                        variant="secondary" 
                                                        size="sm"
                                                    >
                                                        添加子分类
                                                    </Button>
                                                </div>
                                                {subItems
                                                    .filter(subItem => subItem.parentId === topItem.id)
                                                    .map(subItem => (
                                                    <div key={subItem.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-1 h-4 bg-slate-300 rounded ml-4"></div>
                                                            <div>
                                                                <p className="font-medium text-slate-900">{subItem.label}</p>
                                                                <p className="text-xs text-slate-500">{subItem.value}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-3">
                                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                                subItem.status === 'enabled' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                                {subItem.status === 'enabled' ? '启用' : '禁用'}
                                                            </span>
                                                            <button onClick={() => setEditingItem(subItem)} className="text-blue-600 hover:text-blue-900 text-xs">编辑</button>
                                                            <button onClick={() => toggleItemStatus(subItem.id)} className="text-slate-600 hover:text-slate-900 text-xs">
                                                                {subItem.status === 'enabled' ? '禁用' : '启用'}
                                                            </button>
                                                            <button onClick={() => handleDeleteItem(subItem.id)} className="text-red-600 hover:text-red-900 text-xs">删除</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <DictionaryItemModal 
                    item={editingItem} 
                    onClose={() => setEditingItem(null)} 
                    onSave={handleSaveItem}
                    isProductCategory={true}
                    parentCategories={parentCategories}
                />
            </Card>
        );
    }

    // 普通字典渲染
    return (
        <Card className="mt-4">
            <CardHeader title={dictionary.name} actions={
                <Button onClick={() => setEditingItem({})} className="flex items-center space-x-1">
                    <PlusCircleIcon className="w-5 h-5"/>
                    <span>新增字典项</span>
                </Button>
            }>
                <p>{dictionary.description} <span className="text-xs bg-slate-100 p-1 rounded">{dictionary.type}</span></p>
            </CardHeader>
            <Table headers={['显示名称', '存储值', '状态', '操作']}>
                {dictionary.items.map(item => (
                    <tr key={item.id}>
                        <td className="px-6 py-4">{item.label}</td>
                        <td className="px-6 py-4">{item.value}</td>
                        <td className="px-6 py-4">
                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.status === 'enabled' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {item.status === 'enabled' ? '启用' : '禁用'}
                            </span>
                        </td>
                        <td className="px-6 py-4 space-x-2">
                            <button onClick={() => setEditingItem(item)} className="text-blue-600 hover:text-blue-900">编辑</button>
                            <button onClick={() => toggleItemStatus(item.id)} className="text-slate-600 hover:text-slate-900">{item.status === 'enabled' ? '禁用' : '启用'}</button>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-red-600 hover:text-red-900">删除</button>
                        </td>
                    </tr>
                ))}
            </Table>
            <DictionaryItemModal item={editingItem} onClose={() => setEditingItem(null)} onSave={handleSaveItem} />
        </Card>
    );
};

const PlatformDictionaryManagementPage: React.FC = () => {
    const [dictionaries, setDictionaries] = useState<Dictionary[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDictionaries = useCallback(async () => {
        setLoading(true);
        const data = await api.getDictionaries();
        setDictionaries(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchDictionaries();
    }, [fetchDictionaries]);
    
    const handleUpdate = async (dict: Dictionary) => {
        const updated = await api.updateDictionary(dict);
        setDictionaries(prev => prev.map(d => d.id === updated.id ? updated : d));
    }

    if (loading) return <Spinner/>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">字典管理</h1>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">商品分类管理说明</h3>
                <div className="text-sm text-blue-800 space-y-1">
                    <p>• 店铺分类采用二级分类体系：一级分类 → 二级分类</p>
                    <p>• 商户在发布商品时选择二级分类，系统自动关联一级分类</p>
                    <p>• 删除分类前请确保没有商品使用该分类</p>
                </div>
            </div>
            {dictionaries.map(dict => (
                <DictionaryManager key={dict.id} dictionary={dict} onUpdate={handleUpdate} />
            ))}
        </div>
    );
};

export default PlatformDictionaryManagementPage;