import React from 'react';
import { Zap, Clock, CalendarX } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';

/**
 * =========================================================================
 * BÀI HỌC REACT: SỬ DỤNG CUSTOM HOOK (useCountdown) TRONG COMPONENT
 * =========================================================================
 * Component FlashSaleBanner sử dụng useCountdown để nhận lại các giá trị
 * { hours, minutes, seconds } và tự động cập nhật lại giao diện mỗi khi giây đếm lùi.
 */
export const FlashSaleBanner = ({ activeEvent, onOpenAdminModal, onExpire }) => {
  const remainingSeconds = activeEvent?.remainingSeconds || 0;
  const { hours, minutes, seconds } = useCountdown(remainingSeconds, onExpire);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-red-950 to-slate-900 text-white shadow-2xl p-6 sm:p-8 border border-red-900/40">
      {/* Decorative Glow Background */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        
        {/* Title & Description */}
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold backdrop-blur-md">
            <Zap className="w-3.5 h-3.5 fill-red-400 text-red-400" />
            <span>REACT 18 + SPRING BOOT 3 + REDIS + RABBITMQ</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-100 to-orange-400">
            ⚡ ĐẤU TRƯỜNG FLASH SALE
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Hệ thống áp dụng trừ kho nguyên tử trên RAM bằng <span className="text-orange-400 font-semibold">Redis Lua Script</span>, 
            xếp hàng bất đồng bộ với <span className="text-amber-300 font-semibold">RabbitMQ</span> và tự động hủy đơn sau 15 phút.
          </p>
        </div>

        {/* Live Countdown Box */}
        {activeEvent ? (
          <div className="bg-slate-900/80 border border-red-500/30 rounded-2xl p-5 shadow-inner backdrop-blur-md min-w-[280px] text-center space-y-3">
            <div className="flex items-center justify-center space-x-2 text-xs font-bold text-red-400 uppercase tracking-wider">
              <Clock className="w-4 h-4 text-red-400 animate-spin" />
              <span>KẾT THÚC TRONG</span>
            </div>
            
            <div className="flex items-center justify-center space-x-2 font-mono text-2xl sm:text-3xl font-bold">
              <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 shadow">
                {hours}
                <span className="block text-[9px] font-sans text-slate-500 uppercase">Giờ</span>
              </div>
              <span className="text-red-500 font-black animate-pulse">:</span>
              <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 shadow">
                {minutes}
                <span className="block text-[9px] font-sans text-slate-500 uppercase">Phút</span>
              </div>
              <span className="text-red-500 font-black animate-pulse">:</span>
              <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 shadow text-red-400">
                {seconds}
                <span className="block text-[9px] font-sans text-slate-500 uppercase">Giây</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 font-medium">
              Sự kiện: <span className="text-white font-semibold">{activeEvent.name}</span>
            </p>
          </div>
        ) : (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-center min-w-[280px]">
            <CalendarX className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-xs text-slate-400 mb-3">Hiện chưa có sự kiện Flash Sale nào đang mở bán.</p>
            <button 
              onClick={onOpenAdminModal}
              className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow transition-all">
              Mở Công Cụ Tạo Sự Kiện
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
