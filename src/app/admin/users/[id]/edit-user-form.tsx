"use client";

import { useActionState } from "react";
import { updateUserAction } from "./actions";
import { ALL_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import type { Database } from "@/lib/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type ActionState = { error: string; success?: boolean };
const initial: ActionState = { error: "" };

export function EditUserForm({ user }: { user: Profile }) {
  const [state, formAction, pending] = useActionState(updateUserAction, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="user_id" value={user.id} />

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">ชื่อ-นามสกุล</label>
        <input
          name="display_name"
          defaultValue={user.display_name}
          required
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">ตำแหน่ง</label>
        <input
          name="position"
          defaultValue={user.position ?? ""}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <p className="mb-2 text-base font-medium text-slate-700">บทบาท</p>
        <div className="flex flex-col gap-2">
          {ALL_ROLES.map((r) => (
            <label key={r} className="flex items-center gap-2 text-base text-slate-700">
              <input type="checkbox" name="roles" value={r} defaultChecked={user.roles.includes(r)} />{" "}
              {ROLE_LABELS[r]}
            </label>
          ))}
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">บันทึกแล้ว</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "กำลังบันทึก..." : "บันทึก"}
      </button>
    </form>
  );
}
