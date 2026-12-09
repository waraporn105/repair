"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

const initialState: { error: string } = { error: "" };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(async (_: typeof initialState, formData: FormData) => {
    const result = await signIn(formData);
    return result ?? initialState;
  }, initialState);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        padding: "16px",
      }}
    >
      <div className="card card-pad" style={{ width: "100%", maxWidth: 380 }}>
        <div className="brand" style={{ marginBottom: 22 }}>
          <div className="brand-mark">อต</div>
          <div className="brand-text">
            <h1>ระบบแจ้งซ่อม IT</h1>
            <p>โรงพยาบาลอุตรดิตถ์</p>
          </div>
        </div>

        <form action={formAction} className="flex flex-col">
          <div className="field">
            <label htmlFor="username">ชื่อผู้ใช้</label>
            <input id="username" name="username" autoComplete="username" required />
          </div>

          <div className="field">
            <label htmlFor="password">รหัสผ่าน</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>

          {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

          <button type="submit" disabled={pending} className="btn btn-primary btn-block">
            {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>
      </div>
    </div>
  );
}
