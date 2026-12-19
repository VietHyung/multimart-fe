import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { FlashSaleBanner } from './components/FlashSaleBanner';
import { FlashSaleCard } from './components/FlashSaleCard';
import { ProductCard } from './components/ProductCard';
import { OrderProgressModal } from './components/OrderProgressModal';
import { AuthModal } from './components/AuthModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentPage } from './pages/PaymentPage';
import { AccountPage } from './pages/AccountPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { useAuth } from './context/AuthContext';
import {
  flashSaleApi, productApi, orderApi, categoryApi, cartApi,
  regularOrderApi, paymentApi, addressApi, voucherApi
} from './services/api';
import { Zap, ShoppingBag, CheckCircle, AlertCircle, AlertTriangle, Info, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';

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
  const { isLoggedIn, refreshProfile } = useAuth();

  // Navigation Tab
  const [currentTab, setCurrentTab] = useState('home');

  // Flash Sale State
  const [activeEvent, setActiveEvent] = useState(null);
  const [flashSaleLoading, setFlashSaleLoading] = useState(false);

  // Catalog Products & Categories State
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productPage, setProductPage] = useState(0);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productTotalElements, setProductTotalElements] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');

  // Cart & Regular Orders State
  const [cart, setCart] = useState({ totalItems: 0, totalAmount: 0, items: [] });
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [regularOrders, setRegularOrders] = useState([]);
  const [regularOrdersLoading, setRegularOrdersLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [activeVouchers, setActiveVouchers] = useState([]);
  const [detailProduct, setDetailProduct] = useState(null);

  // Flash Sale Orders State
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // Modals & Detail Page Selection State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState('login');
  const [paymentModalTarget, setPaymentModalTarget] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedFlashSaleOrder, setSelectedFlashSaleOrder] = useState(null);
  const [orderSuccessInfo, setOrderSuccessInfo] = useState(null);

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

  // 2. Fetch Categories & Regular Products (lọc danh mục, tìm kiếm, sắp xếp & phân trang)
  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryApi.getAll();
      if (res.data) setCategories(res.data);
    } catch (err) {
      console.error('Lỗi khi tải danh mục:', err);
    }
  }, []);

  const fetchProducts = useCallback(async (page = productPage, search = searchQuery, sort = sortOption, catId = selectedCategoryId) => {
    setProductsLoading(true);
    try {
      const [sortBy, direction] = (sort || 'createdAt:desc').split(':');
      const res = await productApi.getProducts({
        categoryId: catId,
        page,
        size: 8,
        search,
        sortBy,
        direction,
      });
      if (res.data) {
        setProducts(res.data.content || []);
        setProductPage(res.data.pageNumber ?? page);
        setProductTotalPages(Math.max(1, res.data.totalPages ?? 1));
        setProductTotalElements(res.data.totalElements ?? 0);
      }
    } catch (err) {
      console.error('Lỗi khi tải sản phẩm:', err);
    } finally {
      setProductsLoading(false);
    }
  }, [productPage, searchQuery, sortOption, selectedCategoryId]);

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await cartApi.getCart();
      if (res.data) setCart(res.data);
    } catch (err) {
      console.error('Lỗi khi tải giỏ hàng:', err);
    }
  }, [isLoggedIn]);

  const fetchRegularOrders = useCallback(async () => {
    if (!isLoggedIn) return;
    setRegularOrdersLoading(true);
    try {
      const res = await regularOrderApi.getMyOrders(0, 20);
      if (res.data?.content) setRegularOrders(res.data.content);
    } catch (err) {
      console.error('Lỗi khi tải đơn hàng thường:', err);
    } finally {
      setRegularOrdersLoading(false);
    }
  }, [isLoggedIn]);

  // 3. Fetch My Flash Sale Orders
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

  const fetchAddresses = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await addressApi.getAll();
      setAddresses(res.data || []);
    } catch (err) {
      console.error('Lỗi khi tải sổ địa chỉ:', err);
    }
  }, [isLoggedIn]);

  const fetchVouchers = useCallback(async () => {
    try {
      const res = await voucherApi.getActive();
      setActiveVouchers(res.data || []);
    } catch (err) {
      console.error('Lỗi khi tải mã giảm giá:', err);
    }
  }, []);

  // Load Flash Sale, Categories & Vouchers khi mount lần đầu
  useEffect(() => {
    fetchActiveFlashSale();
    fetchCategories();
    fetchVouchers();
  }, [fetchActiveFlashSale, fetchCategories, fetchVouchers]);

  // Load sản phẩm khi trang, danh mục, từ khóa tìm kiếm hoặc sắp xếp thay đổi
  useEffect(() => {
    fetchProducts(productPage, searchQuery, sortOption, selectedCategoryId);
  }, [fetchProducts, productPage, searchQuery, sortOption, selectedCategoryId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setProductPage(0);
    setSearchQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setProductPage(0);
    setSearchQuery('');
  };

  // Tự động load giỏ hàng, địa chỉ & đơn hàng khi trạng thái đăng nhập thay đổi
  useEffect(() => {
    if (isLoggedIn) {
      fetchCart();
      fetchRegularOrders();
      fetchMyOrders();
      fetchAddresses();
    } else {
      setCart({ totalItems: 0, totalAmount: 0, items: [] });
      setRegularOrders([]);
      setMyOrders([]);
      setAddresses([]);
    }
  }, [isLoggedIn, fetchCart, fetchRegularOrders, fetchMyOrders, fetchAddresses]);

  // Thao tác Giỏ hàng & Đặt hàng thường (Multi-Shipment)
  const handleAddToCart = async (product, qty = 1) => {
    if (!isLoggedIn) {
      addToast('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng', 'warning');
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await cartApi.addItem(product.id, qty);
      if (res.data) setCart(res.data);
      addToast(`Đã thêm ${qty} "${product.name}" vào giỏ hàng`, 'success');
    } catch (err) {
      addToast(err.message || 'Không thể thêm vào giỏ hàng', 'error');
    }
  };

  const handleBuyNow = (product, qty = 1) => {
    if (!isLoggedIn) {
      addToast('Vui lòng đăng nhập để mua sản phẩm', 'warning');
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }
    setBuyNowItem({ ...product, buyQuantity: qty });
    setCurrentTab('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCartQty = async (productId, quantity) => {
    try {
      const res = await cartApi.updateItem(productId, quantity);
      if (res.data) setCart(res.data);
    } catch (err) {
      addToast(err.message || 'Cập nhật giỏ hàng thất bại', 'error');
    }
  };

  const handleRemoveCartItem = async (productId) => {
    try {
      const res = await cartApi.removeItem(productId);
      if (res.data) setCart(res.data);
    } catch (err) {
      addToast(err.message || 'Không thể xóa sản phẩm khỏi giỏ', 'error');
    }
  };

  const handleClearCart = async () => {
    try {
      await cartApi.clearCart();
      setCart({ totalItems: 0, totalAmount: 0, items: [] });
      addToast('Đã xóa toàn bộ giỏ hàng', 'info');
    } catch (err) {
      addToast(err.message || 'Không thể xóa giỏ hàng', 'error');
    }
  };

  const handleSubmitRegularOrder = async (payload) => {
    setOrderSubmitting(true);
    try {
      const res = await regularOrderApi.createOrder(payload);
      const order = res.data;
      addToast(`Đặt đơn ${order?.orderCode || ''} thành công!`, 'success');
      setBuyNowItem(null);
      fetchCart();
      fetchProducts(productPage, searchQuery, sortOption, selectedCategoryId);
      fetchRegularOrders();
      fetchVouchers();
      refreshProfile();
      if (order && (order.paymentMethod === 'VNPAY' || order.paymentMethod === 'MOMO')) {
        setPaymentModalTarget({
          orderType: 'REGULAR',
          orderId: order.id,
          orderCode: order.orderCode,
          amount: order.totalAmount,
          defaultProvider: order.paymentMethod,
        });
        setCurrentTab('payment');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setOrderSuccessInfo({
          mode: 'COD',
          orderType: 'REGULAR',
          orderId: order?.id,
          orderCode: order?.orderCode || `#${order?.id}`,
          amount: order?.totalAmount || 0,
          paymentMethod: order?.paymentMethod || 'COD',
          shipmentCount: (order?.shipments || []).length || 1,
          pointsEarned: 0,
        });
        setCurrentTab('order-success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      addToast(err.message || 'Đặt hàng thất bại', 'error');
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleCancelRegularOrder = async (orderId) => {
    try {
      await regularOrderApi.cancelOrder(orderId);
      addToast('Đã hủy đơn hàng và hoàn trả tồn kho', 'info');
      fetchRegularOrders();
      fetchProducts(productPage, searchQuery, sortOption, selectedCategoryId);
      fetchVouchers();
      refreshProfile();
    } catch (err) {
      addToast(err.message || 'Không thể hủy đơn hàng', 'error');
    }
  };

  const handleCancelShipment = async (orderId, shipmentId) => {
    try {
      await regularOrderApi.cancelShipment(orderId, shipmentId);
      addToast('Đã hủy kiện hàng và hoàn kho phần tương ứng', 'info');
      fetchRegularOrders();
      fetchProducts(productPage, searchQuery, sortOption, selectedCategoryId);
    } catch (err) {
      addToast(err.message || 'Không thể hủy kiện hàng', 'error');
    }
  };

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

  // Thanh toán đơn hàng Flash Sale: mở trang thanh toán QR
  const handlePayOrder = async (orderId) => {
    const targetFs = myOrders.find((o) => (o.orderId || o.id) == orderId) || createdOrder;
    setProgressModalOpen(false);
    setPaymentModalTarget({
      orderType: 'FLASH_SALE',
      orderId,
      orderCode: `FS-${orderId}`,
      amount: targetFs?.totalPrice || 0,
      defaultProvider: 'VNPAY',
    });
    setCurrentTab('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Xác nhận thanh toán giả lập VNPay / MoMo
  const handleConfirmMockPayment = async (orderType, orderId, provider) => {
    setIsPaying(true);
    const prevTarget = paymentModalTarget;
    try {
      const res = await paymentApi.checkout({ orderType, orderId, provider });
      const earned = res.data?.pointsEarned || 0;
      addToast(`Thanh toán thành công (${res.data?.transactionCode})! +${earned} điểm thưởng`, 'success');
      setPaymentModalTarget(null);
      setProgressModalOpen(false);
      fetchMyOrders();
      fetchRegularOrders();
      refreshProfile();
      const matchedFs = orderType === 'FLASH_SALE'
        ? (myOrders.find((o) => (o.orderId || o.id) == orderId) || createdOrder)
        : null;
      setOrderSuccessInfo({
        mode: 'PAID',
        orderType,
        orderId,
        orderCode: prevTarget?.orderCode || (orderType === 'FLASH_SALE' ? `FS-${orderId}` : `#${orderId}`),
        amount: res.data?.amount ?? prevTarget?.amount ?? 0,
        paymentMethod: provider,
        transactionCode: res.data?.transactionCode || '',
        pointsEarned: earned,
        flashSaleOrder: matchedFs,
      });
      setCurrentTab('order-success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      addToast(err.message || 'Thanh toán thất bại', 'error');
    } finally {
      setIsPaying(false);
    }
  };

  const pendingCount =
    myOrders.filter((o) => o.status === 'PENDING').length +
    regularOrders.filter((o) => o.status === 'PENDING').length;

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
        openMyOrdersModal={() => {
          fetchMyOrders();
          fetchRegularOrders();
          setCurrentTab('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        openCartDrawer={() => {
          setBuyNowItem(null);
          setCurrentTab('cart');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        openProfileModal={() => {
          setCurrentTab('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cart?.totalItems || 0}
        pendingOrderCount={pendingCount}
      />

      {/* 2. Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        
        {/* Dedicated Cart Page */}
        {currentTab === 'cart' && (
          <CartPage
            cart={cart}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onProceedToCheckout={() => {
              setBuyNowItem(null);
              setCurrentTab('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToShopping={() => setCurrentTab('home')}
          />
        )}

        {/* Dedicated Checkout Page (Address Selection, Multi-Shipment, Payment Method, Voucher & Points) */}
        {currentTab === 'checkout' && (
          <CheckoutPage
            cart={cart}
            buyNowItem={buyNowItem}
            addresses={addresses}
            activeVouchers={activeVouchers}
            onAddressesChanged={fetchAddresses}
            onSubmitOrder={handleSubmitRegularOrder}
            submitting={orderSubmitting}
            onBackToCart={() => {
              setBuyNowItem(null);
              setCurrentTab('cart');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToShopping={() => {
              setBuyNowItem(null);
              setCurrentTab('home');
            }}
            onSuccess={(msg) => addToast(msg, 'success')}
            onError={(msg) => addToast(msg, 'error')}
          />
        )}

        {/* Dedicated QR Payment Page */}
        {currentTab === 'payment' && (
          <PaymentPage
            target={paymentModalTarget}
            onConfirmPay={handleConfirmMockPayment}
            onReconciledSuccess={(statusData, provider) => {
              const prevTarget = paymentModalTarget;
              const earned = statusData?.pointsEarned || 0;
              addToast(`Đã đối soát thanh toán thành công (${statusData?.transactionCode || ''})! +${earned} điểm thưởng`, 'success');
              setPaymentModalTarget(null);
              setProgressModalOpen(false);
              fetchMyOrders();
              fetchRegularOrders();
              refreshProfile();
              const matchedFs = prevTarget?.orderType === 'FLASH_SALE'
                ? (myOrders.find((o) => (o.orderId || o.id) == prevTarget?.orderId) || createdOrder)
                : null;
              setOrderSuccessInfo({
                mode: 'PAID',
                orderType: prevTarget?.orderType || 'REGULAR',
                orderId: prevTarget?.orderId,
                orderCode: statusData?.orderCode || prevTarget?.orderCode,
                amount: statusData?.amount ?? prevTarget?.amount ?? 0,
                paymentMethod: provider,
                transactionCode: statusData?.transactionCode || '',
                pointsEarned: earned,
                flashSaleOrder: matchedFs,
              });
              setCurrentTab('order-success');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPayLater={() => {
              setPaymentModalTarget(null);
              setCurrentTab('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onError={(msg) => addToast(msg, 'error')}
            onSuccess={(msg) => addToast(msg, 'info')}
            isPaying={isPaying}
          />
        )}

        {/* Dedicated Payment / Order Success Page */}
        {currentTab === 'order-success' && (
          <OrderSuccessPage
            info={orderSuccessInfo}
            onViewOrderDetail={() => {
              if (orderSuccessInfo?.orderType === 'REGULAR' && orderSuccessInfo?.orderId) {
                setSelectedFlashSaleOrder(null);
                setSelectedOrderId(orderSuccessInfo.orderId);
                setCurrentTab('order-detail');
              } else if (orderSuccessInfo?.flashSaleOrder) {
                setSelectedOrderId(null);
                setSelectedFlashSaleOrder(orderSuccessInfo.flashSaleOrder);
                setCurrentTab('order-detail');
              } else {
                fetchMyOrders();
                fetchRegularOrders();
                setCurrentTab('orders');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToHome={() => {
              setOrderSuccessInfo(null);
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* Dedicated Account Management Page */}
        {currentTab === 'account' && (
          <AccountPage
            onAddressesChanged={fetchAddresses}
            onGoToOrders={() => {
              fetchMyOrders();
              fetchRegularOrders();
              setCurrentTab('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToShopping={() => setCurrentTab('home')}
            onSuccess={(msg) => addToast(msg, 'success')}
            onError={(msg) => addToast(msg, 'error')}
          />
        )}

        {/* Dedicated Order History Page */}
        {currentTab === 'orders' && (
          <OrdersPage
            orders={myOrders}
            regularOrders={regularOrders}
            loading={myOrdersLoading}
            regularLoading={regularOrdersLoading}
            onSelectRegularOrder={(orderId) => {
              setSelectedFlashSaleOrder(null);
              setSelectedOrderId(orderId);
              setCurrentTab('order-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectFlashSaleOrder={(fsOrder) => {
              setSelectedOrderId(null);
              setSelectedFlashSaleOrder(fsOrder);
              setCurrentTab('order-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPayOrder={handlePayOrder}
            onPayRegularOrder={(order) => {
              setPaymentModalTarget({
                orderType: 'REGULAR',
                orderId: order.id,
                orderCode: order.orderCode,
                amount: order.totalAmount,
                defaultProvider: order.paymentMethod,
              });
              setCurrentTab('payment');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCancelRegularOrder={handleCancelRegularOrder}
            isPaying={isPaying}
            onRefresh={() => {
              fetchMyOrders();
              fetchRegularOrders();
            }}
            onGoToFlashSale={() => setCurrentTab('flashsale')}
            onBackToShopping={() => setCurrentTab('home')}
          />
        )}

        {/* Dedicated Order Detail Page */}
        {currentTab === 'order-detail' && (
          <OrderDetailPage
            orderId={selectedOrderId}
            flashSaleOrder={selectedFlashSaleOrder}
            onBackToOrders={() => {
              fetchMyOrders();
              fetchRegularOrders();
              setCurrentTab('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPayRegularOrder={(order) => {
              setPaymentModalTarget({
                orderType: 'REGULAR',
                orderId: order.id,
                orderCode: order.orderCode,
                amount: order.totalAmount,
                defaultProvider: order.paymentMethod,
              });
              setCurrentTab('payment');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPayFlashSaleOrder={handlePayOrder}
            onCancelRegularOrder={handleCancelRegularOrder}
            onCancelShipment={handleCancelShipment}
            onError={(msg) => addToast(msg, 'error')}
          />
        )}

        {/* Flash Sale Hero Banner */}
        {(currentTab === 'home' || currentTab === 'flashsale') && (
          <FlashSaleBanner
            activeEvent={activeEvent}
            onExpire={fetchActiveFlashSale}
          />
        )}

        {/* Flash Sale Products Section */}
        {(currentTab === 'home' || currentTab === 'flashsale') && activeEvent && activeEvent.products && activeEvent.products.length > 0 && (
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
        {(currentTab === 'home' || currentTab === 'products') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Danh Mục Sản Phẩm Toàn Sàn
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {productTotalElements} sản phẩm
              </span>
            </div>
          </div>

          {/* Thanh tìm kiếm và sắp xếp */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm theo tên..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {(searchInput || searchQuery) && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    title="Xóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shrink-0">
                Tìm kiếm
              </button>
            </form>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Sắp xếp:</span>
              <select
                value={sortOption}
                onChange={(e) => {
                  setProductPage(0);
                  setSortOption(e.target.value);
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="createdAt:desc">Mới nhất</option>
                <option value="originalPrice:asc">Giá: Thấp đến Cao</option>
                <option value="originalPrice:desc">Giá: Cao đến Thấp</option>
                <option value="name:asc">Tên: A - Z</option>
              </select>
            </div>
          </div>

          {/* Bộ lọc Danh mục (Category Chips) */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setProductPage(0);
                  setSelectedCategoryId(null);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  selectedCategoryId === null
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}>
                Tất cả danh mục
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setProductPage(0);
                    setSelectedCategoryId(cat.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    selectedCategoryId === cat.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}>
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {productsLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-slate-500">Đang tải danh sách sản phẩm...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
              <p className="text-sm font-semibold text-slate-600">
                {searchQuery ? `Không tìm thấy sản phẩm nào khớp "${searchQuery}"` : 'Chưa có sản phẩm nào trong hệ thống'}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="text-xs font-bold text-indigo-600 hover:underline">
                  Hiển thị lại tất cả sản phẩm
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onViewDetail={(prod) => setDetailProduct(prod)}
                  />
                ))}
              </div>

              {/* Thanh phân trang */}
              {productTotalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 pt-4">
                  <button
                    type="button"
                    disabled={productPage <= 0}
                    onClick={() => setProductPage((prev) => Math.max(0, prev - 1))}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1">
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Trước</span>
                  </button>

                  {Array.from({ length: productTotalPages }, (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setProductPage(idx)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors ${
                        productPage === idx
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}>
                      {idx + 1}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={productPage >= productTotalPages - 1}
                    onClick={() => setProductPage((prev) => Math.min(productTotalPages - 1, prev + 1))}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1">
                    <span>Sau</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
        )}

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
        onOpenMyOrders={() => {
          setProgressModalOpen(false);
          fetchMyOrders();
          fetchRegularOrders();
          setCurrentTab('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ProductDetailModal
        isOpen={!!detailProduct}
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onSuccess={(msg) => addToast(msg, 'success')}
        onError={(msg) => addToast(msg, 'error')}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authInitialTab}
        onSuccess={(msg) => addToast(msg, 'success')}
        onError={(msg) => addToast(msg, 'error')}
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
