import { useState, useEffect } from "react";
import { Search, User, Book, Clock, CheckCircle } from "lucide-react";
import { fetchSiswa, recordAbsensi } from "../../utils/supabaseClient";
import { formatTime } from "../../utils/helpers";
import Card from "../Common/Card";
import Button from "../Common/Button";
import { useToast } from "../../hooks/useToast";
import LoadingSpinner from "../UI/LoadingSpinner";

const ManualInput = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [siswaList, setSiswaList] = useState([]);
  const [filteredSiswa, setFilteredSiswa] = useState([]);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [keterangan, setKeterangan] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recentAttendance, setRecentAttendance] = useState([]);

  const { showSuccess, showError } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredSiswa([]);
      return;
    }

    const filtered = siswaList.filter(
      (siswa) =>
        siswa.nis.toLowerCase().includes(searchQuery.toLowerCase()) ||
        siswa.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        siswa.kelas.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    setFilteredSiswa(filtered.slice(0, 10));
  }, [searchQuery, siswaList]);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: siswa } = await fetchSiswa();
      setSiswaList(siswa || []);
    } catch (error) {
      showError("Gagal memuat data siswa");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSiswa = (siswa) => {
    setSelectedSiswa(siswa);
    setSearchQuery("");
    setFilteredSiswa([]);
  };

  const handleSubmit = async () => {
    if (!selectedSiswa) {
      showError("Pilih siswa terlebih dahulu");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await recordAbsensi(
        selectedSiswa.id,
        "manual",
        keterangan,
      );

      if (error) throw error;

      showSuccess(`Absensi ${selectedSiswa.nama} berhasil dicatat!`);

      // Add to recent attendance
      const newAttendance = {
        id: Date.now(),
        siswa: selectedSiswa,
        waktu: new Date(),
        keterangan,
      };

      setRecentAttendance((prev) => [newAttendance, ...prev.slice(0, 4)]);

      // Reset form
      setSelectedSiswa(null);
      setKeterangan("");
    } catch (error) {
      showError("Gagal mencatat absensi: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setSelectedSiswa(null);
    setKeterangan("");
  };

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Search className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Cari Siswa</h2>
              <p className="text-gray-600 text-sm">
                Cari berdasarkan NIS, nama, atau kelas
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Masukkan NIS, nama, atau kelas..."
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={loading}
            />
          </div>

          {/* Search Results */}
          {filteredSiswa.length > 0 && !selectedSiswa && (
            <div className="mt-4 border border-gray-200 rounded-xl overflow-hidden">
              {filteredSiswa.map((siswa) => (
                <button
                  key={siswa.id}
                  onClick={() => handleSelectSiswa(siswa)}
                  className="w-full p-4 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {siswa.nama}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {siswa.nis} • {siswa.kelas}
                      </p>
                    </div>
                    <div className="p-2 bg-primary-50 rounded-lg">
                      <User className="w-4 h-4 text-primary-600" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="mt-4 flex items-center justify-center py-8">
              <LoadingSpinner />
            </div>
          )}
        </div>
      </Card>

      {/* Selected Student Form */}
      {selectedSiswa && (
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Konfirmasi Absensi</h2>
                  <p className="text-gray-600 text-sm">
                    Konfirmasi data siswa dan tambahkan keterangan
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={handleCancel}>
                Batal
              </Button>
            </div>

            {/* Student Info */}
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {selectedSiswa.nama}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <p className="text-sm text-gray-600">NIS</p>
                      <p className="font-semibold">{selectedSiswa.nis}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kelas</p>
                      <p className="font-semibold">{selectedSiswa.kelas}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Jenis Kelamin</p>
                      <p className="font-semibold">
                        {selectedSiswa.jenis_kelamin === "L"
                          ? "Laki-laki"
                          : "Perempuan"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Waktu</p>
                      <p className="font-semibold">{formatTime(new Date())}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Keterangan Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Keterangan (Opsional)
              </label>
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: Lupa membawa kartu barcode, sakit, izin, dll."
                className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                rows={3}
              />
              <p className="text-sm text-gray-500 mt-2">
                Keterangan akan dicatat dalam riwayat absensi
              </p>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              loading={submitting}
              fullWidth
              className="py-3 text-lg"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Konfirmasi Hadir
            </Button>
          </div>
        </Card>
      )}

      {/* Recent Attendance */}
      {recentAttendance.length > 0 && (
        <Card>
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Absensi Terbaru</h2>
                <p className="text-gray-600 text-sm">
                  5 absensi manual terakhir
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {recentAttendance.map((attendance) => (
              <div
                key={attendance.id}
                className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {attendance.siswa.nama}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {attendance.siswa.kelas} • {formatTime(attendance.waktu)}
                    </p>
                    {attendance.keterangan && (
                      <p className="text-sm text-gray-600 mt-1">
                        Keterangan: {attendance.keterangan}
                      </p>
                    )}
                  </div>
                  <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                    Manual
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default ManualInput;
