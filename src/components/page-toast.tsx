"use client";

import { useEffect, useState } from "react";

// ผู้เรียกต้องใส่ key={tk} (เลขสุ่มจาก ?tk=) ตอน render ด้วย
// เพื่อให้ component นี้ถูก mount ใหม่ทุกครั้งที่มี toast ใหม่ แม้ข้อความจะซ้ำของเดิมก็ตาม
export function PageToast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // ลบ ?toast=&tk= ออกจาก URL ทันที ไม่ให้ขึ้นซ้ำตอนกด refresh/ย้อนกลับ
    window.history.replaceState(null, "", window.location.pathname);
    const hideTimer = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(hideTimer);
  }, []);

  if (!visible) return null;

  return (
    <div role="status" className="toast">
      {message}
    </div>
  );
}
