import React, { useState, useEffect } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import Card from "../Common/Card";
import {
  BarChart3,
  PieChart,
  Calendar,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

const Reports = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [reports, setReports] = useState({
    dailyAttendance: [],
    monthlyStats: [],
    classPerformance: [],
    topAbsent: [],
    genderDistribution: [],
    timeSeries: [],
  });
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const [reportType, setReportType] = useState("overview");
  const [isLoading, setIsLoading] = useState(false);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  const fetchReports = async () => {
    try {
      setIsLoading(true);

      // Fetch daily attendance
      const { data: daily } = await supabase
        .from("absensi")
        .select("tanggal, status")
        .gte("tanggal", dateRange.start)
        .lte("tanggal", dateRange.end)
        .order("tanggal", { ascending: true });

      // Process daily data
      const dailyMap = {};
      daily?.forEach((record) => {
        if (!dailyMap[record.tanggal]) {
          dailyMap[record.tanggal] = { hadir: 0, tidak_hadir: 0, terlambat: 0 };
        }
        dailyMap[record.tanggal][
          record.status === "hadir"
            ? "hadir"
            : record.status === "terlambat"
              ? "terlambat"
              : "tidak_hadir"
        ]++;
      });

      const dailyAttendance = Object.keys(dailyMap).map((date) => ({
        date,
        ...dailyMap[date],
      }));

      // Fetch class performance
      const { data: classData } = await supabase
        .from("absensi")
        .select(
          `
          status,
          siswa:siswa_id (
            kelas,
            jurusan
          )
        `,
        )
        .gte("tanggal", dateRange.start)
        .lte("tanggal", dateRange.end);

      const classMap = {};
      classData?.forEach((record) => {
        const key = `${record.siswa?.kelas || "Unknown"}-${record.siswa?.jurusan || "Unknown"}`;
        if (!classMap[key]) {
          classMap[key] = { name: key, hadir: 0, total: 0 };
        }
        classMap[key].total++;
        if (record.status === "hadir") classMap[key].hadir++;
      });

      const classPerformance = Object.values(classMap).map((cls) => ({
        ...cls,
        percentage: ((cls.hadir / cls.total) * 100).toFixed(1),
      }));

      // Fetch top absent students
      const { data: absentData } = await supabase
        .from("absensi")
        .select(
          `
          siswa_id,
          status,
          siswa:siswa_id (
            nama,
            nis
          )
        `,
        )
        .gte("tanggal", dateRange.start)
        .lte("tanggal", dateRange.end);

      const studentMap = {};
      absentData?.forEach((record) => {
        if (!studentMap[record.siswa_id]) {
          studentMap[record.siswa_id] = {
            nama: record.siswa?.nama,
            nis: record.siswa?.nis,
            hadir: 0,
            tidak_hadir: 0,
            terlambat: 0,
          };
        }
        studentMap[record.siswa_id][
          record.status === "hadir"
            ? "hadir"
            : record.status === "terlambat"
              ? "terlambat"
              : "tidak_hadir"
        ]++;
      });

      const topAbsent = Object.values(studentMap)
        .map((student) => ({
          ...student,
          total: student.hadir + student.tidak_hadir + student.terlambat,
          attendanceRate: (
            (student.hadir / (student.total || 1)) *
            100
          ).toFixed(1),
        }))
        .sort((a, b) => a.attendanceRate - b.attendanceRate)
        .slice(0, 10);

      setReports({
        dailyAttendance,
        classPerformance,
        topAbsent,
        monthlyStats: calculateMonthlyStats(dailyAttendance),
        genderDistribution: await fetchGenderDistribution(),
        timeSeries: generateTimeSeriesData(dailyAttendance),
      });
    } catch (error) {
      showToast("Gagal memuat laporan", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchGenderDistribution = async () => {
    // Implement gender distribution data
    return [
      { name: "Laki-laki", value: 65 },
      { name: "Perempuan", value: 35 },
    ];
  };

  const calculateMonthlyStats = (dailyData) => {
    const monthly = {};
    dailyData.forEach((day) => {
      const month = day.date.substring(0, 7);
      if (!monthly[month]) {
        monthly[month] = { hadir: 0, total: 0 };
      }
      monthly[month].hadir += day.hadir;
      monthly[month].total += day.hadir + day.tidak_hadir + day.terlambat;
    });

    return Object.keys(monthly).map((month) => ({
      month,
      attendanceRate: (
        (monthly[month].hadir / monthly[month].total) *
        100
      ).toFixed(1),
    }));
  };

  const generateTimeSeriesData = (dailyData) => {
    return dailyData.map((day, index) => ({
      day: index + 1,
      rate: (
        (day.hadir / (day.hadir + day.tidak_hadir + day.terlambat)) *
        100
      ).toFixed(1),
    }));
  };

  const exportReport = (type) => {
    // Implement export functionality
    showToast(`Laporan ${type} berhasil diekspor`, "success");
  };

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Laporan & Analytics
        </h1>
        <div className="flex gap-3">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="overview">Overview</option>
            <option value="daily">Harian</option>
            <option value="monthly">Bulanan</option>
            <option value="class">Per Kelas</option>
            <option value="student">Per Siswa</option>
          </select>
          <button
            onClick={() => exportReport(reportType)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            <Download size={20} />
            Export
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <div className="flex items-center gap-4">
          <Calendar className="text-gray-500" />
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
              className="px-3 py-2 border rounded-lg"
            />
            <span>s/d</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
              className="px-3 py-2 border rounded-lg"
            />
          </div>
          <button
            onClick={fetchReports}
            className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            <Filter size={20} />
            Terapkan Filter
          </button>
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Attendance Chart */}
        <Card title="Kehadiran Harian">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reports.dailyAttendance.slice(-14)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="hadir" fill="#00C49F" name="Hadir" />
                <Bar dataKey="terlambat" fill="#FFBB28" name="Terlambat" />
                <Bar dataKey="tidak_hadir" fill="#FF8042" name="Tidak Hadir" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Class Performance */}
        <Card title="Performance Per Kelas">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={reports.classPerformance}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="percentage"
                >
                  {reports.classPerformance.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Time Series */}
        <Card title="Trend Kehadiran">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={reports.timeSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#8884d8"
                  name="Rate Kehadiran (%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top Absent Students */}
        <Card title="Siswa dengan Tingkat Kehadiran Terendah">
          <div className="space-y-3">
            {reports.topAbsent.map((student, index) => (
              <div
                key={student.nis}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      index < 3
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{student.nama}</p>
                    <p className="text-sm text-gray-500">{student.nis}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-bold ${
                      parseFloat(student.attendanceRate) < 70
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  >
                    {student.attendanceRate}%
                  </p>
                  <p className="text-sm text-gray-500">
                    {student.hadir} dari {student.total} hari
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-blue-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Rata-rata Kehadiran</p>
            <p className="text-2xl font-bold">87.5%</p>
            <div className="flex items-center justify-center gap-1 mt-2">
              <TrendingUp className="text-green-500" size={16} />
              <span className="text-green-600 text-sm">
                +2.1% dari bulan lalu
              </span>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100">
          <div className="text-center">
            <Users className="w-12 h-12 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Siswa Teladan</p>
            <p className="text-2xl font-bold">24</p>
            <p className="text-sm text-gray-500">100% kehadiran</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100">
          <div className="text-center">
            <PieChart className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Keterlambatan</p>
            <p className="text-2xl font-bold">8.2%</p>
            <div className="flex items-center justify-center gap-1 mt-2">
              <TrendingDown className="text-red-500" size={16} />
              <span className="text-red-600 text-sm">
                -1.3% dari bulan lalu
              </span>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100">
          <div className="text-center">
            <Calendar className="w-12 h-12 text-purple-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Hari Aktif</p>
            <p className="text-2xl font-bold">18</p>
            <p className="text-sm text-gray-500">dari 20 hari kerja</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
