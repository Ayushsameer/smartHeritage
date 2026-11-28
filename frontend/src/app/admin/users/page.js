// app/admin/users/page.js
// Admin User & Access Directory (Converted to exclusive MongoDB Atlas - Phase 1)

import React from "react";
import { getAllUsers } from "@/lib/userService";
import { Users, ShieldCheck, User } from "lucide-react";
import { requireAdminSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdminSession("/admin/users");
  let users = [];
  try {
    users = await getAllUsers({}, { sort: { createdAt: -1 } });
  } catch (err) {
    console.error("AdminUsersPage error fetching users from MongoDB:", err.message);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Registered Users & Accounts Directory
          </h2>
          <p className="text-xs text-stone-500">
            Manage tourist profiles, administrative privileges, and gate staff assignments.
          </p>
        </div>

        <span className="text-xs font-bold px-3 py-1 bg-sandstone-100 dark:bg-stone-800 rounded-full text-stone-700 dark:text-stone-300">
          Total Registered: {users.length}
        </span>
      </div>

      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Registered Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                  <td className="p-4 font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-sandstone-200 dark:bg-stone-700 flex items-center justify-center font-bold text-xs">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{u.name}</span>
                  </td>
                  <td className="p-4 text-stone-500">{u.email}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === "ADMIN"
                          ? "bg-terracotta-100 text-terracotta-800 dark:bg-terracotta-950/60 dark:text-terracotta-300"
                          : u.role === "VOLUNTEER"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-[11px] font-medium ${u.isActive !== false ? "text-emerald-600" : "text-rose-500"}`}>
                      {u.isActive !== false ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="p-4 text-stone-400">
                    {new Date(u.createdAt).toLocaleDateString([], {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
