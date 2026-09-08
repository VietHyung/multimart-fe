import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { FlashSaleBanner } from './components/FlashSaleBanner';
import { FlashSaleCard } from './components/FlashSaleCard';
import { ProductCard } from './components/ProductCard';
import { OrderProgressModal } from './components/OrderProgressModal';
import { MyOrdersModal } from './components/MyOrdersModal';
import { AuthModal } from './components/AuthModal';
import { AdminModal } from './components/AdminModal';
import { useAuth } from './context/AuthContext';
import { flashSaleApi, productApi, orderApi } from './services/api';
import { Zap, ShoppingBag, CheckCircle, AlertCircle, AlertTriangle, Info, PlusCircle } from 'lucide-react';

/**
 * =========================================================================
 * BÀI HỌC REACT: ROOT COMPONENT (App.jsx) & STATE MANAGEMENT
 * =========================================================================
 * App là Component gốc của ứng dụng:
 * 1. useState: quản lý dữ liệu danh sách sản phẩm, sự kiện Flash Sale, modal.
 * 2. useEffect: tự động fetch dữ liệu từ Spring Boot Backend khi mở trang.
 * 3. useCallback: ghi nhớ (memoize) các hàm gọi API tránh re-render thừa.
 */
export default function App() {
  const { isLoggedIn } = useAuth();

  // Navigation Tab
  const [currentTab, setCurrentTab] = useState('home');

  // Flash Sale State
  const [activeEvent, setActiveEvent] = useState(null);
  const [flashSaleLoading, setFlashSaleLoading] = useState(false);

  // Catalog Products State
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  // Orders State
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // Modals Visibility
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState('login');
  const [myOrdersModalOpen, setMyOrdersModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // Async Ordering & Polling State
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderPipelineStep, setOrderPipelineStep] = useState(1);
  const [activeTrackingId, setActiveTrackingId] = useState('');
  const [pollCount, setPollCount] = useState(0);
  const [createdOrder, setCreatedOrder] = useState(null);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // 1. Fetch Active Flash Sale Event
  const fetchActiveFlashSale = useCallback(async () => {
    setFlashSaleLoading(true);
    try {
      const res = await flashSaleApi.getActiveEvents();
      if (res.data && res.data.length > 0) {
        const event = res.data[0];
        if (!event.products || event.products.length === 0) {
          try {
            const detailRes = await flashSaleApi.getEventDetails(event.id);
            setActiveEvent(detailRes.data || event);
          } catch (e) {
            setActiveEvent(event);
          }
        } else {
          setActiveEvent(event);
        }
      } else {
        setActiveEvent(null);
      }
    } catch (err) {
      console.error('Lỗi khi tải Flash Sale:', err);
    } finally {
      setFlashSaleLoading(false);
    }
  }, []);

  // 2. Fetch Regular Products
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await productApi.getProducts(0, 12);
      if (res.data?.content) {
        setProducts(res.data.content);
      }
    } catch (err) {
      console.error('Lỗi khi tải sản phẩm:', err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // 3. Fetch My Orders
  const fetchMyOrders = useCallback(async () => {
    if (!isLoggedIn) return;
    setMyOrdersLoading(true);
    try {
      const res = await orderApi.getMyOrders(0, 30);
      if (res.data?.content) {
        setMyOrders(res.data.content);
      }
    } catch (err) {
      console.error('Lỗi khi tải đơn hàng:', err);
    } finally {
      setMyOrdersLoading(false);
    }
  }, [isLoggedIn]);

  // Load data khi component App được mount lần đầu
  useEffect(() => {
    fetchActiveFlashSale();
    fetchProducts();
  }, [fetchActiveFlashSale, fetchProducts]);

  // Tự động load đơn hàng khi trạng thái đăng nhập thay đổi
  useEffect(() => {
    if (isLoggedIn) {
      fetchMyOrders();
    } else {
      setMyOrders([]);
    }
  }, [isLoggedIn, fetchMyOrders]);

  // Đặt mua Flash Sale Bất đồng bộ (Redis Lua + RabbitMQ)
  const handleInitiateOrder = async (item) => {
    if (!isLoggedIn) {
      addToast('Vui lòng đăng nhập để tham gia săn sale', 'warning');
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }

    setIsOrdering(true);
    setProgressModalOpen(true);
    setOrderPipelineStep(1); // Step 1: Submitting to Redis Lua Script
    setActiveTrackingId('');
    setPollCount(0);
    setCreatedOrder(null);

    try {
      const payload = {
        eventId: activeEvent.id,
        productId: item.productId,
        quantity: 1,
      };

      const res = await orderApi.placeOrderAsync(payload);
      const trackingId = res.data?.orderTrackingId;

      if (trackingId) {
        setActiveTrackingId(trackingId);
        setOrderPipelineStep(2); // Step 2: In RabbitMQ Queue

        // Bắt đầu vòng lặp Polling
        let currentPoll = 0;
        const intervalId = setInterval(async () => {
          currentPoll++;
          setPollCount(currentPoll);

          try {
            const trackRes = await orderApi.getTrackingStatus(trackingId);
            const trackingStatus = trackRes.data?.trackingStatus || trackRes.data?.status || '';
            const orderId = trackRes.data?.orderId || (trackingStatus.startsWith('SUCCESS:') ? trackingStatus.split(':')[1] : null);

            if (trackingStatus === 'SUCCESS' || trackingStatus.startsWith('SUCCESS:')) {
              clearInterval(intervalId);
              setOrderPipelineStep(3); // Step 3: Complete
              setCreatedOrder({
                id: orderId,
                productName: item.productName,
                quantity: 1,
                totalPrice: item.flashPrice,
                trackingId,
              });
              addToast('🎉 Đặt hàng Flash Sale thành công! Giữ chỗ trong 15 phút', 'success');
              setIsOrdering(false);
              fetchActiveFlashSale();
              fetchMyOrders();
            } else if (trackingStatus === 'FAILED') {
              clearInterval(intervalId);
              addToast('Đơn hàng không thể hoàn tất do sự cố kho', 'error');
              setProgressModalOpen(false);
              setIsOrdering(false);
            } else if (currentPoll > 20) {
              clearInterval(intervalId);
              setOrderPipelineStep(3);
              setIsOrdering(false);
              addToast('Đơn hàng đang tiếp tục được xử lý ngầm trong hàng đợi', 'info');
            }
          } catch (e) {
            console.error('Lỗi khi polling:', e);
          }
        }, 600);
      }
    } catch (err) {
      addToast(err.message || 'Không thể gửi yêu cầu đặt hàng', 'error');
      setProgressModalOpen(false);
      setIsOrdering(false);
    }
  };

  // Thanh toán đơn hàng (/pay)
  const handlePayOrder = async (orderId) => {
    setIsPaying(true);
    try {
      await orderApi.payOrder(orderId);
      addToast('Thanh toán đơn hàng thành công! Đơn đã chuyển sang CONFIRMED', 'success');
      fetchMyOrders();
      if (createdOrder && createdOrder.id == orderId) {
        setProgressModalOpen(false);
      }
    } catch (err) {
      addToast(err.message || 'Thanh toán thất bại', 'error');
    } finally {
      setIsPaying(false);
    }
  };

  const pendingCount = myOrders.filter((o) => o.status === 'PENDING').length;

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* 1. Header Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        openAuthModal={(tab) => {
          setAuthInitialTab(tab);
          setAuthModalOpen(true);
        }}
        openMyOrdersModal={() => setMyOrdersModalOpen(true)}
        openAdminModal={() => setAdminModalOpen(true)}
        pendingOrderCount={pendingCount}
      />

      {/* 2. Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        
        {/* Flash Sale Hero Banner */}
        <FlashSaleBanner
          activeEvent={activeEvent}
          onOpenAdminModal={() => setAdminModalOpen(true)}
          onExpire={fetchActiveFlashSale}
        />

        {/* Flash Sale Products Section */}
        {activeEvent && activeEvent.products && activeEvent.products.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-flash-red fill-flash-red" />
                <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">
                  Sản Phẩm Đang Flash Sale
                </h2>
              </div>
              <span className="text-xs text-slate-500">Giới hạn mua số lượng ưu đãi theo người dùng</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {activeEvent.products.map((item) => (
                <FlashSaleCard
                  key={item.id}
                  item={item}
                  onOrder={handleInitiateOrder}
                  isOrdering={isOrdering}
                />
              ))}
            </div>
          </section>
        )}

        {/* Regular Products Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Danh Mục Sản Phẩm Toàn Sàn
              </h2>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setAdminModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center space-x-1.5 transition-all border border-indigo-200 shadow-xs active:scale-98">
                <PlusCircle className="w-4 h-4 text-indigo-600" />
                <span>➕ Thêm Sản Phẩm Mới</span>
              </button>
              <span className="text-xs text-slate-500 hidden sm:inline">Tất cả sản phẩm thông thường</span>
            </div>
          </div>

          {productsLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-slate-500">Đang tải danh sách sản phẩm...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="text-sm font-semibold text-slate-600">Chưa có sản phẩm nào trong hệ thống</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* 3. Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-700">MultiMart E-Commerce Platform • React 18 + Spring Boot 3</p>
          <p>PostgreSQL + Redis Cache Lua Script + RabbitMQ Decoupled Processing + 15m Timeout Rollback</p>
          <p className="text-slate-400">© 2026 MultiMart. Virtual Team: Mary (BA), Winston (Architect), Amelia (Dev), Bob (QA).</p>
        </div>
      </footer>

      {/* 4. Modals */}
      <OrderProgressModal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        orderPipelineStep={orderPipelineStep}
        activeTrackingId={activeTrackingId}
        pollCount={pollCount}
        createdOrder={createdOrder}
        onPayOrder={handlePayOrder}
        isPaying={isPaying}
        onOpenMyOrders={() => setMyOrdersModalOpen(true)}
      />

      <MyOrdersModal
        isOpen={myOrdersModalOpen}
        onClose={() => setMyOrdersModalOpen(false)}
        orders={myOrders}
        loading={myOrdersLoading}
        onPayOrder={handlePayOrder}
        isPaying={isPaying}
        onRefresh={fetchMyOrders}
        onGoToFlashSale={() => setCurrentTab('flashsale')}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authInitialTab}
        onSuccess={(msg) => addToast(msg, 'success')}
        onError={(msg) => addToast(msg, 'error')}
      />

      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        activeEventId={activeEvent?.id || 1}
        onSuccess={(msg) => addToast(msg, 'success')}
        onError={(msg) => addToast(msg, 'error')}
        onWarmUpSuccess={fetchActiveFlashSale}
        onProductCreated={(newProduct) => {
          setProducts((prev) => [newProduct, ...prev]);
        }}
      />

      {/* 5. Floating Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-xs font-semibold pointer-events-auto transition-all transform ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white'
                : toast.type === 'error'
                ? 'bg-red-600 text-white'
                : toast.type === 'warning'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-800 text-white'
            }`}>
            {toast.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 shrink-0" />}
            <span className="flex-1">{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}
