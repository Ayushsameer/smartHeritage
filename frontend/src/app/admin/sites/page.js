// app/admin/sites/page.js
// Admin Site Inventory Management (CRUD)
// Allows administrators to add, edit, or delete heritage destinations

"use client";

import React, { useState, useEffect } from "react";
import {
  Landmark,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminSitesPage() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState(null); // null for create
  const [submitting, setSubmitting] = useState(false);

  const initialFormData = {
    name: "",
    slug: "",
    city: "",
    state: "",
    category: "MONUMENT",
    builtYear: "1600 AD",
    dynasty: "Mughal Empire",
    isUnesco: true,
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    maxCapacity: 3500,
    imageUrl:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
    latitude: 27.1751,
    longitude: 78.0421,
    shortDescription: "",
    history: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  const fetchSites = () => {
    setLoading(true);
    fetch("/api/sites")
      .then((res) => res.json())
      .then((data) => setSites(data.sites || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const openCreateModal = () => {
    setEditingSite(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  const openEditModal = (site) => {
    setEditingSite(site);
    setFormData({
      name: site.name,
      slug: site.slug,
      city: site.city,
      state: site.state,
      category: site.category,
      builtYear: site.builtYear,
      dynasty: site.dynasty,
      isUnesco: site.isUnesco,
      openingTime: site.openingTime,
      closingTime: site.closingTime,
      maxCapacity: site.maxCapacity,
      imageUrl: site.imageUrl,
      latitude: site.latitude,
      longitude: site.longitude,
      shortDescription: site.shortDescription,
      history: site.history,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (editingSite) {
        // PUT update
        const res = await fetch(`/api/sites/${editingSite.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        setSuccessMsg("Destination successfully updated!");
      } else {
        // POST create
        const res = await fetch(`/api/sites`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Creation failed");
        setSuccessMsg("New destination successfully created!");
      }

      setIsModalOpen(false);
      fetchSites();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (slug, name) => {
    if (!confirm(`Are you sure you want to remove ${name} from the platform?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/sites/${slug}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      setSuccessMsg(`Successfully deleted ${name}.`);
      fetchSites();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Heritage Destinations Inventory
          </h2>
          <p className="text-xs text-stone-500">
            Configure visiting hours, maximum safe capacities, and content.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-1" /> Add New Heritage Site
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

      {/* Sites Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
                <tr>
                  <th className="p-4">Site & Location</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Visiting Timings</th>
                  <th className="p-4">Safe Capacity</th>
                  <th className="p-4">UNESCO</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {sites.map((site) => (
                  <tr
                    key={site.id}
                    className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={site.imageUrl}
                          alt={site.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-bold text-stone-900 dark:text-stone-100">
                            {site.name}
                          </p>
                          <p className="text-[11px] text-stone-400">
                            {site.city}, {site.state}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sandstone-100 dark:bg-stone-800 uppercase">
                        {site.category}
                      </span>
                    </td>
                    <td className="p-4">
                      {site.openingTime} – {site.closingTime}
                    </td>
                    <td className="p-4 font-mono font-semibold">
                      {site.maxCapacity.toLocaleString()}
                    </td>
                    <td className="p-4">
                      {site.isUnesco ? (
                        <span className="text-amber-600 font-bold">✓ UNESCO</span>
                      ) : (
                        <span className="text-stone-400">No</span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(site)}
                        className="p-1.5 rounded-lg border border-sandstone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-terracotta-600"
                        title="Edit site"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(site.slug, site.name)}
                        className="p-1.5 rounded-lg border border-sandstone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-rose-600"
                        title="Delete site"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-stone-900 max-w-2xl w-full rounded-2xl p-6 shadow-2xl border border-sandstone-200 dark:border-stone-800 my-8 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-sandstone-100 dark:border-stone-800">
              <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                {editingSite ? "Edit Heritage Site" : "Add New Heritage Site"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Site Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                    placeholder="e.g. Fatehpur Sikri"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                    placeholder="e.g. Agra"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                    placeholder="e.g. Uttar Pradesh"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg text-stone-900 dark:text-stone-100"
                  >
                    <option value="MONUMENT">MONUMENT</option>
                    <option value="FORT">FORT</option>
                    <option value="TEMPLE">TEMPLE</option>
                    <option value="PALACE">PALACE</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Opening Time</label>
                  <input
                    type="text"
                    value={formData.openingTime}
                    onChange={(e) =>
                      setFormData({ ...formData, openingTime: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Closing Time</label>
                  <input
                    type="text"
                    value={formData.closingTime}
                    onChange={(e) =>
                      setFormData({ ...formData, closingTime: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">
                    Max Safe Capacity *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.maxCapacity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxCapacity: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Built Era</label>
                  <input
                    type="text"
                    value={formData.builtYear}
                    onChange={(e) =>
                      setFormData({ ...formData, builtYear: e.target.value })
                    }
                    className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={formData.shortDescription}
                  onChange={(e) =>
                    setFormData({ ...formData, shortDescription: e.target.value })
                  }
                  className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="unescoCheck"
                  checked={formData.isUnesco}
                  onChange={(e) =>
                    setFormData({ ...formData, isUnesco: e.target.checked })
                  }
                  className="rounded text-terracotta-600"
                />
                <label htmlFor="unescoCheck" className="font-medium cursor-pointer">
                  Inscribed as a UNESCO World Heritage Site
                </label>
              </div>

              <div className="pt-3 border-t border-sandstone-100 dark:border-stone-800 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={submitting}
                >
                  {editingSite ? "Save Changes" : "Create Site"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
