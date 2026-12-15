"use client";

import { useActionState, useState } from "react";
import { signIn } from "./actions";

const initialState: { error: string } = { error: "" };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(async (_: typeof initialState, formData: FormData) => {
    const result = await signIn(formData);
    return result ?? initialState;
  }, initialState);
  const [showPassword, setShowPassword] = useState(false);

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
            <div className="password-field">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-6.06M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <path d="M1 1l22 22" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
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
