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
  Upload,
  Download,
  Search,
  Filter,
  QrCode,
} from "lucide-react";

const SiswaManager = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [siswa, setSiswa] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    kelas: "",
    status: "",
  });
  const [csvFile, setCsvFile] = useState(null);

  const columns = [
    { key: "nis", label: "NIS", sortable: true },
    { key: "nama", label: "Nama Lengkap", sortable: true },
    { key: "kelas", label: "Kelas", sortable: true },
    { key: "jurusan", label: "Jurusan" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Aksi" },
  ];

  const fetchSiswa = async () => {
    try {
      setIsLoading(true);
      let query = supabase.from("siswa").select("*");

      if (searchTerm) {
        query = query.or(
          `nama.ilike.%${searchTerm}%,nis.ilike.%${searchTerm}%`,
        );
      }

      if (filters.kelas) {
        query = query.eq("kelas", filters.kelas);
      }

      if (filters.status) {
        query = query.eq("status", filters.status);
      }

      const { data, error } = await query.order("nama", { ascending: true });

      if (error) throw error;
      setSiswa(data || []);
    } catch (error) {
      showToast("Gagal memuat data siswa", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (nis) => {
    try {
      const { error } = await supabase.from("siswa").delete().eq("nis", nis);

      if (error) throw error;

      showToast("Siswa berhasil dihapus", "success");
      fetchSiswa();
    } catch (error) {
      showToast("Gagal menghapus siswa", "error");
    }
  };

  const handleImportCSV = async () => {
    if (!csvFile) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const csv = e.target.result;
        const lines = csv.split("\n");
        const headers = lines[0].split(",");

        const data = lines.slice(1).map((line) => {
          const values = line.split(",");
          return headers.reduce((obj, header, index) => {
            obj[header.trim()] = values[index]?.trim() || "";
            return obj;
          }, {});
        });

        // Insert data ke database
        const { error } = await supabase
          .from("siswa")
          .upsert(data, { onConflict: "nis" });

        if (error) throw error;

        showToast(`${data.length} siswa berhasil diimpor`, "success");
        setShowImportModal(false);
        setCsvFile(null);
        fetchSiswa();
      } catch (error) {
        showToast("Gagal mengimpor data", "error");
      }
    };
    reader.readAsText(csvFile);
  };

  const generateBulkBarcode = async () => {
    try {
      // Implementasi generate barcode untuk semua siswa
      showToast("Generating barcode untuk semua siswa...", "info");
      // Logic untuk generate dan download barcode PDF
    } catch (error) {
      showToast("Gagal generate barcode", "error");
    }
  };

  useEffect(() => {
    fetchSiswa();
  }, [searchTerm, filters]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Manajemen Siswa
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            <Upload size={20} />
            Import CSV
          </button>
          <button
            onClick={generateBulkBarcode}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          >
            <QrCode size={20} />
            Generate Barcode
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            <Plus size={20} />
            Tambah Siswa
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
                placeholder="Cari NIS atau nama siswa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>
          <select
            value={filters.kelas}
            onChange={(e) => setFilters({ ...filters, kelas: e.target.value })}
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">Semua Kelas</option>
            <option value="10">Kelas 10</option>
            <option value="11">Kelas 11</option>
            <option value="12">Kelas 12</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="alumni">Alumni</option>
            <option value="pindah">Pindah</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={siswa.map((s) => ({
            ...s,
            actions: (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedSiswa(s);
                    setShowModal(true);
                  }}
                  className="p-1 text-blue-500 hover:bg-blue-50 rounded"
                >
                  <Edit size={18} />
                </button>
                <ConfirmationDialog
                  title="Hapus Siswa"
                  message={`Apakah Anda yakin ingin menghapus ${s.nama}?`}
                  onConfirm={() => handleDelete(s.nis)}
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
          setSelectedSiswa(null);
        }}
        title={selectedSiswa ? "Edit Siswa" : "Tambah Siswa Baru"}
      >
        <SiswaForm
          siswa={selectedSiswa}
          onSuccess={() => {
            setShowModal(false);
            setSelectedSiswa(null);
            fetchSiswa();
          }}
        />
      </Modal>

      {/* Import Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Import Data Siswa"
      >
        <div className="space-y-4">
          <div>
            <label className="block mb-2">File CSV</label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full p-2 border rounded"
            />
            <p className="text-sm text-gray-500 mt-2">
              Format CSV: nis,nama,kelas,jurusan,email,telepon
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowImportModal(false)}
              className="px-4 py-2 border rounded-lg"
            >
              Batal
            </button>
            <button
              onClick={handleImportCSV}
              disabled={!csvFile}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
            >
              Import
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// Form Component untuk Add/Edit
const SiswaForm = ({ siswa, onSuccess }) => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    nis: siswa?.nis || "",
    nama: siswa?.nama || "",
    kelas: siswa?.kelas || "",
    jurusan: siswa?.jurusan || "",
    email: siswa?.email || "",
    telepon: siswa?.telepon || "",
    alamat: siswa?.alamat || "",
    status: siswa?.status || "aktif",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (siswa) {
        // Update
        const { error } = await supabase
          .from("siswa")
          .update(formData)
          .eq("nis", siswa.nis);

        if (error) throw error;
        showToast("Data siswa berhasil diperbarui", "success");
      } else {
        // Insert
        const { error } = await supabase.from("siswa").insert([formData]);

        if (error) throw error;
        showToast("Siswa berhasil ditambahkan", "success");
      }
      onSuccess();
    } catch (error) {
      showToast("Gagal menyimpan data", "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block mb-2">NIS</label>
          <input
            type="text"
            value={formData.nis}
            onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
            className="w-full p-2 border rounded"
            required
            disabled={!!siswa}
          />
        </div>
        <div>
          <label className="block mb-2">Nama Lengkap</label>
          <input
            type="text"
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div>
          <label className="block mb-2">Kelas</label>
          <select
            value={formData.kelas}
            onChange={(e) =>
              setFormData({ ...formData, kelas: e.target.value })
            }
            className="w-full p-2 border rounded"
            required
          >
            <option value="">Pilih Kelas</option>
            <option value="10">Kelas 10</option>
            <option value="11">Kelas 11</option>
            <option value="12">Kelas 12</option>
          </select>
        </div>
        <div>
          <label className="block mb-2">Jurusan</label>
          <select
            value={formData.jurusan}
            onChange={(e) =>
              setFormData({ ...formData, jurusan: e.target.value })
            }
            className="w-full p-2 border rounded"
            required
          >
            <option value="">Pilih Jurusan</option>
            <option value="IPA">IPA</option>
            <option value="IPS">IPS</option>
            <option value="Bahasa">Bahasa</option>
            <option value="Teknik">Teknik</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block mb-2">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="w-full p-2 border rounded"
          />
        </div>
        <div>
          <label className="block mb-2">Telepon</label>
          <input
            type="tel"
            value={formData.telepon}
            onChange={(e) =>
              setFormData({ ...formData, telepon: e.target.value })
            }
            className="w-full p-2 border rounded"
          />
        </div>
      </div>
      <div>
        <label className="block mb-2">Alamat</label>
        <textarea
          value={formData.alamat}
          onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
          className="w-full p-2 border rounded"
          rows="3"
        />
      </div>
      <div>
        <label className="block mb-2">Status</label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          className="w-full p-2 border rounded"
        >
          <option value="aktif">Aktif</option>
          <option value="alumni">Alumni</option>
          <option value="pindah">Pindah</option>
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={() => onSuccess()}
          className="px-4 py-2 border rounded-lg"
        >
          Batal
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          {siswa ? "Update" : "Simpan"}
        </button>
      </div>
    </form>
  );
};

export default SiswaManager;
