import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // แอปนี้เป็นระบบหลังบ้านที่ข้อมูลผูกกับผู้ใช้ที่ login แทบทุกหน้า
  // ปิด cache components/PPR เพื่อให้ทุกหน้า render แบบ dynamic ตรงไปตรงมา
  // ปิด dev indicator (ไอคอน N มุมซ้ายล่าง) เพราะมันทับชื่อผู้ใช้/ปุ่มออกจากระบบในไซด์บาร์
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
