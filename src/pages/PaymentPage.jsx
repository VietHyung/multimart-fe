import React, { useState, useEffect, useCallback } from 'react';
import {
  QrCode, ShieldCheck, CheckCircle2, ArrowLeft, CreditCard,
  Copy, RefreshCw, Sparkles, Radio
} from 'lucide-react';
import { paymentApi } from '../services/api';

/**
 * Trang Cổng Thanh Toán VietQR độc lập:
 * - Sinh mã VietQR thật quét được bằng app Ngân hàng / MoMo / VNPay.
 * - Auto-polling 3s/lần đối soát biến động số dư qua Bank History API (SePay/Casso) hoặc Webhook.
 * - Tích hợp khung Sandbox giả lập thông báo biến động số dư để test đối soát nội dung chuyển khoản ngay.
 */
export const PaymentPage = ({
  target, // { orderType: 'REGULAR' | 'FLASH_SALE', orderId, orderCode, amount, defaultProvider }
  onConfirmPay,
  onReconciledSuccess,
  onPayLater,
  onError,
  onSuccess,
  isPaying,
}) => {
  const [provider, setProvider] = useState(target?.defaultProvider === 'MOMO' ? 'MOMO' : 'VNPAY');
  const [qrInfo, setQrInfo] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [showSimBox, setShowSimBox] = useState(false);
  const [simContent, setSimContent] = useState('');
  const [simAmount, setSimAmount] = useState('');
  const [qrImgError, setQrImgError] = useState(false);

  useEffect(() => {
    if (target?.defaultProvider) {
      setProvider(target.defaultProvider === 'MOMO' ? 'MOMO' : 'VNPAY');
    }
  }, [target]);

  const loadQrInfo = useCallback(async () => {
    if (!target?.orderId || !target?.orderType) return;
    setLoadingQr(true);
    setQrImgError(false);
    try {
      const res = await paymentApi.getQrInfo(target.orderType, target.orderId, provider);
      const info = res.data || null;
      setQrInfo(info);
      if (info) {
        setSimContent(`MBVCB ${info.paymentCode} thanh toan don hang`);
        setSimAmount(String(info.amount || target.amount || 0));
      }
    } catch (err) {
      if (onError) onError(err.message || 'Không thể tải thông tin mã VietQR');
    } finally {
      setLoadingQr(false);
    }
  }, [target?.orderId, target?.orderType, target?.amount, provider, onError]);

  useEffect(() => {
    loadQrInfo();
  }, [loadQrInfo]);

  const handleCheckStatusNow = useCallback(async (silent = false) => {
    if (!target?.orderId || !target?.orderType) return;
    if (!silent) setCheckingStatus(true);
    try {
      const res = await paymentApi.checkStatus(target.orderType, target.orderId);
      if (res.data?.paid) {
        if (onReconciledSuccess) {
          onReconciledSuccess(res.data, provider);
        }
      } else if (!silent && onSuccess) {
        onSuccess(res.data?.message || 'Chưa ghi nhận giao dịch khớp mã thanh toán.');
      }
    } catch (err) {
      if (!silent && onError) onError(err.message || 'Không thể kiểm tra trạng thái thanh toán');
    } finally {
      if (!silent) setCheckingStatus(false);
    }
  }, [target?.orderId, target?.orderType, provider, onReconciledSuccess, onError, onSuccess]);

  // Tự động poll kiểm tra biến động số dư mỗi 3 giây
  useEffect(() => {
    if (!target?.orderId || !target?.orderType) return;
    const timer = setInterval(() => {
      handleCheckStatusNow(true);
    }, 3000);
    return () => clearInterval(timer);
  }, [target?.orderId, target?.orderType, handleCheckStatusNow]);

  const handleCopy = (val, label) => {
    if (!val) return;
    navigator.clipboard?.writeText(String(val));
    if (onSuccess) onSuccess(`Đã sao chép ${label}`);
  };

  const handleSimulateBankTransfer = async (e) => {
    e.preventDefault();
    setSimulating(true);
    try {
      const res = await paymentApi.simulateBankTransfer({
        orderType: target.orderType,
        orderId: target.orderId,
        provider,
        transferContent: simContent,
        transferAmount: Number(simAmount),
      });
      if (res.data && onReconciledSuccess) {
        onReconciledSuccess(
          {
            paid: true,
            transactionCode: res.data.transactionCode,
            amount: res.data.amount,
            pointsEarned: res.data.pointsEarned,
            source: 'SIMULATED',
          },
          provider
        );
      }
    } catch (err) {
      if (onError) onError(err.message || 'Đối soát nội dung chuyển khoản thất bại');
    } finally {
      setSimulating(false);
    }
  };

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  if (!target) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-xs space-y-4">
        <QrCode className="w-14 h-14 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Không có giao dịch nào đang chờ thanh toán</h2>
        <button
          type="button"
          onClick={onPayLater}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại cửa hàng</span>
        </button>
      </div>
    );
  }

  const displayAmount = qrInfo?.amount ?? target.amount;
  const paymentCode = qrInfo?.paymentCode || `MM${String(target.orderCode || target.orderId).replace(/[^A-Za-z0-9]/g, '')}`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Step Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">Cổng Thanh Toán VietQR & Đối Soát Tự Động</h1>
            <p className="text-xs text-slate-500">
              {target.orderType === 'FLASH_SALE' ? 'Đơn Flash Sale' : 'Đơn hàng'} #{target.orderCode || target.orderId}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">1. Giỏ hàng</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">2. Checkout</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white">3. Quét QR</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500">4. Hoàn tất</span>
        </div>
      </div>

      {/* Main 2-column Payment Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cột trái: Thông tin giao dịch, CK thủ công & đối soát Bank API */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 text-xs">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <span>Thông Tin Chuyển Khoản & Đối Soát</span>
          </h2>

          <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Ngân hàng thụ hưởng:</span>
              <span className="font-bold text-slate-900">{qrInfo?.bankId || 'MB'} (VietQR)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Số tài khoản:</span>
              <button
                type="button"
                onClick={() => handleCopy(qrInfo?.accountNo || '0988888888', 'Số tài khoản')}
                className="font-mono font-bold text-slate-900 flex items-center space-x-1 hover:text-indigo-600">
                <span>{qrInfo?.accountNo || '0988888888'}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Chủ tài khoản:</span>
              <span className="font-bold text-slate-900">{qrInfo?.accountName || 'MULTIMART STORE'}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
              <span className="text-slate-600 font-bold">Nội dung CK bắt buộc:</span>
              <button
                type="button"
                onClick={() => handleCopy(paymentCode, 'Mã thanh toán')}
                className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 font-mono font-black flex items-center space-x-1 hover:bg-indigo-200">
                <span>{paymentCode}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
              <span className="text-slate-600 font-bold">Số tiền chính xác:</span>
              <span className="text-2xl font-black text-red-600">{formatVND(displayAmount)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-slate-700">Ví / Ứng dụng hiển thị:</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProvider('VNPAY')}
                className={`py-2.5 px-4 rounded-2xl font-bold border transition-all ${
                  provider === 'VNPAY'
                    ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                VNPay / Banking QR
              </button>
              <button
                type="button"
                onClick={() => setProvider('MOMO')}
                className={`py-2.5 px-4 rounded-2xl font-bold border transition-all ${
                  provider === 'MOMO'
                    ? 'bg-pink-50 border-pink-600 text-pink-700 ring-1 ring-pink-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                Ví MoMo (Quét VietQR)
              </button>
            </div>
          </div>

          {/* Live Polling Banner */}
          <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-indigo-900">
              <Radio className="w-4 h-4 text-indigo-600 animate-pulse shrink-0" />
              <div>
                <p className="font-bold">Đang tự động kiểm tra biến động số dư (3s/lần)</p>
                <p className="text-[11px] text-indigo-700">
                  {qrInfo?.bankApiConnected
                    ? 'Đã kết nối Bank History API (SePay) — Quét xong tự chuyển trang!'
                    : 'Chế độ Sandbox nội bộ (sẵn sàng cắm SePay/Casso Webhook)'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={checkingStatus}
              onClick={() => handleCheckStatusNow(false)}
              className="px-3 py-1.5 rounded-xl bg-white border border-indigo-300 text-indigo-700 font-bold text-[11px] hover:bg-indigo-100 shrink-0 flex items-center space-x-1">
              <RefreshCw className={`w-3 h-3 ${checkingStatus ? 'animate-spin' : ''}`} />
              <span>Check ngay</span>
            </button>
          </div>

          {/* Sandbox Simulator để test bộ lọc nội dung chuyển khoản */}
          <div className="border-t border-slate-100 pt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowSimBox((v) => !v)}
              className="text-xs font-bold text-amber-700 hover:underline flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{showSimBox ? 'Ẩn khung giả lập Bank API' : 'Sandbox: Giả lập thông báo nhận tiền từ Bank API'}</span>
            </button>

            {showSimBox && (
              <form onSubmit={handleSimulateBankTransfer} className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                <p className="text-[11px] text-amber-900 font-semibold">
                  Test bộ đối soát: Backend sẽ đọc chuỗi nội dung trả về từ Bank API để tìm mã <code>{paymentCode}</code> và kiểm tra số tiền.
                </p>
                <input
                  type="text"
                  required
                  value={simContent}
                  onChange={(e) => setSimContent(e.target.value)}
                  placeholder="Nội dung biến động số dư..."
                  className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    min="1"
                    value={simAmount}
                    onChange={(e) => setSimAmount(e.target.value)}
                    placeholder="Số tiền nhận (VNĐ)"
                    className="flex-1 px-3 py-2 rounded-xl border border-amber-300 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={simulating}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shrink-0">
                    {simulating ? 'Đang đối soát...' : 'Giả lập tiền về'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Cột phải: Ảnh VietQR quét được & nút Xác nhận */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col items-center justify-between space-y-5 text-center">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-slate-900">
              Quét mã VietQR bằng App Ngân Hàng hoặc {provider === 'MOMO' ? 'MoMo' : 'VNPay'}
            </p>
            <p className="text-xs text-slate-500">
              Mã QR đã điền sẵn số tiền <strong>{formatVND(displayAmount)}</strong> và nội dung <strong>{paymentCode}</strong>
            </p>
          </div>

          <div className="bg-slate-50 rounded-3xl border-2 border-dashed border-slate-300 p-4 flex flex-col items-center justify-center min-w-[260px] min-h-[280px]">
            {loadingQr ? (
              <div className="text-xs text-slate-500">Đang tạo mã VietQR...</div>
            ) : qrInfo?.vietQrUrl && !qrImgError ? (
              <img
                src={qrInfo.vietQrUrl}
                alt={`VietQR ${paymentCode}`}
                onError={() => setQrImgError(true)}
                className="w-60 h-auto rounded-2xl shadow-sm bg-white"
              />
            ) : (
              <div className="flex flex-col items-center space-y-2 py-8">
                <QrCode className={`w-28 h-28 ${provider === 'MOMO' ? 'text-pink-600' : 'text-blue-700'}`} />
                <span className="text-[11px] font-mono font-bold text-slate-500">{paymentCode}</span>
              </div>
            )}
          </div>

          <div className="w-full space-y-2.5">
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Hệ thống tự động chuyển màn Thành Công ngay khi nhận được tiền!</span>
            </div>

            <button
              type="button"
              disabled={isPaying}
              onClick={() => onConfirmPay(target.orderType, target.orderId, provider)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm flex items-center justify-center space-x-2 disabled:opacity-50 shadow-lg shadow-emerald-600/20">
              <CheckCircle2 className="w-5 h-5" />
              <span>{isPaying ? 'ĐANG XÁC NHẬN...' : 'XÁC NHẬN ĐÃ THANH TOÁN (SANDBOX)'}</span>
            </button>
            <button
              type="button"
              onClick={onPayLater}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">
              Thanh toán sau • Xem đơn hàng của tôi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
