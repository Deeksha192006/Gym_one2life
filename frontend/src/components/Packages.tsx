import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, PackagePlus, Pencil } from "lucide-react";
import { API_URI } from "../api/api";

interface PackageData {
  _id?: string;
  id?: string;
  name?: string;
  packageName?: string;
  days?: number;
  durationDays?: number;
  price: number;
  type?: string;
}

const API_URL = `${API_URI}/packages`;

const Packages: React.FC = () => {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [formData, setFormData] = useState<PackageData>({
    name: "",
    packageName: "",
    durationDays: 30,
    days: 30,
    price: 0,
  });

  // Popup edit state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState<PackageData>({
    id: "",
    _id: "",
    name: "",
    packageName: "",
    durationDays: 30,
    days: 30,
    price: 0,
  });

  const fetchPackages = async () => {
    try {
      const res = await axios.get(API_URL);
      const data = (res.data || []).map((p: any) => ({
        ...p,
        id: p._id || p.id,
        _id: p._id || p.id,
        name: p.packageName || p.name || "",
        packageName: p.packageName || p.name || "",
        durationDays: p.days ?? p.durationDays ?? 30,
        days: p.days ?? p.durationDays ?? 30,
        price: p.price ?? 0,
      }));
      setPackages(data);
    } catch (err) {
      console.error("Error fetching packages", err);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const val = name === "durationDays" || name === "days" || name === "price" ? Number(value) : value;
    setFormData((prev) => ({
      ...prev,
      [name]: val,
      ...(name === "name" ? { packageName: value } : {}),
      ...(name === "packageName" ? { name: value } : {}),
      ...(name === "durationDays" ? { days: Number(value) } : {}),
      ...(name === "days" ? { durationDays: Number(value) } : {}),
    }));
  };

  const handleAddPackage = async () => {
    const pkgName = formData.packageName || formData.name;
    const pkgDays = formData.days || formData.durationDays || 30;
    if (!pkgName || pkgDays <= 0 || formData.price <= 0) return;

    await axios.post(API_URL, {
      packageName: pkgName,
      name: pkgName,
      days: pkgDays,
      durationDays: pkgDays,
      price: formData.price,
    });
    setFormData({ name: "", packageName: "", durationDays: 30, days: 30, price: 0 });
    fetchPackages();
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    await axios.delete(`${API_URL}/${id}`);
    fetchPackages();
  };

  // ====== Edit Popup Handlers ======
  const openEditPopup = (pkg: PackageData) => {
    setEditData({
      ...pkg,
      id: pkg._id || pkg.id,
      _id: pkg._id || pkg.id,
      name: pkg.packageName || pkg.name || "",
      packageName: pkg.packageName || pkg.name || "",
      durationDays: pkg.days ?? pkg.durationDays ?? 30,
      days: pkg.days ?? pkg.durationDays ?? 30,
    });
    setIsEditOpen(true);
  };

  const closeEditPopup = () => {
    setIsEditOpen(false);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const val = name === "durationDays" || name === "days" || name === "price" ? Number(value) : value;
    setEditData((prev) => ({
      ...prev,
      [name]: val,
      ...(name === "name" ? { packageName: value } : {}),
      ...(name === "packageName" ? { name: value } : {}),
      ...(name === "durationDays" ? { days: Number(value) } : {}),
      ...(name === "days" ? { durationDays: Number(value) } : {}),
    }));
  };

  const handleUpdate = async () => {
    const pkgId = editData._id || editData.id;
    if (!pkgId) return;

    const pkgName = editData.packageName || editData.name;
    const pkgDays = editData.days || editData.durationDays || 30;

    await axios.put(`${API_URL}/${pkgId}`, {
      packageName: pkgName,
      name: pkgName,
      days: pkgDays,
      durationDays: pkgDays,
      price: editData.price,
    });
    setIsEditOpen(false);
    fetchPackages();
  };

  return (
    <div className="min-h-screen bg-white p-4 md:p-8 text-gray-800">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-wide">
          🏋️‍♀️ Manage Gym Packages
        </h2>
        <div className="h-1 w-24 md:w-32 bg-yellow-400 rounded-full"></div>
      </div>

      {/* Form */}
      <div className="bg-yellow-50 p-4 md:p-6 rounded-2xl shadow-md border border-yellow-200 mb-8">
        <h3 className="text-base md:text-lg font-semibold mb-4 text-yellow-800 flex items-center gap-2">
          <PackagePlus size={18} /> Add New Package
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Package Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter package name"
              value={formData.packageName || formData.name || ""}
              onChange={handleChange}
              className="border p-2 rounded-md w-full"
            />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Days</label>
            <input
              type="number"
              name="durationDays"
              placeholder="Enter number of days"
              value={formData.days || formData.durationDays || 30}
              onChange={handleChange}
              className="border p-2 rounded-md w-full"
            />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Price (₹)</label>
            <input
              type="number"
              name="price"
              placeholder="Enter price"
              value={formData.price}
              onChange={handleChange}
              className="border p-2 rounded-md w-full"
            />
          </div>
        </div>

        <button
          onClick={handleAddPackage}
          className="w-full md:w-auto bg-yellow-500 hover:bg-yellow-600 transition text-white px-6 py-2 rounded-md font-medium"
        >
          Add Package
        </button>
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-white rounded-2xl shadow-md border overflow-hidden">
        <h3 className="bg-yellow-100 px-6 py-3 font-semibold">
          📦 Package List
        </h3>

        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs">
            <tr>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Days</th>
              <th className="px-6 py-3 text-left">Price</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {packages.map((pkg, index) => (
              <tr key={pkg._id || pkg.id || `pkg-${index}`} className="hover:bg-yellow-50 border-b">
                <td className="px-6 py-3 font-medium text-gray-800">{pkg.packageName || pkg.name || "-"}</td>
                <td className="px-6 py-3 text-gray-600">{pkg.days || pkg.durationDays} days</td>
                <td className="px-6 py-3 text-yellow-700 font-semibold">₹{pkg.price}</td>

                <td className="px-6 py-3 flex justify-center gap-4">
                  <button onClick={() => openEditPopup(pkg)} title="Edit">
                    <Pencil size={18} className="text-blue-600 hover:text-blue-800" />
                  </button>
                  <button onClick={() => handleDelete(pkg._id || pkg.id)} title="Delete">
                    <Trash2 size={18} className="text-red-500 hover:text-red-700" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="md:hidden space-y-4">
        {packages.length === 0 ? (
          <p className="text-center text-gray-400">No packages found</p>
        ) : (
          packages.map((pkg, index) => (
            <div
              key={pkg._id || pkg.id || `mobile-pkg-${index}`}
              className="border rounded-lg p-4 shadow-sm"
            >
              <h3 className="font-semibold text-gray-800">
                {pkg.packageName || pkg.name || "-"}
              </h3>
              <p className="text-sm text-gray-600">
                ⏱ {pkg.days || pkg.durationDays} days
              </p>
              <p className="text-sm text-yellow-600 font-medium">
                ₹{pkg.price}
              </p>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openEditPopup(pkg)}
                  className="w-full bg-blue-500 text-white py-1 rounded text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(pkg._id || pkg.id)}
                  className="w-full bg-red-500 text-white py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-4 md:p-6 rounded-xl w-full max-w-md shadow-2xl">
            <h4 className="font-bold text-lg mb-4 text-gray-800">Edit Package</h4>
            <label className="mb-1 text-sm font-medium block text-gray-700">Package Name</label>
            <input
              type="text"
              name="name"
              value={editData.packageName || editData.name || ""}
              onChange={handleEditChange}
              className="border p-2 w-full mb-3 rounded"
            />
            <label className="mb-1 text-sm font-medium block text-gray-700">Days</label>
            <input
              type="number"
              name="durationDays"
              value={editData.days || editData.durationDays || 30}
              onChange={handleEditChange}
              className="border p-2 w-full mb-3 rounded"
            />
            <label className="mb-1 text-sm font-medium block text-gray-700">Price (₹)</label>
            <input
              type="number"
              name="price"
              value={editData.price}
              onChange={handleEditChange}
              className="border p-2 w-full mb-4 rounded"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={closeEditPopup}
                className="border border-gray-300 px-4 py-2 rounded text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded font-medium"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Packages;
