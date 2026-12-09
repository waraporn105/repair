import { createElement, type ReactElement } from "react";
import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { registerThaiFont } from "@/lib/pdf/fonts";
import { RepairSlipDocument } from "@/lib/pdf/RepairSlipDocument";
import { buildRepairSlipData } from "@/lib/pdf/data";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "ต้องเข้าสู่ระบบก่อน" }, { status: 401 });
  }

  const data = await buildRepairSlipData(id);
  if (!data) {
    return NextResponse.json({ error: "ไม่พบใบงาน" }, { status: 404 });
  }

  registerThaiFont();
  // RepairSlipDocument คือ wrapper component ที่ return <Document> ข้างใน — react-pdf
  // ต้องการ element ที่ประกาศชนิดเป็น DocumentProps ตรง ๆ ตรงนี้จึงต้อง cast
  const element = createElement(RepairSlipDocument, { data }) as unknown as ReactElement<DocumentProps>;
  const buffer = await renderToBuffer(element);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${data.ticket.ticketNo.replace("/", "-")}.pdf"`,
    },
  });
}
