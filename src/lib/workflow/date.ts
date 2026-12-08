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
