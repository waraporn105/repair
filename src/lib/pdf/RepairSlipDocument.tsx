import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { RepairSlipData, SignatureInfo } from "./data";
import { THAI_FONT_FAMILY } from "./fonts";
import { formatThaiDate, formatThaiDateTime } from "@/lib/workflow/date";

const styles = StyleSheet.create({
  page: {
    fontFamily: THAI_FONT_FAMILY,
    fontSize: 11,
    padding: 36,
    lineHeight: 1.5,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 11,
    textAlign: "center",
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    width: 110,
  },
  value: {
    flex: 1,
  },
  section: {
    marginTop: 10,
    marginBottom: 6,
  },
  checkboxLine: {
    flexDirection: "row",
    marginBottom: 2,
  },
  checkbox: {
    width: 14,
  },
  box: {
    border: "1pt solid #000",
    padding: 8,
    marginTop: 8,
    marginBottom: 8,
  },
  listItem: {
    marginLeft: 14,
    marginBottom: 2,
  },
  signatureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },
  signatureBlock: {
    width: "45%",
    textAlign: "center",
  },
  signatureLine: {
    marginBottom: 2,
  },
  hr: {
    borderBottom: "1pt solid #000",
    marginVertical: 10,
  },
});

function Checkbox({ checked, label }: { checked: boolean; label: string }) {
  return (
    <View style={styles.checkboxLine}>
      <Text style={styles.checkbox}>{checked ? "[x]" : "[ ]"}</Text>
      <Text>{label}</Text>
    </View>
  );
}

function SignatureBlock({ roleLabel, info }: { roleLabel: string; info: SignatureInfo }) {
  return (
    <View style={styles.signatureBlock}>
      <Text style={styles.signatureLine}>ลงชื่อ.....................................</Text>
      <Text style={styles.signatureLine}>({info?.name ?? "-"})</Text>
      <Text style={styles.signatureLine}>
        {info?.position ? `ตำแหน่ง ${info.position}` : ""}
      </Text>
      <Text style={styles.signatureLine}>{roleLabel}</Text>
      <Text style={styles.signatureLine}>{info ? formatThaiDateTime(info.at) : ""}</Text>
    </View>
  );
}

function ItemList({ items }: { items: string[] }) {
  const lines = [...items];
  while (lines.length < 1) lines.push("-");
  return (
    <View>
      {lines.slice(0, 6).map((item, i) => (
        <Text key={i} style={styles.listItem}>
          {i + 1}. {item}
        </Text>
      ))}
    </View>
  );
}

export function RepairSlipDocument({ data }: { data: RepairSlipData }) {
  const { ticket, parts, signatures, showPurchaseNotice } = data;

  const partItems = parts.map((p) => `${p.name} จำนวน ${p.quantity} ${p.unit}`);
  const techItems =
    ticket.path === "UNREPAIRABLE"
      ? [ticket.unrepairableReason ?? "-"]
      : ticket.path === "SELF_REPAIR_PARTS"
        ? partItems
        : [];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>ใบส่งซ่อมโรงพยาบาลอุตรดิตถ์</Text>
        <Text style={styles.subtitle}>เลขที่ {ticket.ticketNo}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>หน่วยงาน/ฝ่าย/กลุ่มงาน</Text>
          <Text style={styles.value}>{ticket.department}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>วันที่ส่งซ่อม</Text>
          <Text style={styles.value}>{formatThaiDate(ticket.createdAt)}</Text>
        </View>

        <Text style={{ marginTop: 8, marginBottom: 4 }}>
          เรียน หัวหน้าหน่วยงานซ่อมบำรุง ขอเสนอซ่อมแซมรายการดังต่อไปนี้
        </Text>
        <View style={styles.row}>
          <Text style={styles.label}>อุปกรณ์</Text>
          <Text style={styles.value}>
            {ticket.equipmentName} {ticket.assetNo ? `(เลขครุภัณฑ์ ${ticket.assetNo})` : ""}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>อาการที่ชำรุด</Text>
          <Text style={styles.value}>{ticket.symptom}</Text>
        </View>

        <SignatureBlock roleLabel="ผู้แจ้งซ่อม" info={signatures.requester} />

        <View style={styles.box}>
          <Text style={styles.signatureLine}>แจ้ง.................................... ดำเนินการตรวจสอบ</Text>
          <Text style={styles.signatureLine}>
            ลงชื่อ ({signatures.inspectorApproved?.name ?? "-"})
          </Text>
          <Text style={styles.signatureLine}>
            เวลา {signatures.inspectorApproved ? formatThaiDateTime(signatures.inspectorApproved.at) : "-"}
          </Text>
        </View>

        <View style={styles.hr} />

        <View style={styles.section}>
          <Text style={{ fontWeight: "bold", marginBottom: 4 }}>ความเห็นช่าง</Text>
          <Checkbox checked={ticket.path === "UNREPAIRABLE"} label="ซ่อมไม่ได้/ส่งคืนพัสดุ" />
          <Checkbox checked={ticket.path === "VENDOR"} label="แจ้งห้าง/ร้าน/บริษัท มาดำเนินการ" />
          <Checkbox
            checked={ticket.path === "SELF_REPAIR" || ticket.path === "SELF_REPAIR_PARTS"}
            label="ช่าง ร.พ. ดำเนินการได้"
          />
          <View style={{ marginLeft: 20 }}>
            <Checkbox checked={ticket.path === "SELF_REPAIR_PARTS"} label="เบิกอะไหล่ดังรายการต่อไปนี้" />
          </View>

          {ticket.techOpinion && (
            <Text style={{ marginTop: 4, marginBottom: 4 }}>ความเห็น/สาเหตุ: {ticket.techOpinion}</Text>
          )}

          <ItemList items={techItems} />
        </View>

        <View style={styles.signatureRow}>
          <SignatureBlock roleLabel="ผู้ตรวจรับงาน" info={signatures.inspectorApproved} />
          <SignatureBlock roleLabel="ช่างผู้ดำเนินการ" info={signatures.techSubmitted} />
        </View>
      </Page>

      {showPurchaseNotice && (
        <Page size="A4" style={styles.page}>
          <Text style={styles.title}>แจ้งหัวหน้าหน่วยงาน/ฝ่าย/กลุ่มงาน</Text>

          <Text style={{ marginBottom: 8 }}>
            เรียน หัวหน้าหน่วยงาน/ฝ่าย/กลุ่มงาน เนื่องจากหน่วยงานของท่านได้ส่งใบซ่อมเลขที่ {ticket.ticketNo}{" "}
            ลงวันที่ {formatThaiDate(ticket.createdAt)}
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>ซ่อมงาน</Text>
            <Text style={styles.value}>{ticket.equipmentName}</Text>
          </View>

          <Text style={{ marginTop: 8, marginBottom: 4 }}>ทางช่างได้ตรวจสอบแล้วจำเป็นต้อง</Text>
          <Checkbox
            checked={ticket.path === "SELF_REPAIR_PARTS"}
            label={`จัดซื้ออะไหล่${ticket.invRequisitionNo ? ` (เลขที่ใบเบิก ${ticket.invRequisitionNo})` : ""}`}
          />
          <Checkbox checked={false} label="แจ้งห้าง/ร้าน/บริษัท" />
          <Checkbox checked={ticket.path === "UNREPAIRABLE"} label="จัดซื้อทดแทน" />

          <View style={{ marginTop: 6 }}>
            <ItemList items={ticket.path === "UNREPAIRABLE" ? [ticket.unrepairableReason ?? "-"] : partItems} />
          </View>

          <View style={styles.signatureRow}>
            <View style={styles.signatureBlock} />
            <SignatureBlock roleLabel="หัวหน้างาน" info={signatures.supervisorApproved} />
          </View>
        </Page>
      )}
    </Document>
  );
}
