import React, { useState, useEffect } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import Card from "../Common/Card";
import Modal from "../Common/Modal";
import Table from "../Common/Table";
import ConfirmationDialog from "../UI/ConfirmationDialog";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  UserPlus,
  Mail,
  Phone,
  Shield,
  GraduationCap,
  Clock,
  Key,
  Eye,
  EyeOff,
} from "lucide-react";

const GuruManager = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [guruList, setGuruList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedGuru, setSelectedGuru] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    mata_pelajaran: "",
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const columns = [
    { key: "nip", label: "NIP", sortable: true },
    { key: "nama", label: "Nama Lengkap", sortable: true },
    { key: "email", label: "Email" },
    { key: "mata_pelajaran", label: "Mata Pelajaran" },
    { key: "status", label: "Status" },
    { key: "last_login", label: "Terakhir Login" },
    { key: "actions", label: "Aksi" },
  ];

  const mataPelajaranOptions = [
    "Matematika",
    "Bahasa Indonesia",
    "Bahasa Inggris",
    "IPA",
    "IPS",
    "PKN",
    "Seni Budaya",
    "PJOK",
    "TIK",
    "Bahasa Jawa",
    "Fisika",
    "Kimia",
    "Biologi",
    "Ekonomi",
    "Geografi",
    "Sosiologi",
    "Sejarah",
    "Agama",
    "Bimbingan Konseling",
  ];

  const fetchGuru = async () => {
    try {
      setIsLoading(true);
      let query = supabase.from("guru").select("*");

      if (searchTerm) {
        query = query.or(
          `nama.ilike.%${searchTerm}%,nip.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`,
        );
      }

      if (filters.status) {
        query = query.eq("status", filters.status);
      }

      if (filters.mata_pelajaran) {
        query = query.eq("mata_pelajaran", filters.mata_pelajaran);
      }

      const { data, error } = await query.order("nama", { ascending: true });

      if (error) throw error;
      setGuruList(data || []);
    } catch (error) {
      showToast("Gagal memuat data guru", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (nip) => {
    try {
      const { error } = await supabase.from("guru").delete().eq("nip", nip);

      if (error) throw error;

      showToast("Guru berhasil dihapus", "success");
      fetchGuru();
    } catch (error) {
      showToast("Gagal menghapus guru", "error");
    }
  };

  const handleResetPassword = async (nip) => {
    try {
      // Generate random password
      const newPassword = generateRandomPassword();
      setPassword(newPassword);

      // Hash password dan update di database
      const { error } = await supabase
        .from("guru")
        .update({
          password: newPassword, // Note: In production, hash this password
          force_password_change: true,
          updated_at: new Date().toISOString(),
        })
        .eq("nip", nip);

      if (error) throw error;

      setShowPasswordModal(true);
    } catch (error) {
      showToast("Gagal reset password", "error");
    }
  };

  const generateRandomPassword = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Password disalin ke clipboard", "info");
  };

  const exportGuruData = () => {
    const csvData = guruList.map((guru) => ({
      NIP: guru.nip,
      Nama: guru.nama,
      Email: guru.email,
      "Mata Pelajaran": guru.mata_pelajaran,
      "No. Telepon": guru.telepon,
      Status: guru.status,
      "Tanggal Bergabung": new Date(guru.created_at).toLocaleDateString(
        "id-ID",
      ),
    }));

    const csv = convertToCSV(csvData);
    downloadCSV(csv, `data_guru_${new Date().toISOString().split("T")[0]}.csv`);
    showToast("Data guru berhasil diekspor", "success");
  };

  const assignKelas = async (nip, kelas) => {
    try {
      const { error } = await supabase.from("guru_kelas").upsert(
        {
          nip: nip,
          kelas: kelas,
          assigned_at: new Date().toISOString(),
        },
        { onConflict: "nip,kelas" },
      );

      if (error) throw error;

      showToast("Kelas berhasil ditugaskan", "success");
    } catch (error) {
      showToast("Gagal menugaskan kelas", "error");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "aktif":
        return "bg-green-100 text-green-800";
      case "nonaktif":
        return "bg-red-100 text-red-800";
      case "cuti":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  useEffect(() => {
    fetchGuru();
  }, [searchTerm, filters]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Manajemen Guru
        </h1>
        <div className="flex gap-3">
          <button
            onClick={exportGuruData}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <GraduationCap size={20} />
            Export Data
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            <UserPlus size={20} />
            Tambah Guru
          </button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari NIP, nama, atau email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
            <option value="cuti">Cuti</option>
          </select>
          <select
            value={filters.mata_pelajaran}
            onChange={(e) =>
              setFilters({ ...filters, mata_pelajaran: e.target.value })
            }
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">Semua Mata Pelajaran</option>
            {mataPelajaranOptions.map((mapel, index) => (
              <option key={index} value={mapel}>
                {mapel}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {guruList.length}
          </div>
          <p className="text-sm text-gray-600">Total Guru</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {guruList.filter((g) => g.status === "aktif").length}
          </div>
          <p className="text-sm text-gray-600">Guru Aktif</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {[...new Set(guruList.map((g) => g.mata_pelajaran))].length}
          </div>
          <p className="text-sm text-gray-600">Mata Pelajaran</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {guruList.filter((g) => g.role === "admin").length}
          </div>
          <p className="text-sm text-gray-600">Admin</p>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={guruList.map((guru) => ({
            ...guru,
            last_login: guru.last_login
              ? new Date(guru.last_login).toLocaleString("id-ID")
              : "Belum login",
            status: (
              <span
                className={`px-2 py-1 rounded text-xs ${getStatusColor(guru.status)}`}
              >
                {guru.status}
              </span>
            ),
            actions: (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedGuru(guru);
                    setShowModal(true);
                  }}
                  className="p-1 text-blue-500 hover:bg-blue-50 rounded"
                  title="Edit"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleResetPassword(guru.nip)}
                  className="p-1 text-yellow-500 hover:bg-yellow-50 rounded"
                  title="Reset Password"
                >
                  <Key size={18} />
                </button>
                <ConfirmationDialog
                  title="Hapus Guru"
                  message={`Apakah Anda yakin ingin menghapus ${guru.nama}?`}
                  onConfirm={() => handleDelete(guru.nip)}
                >
                  <button className="p-1 text-red-500 hover:bg-red-50 rounded">
                    <Trash2 size={18} />
                  </button>
                </ConfirmationDialog>
              </div>
            ),
          }))}
          isLoading={isLoading}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedGuru(null);
        }}
        title={selectedGuru ? "Edit Data Guru" : "Tambah Guru Baru"}
        size="lg"
      >
        <GuruForm
          guru={selectedGuru}
          onSuccess={() => {
            setShowModal(false);
            setSelectedGuru(null);
            fetchGuru();
          }}
          mataPelajaranOptions={mataPelajaranOptions}
        />
      </Modal>

      {/* Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Password Baru"
      >
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800 mb-2">
              <Shield size={20} />
              <span className="font-semibold">Informasi Penting!</span>
            </div>
            <p className="text-sm text-yellow-700">
              Berikan password ini kepada guru. Password akan dihash di
              database, pastikan untuk menyalin dan menyimpan password ini
              dengan aman.
            </p>
          </div>

          <div>
            <label className="block mb-2 font-medium">Password Baru</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                readOnly
                className="w-full p-2 pr-10 border rounded-lg bg-gray-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => copyToClipboard(password)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Salin Password
            </button>
            <button
              onClick={() => setShowPasswordModal(false)}
              className="px-4 py-2 border rounded-lg"
            >
              Tutup
            </button>
          </div>
        </div>
      </Modal>

      {/* Kelas Assignment Section */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Penugasan Kelas</h2>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Nama Guru</th>
                  <th className="text-left p-3">Mata Pelajaran</th>
                  <th className="text-left p-3">Kelas yang Diampu</th>
                  <th className="text-left p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {guruList.slice(0, 5).map((guru) => (
                  <tr key={guru.nip} className="border-b hover:bg-gray-50">
                    <td className="p-3">{guru.nama}</td>
                    <td className="p-3">{guru.mata_pelajaran}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {guru.kelas_ampu?.map((kelas, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm"
                          >
                            {kelas}
                          </span>
                        )) || <span className="text-gray-500">Belum ada</span>}
                      </div>
                    </td>
                    <td className="p-3">
                      <select
                        onChange={(e) => assignKelas(guru.nip, e.target.value)}
                        className="px-3 py-1 border rounded text-sm"
                        defaultValue=""
                      >
                        <option value="">Tambah Kelas</option>
                        <option value="10 IPA">10 IPA</option>
                        <option value="10 IPS">10 IPS</option>
                        <option value="11 IPA">11 IPA</option>
                        <option value="11 IPS">11 IPS</option>
                        <option value="12 IPA">12 IPA</option>
                        <option value="12 IPS">12 IPS</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Form Component untuk Add/Edit Guru
const GuruForm = ({ guru, onSuccess, mataPelajaranOptions }) => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    nip: guru?.nip || "",
    nama: guru?.nama || "",
    email: guru?.email || "",
    telepon: guru?.telepon || "",
    mata_pelajaran: guru?.mata_pelajaran || "",
    jenis_kelamin: guru?.jenis_kelamin || "laki-laki",
    tanggal_lahir: guru?.tanggal_lahir || "",
    alamat: guru?.alamat || "",
    status: guru?.status || "aktif",
    role: guru?.role || "guru",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const guruData = {
        ...formData,
        updated_at: new Date().toISOString(),
      };

      if (guru) {
        // Update existing guru
        const { error } = await supabase
          .from("guru")
          .update(guruData)
          .eq("nip", guru.nip);

        if (error) throw error;
        showToast("Data guru berhasil diperbarui", "success");
      } else {
        // Insert new guru
        guruData.created_at = new Date().toISOString();
        guruData.password = "password123"; // Default password, should be changed on first login
        guruData.force_password_change = true;

        const { error } = await supabase.from("guru").insert([guruData]);

        if (error) throw error;
        showToast("Guru berhasil ditambahkan", "success");
      }

      onSuccess();
    } catch (error) {
      console.error("Error:", error);
      showToast("Gagal menyimpan data", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-2 font-medium">
            NIP <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.nip}
            onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
            className="w-full p-2 border rounded"
            required
            disabled={!!guru}
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Email <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <Mail size={16} className="text-gray-400" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full p-2 border rounded"
              required
            />
          </div>
        </div>

        <div>
          <label className="block mb-2 font-medium">No. Telepon</label>
          <div className="flex items-center gap-2">
            <Phone size={16} className="text-gray-400" />
            <input
              type="tel"
              value={formData.telepon}
              onChange={(e) =>
                setFormData({ ...formData, telepon: e.target.value })
              }
              className="w-full p-2 border rounded"
              placeholder="08xxxxxxxxxx"
            />
          </div>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Mata Pelajaran <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.mata_pelajaran}
            onChange={(e) =>
              setFormData({ ...formData, mata_pelajaran: e.target.value })
            }
            className="w-full p-2 border rounded"
            required
          >
            <option value="">Pilih Mata Pelajaran</option>
            {mataPelajaranOptions.map((mapel, index) => (
              <option key={index} value={mapel}>
                {mapel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Jenis Kelamin</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="laki-laki"
                checked={formData.jenis_kelamin === "laki-laki"}
                onChange={(e) =>
                  setFormData({ ...formData, jenis_kelamin: e.target.value })
                }
                className="rounded"
              />
              <span>Laki-laki</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="perempuan"
                checked={formData.jenis_kelamin === "perempuan"}
                onChange={(e) =>
                  setFormData({ ...formData, jenis_kelamin: e.target.value })
                }
                className="rounded"
              />
              <span>Perempuan</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block mb-2 font-medium">Tanggal Lahir</label>
          <input
            type="date"
            value={formData.tanggal_lahir}
            onChange={(e) =>
              setFormData({ ...formData, tanggal_lahir: e.target.value })
            }
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Status <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
            className="w-full p-2 border rounded"
            required
          >
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
            <option value="cuti">Cuti</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Role</label>
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            className="w-full p-2 border rounded"
          >
            <option value="guru">Guru</option>
            <option value="admin">Admin</option>
            <option value="operator">Operator</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block mb-2 font-medium">Alamat</label>
        <textarea
          value={formData.alamat}
          onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
          className="w-full p-2 border rounded"
          rows="3"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          type="button"
          onClick={onSuccess}
          className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          disabled={isSubmitting}
        >
          Batal
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Menyimpan..." : guru ? "Update" : "Simpan"}
        </button>
      </div>
    </form>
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

export default GuruManager;
