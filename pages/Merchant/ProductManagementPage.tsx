import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useMerchant } from './MerchantLayout';
import api from '../../mockData';
import { Product, ProductStatus, ProductCategory } from '../../types';
import { Card, CardHeader, Button, Table, Input, Modal, Spinner } from '../../components/SharedUI';
import { PlusCircleIcon, SearchIcon, UploadCloudIcon, XIcon } from '../../components/Icons';

const ProductEditModal: React.FC<{
    product: Partial<Product> | null;
    onClose: () => void;
    onSave: () => void;
    onShowCustomCategoryModal: () => void;
}> = ({ product, onClose, onSave, onShowCustomCategoryModal }) => {
    const { currentShop } = useMerchant();
    const [formData, setFormData] = useState<Partial<Product>>({});
    const [allCategories, setAllCategories] = useState<ProductCategory[]>([]);
    const [level1Categories, setLevel1Categories] = useState<ProductCategory[]>([]);
    const [level2Categories, setLevel2Categories] = useState<ProductCategory[]>([]);
    const [selectedLevel1, setSelectedLevel1] = useState<string>('');
    const [selectedLevel2, setSelectedLevel2] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (currentShop) {
            api.getAllCategoriesForShop(currentShop.id).then(categories => {
                setAllCategories(categories);
                const level1 = categories.filter(c => c.level === 1);
                setLevel1Categories(level1);
            });
        }
        if (product) {
            setFormData({ ...product });
            // 如果有现有的分类ID，设置对应的选择状态
            if (product.categoryId) {
                const category = allCategories.find(c => c.id === product.categoryId);
                if (category) {
                    if (category.level === 1) {
                        setSelectedLevel1(category.id);
                    } else if (category.level === 2 && category.parentId) {
                        setSelectedLevel1(category.parentId);
                        setSelectedLevel2(category.id);
                        // 加载二级分类选项
                        const level2 = allCategories.filter(c => c.parentId === category.parentId);
                        setLevel2Categories(level2);
                    }
                }
            }
        } else if(currentShop) {
            // New product
            setFormData({
                name: '',
                categoryId: '',
                price: 0,
                profitShare: currentShop.defaultProfitShare,
                stock: 0,
                images: [],
                description: '',
            });
        }
    }, [product, currentShop]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLevel1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const level1Id = e.target.value;
        setSelectedLevel1(level1Id);
        setSelectedLevel2('');
        setFormData(prev => ({ ...prev, categoryId: '' }));

        if (level1Id) {
            const level2 = allCategories.filter(c => c.parentId === level1Id);
            setLevel2Categories(level2);
        } else {
            setLevel2Categories([]);
        }
    };

    const handleLevel2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const level2Id = e.target.value;
        setSelectedLevel2(level2Id);
        setFormData(prev => ({ ...prev, categoryId: level2Id }));
    };

    const handleFileSelect = (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const currentImages = formData.images || [];
        const newImagePromises = Array.from(files).map(file => {
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    if (event.target?.result) {
                        resolve(event.target.result as string);
                    } else {
                        reject(new Error("Failed to read file."));
                    }
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        });

        Promise.all(newImagePromises).then(newImageUrls => {
            setFormData(prev => ({
                ...prev,
                images: [...currentImages, ...newImageUrls].filter(img => img)
            }));
        }).catch(err => {
            console.error("Error reading files:", err);
            alert("读取图片失败");
        });
    };

    const handleImageDelete = (indexToDelete: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images?.filter((_, index) => index !== indexToDelete)
        }));
    };

    const handleSetCoverImage = (indexToSet: number) => {
        if (!formData.images || formData.images.length < 2) return;

        setFormData(prev => {
            if (!prev.images) return prev;
            const newImages = [...prev.images];
            const [itemToMove] = newImages.splice(indexToSet, 1);
            newImages.unshift(itemToMove);
            return { ...prev, images: newImages };
        });
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFileSelect(files);
        }
    };


    const handleSave = async () => {
        if (!currentShop) return;
        setLoading(true);
        // Validation
        if(Number(formData.profitShare) < currentShop.defaultProfitShare) {
            alert(`让利比例不能低于店铺默认的 ${currentShop.defaultProfitShare}%`);
            setLoading(false);
            return;
        }
        await api.saveProduct({ ...formData, shopId: currentShop.id });
        setLoading(false);
        onSave();
    };

    if (!product) return null;

    const isInReview = product.status === ProductStatus.IN_REVIEW;
    const modalTitle = product.id
        ? (isInReview ? '查看商品（审核中）' : '编辑商品')
        : '新增商品';

    return (
        <Modal isOpen={!!product} onClose={onClose} title={modalTitle} size="xl">
            {isInReview && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <div className="flex items-center">
                        <div className="text-yellow-600 text-sm">
                            <strong>提示：</strong>该商品正在审核中，暂时无法编辑。请等待审核完成后再进行修改。
                        </div>
                    </div>
                </div>
            )}
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                    <label className="block text-sm font-medium text-slate-700">商品名称</label>
                    <Input name="name" value={formData.name || ''} onChange={handleChange} disabled={isInReview} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">一级分类</label>
                        <select value={selectedLevel1} onChange={handleLevel1Change} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" disabled={isInReview}>
                            <option value="">请选择一级分类</option>
                            {level1Categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">二级分类</label>
                        <div className="flex space-x-2">
                            <select value={selectedLevel2} onChange={handleLevel2Change} className="flex-1 mt-1 border border-slate-300 rounded-md shadow-sm p-2" disabled={!selectedLevel1 || isInReview}>
                                <option value="">请选择二级分类</option>
                                {level2Categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <button
                                type="button"
                                onClick={() => onShowCustomCategoryModal(selectedLevel1)}
                                disabled={!selectedLevel1 || isInReview}
                                className="mt-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                title="添加自定义分类"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">库存</label>
                        <Input name="stock" type="number" value={String(formData.stock || 0)} onChange={handleChange} disabled={isInReview} />
                    </div>
                    <div></div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">单价 (元)</label>
                        <Input name="price" type="number" value={String(formData.price || 0)} onChange={handleChange} disabled={isInReview} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">让利比例 (%)</label>
                        <Input name="profitShare" type="number" value={String(formData.profitShare || 0)} onChange={handleChange} disabled={isInReview} />
                        <p className="text-xs text-slate-500 mt-1">不能低于店铺默认让利比例: {currentShop?.defaultProfitShare}%</p>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700">商品图片</label>
                     <div
                        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md transition-colors ${
                            isInReview
                                ? 'cursor-not-allowed bg-gray-50 border-gray-200'
                                : `cursor-pointer ${isDragging ? 'border-blue-500 bg-blue-50' : 'hover:border-slate-400'}`
                        }`}
                        onDragOver={isInReview ? undefined : handleDragOver}
                        onDragLeave={isInReview ? undefined : handleDragLeave}
                        onDrop={isInReview ? undefined : handleDrop}
                        onClick={isInReview ? undefined : () => fileInputRef.current?.click()}
                    >
                        <div className="space-y-1 text-center">
                            <UploadCloudIcon className="mx-auto h-12 w-12 text-slate-400" />
                            <div className="flex text-sm text-slate-600">
                                <p className="pl-1">{isInReview ? '审核中无法修改图片' : '点击上传或拖拽文件到此区域'}</p>
                            </div>
                            <p className="text-xs text-slate-500">支持 PNG, JPG, GIF 等格式</p>
                        </div>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e.target.files)}
                    />
                </div>
                {formData.images && formData.images.length > 0 && (
                     <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">已上传图片 (第一张为封面)</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                            {formData.images.map((img, index) => (
                                <div key={img + index} className="relative group aspect-square">
                                    <img src={img} alt={`商品图 ${index + 1}`} className="w-full h-full rounded-md object-cover shadow-md border" />
                                    
                                    <button
                                        type="button"
                                        onClick={() => handleImageDelete(index)}
                                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                        aria-label="删除图片"
                                    >
                                        <XIcon className="w-4 h-4" />
                                    </button>

                                    {index === 0 ? (
                                        <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded shadow">
                                            封面
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleSetCoverImage(index)}
                                            className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs text-center py-1 opacity-0 group-hover:opacity-100 transition-opacity rounded-b-md"
                                        >
                                            设为封面
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-slate-700">商品详情</label>
                    <textarea name="description" value={formData.description || ''} onChange={handleChange} rows={4} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" disabled={isInReview} />
                </div>
            </div>
             <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>{isInReview ? '关闭' : '取消'}</Button>
                {!isInReview && (
                    <Button variant="primary" onClick={handleSave} disabled={loading}>{loading ? '保存中...' : '保存'}</Button>
                )}
            </div>
        </Modal>
    );
};


const ProductManagementPage: React.FC = () => {
    const { currentShop } = useMerchant();
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [showCustomCategoryModal, setShowCustomCategoryModal] = useState(false);
    const [customCategoryName, setCustomCategoryName] = useState('');
    const [selectedParentCategory, setSelectedParentCategory] = useState<string>('');

    const fetchProducts = useCallback(async () => {
        if (currentShop) {
            setLoading(true);
            const data = await api.getProductsByShop(currentShop.id);
            setProducts(data);
            setLoading(false);
        }
    }, [currentShop]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        let result = products;
        if (searchTerm) {
            result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        if (statusFilter !== 'all') {
            result = result.filter(p => p.status === statusFilter);
        }
        setFilteredProducts(result);
    }, [products, searchTerm, statusFilter]);

    const handleStatusChange = async (product: Product, newStatus: ProductStatus) => {
        if (newStatus === ProductStatus.ON_SALE) {
            // "上架" should trigger review
            await api.updateProductStatus(product.id, ProductStatus.IN_REVIEW);
        } else {
            await api.updateProductStatus(product.id, newStatus);
        }
        fetchProducts();
    };

    const handleShowCustomCategoryModal = (parentId: string) => {
        setSelectedParentCategory(parentId);
        setShowCustomCategoryModal(true);
    };

    const handleAddCustomCategory = async () => {
        if (!currentShop || !selectedParentCategory || !customCategoryName.trim()) return;

        await api.saveProductCategory({
            name: customCategoryName.trim(),
            shopId: currentShop.id,
            parentId: selectedParentCategory,
            level: 2
        });

        setShowCustomCategoryModal(false);
        setCustomCategoryName('');
        setSelectedParentCategory('');
    };

    if (!currentShop) {
        return <div className="text-center text-slate-500">请先在顶部选择一个店铺</div>;
    }

    if (loading) {
        return <Spinner />;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">商品管理</h1>
            <Card>
                <CardHeader title="商品列表" actions={
                    <Button onClick={() => setEditingProduct({})} className="flex items-center space-x-1">
                        <PlusCircleIcon className="w-5 h-5" />
                        <span>新增商品</span>
                    </Button>
                }>
                    <div className="mt-4 flex space-x-4">
                        <div className="flex-1">
                           <Input 
                                value={searchTerm} 
                                onChange={(e) => setSearchTerm(e.target.value)} 
                                placeholder="搜索商品名称"
                                icon={<SearchIcon className="w-5 h-5"/>}
                            />
                        </div>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-slate-300 rounded-md shadow-sm p-2">
                            <option value="all">所有状态</option>
                            {Object.values(ProductStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </CardHeader>
                <Table headers={['商品信息', '分类', '价格/让利', '库存/销量', '状态', '操作']}>
                    {filteredProducts.map(product => (
                        <tr key={product.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10">
                                        <img className="h-10 w-10 rounded-md" src={product.images[0]} alt="" />
                                    </div>
                                    <div className="ml-4">
                                        <div className="text-sm font-medium text-slate-900">{product.name}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{product.categoryPath || product.category}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">¥{product.price} / {product.profitShare}%</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{product.stock} / {product.sales}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    product.status === ProductStatus.ON_SALE ? 'bg-green-100 text-green-800' : 
                                    product.status === ProductStatus.NOT_ON_SALE ? 'bg-gray-100 text-gray-800' :
                                    product.status === ProductStatus.IN_REVIEW ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {product.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                {product.status === ProductStatus.IN_REVIEW ? (
                                    <button
                                        disabled
                                        className="text-gray-400 cursor-not-allowed"
                                        title="商品审核中，暂不可编辑"
                                    >
                                        编辑
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setEditingProduct(product)}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        编辑
                                    </button>
                                )}
                                {product.status === ProductStatus.NOT_ON_SALE || product.status === ProductStatus.REJECTED ? (
                                    <button onClick={() => handleStatusChange(product, ProductStatus.ON_SALE)} className="text-green-600 hover:text-green-900">上架</button>
                                ) : product.status === ProductStatus.ON_SALE ? (
                                    <button onClick={() => handleStatusChange(product, ProductStatus.NOT_ON_SALE)} className="text-red-600 hover:text-red-900">下架</button>
                                ) : null}
                            </td>
                        </tr>
                    ))}
                </Table>
            </Card>
            <ProductEditModal
                product={editingProduct}
                onClose={() => setEditingProduct(null)}
                onSave={() => { setEditingProduct(null); fetchProducts(); }}
                onShowCustomCategoryModal={(parentId) => handleShowCustomCategoryModal(parentId)}
            />

            {/* 自定义分类Modal */}
            <Modal isOpen={showCustomCategoryModal} onClose={() => setShowCustomCategoryModal(false)} title="添加自定义分类">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">分类名称</label>
                        <Input
                            value={customCategoryName}
                            onChange={(e) => setCustomCategoryName(e.target.value)}
                            placeholder="请输入分类名称"
                        />
                    </div>
                    <div className="text-sm text-slate-600">
                        将添加到上级分类下
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-2">
                    <Button variant="secondary" onClick={() => setShowCustomCategoryModal(false)}>取消</Button>
                    <Button variant="primary" onClick={handleAddCustomCategory} disabled={!customCategoryName.trim()}>
                        添加
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export default ProductManagementPage;