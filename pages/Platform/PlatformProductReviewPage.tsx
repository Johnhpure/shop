
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../../mockData';
import { Product, ProductStatus } from '../../types';
import { Card, CardHeader, Tabs, Button, Modal, Spinner } from '../../components/SharedUI';

const ReviewModal: React.FC<{ product: Product | null; onClose: () => void; onReviewed: () => void }> = ({ product, onClose, onReviewed }) => {
    const [rejectionReason, setRejectionReason] = useState('');

    const handleReview = async (approved: boolean) => {
        if (product) {
            await api.reviewProduct(product.id, approved, rejectionReason);
            onReviewed();
        }
    };

    if (!product) return null;

    return (
        <Modal isOpen={!!product} onClose={onClose} title={`商品审核 - ${product.name}`} size="xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="font-semibold text-slate-800 mb-2">商品图片</h3>
                    <div className="flex flex-wrap gap-2">
                        {product.images.map(img => <img key={img} src={img} className="w-32 h-32 rounded object-cover" />)}
                    </div>
                </div>
                <div className="space-y-3">
                    <h3 className="font-semibold text-slate-800">商品信息</h3>
                    <p><span className="font-medium text-slate-600">价格:</span> ¥{product.price}</p>
                    <p><span className="font-medium text-slate-600">库存:</span> {product.stock}</p>
                    <p><span className="font-medium text-slate-600">分类:</span> {product.category}</p>
                    <p><span className="font-medium text-slate-600">让利比例:</span> {product.profitShare}%</p>
                    <p className="text-sm"><span className="font-medium text-slate-600">详情:</span> {product.description}</p>
                </div>
            </div>
            {product.status === ProductStatus.IN_REVIEW && (
                 <div className="mt-6">
                     <h3 className="font-semibold text-slate-800 mb-2">审核操作</h3>
                     <div className="p-4 bg-slate-50 rounded-lg">
                        <label className="block text-sm font-medium text-slate-700">驳回理由 (选填)</label>
                        <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={2} className="w-full mt-1 border border-slate-300 rounded-md shadow-sm p-2" />
                        <div className="mt-4 flex justify-end space-x-2">
                            <Button variant="danger" onClick={() => handleReview(false)}>审核拒绝</Button>
                            <Button variant="primary" onClick={() => handleReview(true)}>审核通过</Button>
                        </div>
                     </div>
                 </div>
            )}
             {product.status === ProductStatus.REJECTED && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md">
                    <p className="font-bold">上次驳回理由:</p>
                    <p>{product.rejectionReason}</p>
                </div>
             )}
        </Modal>
    );
};

const PlatformProductReviewPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('待审核');
    const [reviewingProduct, setReviewingProduct] = useState<Product | null>(null);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        const data = await api.getAllProductsForReview();
        setProducts(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const { pending, history } = useMemo(() => {
        const pending = products.filter(p => p.status === ProductStatus.IN_REVIEW);
        const history = products.filter(p => p.status !== ProductStatus.IN_REVIEW);
        return { pending, history };
    }, [products]);

    const TABS = [
        { name: '待审核', count: pending.length },
        { name: '审核历史', count: history.length }
    ];

    const currentList = activeTab === '待审核' ? pending : history;
    
    const handleReviewed = () => {
        setReviewingProduct(null);
        fetchProducts();
    }

    if (loading) return <Spinner/>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">商品审核</h1>
            <Card>
                {/* FIX: Added missing 'title' prop to CardHeader. */}
                <CardHeader title="商品审核">
                    <Tabs tabs={TABS} activeTab={activeTab} onTabClick={setActiveTab} />
                </CardHeader>
                <div className="divide-y divide-slate-200">
                    {currentList.length === 0 ? <p className="p-6 text-center text-slate-500">没有需要处理的商品</p> :
                    currentList.map(product => (
                        <div key={product.id} className="p-6 hover:bg-slate-50 border-b border-slate-100 last:border-b-0">
                            <div className="flex items-center justify-between">
                                <div className="flex-1 grid grid-cols-5 gap-6 items-center">
                                    {/* 商品名称 */}
                                    <div className="col-span-2">
                                        <p className="font-semibold text-slate-900 text-lg mb-1">{product.name}</p>
                                        <p className="text-sm text-slate-500">
                                            店铺: {(() => {
                                                // 获取店铺名称
                                                const shops = JSON.parse(localStorage.getItem('shops') || '[]');
                                                const shop = shops.find((s: any) => s.id === product.shopId);
                                                return shop ? shop.name : `店铺ID: ${product.shopId}`;
                                            })()}
                                        </p>
                                    </div>
                                    
                                    {/* 商品分类 */}
                                    <div>
                                        <p className="text-sm text-slate-600 mb-1">商品分类</p>
                                        <p className="font-medium text-slate-900">{product.categoryPath || '未设置'}</p>
                                    </div>
                                    
                                    {/* 商品价格 */}
                                    <div>
                                        <p className="text-sm text-slate-600 mb-1">商品价格</p>
                                        <p className="font-bold text-blue-600 text-lg">¥{product.price.toFixed(2)}</p>
                                    </div>
                                    
                                    {/* 库存信息 */}
                                    <div>
                                        <p className="text-sm text-slate-600 mb-1">库存数量</p>
                                        <p className="font-medium text-slate-900">{product.stock}件</p>
                                    </div>
                                </div>
                                
                                {/* 操作区域 */}
                                <div className="flex items-center space-x-4 ml-6">
                                   <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                                        product.status === ProductStatus.IN_REVIEW ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {product.status}
                                    </span>
                                    <Button variant="secondary" onClick={() => setReviewingProduct(product)}>
                                        {activeTab === '待审核' ? '审核' : '查看'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
            <ReviewModal product={reviewingProduct} onClose={() => setReviewingProduct(null)} onReviewed={handleReviewed} />
        </div>
    );
};

export default PlatformProductReviewPage;
