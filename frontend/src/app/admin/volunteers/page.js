// app/admin/volunteers/page.js
// Admin Volunteer & Gate Marshal Management
// Allows administrators to register volunteers, assign designated gates, and activate/disable staff.

"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  ShieldCheck,
  Plus,
  Edit2,
  CheckCircle2,
  XCircle,
  MapPin,
  Lock,
  Mail,
  User,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const initialForm = {
    name: "",
    email: "",
    password: "",
    assignedSiteId: "",
    assignedGate: "Main Gate Turnstile A",
    isActive: true,
  };
  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vRes, sRes] = await Promise.all([
        fetch("/api/admin/volunteers"),
        fetch("/api/sites"),
      ]);
      const vData = await vRes.json();
      const sData = await sRes.json();

      setVolunteers(vData.volunteers || []);
      setSites(sData.sites || []);
      if (sData.sites && sData.sites.length > 0) {
        setFormData((prev) => ({ ...prev, assignedSiteId: String(sData.sites[0].id) }));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingVolunteer(null);
    setFormData({
      ...initialForm,
      assignedSiteId: sites.length > 0 ? String(sites[0].id) : "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (v) => {
    setEditingVolunteer(v);
    setFormData({
      name: v.name,
      email: v.email,
      password: "",
      assignedSiteId: v.assignedSiteId ? String(v.assignedSiteId) : "",
      assignedGate: v.assignedGate || "Main Gate Turnstile",
      isActive: v.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (editingVolunteer) {
        // PUT update
        const res = await fetch("/api/admin/volunteers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingVolunteer.id,
            name: formData.name,
            assignedSiteId: formData.assignedSiteId,
            assignedGate: formData.assignedGate,
            isActive: formData.isActive,
            password: formData.password || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        setSuccessMsg("Volunteer profile updated successfully!");
      } else {
        // POST create
        const res = await fetch("/api/admin/volunteers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        setSuccessMsg("Volunteer created successfully!");
      }

      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Quick toggle active / disabled
  const handleToggleStatus = async (volunteer) => {
    try {
      const res = await fetch("/api/admin/volunteers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: volunteer.id,
          isActive: !volunteer.isActive,
        }),
      });
      if (res.ok) {
        fetchData();
        setSuccessMsg(`Status updated for ${volunteer.name}.`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Volunteer & Gate Staff Management
          </h2>
          <p className="text-xs text-stone-500">
            Authorize ground marshals to scan admission QR passes at designated turnstiles.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-1" /> Register New Volunteer
        </Button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs border border-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Volunteers Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
                <tr>
                  <th className="p-4">Volunteer</th>
                  <th className="p-4">Assigned Destination</th>
                  <th className="p-4">Assigned Turnstile Gate</th>
                  <th className="p-4">Lifetime Scans</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {volunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                    <td className="p-4">
                      <p className="font-bold text-stone-900 dark:text-stone-100">{v.name}</p>
                      <p className="text-[11px] text-stone-400">{v.email}</p>
                    </td>
                    <td className="p-4 font-medium">
                      {v.assignedSite ? (
                        <span>{v.assignedSite.name} ({v.assignedSite.city})</span>
                      ) : (
                        <span className="text-stone-400 italic">Unassigned (All Sites)</span>
                      )}
                    </td>
                    <td className="p-4 font-mono font-semibold text-terracotta-700 dark:text-terracotta-400">
                      {v.assignedGate || "Main Gate"}
                    </td>
                    <td className="p-4 font-mono font-bold">
                      {v._count?.scanLogs || 0}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(v)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition ${
                          v.isActive
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-200"
                            : "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400 hover:bg-stone-300"
                        }`}
                      >
                        {v.isActive ? "● Active" : "○ Inactive"}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="p-1.5 rounded-lg border border-sandstone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-terracotta-600"
                        title="Edit volunteer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border border-sandstone-200 dark:border-stone-800 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-sandstone-100 dark:border-stone-800">
              <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                {editingVolunteer ? "Edit Volunteer Profile" : "Register Volunteer"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  disabled={Boolean(editingVolunteer)}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="volunteer@heritage.gov.in"
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg disabled:opacity-50 text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">
                  {editingVolunteer ? "New Password (leave empty to keep current)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!editingVolunteer}
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Assigned Heritage Site *</label>
                <select
                  value={formData.assignedSiteId}
                  onChange={(e) => setFormData({ ...formData, assignedSiteId: e.target.value })}
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Assigned Gate Name *</label>
                <input
                  type="text"
                  required
                  value={formData.assignedGate}
                  onChange={(e) => setFormData({ ...formData, assignedGate: e.target.value })}
                  placeholder="e.g. East Gate Turnstile B"
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-terracotta-600"
                />
                <label htmlFor="activeCheck" className="font-medium cursor-pointer">
                  Account Active (Authorized to scan)
                </label>
              </div>

              <div className="pt-3 border-t border-sandstone-100 dark:border-stone-800 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
                  {editingVolunteer ? "Save Changes" : "Register Volunteer"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
