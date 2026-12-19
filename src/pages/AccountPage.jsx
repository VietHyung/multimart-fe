import React, { useState, useEffect, useCallback } from 'react';
import {
  User, KeyRound, MapPin, Receipt, Award, Trash2, CheckCircle2,
  AlertTriangle, ArrowLeft, PackageCheck
} from 'lucide-react';
import { authApi, addressApi, paymentApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ACCOUNT_TABS = [
  { id: 'info', label: 'Thông tin cá nhân', icon: User },
  { id: 'password', label: 'Đổi mật khẩu', icon: KeyRound },
  { id: 'addresses', label: 'Sổ địa chỉ', icon: MapPin },
  { id: 'transactions', label: 'Lịch sử thanh toán', icon: Receipt },
];

/**
 * Trang Quản Lý Tài Khoản Cá Nhân riêng biệt:
 * Xem/Sửa/Xóa thông tin cá nhân, Đổi mật khẩu, Quản lý sổ địa chỉ, Lịch sử giao dịch & Xóa tài khoản.
 */
export const AccountPage = ({
  initialSubTab = 'info',
  onAddressesChanged,
  onGoToOrders,
  onBackToShopping,
  onSuccess,
  onError,
}) => {
  const { currentUser, refreshProfile, logout } = useAuth();
  const [subTab, setSubTab] = useState(initialSubTab);
  const [saving, setSaving] = useState(false);

  // Form Hồ sơ cá nhân
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });

  // Form Đổi mật khẩu
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Form Xóa tài khoản
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Sổ địa chỉ
  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState({
    label: 'Nhà riêng',
    receiverName: '',
    receiverPhone: '',
    shippingAddress: '',
    isDefault: false,
  });

  // Lịch sử giao dịch thanh toán
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const loadAddresses = useCallback(async () => {
    try {
      const res = await addressApi.getAll();
      setAddresses(res.data || []);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    setProfileForm({
      fullName: currentUser.fullName || '',
      phone: currentUser.phone || '',
    });
    setAddrForm((prev) => ({
      ...prev,
      receiverName: prev.receiverName || currentUser.fullName || '',
      receiverPhone: prev.receiverPhone || currentUser.phone || '',
    }));
    refreshProfile();
    loadAddresses();
  }, [currentUser?.id, loadAddresses]);

  useEffect(() => {
    if (subTab === 'transactions' && currentUser) {
      setLoadingTx(true);
      paymentApi
        .getMyHistory()
        .then((res) => setTransactions(res.data || []))
        .catch(() => {})
        .finally(() => setLoadingTx(false));
    }
  }, [subTab, currentUser]);

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  if (!currentUser) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-xs space-y-4">
        <User className="w-14 h-14 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Vui lòng đăng nhập để quản lý tài khoản</h2>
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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authApi.updateProfile(profileForm);
      await refreshProfile();
      onSuccess('Cập nhật hồ sơ cá nhân thành công!');
    } catch (err) {
      onError(err.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleClearPhone = async () => {
    setSaving(true);
    try {
      await authApi.updateProfile({ fullName: profileForm.fullName.trim() || currentUser.fullName, phone: '' });
      setProfileForm((prev) => ({ ...prev, phone: '' }));
      await refreshProfile();
      onSuccess('Đã xóa số điện thoại khỏi hồ sơ!');
    } catch (err) {
      onError(err.message || 'Không thể xóa số điện thoại');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      onError('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }
    setSaving(true);
    try {
      await authApi.changePassword({
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onSuccess('Đổi mật khẩu thành công!');
    } catch (err) {
      onError(err.message || 'Đổi mật khẩu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeletingAccount(true);
    try {
      await authApi.deleteAccount(deletePassword);
      onSuccess('Tài khoản của bạn đã được xóa. Cảm ơn bạn đã sử dụng MultiMart!');
      logout();
      onBackToShopping();
    } catch (err) {
      onError(err.message || 'Xóa tài khoản thất bại');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addressApi.create(addrForm);
      setAddrForm({
        label: 'Nhà riêng',
        receiverName: currentUser.fullName || '',
        receiverPhone: currentUser.phone || '',
        shippingAddress: '',
        isDefault: false,
      });
      await loadAddresses();
      if (onAddressesChanged) onAddressesChanged();
      onSuccess('Đã thêm địa chỉ mới!');
    } catch (err) {
      onError(err.message || 'Không thể lưu địa chỉ');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefaultAddr = async (id) => {
    try {
      await addressApi.setDefault(id);
      await loadAddresses();
      if (onAddressesChanged) onAddressesChanged();
      onSuccess('Đã đặt làm địa chỉ mặc định');
    } catch (err) {
      onError(err.message || 'Thao tác thất bại');
    }
  };

  const handleDeleteAddr = async (id) => {
    try {
      await addressApi.remove(id);
      await loadAddresses();
      if (onAddressesChanged) onAddressesChanged();
      onSuccess('Đã xóa địa chỉ');
    } catch (err) {
      onError(err.message || 'Xóa địa chỉ thất bại');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onBackToShopping}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900">Trung Tâm Tài Khoản</h1>
            <p className="text-xs text-slate-500">
              Quản lý hồ sơ cá nhân, bảo mật mật khẩu, sổ địa chỉ và xóa tài khoản
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToOrders}
          className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs flex items-center space-x-1.5 self-start sm:self-center">
          <PackageCheck className="w-4 h-4" />
          <span>Xem Lịch Sử Đơn Hàng →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-lg shrink-0">
              {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{currentUser.fullName}</p>
              <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
              <span className="inline-flex items-center space-x-1 mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                <Award className="w-3 h-3" />
                <span>{currentUser.points ?? 0} điểm</span>
              </span>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto">
            {ACCOUNT_TABS.map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6 text-xs">
          {/* TAB 1: THÔNG TIN CÁ NHÂN & XÓA TÀI KHOẢN */}
          {subTab === 'info' && (
            <>
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-base font-extrabold text-slate-900">Thông Tin Cá Nhân</h2>
                  <span className="text-[11px] font-semibold text-slate-500">ID #{currentUser.id}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-500">Email tài khoản</p>
                    <p className="font-bold text-slate-900 mt-0.5 truncate">{currentUser.email}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <p className="text-[11px] text-amber-700 font-semibold">Điểm tích lũy</p>
                    <p className="font-black text-amber-900 text-base mt-0.5">{currentUser.points ?? 0} điểm</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <p className="text-[11px] text-emerald-700 font-semibold">Giá trị quy đổi tối đa</p>
                    <p className="font-black text-emerald-900 text-base mt-0.5">
                      {formatVND((currentUser.points ?? 0) * 1000)}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Họ và tên *</label>
                      <input
                        type="text"
                        required
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700">Số điện thoại</label>
                        {profileForm.phone && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleClearPhone}
                            className="text-[11px] font-bold text-red-600 hover:underline">
                            Xóa SĐT
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="Chưa cập nhật số điện thoại"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                    {saving ? 'ĐANG LƯU...' : 'Lưu thông tin cá nhân'}
                  </button>
                </form>
              </div>

              {/* Vùng nguy hiểm: Xóa tài khoản */}
              <div className="bg-white rounded-3xl p-6 border border-red-200 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-red-700 flex items-center space-x-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Vùng Nguy Hiểm — Xóa Tài Khoản</span>
                    </h3>
                    <p className="text-xs text-slate-600">
                      Sau khi xóa, tài khoản sẽ bị vô hiệu hóa vĩnh viễn, giải phóng email và đăng xuất khỏi thiết bị.
                    </p>
                  </div>
                  {!showDeleteConfirm && (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold shrink-0">
                      Xóa tài khoản
                    </button>
                  )}
                </div>

                {showDeleteConfirm && (
                  <form onSubmit={handleDeleteAccount} className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-3">
                    <p className="font-bold text-red-800">
                      Nhập mật khẩu hiện tại để xác nhận xóa tài khoản ({currentUser.email}):
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="password"
                        required
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        placeholder="Nhập mật khẩu xác nhận *"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-red-300 bg-white"
                      />
                      <button
                        type="submit"
                        disabled={deletingAccount}
                        className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold shrink-0">
                        {deletingAccount ? 'ĐANG XÓA...' : 'Xác nhận xóa tài khoản'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDeleteConfirm(false);
                          setDeletePassword('');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold shrink-0">
                        Hủy
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}

          {/* TAB 2: ĐỔI MẬT KHẨU */}
          {subTab === 'password' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <h2 className="text-base font-extrabold text-slate-900 pb-3 border-b border-slate-100">
                Đổi Mật Khẩu Đăng Nhập
              </h2>
              <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mật khẩu hiện tại *</label>
                  <input
                    type="password"
                    required
                    value={passForm.currentPassword}
                    onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                    placeholder="Nhập mật khẩu hiện tại"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mật khẩu mới (tối thiểu 6 ký tự) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passForm.newPassword}
                    onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                    placeholder="Nhập mật khẩu mới"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Xác nhận mật khẩu mới *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passForm.confirmPassword}
                    onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                  {saving ? 'ĐANG CẬP NHẬT...' : 'Cập nhật mật khẩu'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: SỔ ĐỊA CHỈ */}
          {subTab === 'addresses' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <h2 className="text-base font-extrabold text-slate-900 pb-3 border-b border-slate-100">
                Sổ Địa Chỉ Nhận Hàng ({addresses.length})
              </h2>

              <form onSubmit={handleAddAddress} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <p className="font-bold text-slate-800">+ Thêm địa chỉ nhận hàng mới</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    placeholder="Nhãn (Nhà riêng / Công ty) *"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.receiverName}
                    onChange={(e) => setAddrForm({ ...addrForm, receiverName: e.target.value })}
                    placeholder="Tên người nhận *"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.receiverPhone}
                    onChange={(e) => setAddrForm({ ...addrForm, receiverPhone: e.target.value })}
                    placeholder="Số điện thoại *"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={addrForm.shippingAddress}
                  onChange={(e) => setAddrForm({ ...addrForm, shippingAddress: e.target.value })}
                  placeholder="Địa chỉ chi tiết (Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành) *"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center space-x-2 text-slate-700 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                      className="rounded"
                    />
                    <span>Đặt làm địa chỉ mặc định</span>
                  </label>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                    Lưu địa chỉ
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {addresses.length === 0 ? (
                  <p className="text-slate-500 py-4">Chưa có địa chỉ nào được lưu.</p>
                ) : (
                  addresses.map((addr) => (
                    <div key={addr.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center space-x-0.5">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Mặc định</span>
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-slate-700">{addr.receiverName} • {addr.receiverPhone}</p>
                        <p className="text-[11px] text-slate-500 break-words">{addr.shippingAddress}</p>
                      </div>
                      <div className="flex flex-col items-end space-y-1.5 shrink-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddr(addr.id)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-[11px] hover:bg-indigo-50">
                            Đặt mặc định
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddr(addr.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          title="Xóa địa chỉ">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LỊCH SỬ GIAO DỊCH */}
          {subTab === 'transactions' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 pb-3 border-b border-slate-100">
                Lịch Sử Giao Dịch Thanh Toán
              </h2>
              {loadingTx ? (
                <p className="text-center py-8 text-slate-500">Đang tải giao dịch...</p>
              ) : transactions.length === 0 ? (
                <p className="text-center py-8 text-slate-500">Bạn chưa có giao dịch thanh toán trực tuyến nào.</p>
              ) : (
                <div className="space-y-2.5">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">{tx.transactionCode}</p>
                        <p className="text-[11px] text-slate-500">
                          {tx.provider} • {tx.orderType} #{tx.orderId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-emerald-700">{formatVND(tx.amount)}</p>
                        <p className="text-[10px] font-bold text-amber-600">+{tx.pointsEarned || 0} điểm</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
