import { useState, useRef, useEffect } from "react";
import {
  Camera,
  Scan,
  CheckCircle,
  XCircle,
  User,
  Clock,
  Zap,
} from "lucide-react";
import { useScanner } from "../../hooks/useScanner";
import { recordAbsensi, fetchSiswa } from "../../utils/supabaseClient";
import { formatTime } from "../../utils/helpers";
import Card from "../Common/Card";
import Button from "../Common/Button";
import { useToast } from "../../hooks/useToast";
import LoadingSpinner from "../UI/LoadingSpinner";

const Scanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [siswaList, setSiswaList] = useState([]);
  const [stats, setStats] = useState({ today: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const scannerRef = useRef();
  const { showSuccess, showError } = useToast();
  const {
    scannerRef: quaggaRef,
    scannerActive,
    scanResult: quaggaResult,
    startScanner,
    stopScanner,
    resetScanner,
    isLoading: scannerLoading,
  } = useScanner();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (quaggaResult?.code) {
      handleBarcodeScanned(quaggaResult.code);
    }
  }, [quaggaResult]);

  const loadData = async () => {
    try {
      const { data: siswa } = await fetchSiswa();
      setSiswaList(siswa || []);
      setStats({ today: 0, total: siswa?.length || 0 });
    } catch (error) {
      showError("Gagal memuat data siswa");
    }
  };

  const handleStartScan = async () => {
    try {
      await startScanner();
      setIsScanning(true);
      showSuccess("Scanner siap digunakan");
    } catch (error) {
      showError("Gagal memulai scanner: " + error.message);
    }
  };

  const handleStopScan = () => {
    stopScanner();
    setIsScanning(false);
    resetScanner();
  };

  const handleBarcodeScanned = async (barcode) => {
    try {
      setLoading(true);

      // Find student by NIS
      const siswa = siswaList.find((s) => s.nis === barcode);

      if (!siswa) {
        showError("Siswa tidak ditemukan");
        return;
      }

      // Record attendance
      const { data, error } = await recordAbsensi(siswa.id, "scan");

      if (error) throw error;

      setScanResult({
        siswa,
        absensi: data,
        waktu: new Date(),
      });

      showSuccess(`Absensi ${siswa.nama} berhasil dicatat!`);

      // Update stats
      setStats((prev) => ({
        ...prev,
        today: prev.today + 1,
      }));

      // Auto clear after 5 seconds
      setTimeout(() => {
        setScanResult(null);
      }, 5000);
    } catch (error) {
      showError("Gagal mencatat absensi: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-50 rounded-xl">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Siswa</p>
                <h3 className="text-2xl font-bold">{stats.total}</h3>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-50 rounded-xl">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Hadir Hari Ini</p>
                <h3 className="text-2xl font-bold">{stats.today}</h3>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-50 rounded-xl">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Persentase</p>
                <h3 className="text-2xl font-bold">
                  {stats.total
                    ? Math.round((stats.today / stats.total) * 100)
                    : 0}
                  %
                </h3>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Scanner Section */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-50 rounded-lg">
                <Scan className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Scan Barcode Siswa</h2>
                <p className="text-gray-600 text-sm">
                  Arahkan kamera ke barcode siswa
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={isScanning ? "danger" : "primary"}
                onClick={isScanning ? handleStopScan : handleStartScan}
                loading={scannerLoading}
                icon={isScanning ? XCircle : Camera}
              >
                {isScanning ? "Hentikan Scan" : "Mulai Scan"}
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div
            ref={scannerRef}
            className="relative aspect-video bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl overflow-hidden"
          >
            {/* Scanner container */}
            <div ref={quaggaRef} className="w-full h-full" />

            {!isScanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/90">
                  <Camera className="w-16 h-16 text-primary-600 mb-4 mx-auto" />
                  <p className="text-center text-gray-600">
                    Klik "Mulai Scan" untuk mengaktifkan kamera
                  </p>
                </div>
              </div>
            )}

            {/* Scanner overlay */}
            {isScanning && (
              <div className="absolute inset-0">
                <div className="absolute inset-0 border-2 border-primary-500/50 rounded-2xl animate-pulse" />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-1 bg-primary-500 animate-pulse" />
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Zap className="w-4 h-4" />
              <span>Gunakan dalam cahaya cukup</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Scan className="w-4 h-4" />
              <span>Jaga jarak 15-30 cm</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Scan Result */}
      {scanResult && (
        <Card className="border-green-200 bg-green-50">
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-green-900">
                  Absensi Berhasil!
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-green-700">Nama Siswa</p>
                    <p className="font-semibold">{scanResult.siswa.nama}</p>
                  </div>
                  <div>
                    <p className="text-sm text-green-700">Kelas</p>
                    <p className="font-semibold">{scanResult.siswa.kelas}</p>
                  </div>
                  <div>
                    <p className="text-sm text-green-700">NIS</p>
                    <p className="font-semibold">{scanResult.siswa.nis}</p>
                  </div>
                  <div>
                    <p className="text-sm text-green-700">Waktu</p>
                    <p className="font-semibold">
                      {formatTime(scanResult.waktu)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">Memproses absensi...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
