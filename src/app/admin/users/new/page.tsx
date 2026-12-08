"use client";

import { useActionState } from "react";
import { createUserAction } from "./actions";
import { ALL_ROLES, ROLE_LABELS } from "@/lib/auth/roles";

const initialState: { error: string } = { error: "" };

export default function NewUserPage() {
  const [state, formAction, pending] = useActionState(createUserAction, initialState);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-xl font-bold text-slate-900">เพิ่มผู้ใช้ใหม่</h1>

        <form action={formAction} className="flex flex-col gap-4">
          <div>
            <label htmlFor="username" className="mb-1 block text-base font-medium text-slate-700">
              ชื่อผู้ใช้ (login)
            </label>
            <input
              id="username"
              name="username"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="display_name" className="mb-1 block text-base font-medium text-slate-700">
              ชื่อ-นามสกุล
            </label>
            <input
              id="display_name"
              name="display_name"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="position" className="mb-1 block text-base font-medium text-slate-700">
              ตำแหน่ง
            </label>
            <input
              id="position"
              name="position"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-base font-medium text-slate-700">
              รหัสผ่านเริ่มต้น (อย่างน้อย 8 ตัวอักษร)
            </label>
            <input
              id="password"
              name="password"
              type="text"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-2 text-base font-medium text-slate-700">บทบาท</p>
            <div className="flex flex-col gap-2">
              {ALL_ROLES.map((r) => (
                <label key={r} className="flex items-center gap-2 text-base text-slate-700">
                  <input type="checkbox" name="roles" value={r} /> {ROLE_LABELS[r]}
                </label>
              ))}
            </div>
          </div>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {pending ? "กำลังสร้าง..." : "สร้างผู้ใช้"}
          </button>
        </form>
      </div>
    </div>
  );
}
