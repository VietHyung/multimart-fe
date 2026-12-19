import React, { useState, useEffect, useCallback } from 'react';
import { X, Star, ShoppingCart, Zap, CheckCircle2, Plus, Minus } from 'lucide-react';
import { reviewApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Modal Chi tiết Sản phẩm: Xem mô tả đầy đủ, chọn số lượng, thêm giỏ / mua ngay, và xem + viết Đánh giá sao.
 */
export const ProductDetailModal = ({
  isOpen,
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onSuccess,
  onError,
}) => {
  const { isLoggedIn } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadReviews = useCallback(async () => {
    if (!product?.id) return;
    setLoadingReviews(true);
    try {
      const res = await reviewApi.getForProduct(product.id);
      if (res.data) setReviewSummary(res.data);
    } catch (err) {
      console.error('Lỗi tải đánh giá:', err);
    } finally {
      setLoadingReviews(false);
    }
  }, [product?.id]);

  useEffect(() => {
    if (isOpen && product) {
      setQuantity(1);
      loadReviews();
    }
  }, [isOpen, product, loadReviews]);

  if (!isOpen || !product) return null;

  const stock = product.totalStock ?? 0;
  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      onError('Vui lòng đăng nhập để gửi đánh giá');
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewApi.submit(product.id, { rating, comment });
      setComment('');
      onSuccess('Đã gửi đánh giá sản phẩm!');
      loadReviews();
    } catch (err) {
      onError(err.message || 'Gửi đánh giá thất bại');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
            {product.categoryName || 'Sản phẩm MultiMart'}
          </span>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 pr-1">
          {/* Thông tin chi tiết */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-5 h-60 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
              <img
                src={product.imageUrl || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">{product.name}</h2>
                <div className="flex items-center space-x-2 text-xs">
                  <div className="flex items-center text-amber-500 font-bold">
                    <Star className="w-4 h-4 fill-amber-400 mr-1" />
                    <span>{reviewSummary.averageRating || 0}</span>
                  </div>
                  <span className="text-slate-400">({reviewSummary.totalReviews || 0} đánh giá)</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600 font-medium">Kho còn: <strong>{stock}</strong></span>
                </div>
                <p className="text-2xl font-black text-red-600">{formatVND(product.originalPrice)}</p>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {product.description || 'Sản phẩm chính hãng bảo hành đầy đủ tại MultiMart.'}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-3 text-xs">
                  <span className="font-bold text-slate-700">Số lượng:</span>
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-bold">{quantity}</span>
                    <button
                      type="button"
                      disabled={quantity >= stock}
                      onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                      className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={stock <= 0}
                    onClick={() => onAddToCart(product, quantity)}
                    className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center space-x-1.5 disabled:opacity-40">
                    <ShoppingCart className="w-4 h-4" />
                    <span>Thêm vào giỏ</span>
                  </button>
                  <button
                    type="button"
                    disabled={stock <= 0}
                    onClick={() => {
                      onClose();
                      onBuyNow(product, quantity);
                    }}
                    className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-1.5 disabled:opacity-40">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Mua ngay</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Khu vực Đánh giá sản phẩm */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Đánh Giá & Nhận Xét ({reviewSummary.totalReviews || 0})
            </h3>

            {isLoggedIn && (
              <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-700">Chọn số sao:</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-0.5">
                      <Star className={`w-5 h-5 ${s <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                    {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5 text-xs">
              {loadingReviews ? (
                <p className="text-slate-400 text-center py-4">Đang tải đánh giá...</p>
              ) : (reviewSummary.reviews || []).length === 0 ? (
                <p className="text-slate-400 text-center py-4">Chưa có đánh giá nào cho sản phẩm này.</p>
              ) : (
                reviewSummary.reviews.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{rev.userFullName}</span>
                        {rev.verifiedPurchase && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center space-x-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Đã mua hàng</span>
                          </span>
                        )}
                      </div>
                      <div className="flex text-amber-400">
                        {Array.from({ length: rev.rating }, (_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    {rev.comment && <p className="text-slate-600">{rev.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
