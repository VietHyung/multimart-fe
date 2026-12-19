import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin, Truck, Split, Ticket, Award, CreditCard, ArrowLeft,
  CheckCircle2, Plus, ShoppingBag, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { voucherApi, addressApi } from '../services/api';

const FREE_SHIP_THRESHOLD = 500000;
const SHIP_FEE = 30000;

/**
 * Trang Checkout riêng biệt:
 * Chọn/Thêm Sổ địa chỉ, tách nhiều kiện giao (Multi-Shipment), áp Voucher & Điểm thưởng,
 * chọn Phương thức thanh toán và Xác nhận đặt hàng.
 */
export const CheckoutPage = ({
  cart,
  buyNowItem,
  addresses = [],
  activeVouchers = [],
  onAddressesChanged,
  onSubmitOrder,
  submitting,
  onBackToCart,
  onBackToShopping,
  onSuccess,
  onError,
}) => {
  const { currentUser } = useAuth();
  const [splitMode, setSplitMode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [note, setNote] = useState('');

  // Inline thêm nhanh địa chỉ mới ngay tại trang Checkout
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [newAddrForm, setNewAddrForm] = useState({
    label: 'Nhà riêng',
    receiverName: '',
    receiverPhone: '',
    shippingAddress: '',
    isDefault: false,
  });

  // Voucher & Điểm thưởng
  const [voucherCode, setVoucherCode] = useState('');
  const [pointsToUse, setPointsToUse] = useState(0);
  const [discountPreview, setDiscountPreview] = useState({
    voucherDiscount: 0,
    pointsDiscount: 0,
    pointsApplied: 0,
  });
  const [discountError, setDiscountError] = useState('');

  // Giao 1 địa chỉ
  const [singleDest, setSingleDest] = useState({
    receiverName: '',
    receiverPhone: '',
    shippingAddress: '',
    carrier: 'MULTIMART_EXPRESS',
  });

  // Giao nhiều kiện
  const [shipments, setShipments] = useState([]);

  const activeItems = useMemo(() => {
    if (buyNowItem) {
      return [
        {
          productId: buyNowItem.id,
          productName: buyNowItem.name,
          imageUrl: buyNowItem.imageUrl,
          unitPrice: buyNowItem.originalPrice || buyNowItem.price,
          availableStock: buyNowItem.totalStock ?? 1,
          quantity: buyNowItem.buyQuantity || 1,
        },
      ];
    }
    return cart?.items || [];
  }, [buyNowItem, cart]);

  const itemsSubtotal = activeItems.reduce(
    (sum, it) => sum + Number(it.unitPrice) * Number(it.quantity),
    0
  );

  // Reset sạch trạng thái checkout khi đổi giữa Giỏ hàng và Mua ngay
  const buyNowProductId = buyNowItem?.id ?? null;
  useEffect(() => {
    setSplitMode(false);
    setShipments([]);
    setVoucherCode('');
    setPointsToUse(0);
    setNote('');
    setDiscountPreview({ voucherDiscount: 0, pointsDiscount: 0, pointsApplied: 0 });
    setDiscountError('');
    setPaymentMethod('COD');
    setShowAddAddress(false);
  }, [buyNowProductId]);

  // Điền sẵn địa chỉ mặc định / thông tin tài khoản
  useEffect(() => {
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
    if (defaultAddr) {
      setSingleDest((prev) => ({
        ...prev,
        receiverName: prev.receiverName || defaultAddr.receiverName,
        receiverPhone: prev.receiverPhone || defaultAddr.receiverPhone,
        shippingAddress: prev.shippingAddress || defaultAddr.shippingAddress,
      }));
    } else if (currentUser) {
      setSingleDest((prev) => ({
        ...prev,
        receiverName: prev.receiverName || currentUser.fullName || '',
        receiverPhone: prev.receiverPhone || currentUser.phone || '',
      }));
    }
  }, [buyNowProductId, addresses, currentUser]);

  // Preview giảm giá Voucher & Điểm thưởng
  useEffect(() => {
    if (itemsSubtotal <= 0) {
      setDiscountPreview({ voucherDiscount: 0, pointsDiscount: 0, pointsApplied: 0 });
      setDiscountError('');
      return;
    }
    if (!voucherCode.trim() && (!pointsToUse || Number(pointsToUse) <= 0)) {
      setDiscountPreview({ voucherDiscount: 0, pointsDiscount: 0, pointsApplied: 0 });
      setDiscountError('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await voucherApi.preview({
          voucherCode: voucherCode.trim() || null,
          pointsToUse: Number(pointsToUse) || 0,
          itemsSubtotal,
        });
        if (res.data) {
          setDiscountPreview(res.data);
          setDiscountError('');
        }
      } catch (err) {
        setDiscountError(err.message || 'Mã giảm giá hoặc điểm không hợp lệ');
        setDiscountPreview({ voucherDiscount: 0, pointsDiscount: 0, pointsApplied: 0 });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [voucherCode, pointsToUse, itemsSubtotal]);

  // Khởi tạo kiện hàng khi bật Split Mode
  useEffect(() => {
    if (splitMode && activeItems.length > 0 && shipments.length === 0) {
      const alloc1 = {};
      activeItems.forEach((it) => {
        alloc1[it.productId] = it.quantity;
      });
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setShipments([
        {
          receiverName: defaultAddr?.receiverName || currentUser?.fullName || '',
          receiverPhone: defaultAddr?.receiverPhone || currentUser?.phone || '',
          shippingAddress: defaultAddr?.shippingAddress || '',
          carrier: 'MULTIMART_EXPRESS',
          allocations: alloc1,
        },
      ]);
    }
  }, [splitMode, activeItems, shipments.length, addresses, currentUser]);

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  if (activeItems.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-xs space-y-4">
        <ShoppingBag className="w-14 h-14 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Không có sản phẩm nào để thanh toán</h2>
        <button
          type="button"
          onClick={onBackToShopping}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang mua sắm</span>
        </button>
      </div>
    );
  }

  const remainingByProduct = {};
  if (splitMode) {
    activeItems.forEach((it) => {
      const assigned = shipments.reduce(
        (sum, s) => sum + Number(s.allocations?.[it.productId] || 0),
        0
      );
      remainingByProduct[it.productId] = it.quantity - assigned;
    });
  }

  const allAllocationsValid =
    !splitMode ||
    (shipments.length > 0 &&
      activeItems.every((it) => remainingByProduct[it.productId] === 0) &&
      shipments.every((s) =>
        Object.values(s.allocations || {}).some((q) => Number(q) > 0)
      ));

  const estimatedShippingFee = splitMode
    ? shipments.reduce((sum, s) => {
        const val = activeItems.reduce(
          (v, it) => v + Number(it.unitPrice) * Number(s.allocations?.[it.productId] || 0),
          0
        );
        if (val <= 0) return sum;
        return sum + (val >= FREE_SHIP_THRESHOLD ? 0 : SHIP_FEE);
      }, 0)
    : itemsSubtotal >= FREE_SHIP_THRESHOLD
    ? 0
    : SHIP_FEE;

  const totalDiscount =
    Number(discountPreview.voucherDiscount || 0) + Number(discountPreview.pointsDiscount || 0);
  const finalTotal = Math.max(0, itemsSubtotal - totalDiscount) + estimatedShippingFee;
  const userPoints = currentUser?.points || 0;

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await addressApi.create(newAddrForm);
      const created = res.data;
      if (created && !splitMode) {
        setSingleDest((prev) => ({
          ...prev,
          receiverName: created.receiverName,
          receiverPhone: created.receiverPhone,
          shippingAddress: created.shippingAddress,
        }));
      }
      setNewAddrForm({
        label: 'Nhà riêng',
        receiverName: '',
        receiverPhone: '',
        shippingAddress: '',
        isDefault: false,
      });
      setShowAddAddress(false);
      if (onAddressesChanged) onAddressesChanged();
      if (onSuccess) onSuccess('Đã lưu địa chỉ mới vào sổ và chọn giao hàng!');
    } catch (err) {
      if (onError) onError(err.message || 'Không thể lưu địa chỉ mới');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleAddShipment = () => {
    setShipments((prev) => [
      ...prev,
      {
        receiverName: '',
        receiverPhone: '',
        shippingAddress: '',
        carrier: 'GHN',
        allocations: {},
      },
    ]);
  };

  const handleRemoveShipment = (idx) => {
    setShipments((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleShipmentFieldChange = (idx, field, val) => {
    setShipments((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s))
    );
  };

  const applySavedAddressToShipment = (idx, addr) => {
    setShipments((prev) =>
      prev.map((s, i) =>
        i === idx
          ? {
              ...s,
              receiverName: addr.receiverName,
              receiverPhone: addr.receiverPhone,
              shippingAddress: addr.shippingAddress,
            }
          : s
      )
    );
  };

  const handleAllocationChange = (idx, productId, qty) => {
    const safeQty = Math.max(0, Number(qty) || 0);
    setShipments((prev) =>
      prev.map((s, i) =>
        i === idx
          ? { ...s, allocations: { ...(s.allocations || {}), [productId]: safeQty } }
          : s
      )
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      paymentMethod,
      note: note.trim() || undefined,
      voucherCode: voucherCode.trim() || undefined,
      pointsToUse: Number(pointsToUse) > 0 ? Number(pointsToUse) : 0,
      items: buyNowItem
        ? [{ productId: buyNowItem.id, quantity: buyNowItem.buyQuantity || 1 }]
        : undefined,
    };

    if (!splitMode) {
      payload.receiverName = singleDest.receiverName;
      payload.receiverPhone = singleDest.receiverPhone;
      payload.shippingAddress = singleDest.shippingAddress;
      payload.carrier = singleDest.carrier;
    } else {
      payload.shipments = shipments
        .map((s) => ({
          receiverName: s.receiverName,
          receiverPhone: s.receiverPhone,
          shippingAddress: s.shippingAddress,
          carrier: s.carrier,
          items: Object.entries(s.allocations || {})
            .filter(([, q]) => Number(q) > 0)
            .map(([pid, q]) => ({ productId: Number(pid), quantity: Number(q) })),
        }))
        .filter((s) => s.items.length > 0);
    }

    onSubmitOrder(payload);
  };

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={buyNowItem ? onBackToShopping : onBackToCart}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900">
              {buyNowItem ? 'Thanh Toán Mua Ngay' : 'Thanh Toán & Đặt Hàng'}
            </h1>
            <p className="text-xs text-slate-500">
              Chọn hoặc nhập địa chỉ giao hàng, ưu đãi và phương thức thanh toán
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold">
          <button
            type="button"
            onClick={buyNowItem ? onBackToShopping : onBackToCart}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
            1. {buyNowItem ? 'Chọn mua' : 'Giỏ hàng'}
          </button>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white">2. Địa chỉ & Thanh toán</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500">3. Hoàn tất</span>
        </div>
      </div>

      <form id="checkout-page-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cột trái: Sản phẩm + Địa chỉ + Phương thức thanh toán */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Danh sách sản phẩm thanh toán */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <ShoppingBag className="w-4 h-4 text-indigo-600" />
                <span>Sản phẩm thanh toán ({activeItems.length})</span>
              </h2>
              {!buyNowItem && (
                <button
                  type="button"
                  onClick={onBackToCart}
                  className="text-xs font-bold text-indigo-600 hover:underline">
                  Chỉnh sửa giỏ hàng
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {activeItems.map((it) => (
                <div key={it.productId} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={it.imageUrl || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&q=80'}
                      alt={it.productName}
                      className="w-14 h-14 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{it.productName}</p>
                      <p className="text-[11px] text-slate-500">
                        Đơn giá: {formatVND(it.unitPrice)} × <strong>{it.quantity}</strong>
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-900 shrink-0">
                    {formatVND(Number(it.unitPrice) * Number(it.quantity))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Địa chỉ & Chế độ giao hàng */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Truck className="w-4 h-4 text-indigo-600" />
                <span>Địa Chỉ & Hình Thức Giao Hàng</span>
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAddress((v) => !v)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center space-x-1">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm địa chỉ mới</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSplitMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center space-x-1.5 transition-colors ${
                    splitMode
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                  }`}>
                  <Split className="w-3.5 h-3.5" />
                  <span>{splitMode ? 'Đang chia nhiều địa chỉ' : 'Chia nhiều địa chỉ nhận'}</span>
                </button>
              </div>
            </div>

            {/* Form thêm nhanh địa chỉ mới vào Sổ địa chỉ */}
            {showAddAddress && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-indigo-900">Lưu nhanh địa chỉ mới vào Sổ địa chỉ</p>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="text-slate-500 hover:text-slate-700 font-semibold">
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={newAddrForm.label}
                    onChange={(e) => setNewAddrForm({ ...newAddrForm, label: e.target.value })}
                    placeholder="Nhãn (Nhà riêng / Công ty)"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newAddrForm.receiverName}
                    onChange={(e) => setNewAddrForm({ ...newAddrForm, receiverName: e.target.value })}
                    placeholder="Tên người nhận *"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newAddrForm.receiverPhone}
                    onChange={(e) => setNewAddrForm({ ...newAddrForm, receiverPhone: e.target.value })}
                    placeholder="Số điện thoại *"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={newAddrForm.shippingAddress}
                    onChange={(e) => setNewAddrForm({ ...newAddrForm, shippingAddress: e.target.value })}
                    placeholder="Địa chỉ nhận hàng chi tiết *"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingAddr || !newAddrForm.receiverName.trim() || !newAddrForm.receiverPhone.trim() || !newAddrForm.shippingAddress.trim()}
                    onClick={handleSaveNewAddress}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold shrink-0">
                    {savingAddr ? 'Đang lưu...' : 'Lưu & Chọn'}
                  </button>
                </div>
              </div>
            )}

            {!splitMode ? (
              <div className="space-y-4 text-xs">
                {addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-bold text-slate-600">Chọn từ Sổ địa chỉ đã lưu:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {addresses.map((addr) => {
                        const selected =
                          singleDest.receiverName === addr.receiverName &&
                          singleDest.shippingAddress === addr.shippingAddress;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() =>
                              setSingleDest((prev) => ({
                                ...prev,
                                receiverName: addr.receiverName,
                                receiverPhone: addr.receiverPhone,
                                shippingAddress: addr.shippingAddress,
                              }))
                            }
                            className={`p-3 rounded-2xl border text-left transition-all ${
                              selected
                                ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500'
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                            }`}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-slate-900">📍 {addr.label}</span>
                              {addr.isDefault && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                                  Mặc định
                                </span>
                              )}
                            </div>
                            <p className="font-semibold text-slate-700">{addr.receiverName} • {addr.receiverPhone}</p>
                            <p className="text-[11px] text-slate-500 truncate">{addr.shippingAddress}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Họ tên người nhận *</label>
                    <input
                      type="text"
                      required
                      value={singleDest.receiverName}
                      onChange={(e) => setSingleDest({ ...singleDest, receiverName: e.target.value })}
                      placeholder="Họ tên người nhận"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Số điện thoại *</label>
                    <input
                      type="text"
                      required
                      value={singleDest.receiverPhone}
                      onChange={(e) => setSingleDest({ ...singleDest, receiverPhone: e.target.value })}
                      placeholder="09xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Địa chỉ giao hàng chi tiết *</label>
                    <input
                      type="text"
                      required
                      value={singleDest.shippingAddress}
                      onChange={(e) => setSingleDest({ ...singleDest, shippingAddress: e.target.value })}
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Đơn vị vận chuyển</label>
                    <select
                      value={singleDest.carrier}
                      onChange={(e) => setSingleDest({ ...singleDest, carrier: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white">
                      <option value="MULTIMART_EXPRESS">MultiMart Express</option>
                      <option value="GHN">Giao Hàng Nhanh (GHN)</option>
                      <option value="GHTK">Giao Hàng Tiết Kiệm (GHTK)</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {!allAllocationsValid && (
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 space-y-1">
                    <p className="font-bold">Vui lòng phân bổ đủ số lượng sản phẩm vào các kiện:</p>
                    {activeItems.map((it) => (
                      <div key={it.productId} className="flex justify-between">
                        <span className="truncate pr-2">{it.productName}</span>
                        <span className="font-bold">
                          {remainingByProduct[it.productId] === 0
                            ? '✅ Đủ'
                            : remainingByProduct[it.productId] > 0
                            ? `Còn thiếu ${remainingByProduct[it.productId]}`
                            : `Vượt ${Math.abs(remainingByProduct[it.productId])}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {shipments.map((s, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-700 flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>Kiện hàng #{idx + 1}</span>
                        </span>
                        {shipments.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveShipment(idx)}
                            className="text-red-600 font-semibold hover:underline">
                            Xóa kiện
                          </button>
                        )}
                      </div>
                      {addresses.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {addresses.map((addr) => (
                            <button
                              key={addr.id}
                              type="button"
                              onClick={() => applySavedAddressToShipment(idx, addr)}
                              className="px-2 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-[11px] font-semibold hover:bg-indigo-50">
                              📍 {addr.label}
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Người nhận *"
                          value={s.receiverName}
                          onChange={(e) => handleShipmentFieldChange(idx, 'receiverName', e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                        />
                        <input
                          type="text"
                          required
                          placeholder="SĐT *"
                          value={s.receiverPhone}
                          onChange={(e) => handleShipmentFieldChange(idx, 'receiverPhone', e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Địa chỉ nhận kiện này *"
                          value={s.shippingAddress}
                          onChange={(e) => handleShipmentFieldChange(idx, 'shippingAddress', e.target.value)}
                          className="col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white"
                        />
                        <select
                          value={s.carrier}
                          onChange={(e) => handleShipmentFieldChange(idx, 'carrier', e.target.value)}
                          className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white">
                          <option value="MULTIMART_EXPRESS">Express</option>
                          <option value="GHN">GHN</option>
                          <option value="GHTK">GHTK</option>
                        </select>
                      </div>

                      <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2">
                        <p className="text-[11px] font-bold text-slate-500">Số lượng giao tới kiện #{idx + 1}:</p>
                        {activeItems.map((it) => (
                          <div key={it.productId} className="flex items-center justify-between gap-2">
                            <span className="truncate text-slate-700">{it.productName}</span>
                            <input
                              type="number"
                              min="0"
                              max={it.quantity}
                              value={s.allocations?.[it.productId] ?? 0}
                              onChange={(e) => handleAllocationChange(idx, it.productId, e.target.value)}
                              className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-center font-bold"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddShipment}
                  className="w-full py-2.5 rounded-xl border border-dashed border-indigo-300 text-indigo-700 font-bold hover:bg-indigo-50 transition-colors">
                  + Thêm địa chỉ nhận kiện mới
                </button>
              </div>
            )}
          </div>

          {/* Card 3: Phương thức thanh toán & Ghi chú */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>Phương Thức Thanh Toán</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'COD', title: 'Tiền mặt (COD)', desc: 'Thanh toán khi nhận hàng' },
                { id: 'VNPAY', title: 'VNPay QR', desc: 'Quét QR qua cổng VNPay' },
                { id: 'MOMO', title: 'Ví MoMo', desc: 'Thanh toán nhanh ví MoMo' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    paymentMethod === pm.id
                      ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}>
                  <p className={`font-bold text-xs ${paymentMethod === pm.id ? 'text-emerald-800' : 'text-slate-800'}`}>
                    {pm.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{pm.desc}</p>
                </button>
              ))}
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ghi chú cho người bán / shipper</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi tới..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Cột phải: Voucher, Điểm thưởng & Xác nhận đặt hàng */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 lg:sticky lg:top-24 text-xs">
          <h2 className="text-base font-extrabold text-slate-900 pb-3 border-b border-slate-100">
            Ưu Đãi & Tổng Thanh Toán
          </h2>

          {/* Voucher & Điểm thưởng */}
          <div className="space-y-3">
            <div>
              <label className="font-bold text-slate-700 flex items-center space-x-1.5 mb-1.5">
                <Ticket className="w-4 h-4 text-orange-600" />
                <span>Mã giảm giá (Voucher)</span>
              </label>
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Nhập mã Voucher (VD: MULTIMART10)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 uppercase font-bold"
              />
              {activeVouchers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {activeVouchers.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVoucherCode(voucherCode === v.code ? '' : v.code)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors ${
                        voucherCode === v.code
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
                      }`}>
                      🎟️ {v.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-700 flex items-center space-x-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Điểm thưởng (Hiện có: {userPoints})</span>
                </label>
                {userPoints > 0 && (
                  <button
                    type="button"
                    onClick={() => setPointsToUse(userPoints)}
                    className="text-[11px] font-bold text-indigo-600 hover:underline">
                    Dùng tối đa
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-2 px-3 py-2 rounded-xl border border-slate-300 bg-white">
                <input
                  type="number"
                  min="0"
                  max={userPoints}
                  value={pointsToUse}
                  onChange={(e) => setPointsToUse(Math.max(0, Math.min(userPoints, Number(e.target.value) || 0)))}
                  placeholder="Số điểm muốn đổi"
                  className="w-full focus:outline-none font-bold"
                />
                <span className="text-[10px] text-slate-400 shrink-0">1đ = 1.000₫</span>
              </div>
            </div>

            {discountError && <p className="text-[11px] text-red-600 font-semibold">{discountError}</p>}
          </div>

          {/* Chi tiết tài chính */}
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính tiền hàng:</span>
              <span className="font-semibold text-slate-900">{formatVND(itemsSubtotal)}</span>
            </div>
            {Number(discountPreview.voucherDiscount) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Giảm giá Voucher ({discountPreview.voucherCode}):</span>
                <span className="font-bold">-{formatVND(discountPreview.voucherDiscount)}</span>
              </div>
            )}
            {Number(discountPreview.pointsDiscount) > 0 && (
              <div className="flex justify-between text-amber-700">
                <span>Quy đổi {discountPreview.pointsApplied} điểm:</span>
                <span className="font-bold">-{formatVND(discountPreview.pointsDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Phí vận chuyển ({splitMode ? `${shipments.length} kiện` : '1 kiện'}):</span>
              <span className="font-semibold text-slate-900">
                {estimatedShippingFee === 0 ? 'Miễn phí' : formatVND(estimatedShippingFee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200">
              <span className="text-sm font-black text-slate-900">Tổng thanh toán:</span>
              <span className="text-2xl font-black text-red-600">{formatVND(finalTotal)}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Tồn kho sẽ được giữ ngay khi bạn xác nhận đặt hàng.</span>
          </div>

          <button
            type="submit"
            disabled={submitting || !allAllocationsValid}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold text-sm flex items-center justify-center space-x-2 disabled:opacity-50 shadow-lg shadow-orange-500/20">
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'ĐANG TẠO ĐƠN HÀNG...' : `ĐẶT HÀNG (${formatVND(finalTotal)})`}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
