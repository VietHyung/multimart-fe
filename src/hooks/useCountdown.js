import { useState, useEffect } from 'react';

/**
 * =========================================================================
 * BÀI HỌC REACT: CUSTOM HOOK (useCountdown)
 * =========================================================================
 * Custom Hook là một hàm JavaScript có tên bắt đầu bằng "use", cho phép chúng ta
 * đóng gói và tái sử dụng logic chứa các React Hook (useState, useEffect).
 *
 * @param {number} initialSeconds - Số giây ban đầu cần đếm ngược
 * @param {function} onExpire - Callback hàm chạy khi đồng hồ đếm về 0
 */
export const useCountdown = (initialSeconds = 0, onExpire) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);

  // Khi initialSeconds từ props thay đổi, cập nhật lại timeLeft
  useEffect(() => {
    setTimeLeft(initialSeconds);
  }, [initialSeconds]);

  // Thiết lập vòng lặp đếm lùi 1 giây 1 lần
  useEffect(() => {
    if (timeLeft <= 0) {
      if (onExpire) onExpire();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // CLEANUP FUNCTION: Bắt buộc dọn dẹp interval khi Component bị unmount
    // để tránh rò rỉ bộ nhớ (Memory Leak)
    return () => clearInterval(timerId);
  }, [timeLeft, onExpire]);

  // Định dạng giờ, phút, giây dạng 2 chữ số (VD: 05, 09)
  const hours = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  const isExpired = timeLeft <= 0;

  return {
    hours,
    minutes,
    seconds,
    isExpired,
    totalSeconds: timeLeft,
  };
};
