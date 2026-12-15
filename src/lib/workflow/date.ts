// แปลงวันที่เป็นแบบ พ.ศ. ตามที่ใบส่งซ่อมกระดาษใช้

export function formatThaiDate(iso: string | null): string {
  if (!iso) return "-";
  const date = new Date(iso);
  const day = date.getDate();
  const month = date.toLocaleDateString("th-TH", { month: "long" });
  const year = date.getFullYear() + 543;
  return `${day} ${month} ${year}`;
}

export function formatThaiDateTime(iso: string | null): string {
  if (!iso) return "-";
  const date = new Date(iso);
  const timePart = date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  return `${formatThaiDate(iso)} เวลา ${timePart}`;
}

export function formatThaiTime(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
}

// วันที่แบบเต็ม พร้อมชื่อวัน เช่น "วันอังคารที่ 15 ธันวาคม 2569" — ใช้โชว์ "วันนี้" บนการ์ดต้อนรับ
export function formatThaiFullDate(date: Date): string {
  return date.toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function greetingForHour(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 11) return "สวัสดีตอนเช้า";
  if (hour < 16) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}
