import React, { useState, useEffect } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import Card from "../Common/Card";
import Table from "../Common/Table";
import {
  Search,
  Filter,
  Download,
  AlertCircle,
  User,
  Key,
  Trash2,
  Edit,
  Eye,
} from "lucide-react";

const ActivityLog = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    action: "",
    userType: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [selectedLogs, setSelectedLogs] = useState([]);

  const columns = [
    { key: "timestamp", label: "Waktu", sortable: true },
    { key: "user", label: "Pengguna" },
    { key: "user_type", label: "Tipe User" },
    { key: "action", label: "Aksi" },
    { key: "details", label: "Detail" },
    { key: "ip_address", label: "IP Address" },
    { key: "status", label: "Status" },
  ];

  const actionTypes = [
    "LOGIN",
    "LOGOUT",
    "CREATE",
    "UPDATE",
    "DELETE",
    "EXPORT",
    "IMPORT",
    "BACKUP",
    "SETTINGS_CHANGE",
  ];

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      let query = supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false });

      // Apply filters
      if (filters.action) {
        query = query.eq("action", filters.action);
      }

      if (filters.userType) {
        query = query.eq("user_type", filters.userType);
      }

      if (filters.dateFrom) {
        query = query.gte("created_at", filters.dateFrom);
      }

      if (filters.dateTo) {
        query = query.lte("created_at", `${filters.dateTo}T23:59:59`);
      }

      if (filters.search) {
        query = query.or(
          `user_id.ilike.%${filters.search}%,details.ilike.%${filters.search}%`,
        );
      }

      const { data, error } = await query.limit(100);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      showToast("Gagal memuat log aktivitas", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const clearLogs = async () => {
    if (
      window.confirm(
        "Apakah Anda yakin ingin menghapus semua log? Tindakan ini tidak dapat dibatalkan.",
      )
    ) {
      try {
        const { error } = await supabase
          .from("activity_logs")
          .delete()
          .lt(
            "created_at",
            new Date(
              new Date().setDate(new Date().getDate() - 30),
            ).toISOString(),
          );

        if (error) throw error;

        showToast("Log berhasil dibersihkan", "success");
        fetchLogs();
      } catch (error) {
        showToast("Gagal membersihkan log", "error");
      }
    }
  };

  const exportLogs = () => {
    const csvData = logs.map((log) => ({
      Timestamp: new Date(log.created_at).toLocaleString("id-ID"),
      Pengguna: log.user_id,
      "Tipe User": log.user_type,
      Aksi: log.action,
      Detail: log.details,
      "IP Address": log.ip_address,
      Status: log.status,
    }));

    const csv = convertToCSV(csvData);
    downloadCSV(
      csv,
      `activity_logs_${new Date().toISOString().split("T")[0]}.csv`,
    );
    showToast("Log berhasil diekspor", "success");
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "LOGIN":
        return <Key className="text-green-500" size={16} />;
      case "LOGOUT":
        return <Key className="text-gray-500" size={16} />;
      case "CREATE":
        return <Edit className="text-blue-500" size={16} />;
      case "UPDATE":
        return <Edit className="text-yellow-500" size={16} />;
      case "DELETE":
        return <Trash2 className="text-red-500" size={16} />;
      case "EXPORT":
        return <Download className="text-purple-500" size={16} />;
      default:
        return <Eye className="text-gray-500" size={16} />;
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Log Aktivitas Sistem
        </h1>
        <div className="flex gap-3">
          <button
            onClick={clearLogs}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-red-50 dark:hover:bg-red-900 text-red-600"
          >
            <Trash2 size={20} />
            Hapus Log Lama
          </button>
          <button
            onClick={exportLogs}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            <Download size={20} />
            Export Log
          </button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block mb-2">Aksi</label>
            <select
              value={filters.action}
              onChange={(e) =>
                setFilters({ ...filters, action: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="">Semua Aksi</option>
              {actionTypes.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-2">Tipe User</label>
            <select
              value={filters.userType}
              onChange={(e) =>
                setFilters({ ...filters, userType: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="">Semua User</option>
              <option value="admin">Admin</option>
              <option value="guru">Guru</option>
              <option value="siswa">Siswa</option>
            </select>
          </div>
          <div>
            <label className="block mb-2">Dari Tanggal</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters({ ...filters, dateFrom: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2">Sampai Tanggal</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters({ ...filters, dateTo: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
          </div>
        </div>
        <div className="mt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari user ID atau detail..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="w-full pl-10 pr-4 py-2 border rounded"
            />
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="text-center">
          <div className="text-2xl font-bold text-blue-600">{logs.length}</div>
          <p className="text-sm text-gray-600">Total Log</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {logs.filter((l) => l.action === "LOGIN").length}
          </div>
          <p className="text-sm text-gray-600">Login</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {logs.filter((l) => l.status === "FAILED").length}
          </div>
          <p className="text-sm text-gray-600">Gagal</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {logs.filter((l) => l.user_type === "admin").length}
          </div>
          <p className="text-sm text-gray-600">Aksi Admin</p>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={logs.map((log) => ({
            ...log,
            timestamp: new Date(log.created_at).toLocaleString("id-ID"),
            user: (
              <div className="flex items-center gap-2">
                <User size={16} />
                {log.user_id}
              </div>
            ),
            action: (
              <div className="flex items-center gap-2">
                {getActionIcon(log.action)}
                {log.action}
              </div>
            ),
            status: (
              <span
                className={`px-2 py-1 rounded text-xs ${
                  log.status === "SUCCESS"
                    ? "bg-green-100 text-green-800"
                    : log.status === "FAILED"
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {log.status}
              </span>
            ),
          }))}
          isLoading={isLoading}
          onRowSelect={(selected) => setSelectedLogs(selected)}
        />
      </Card>

      {/* Recent Activities */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-4">Aktivitas Terbaru</h2>
        <div className="space-y-3">
          {logs.slice(0, 5).map((log) => (
            <div
              key={log.id}
              className="flex items-center gap-4 p-3 border rounded-lg"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                {getActionIcon(log.action)}
              </div>
              <div className="flex-1">
                <p className="font-medium">{log.user_id}</p>
                <p className="text-sm text-gray-600">{log.details}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(log.created_at).toLocaleTimeString("id-ID")}
                </p>
                <p className="text-xs text-gray-400">{log.ip_address}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper functions
const convertToCSV = (data) => {
  const headers = Object.keys(data[0] || {});
  const rows = data.map((row) =>
    headers.map((header) => `"${row[header] || ""}"`).join(","),
  );
  return [headers.join(","), ...rows].join("\n");
};

const downloadCSV = (csv, filename) => {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

export default ActivityLog;
