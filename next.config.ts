import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // แอปนี้เป็นระบบหลังบ้านที่ข้อมูลผูกกับผู้ใช้ที่ login แทบทุกหน้า
  // ปิด cache components/PPR เพื่อให้ทุกหน้า render แบบ dynamic ตรงไปตรงมา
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
