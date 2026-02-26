import React, { useState, useEffect, useRef } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import Card from "../Common/Card";
import {
  Download,
  Printer,
  QrCode,
  Users,
  Filter,
  RefreshCw,
} from "lucide-react";
import * as htmlToImage from "html-to-image";
import jsPDF from "jspdf";

const BarcodeGenerator = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [siswaList, setSiswaList] = useState([]);
  const [selectedSiswa, setSelectedSiswa] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [template, setTemplate] = useState("default");
  const [batchSize, setBatchSize] = useState(10);
  const barcodeRefs = useRef({});

  const templates = {
    default: {
      title: "Kartu Absensi Siswa",
      showPhoto: false,
      showLogo: true,
      layout: "vertical",
    },
    simple: {
      title: "Kartu Absensi",
      showPhoto: true,
      showLogo: false,
      layout: "horizontal",
    },
    premium: {
      title: "Kartu Identitas Siswa",
      showPhoto: true,
      showLogo: true,
      layout: "vertical",
      background: "gradient",
    },
  };

  const fetchSiswa = async () => {
    try {
      const { data, error } = await supabase
        .from("siswa")
        .select("*")
        .eq("status", "aktif")
        .order("nama", { ascending: true });

      if (error) throw error;
      setSiswaList(data || []);
    } catch (error) {
      showToast("Gagal memuat data siswa", "error");
    }
  };

  const generateBarcode = (nis, nama) => {
    // Simple barcode generation using Canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = 200;
    canvas.height = 50;

    // Draw barcode pattern
    ctx.fillStyle = "#000";
    for (let i = 0; i < nis.length; i++) {
      const barHeight = 30 + parseInt(nis[i]) * 2;
      const barWidth = 8;
      ctx.fillRect(10 + i * 10, 10, barWidth, barHeight);
    }

    // Add NIS text
    ctx.fillStyle = "#000";
    ctx.font = "12px Arial";
    ctx.fillText(nis, 10, 45);

    return canvas.toDataURL();
  };

  const generateSingleBarcode = async (siswa) => {
    try {
      const barcodeData = generateBarcode(siswa.nis, siswa.nama);

      // Save to database
      const { error } = await supabase.from("siswa_barcode").upsert(
        {
          nis: siswa.nis,
          barcode_data: barcodeData,
          generated_at: new Date().toISOString(),
        },
        { onConflict: "nis" },
      );

      if (error) throw error;

      return barcodeData;
    } catch (error) {
      console.error("Error generating barcode:", error);
      return null;
    }
  };

  const generateBatchBarcodes = async () => {
    if (selectedSiswa.length === 0) {
      showToast("Pilih siswa terlebih dahulu", "warning");
      return;
    }

    setIsGenerating(true);
    try {
      const batch = selectedSiswa.slice(0, batchSize);
      const results = await Promise.all(
        batch.map((siswa) => generateSingleBarcode(siswa)),
      );

      showToast(`${batch.length} barcode berhasil digenerate`, "success");

      // Simpan barcode ke state untuk ditampilkan
      const updatedList = siswaList.map((s) => {
        if (batch.find((b) => b.nis === s.nis)) {
          return { ...s, barcode: results.find((r) => r !== null) };
        }
        return s;
      });
      setSiswaList(updatedList);
    } catch (error) {
      showToast("Gagal generate barcode batch", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const doc = new jsPDF();
      const selected = siswaList.filter((s) => selectedSiswa.includes(s.nis));

      for (let i = 0; i < selected.length; i++) {
        if (i > 0) doc.addPage();

        const siswa = selected[i];
        const barcodeElement = barcodeRefs.current[siswa.nis];

        if (barcodeElement) {
          const imgData = await htmlToImage.toPng(barcodeElement);
          doc.addImage(imgData, "PNG", 10, 10, 180, 80);
        }

        // Add student info
        doc.setFontSize(12);
        doc.text(`NIS: ${siswa.nis}`, 10, 100);
        doc.text(`Nama: ${siswa.nama}`, 10, 110);
        doc.text(`Kelas: ${siswa.kelas} ${siswa.jurusan}`, 10, 120);
      }

      doc.save(`barcode_siswa_${new Date().toISOString().split("T")[0]}.pdf`);
      showToast("PDF berhasil diunduh", "success");
    } catch (error) {
      showToast("Gagal membuat PDF", "error");
    }
  };

  const selectAll = () => {
    if (selectedSiswa.length === siswaList.length) {
      setSelectedSiswa([]);
    } else {
      setSelectedSiswa(siswaList.map((s) => s.nis));
    }
  };

  useEffect(() => {
    fetchSiswa();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Barcode Generator
        </h1>
        <div className="flex gap-3">
          <button
            onClick={downloadPDF}
            disabled={selectedSiswa.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
          >
            <Download size={20} />
            Download PDF
          </button>
          <button
            onClick={generateBatchBarcodes}
            disabled={isGenerating || selectedSiswa.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="animate-spin" size={20} />
            ) : (
              <QrCode size={20} />
            )}
            {isGenerating ? "Generating..." : "Generate Barcode"}
          </button>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-2">Template</label>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full p-2 border rounded"
            >
              {Object.keys(templates).map((key) => (
                <option key={key} value={key}>
                  {templates[key].title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-2">Batch Size</label>
            <select
              value={batchSize}
              onChange={(e) => setBatchSize(parseInt(e.target.value))}
              className="w-full p-2 border rounded"
            >
              <option value={5}>5 per batch</option>
              <option value={10}>10 per batch</option>
              <option value={20}>20 per batch</option>
              <option value={50}>50 per batch</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={selectAll}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              <Users size={20} />
              {selectedSiswa.length === siswaList.length
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>
        </div>
      </Card>

      {/* Student List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Daftar Siswa">
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {siswaList.map((siswa) => (
              <div
                key={siswa.nis}
                className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  selectedSiswa.includes(siswa.nis)
                    ? "bg-blue-50 dark:bg-blue-900 border-blue-300"
                    : ""
                }`}
                onClick={() => {
                  setSelectedSiswa((prev) =>
                    prev.includes(siswa.nis)
                      ? prev.filter((n) => n !== siswa.nis)
                      : [...prev, siswa.nis],
                  );
                }}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedSiswa.includes(siswa.nis)}
                    onChange={() => {}}
                    className="rounded"
                  />
                  <div>
                    <p className="font-medium">{siswa.nama}</p>
                    <p className="text-sm text-gray-500">
                      {siswa.nis} • {siswa.kelas} {siswa.jurusan}
                    </p>
                  </div>
                </div>
                {siswa.barcode && (
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                    Barcode Ready
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Preview */}
        <Card title="Preview Barcode">
          <div className="space-y-6">
            {selectedSiswa.slice(0, 3).map((nis) => {
              const siswa = siswaList.find((s) => s.nis === nis);
              if (!siswa) return null;

              return (
                <div
                  key={nis}
                  ref={(el) => (barcodeRefs.current[nis] = el)}
                  className="border rounded-lg p-4"
                >
                  <div
                    className={`flex ${
                      templates[template].layout === "horizontal"
                        ? "flex-row"
                        : "flex-col"
                    } gap-4`}
                  >
                    {templates[template].showLogo && (
                      <div className="bg-blue-500 text-white w-12 h-12 flex items-center justify-center rounded-lg">
                        <QrCode size={24} />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-bold">{siswa.nama}</h3>
                      <p className="text-sm text-gray-600">{siswa.nis}</p>
                      <p className="text-sm">
                        {siswa.kelas} {siswa.jurusan}
                      </p>
                    </div>
                    <div className="mt-4">
                      <img
                        src={
                          siswa.barcode ||
                          generateBarcode(siswa.nis, siswa.nama)
                        }
                        alt="Barcode"
                        className="h-16"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            {selectedSiswa.length > 3 && (
              <p className="text-center text-gray-500">
                + {selectedSiswa.length - 3} siswa lainnya
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default BarcodeGenerator;
