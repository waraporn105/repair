import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/**
 * ใช้ service role key — ข้าม RLS ทั้งหมด ห้าม import เข้าไฟล์ที่ run ฝั่ง client เด็ดขาด
 * ใช้เฉพาะงาน admin เช่น สร้างผู้ใช้/ตั้งรหัสผ่านเริ่มต้น/รีเซ็ตรหัสผ่าน
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
