import React, { useState, useEffect } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import StatsCard from "../Common/StatsCard";
import Card from "../Common/Card";
import {
  Users,
  BookOpen,
  CalendarCheck,
  TrendingUp,
  Clock,
  AlertCircle,
  Download,
  Filter,
} from "lucide-react";

const AdminDashboard = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    totalSiswa: 0,
    totalGuru: 0,
    kehadiranHariIni: 0,
    keterlambatanHariIni: 0,
    rataRataKehadiran: 0,
    aktivitasTerbaru: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch total siswa
      const { count: siswaCount } = await supabase
        .from("siswa")
        .select("*", { count: "exact", head: true });

      // Fetch total guru
      const { count: guruCount } = await supabase
        .from("guru")
        .select("*", { count: "exact", head: true });

      // Fetch kehadiran hari ini
      const today = new Date().toISOString().split("T")[0];
      const { data: kehadiranHariIni } = await supabase
        .from("absensi")
        .select("*")
        .eq("tanggal", today);

      // Fetch keterlambatan hari ini
      const { data: keterlambatan } = await supabase
        .from("absensi")
        .select("*")
        .eq("tanggal", today)
        .eq("status", "terlambat");

      // Fetch rata-rata kehadiran 7 hari terakhir
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);

      const { data: lastWeekData } = await supabase
        .from("absensi")
        .select("*")
        .gte("tanggal", lastWeek.toISOString().split("T")[0]);

      // Fetch aktivitas terbaru
      const { data: aktivitas } = await supabase
        .from("absensi")
        .select(
          `
          *,
          siswa:nama_siswa,
          guru:nama_guru
        `,
        )
        .order("created_at", { ascending: false })
        .limit(10);

      setStats({
        totalSiswa: siswaCount || 0,
        totalGuru: guruCount || 0,
        kehadiranHariIni: kehadiranHariIni?.length || 0,
        keterlambatanHariIni: keterlambatan?.length || 0,
        rataRataKehadiran: lastWeekData
          ? (
              lastWeekData.filter((a) => a.status === "hadir").length / 7
            ).toFixed(1)
          : 0,
        aktivitasTerbaru: aktivitas || [],
      });
    } catch (error) {
      showToast("Gagal memuat data dashboard", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await supabase
        .from("absensi")
        .select(
          `
          *,
          siswa:nama_siswa,
          kelas:nama_kelas
        `,
        )
        .gte("tanggal", dateRange.start)
        .lte("tanggal", dateRange.end);

      if (response.data) {
        const csvData = response.data.map((item) => ({
          Tanggal: item.tanggal,
          NIS: item.nis,
          Nama: item.siswa,
          Kelas: item.kelas,
          Status: item.status,
          Jam_Masuk: item.jam_masuk,
          Jam_Pulang: item.jam_pulang,
          Keterangan: item.keterangan,
        }));

        const csv = convertToCSV(csvData);
        downloadCSV(csv, `absensi_${dateRange.start}_${dateRange.end}.csv`);
        showToast("Data berhasil diekspor", "success");
      }
    } catch (error) {
      showToast("Gagal mengekspor data", "error");
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Refresh data setiap 30 detik
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Dashboard Admin
        </h1>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
              className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            />
            <span>s/d</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
              className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            <Download size={20} />
            Export Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Siswa"
          value={stats.totalSiswa}
          icon={<Users className="text-blue-500" />}
          trend="+5.2%"
          color="blue"
        />
        <StatsCard
          title="Total Guru"
          value={stats.totalGuru}
          icon={<BookOpen className="text-purple-500" />}
          trend="+2.1%"
          color="purple"
        />
        <StatsCard
          title="Kehadiran Hari Ini"
          value={stats.kehadiranHariIni}
          icon={<CalendarCheck className="text-green-500" />}
          trend={`${((stats.kehadiranHariIni / stats.totalSiswa) * 100).toFixed(1)}%`}
          color="green"
        />
        <StatsCard
          title="Keterlambatan"
          value={stats.keterlambatanHariIni}
          icon={<Clock className="text-yellow-500" />}
          trend={`${((stats.keterlambatanHariIni / stats.totalSiswa) * 100).toFixed(1)}%`}
          color="yellow"
        />
      </div>

      {/* Grafik dan Tabel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Statistik Kehadiran 7 Hari Terakhir">
          <div className="h-64 flex items-center justify-center">
            {/* Placeholder untuk chart - bisa diimplementasikan dengan Chart.js */}
            <div className="text-center text-gray-500">
              <TrendingUp size={48} className="mx-auto mb-4" />
              <p>Grafik kehadiran akan ditampilkan di sini</p>
              <p className="text-sm">Rata-rata: {stats.rataRataKehadiran}%</p>
            </div>
          </div>
        </Card>

        <Card
          title="Aktivitas Terbaru"
          action={
            <button className="flex items-center gap-1 text-sm text-blue-500">
              <Filter size={16} />
              Filter
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b dark:border-gray-700">
                  <th className="text-left py-2">Nama</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {stats.aktivitasTerbaru.map((item, index) => (
                  <tr key={index} className="border-b dark:border-gray-700">
                    <td className="py-2">{item.siswa?.nama || "N/A"}</td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          item.status === "hadir"
                            ? "bg-green-100 text-green-800"
                            : item.status === "terlambat"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2 text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Notifikasi Penting */}
      <Card title="Notifikasi Sistem" color="warning">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-yellow-500 mt-1" />
          <div>
            <p className="font-medium">Perhatian!</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Terdapat {stats.keterlambatanHariIni} siswa yang terlambat hari
              ini. Silakan periksa laporan keterlambatan untuk detail lebih
              lanjut.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

// Helper functions
const convertToCSV = (data) => {
  const headers = Object.keys(data[0] || {});
  const rows = data.map((row) =>
    headers.map((header) => JSON.stringify(row[header] || "")).join(","),
  );
  return [headers.join(","), ...rows].join("\n");
};

const downloadCSV = (csv, filename) => {
  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

export default AdminDashboard;
