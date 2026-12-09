import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { RepairSlipData, SignatureInfo } from "./data";
import { THAI_FONT_FAMILY } from "./fonts";
import { formatThaiDate, formatThaiDateTime } from "@/lib/workflow/date";

const COLOR = {
  ink: "#1c2624",
  inkSoft: "#56635f",
  inkFaint: "#8b9792",
  line: "#c9d2cf",
  lineSoft: "#e3e8e6",
  accent: "#0f7a6c",
};

const styles = StyleSheet.create({
  page: {
    fontFamily: THAI_FONT_FAMILY,
    fontSize: 10,
    color: COLOR.ink,
    padding: 40,
    lineHeight: 1.5,
  },
  letterhead: {
    alignItems: "center",
    marginBottom: 2,
  },
  crest: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLOR.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  crestText: {
    fontSize: 9,
    fontWeight: "bold",
    color: COLOR.accent,
  },
  docTitle: {
    fontSize: 15,
    fontWeight: "bold",
  },
  docSub: {
    fontSize: 8.5,
    color: COLOR.inkSoft,
    marginTop: 2,
  },
  docNo: {
    fontSize: 10.5,
    fontWeight: "bold",
    color: COLOR.accent,
    marginTop: 5,
  },
  rule: {
    borderBottomWidth: 1.5,
    borderBottomColor: COLOR.ink,
    marginTop: 9,
    marginBottom: 11,
  },
  kvRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  kv: {
    width: "48%",
    paddingBottom: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLOR.lineSoft,
  },
  kvFull: {
    width: "100%",
    paddingBottom: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLOR.lineSoft,
  },
  kvLabel: {
    fontSize: 7.5,
    color: COLOR.inkFaint,
  },
  kvValue: {
    fontSize: 10.5,
    fontWeight: "bold",
    marginTop: 2,
  },
  introLine: {
    fontSize: 9.5,
    marginTop: 4,
    marginBottom: 8,
  },
  itemBox: {
    borderWidth: 1,
    borderColor: COLOR.ink,
    borderRadius: 4,
    padding: 10,
    marginBottom: 14,
  },
  itemRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  itemLabel: {
    width: 90,
    fontSize: 9,
    fontWeight: "bold",
    color: COLOR.inkSoft,
  },
  itemValue: {
    flex: 1,
    fontSize: 10,
  },
  signSingle: {
    width: 230,
    alignSelf: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  signCol: {
    width: "46%",
    alignItems: "center",
  },
  dottedLine: {
    width: "100%",
    height: 1,
    borderBottomWidth: 1,
    borderBottomColor: COLOR.inkSoft,
    borderStyle: "dashed",
    marginBottom: 5,
  },
  signName: {
    fontSize: 10,
    fontWeight: "bold",
  },
  signNamePlaceholder: {
    fontSize: 10,
    color: COLOR.inkFaint,
  },
  signRole: {
    fontSize: 8.5,
    color: COLOR.inkSoft,
    marginTop: 1,
  },
  signTs: {
    fontSize: 7.5,
    color: COLOR.inkFaint,
    marginTop: 1,
  },
  assignBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLOR.line,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 11,
    marginBottom: 14,
  },
  assignText: {
    fontSize: 9.5,
    flex: 1,
  },
  assignMeta: {
    fontSize: 8,
    color: COLOR.inkFaint,
    textAlign: "right",
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: "bold",
    borderBottomWidth: 1.5,
    borderBottomColor: COLOR.ink,
    paddingBottom: 4,
    marginBottom: 8,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  checkBox: {
    width: 11,
    height: 11,
    borderWidth: 1.2,
    borderColor: COLOR.ink,
    borderRadius: 2,
    marginRight: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBoxOn: {
    backgroundColor: COLOR.accent,
    borderColor: COLOR.accent,
  },
  checkMark: {
    fontSize: 7.5,
    color: "#fff",
  },
  checkLabel: {
    fontSize: 9.5,
  },
  partsHeaderRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLOR.ink,
    paddingBottom: 3,
    marginTop: 2,
    marginBottom: 3,
  },
  partsHeaderCell: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: COLOR.inkFaint,
  },
  partsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLOR.lineSoft,
    paddingVertical: 3,
  },
  partsCell: {
    fontSize: 9.5,
  },
  signRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLOR.line,
    marginTop: 14,
    paddingTop: 7,
  },
  footerText: {
    fontSize: 7,
    color: COLOR.inkFaint,
  },
  // ---- หน้า 2: แจ้งหัวหน้าเรื่องจัดซื้อ ----
  page2Title: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 14,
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
  listItem: {
    marginLeft: 14,
    marginBottom: 2,
  },
});

function KV({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <View style={full ? styles.kvFull : styles.kv}>
      <Text style={styles.kvLabel}>{label}</Text>
      <Text style={styles.kvValue}>{value}</Text>
    </View>
  );
}

function CheckItem({ checked, label, indent }: { checked: boolean; label: string; indent?: boolean }) {
  return (
    <View style={[styles.checkItem, indent ? { marginLeft: 18 } : undefined]}>
      <View style={[styles.checkBox, checked ? styles.checkBoxOn : undefined]}>
        {checked && <Text style={styles.checkMark}>{"✓"}</Text>}
      </View>
      <Text style={styles.checkLabel}>{label}</Text>
    </View>
  );
}

function BottomSignBlock({ info, role }: { info: SignatureInfo; role: string }) {
  return (
    <View style={styles.signCol}>
      <View style={styles.dottedLine} />
      {info ? (
        <Text style={styles.signName}>{info.name}</Text>
      ) : (
        <Text style={styles.signNamePlaceholder}>( {"—"} )</Text>
      )}
      <Text style={styles.signRole}>{role}</Text>
    </View>
  );
}

function Checkbox({ checked, label }: { checked: boolean; label: string }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 2 }}>
      <Text style={{ width: 14 }}>{checked ? "[x]" : "[ ]"}</Text>
      <Text>{label}</Text>
    </View>
  );
}

function SignatureBlock({ roleLabel, info }: { roleLabel: string; info: SignatureInfo }) {
  return (
    <View style={{ width: "45%", textAlign: "center" }}>
      <Text style={{ marginBottom: 2 }}>ลงชื่อ.....................................</Text>
      <Text style={{ marginBottom: 2 }}>({info?.name ?? "-"})</Text>
      <Text style={{ marginBottom: 2 }}>{info?.position ? `ตำแหน่ง ${info.position}` : ""}</Text>
      <Text style={{ marginBottom: 2 }}>{roleLabel}</Text>
      <Text style={{ marginBottom: 2 }}>{info ? formatThaiDateTime(info.at) : ""}</Text>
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
  const displayParts = parts.length ? parts : [null];

  const isSelfRepair = ticket.path === "SELF_REPAIR" || ticket.path === "SELF_REPAIR_PARTS";
  const assignedAt = signatures.techSubmitted;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.letterhead}>
          <View style={styles.crest}>
            <Text style={styles.crestText}>รพ.อต</Text>
          </View>
          <Text style={styles.docTitle}>ใบส่งซ่อม โรงพยาบาลอุตรดิตถ์</Text>
          <Text style={styles.docSub}>งานซ่อมบำรุง · เอกสารสร้างโดยระบบแจ้งซ่อมอิเล็กทรอนิกส์</Text>
          <Text style={styles.docNo}>เลขที่ {ticket.ticketNo}</Text>
        </View>
        <View style={styles.rule} />

        <View style={styles.kvRow}>
          <KV label="หน่วยงาน / ฝ่าย / กลุ่มงาน" value={ticket.department} />
          <KV label="วันที่ส่งซ่อม" value={formatThaiDate(ticket.createdAt)} />
        </View>
        <KV label="เบอร์โทรติดต่อ" value={ticket.contactPhone ?? "-"} full />

        <Text style={styles.introLine}>เรียน หัวหน้าหน่วยงานซ่อมบำรุง ขอเสนอซ่อมแซมรายการดังต่อไปนี้</Text>

        <View style={styles.itemBox}>
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>อุปกรณ์</Text>
            <Text style={styles.itemValue}>
              {ticket.equipmentName}
              {ticket.assetNo ? ` (เลขครุภัณฑ์ ${ticket.assetNo})` : ""}
            </Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>อาการที่ชำรุด</Text>
            <Text style={styles.itemValue}>{ticket.symptom}</Text>
          </View>
        </View>

        <View style={styles.signSingle}>
          <View style={styles.dottedLine} />
          <Text style={styles.signName}>{signatures.requester?.name ?? "-"}</Text>
          <Text style={styles.signRole}>ผู้แจ้งซ่อม</Text>
          <Text style={styles.signTs}>{signatures.requester ? formatThaiDateTime(signatures.requester.at) : ""}</Text>
        </View>

        <View style={styles.assignBox}>
          <Text style={styles.assignText}>
            แจ้ง <Text style={{ fontWeight: "bold" }}>{assignedAt?.name ?? `— ยังไม่มอบหมาย —`}</Text>{" "}
            ดำเนินการตรวจสอบ
          </Text>
          <Text style={styles.assignMeta}>
            {assignedAt ? `ลงชื่อรับทราบเมื่อ ${formatThaiDateTime(assignedAt.at)}` : "รอมอบหมายช่าง"}
          </Text>
        </View>

        <Text style={styles.sectionHeader}>ความเห็นช่าง</Text>
        <CheckItem checked={ticket.path === "UNREPAIRABLE"} label="ซ่อมไม่ได้ / ส่งคืนพัสดุ" />
        <CheckItem checked={ticket.path === "VENDOR"} label="แจ้งห้าง/ร้าน/บริษัท มาดำเนินการ" />
        <CheckItem checked={isSelfRepair} label="ช่าง ร.พ. ดำเนินการได้" />
        <CheckItem checked={ticket.path === "SELF_REPAIR_PARTS"} label="เบิกอะไหล่ดังรายการต่อไปนี้" />

        <View style={styles.partsHeaderRow}>
          <Text style={[styles.partsHeaderCell, { width: 22 }]} />
          <Text style={[styles.partsHeaderCell, { flex: 1 }]}>รายการอะไหล่</Text>
          <Text style={[styles.partsHeaderCell, { width: 70, textAlign: "right" }]}>จำนวน</Text>
        </View>
        {displayParts.map((p, i) => (
          <View key={i} style={styles.partsRow}>
            <Text style={[styles.partsCell, { width: 22, color: COLOR.inkFaint }]}>{i + 1}.</Text>
            <Text style={[styles.partsCell, { flex: 1 }]}>{p ? p.name : "—"}</Text>
            <Text style={[styles.partsCell, { width: 70, textAlign: "right" }]}>
              {p ? `${p.quantity} ${p.unit}` : ""}
            </Text>
          </View>
        ))}

        {ticket.path === "UNREPAIRABLE" && (
          <Text style={{ fontSize: 9.5, marginTop: 8 }}>สาเหตุที่ซ่อมไม่ได้: {ticket.unrepairableReason ?? "-"}</Text>
        )}

        <View style={styles.signRow}>
          <BottomSignBlock info={signatures.inspectorApproved} role="ผู้ตรวจรับงาน" />
          <BottomSignBlock info={signatures.techSubmitted} role="ช่างผู้ดำเนินการ" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            เอกสารนี้ออกโดยระบบแจ้งซ่อมอิเล็กทรอนิกส์ — ไม่ใช้เป็นหลักฐานเบิกจ่ายงบประมาณ
          </Text>
          <Text style={styles.footerText}>พิมพ์เมื่อ {formatThaiDate(new Date().toISOString())} · หน้า 1/1</Text>
        </View>
      </Page>

      {showPurchaseNotice && (
        <Page size="A4" style={styles.page}>
          <Text style={styles.page2Title}>แจ้งหัวหน้าหน่วยงาน/ฝ่าย/กลุ่มงาน</Text>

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

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 24 }}>
            <View style={{ width: "45%" }} />
            <SignatureBlock roleLabel="หัวหน้างาน" info={signatures.supervisorApproved} />
          </View>
        </Page>
      )}
    </Document>
  );
}
