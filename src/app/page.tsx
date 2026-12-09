import Link from "next/link";

export default function LandingPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        padding: "16px",
        textAlign: "center",
        gap: 28,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div className="brand-mark" style={{ width: 56, height: 56, fontSize: 20, borderRadius: 14 }}>
          อต
        </div>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>ระบบแจ้งซ่อม IT</h1>
          <p style={{ color: "var(--text-muted)", marginTop: 4 }}>โรงพยาบาลอุตรดิตถ์ · งานซ่อมบำรุง</p>
        </div>
      </div>

      <p style={{ color: "var(--text-muted)", maxWidth: 420, fontSize: 14.5 }}>
        แจ้งซ่อมอุปกรณ์ ติดตามสถานะงาน และจัดการคำขอซ่อมบำรุงทั้งหมดได้ในที่เดียว
      </p>

      <Link href="/login" className="btn btn-primary" style={{ minWidth: 180 }}>
        เข้าสู่ระบบ
      </Link>
    </div>
  );
}
