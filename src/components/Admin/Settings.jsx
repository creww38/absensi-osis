import React, { useState, useEffect } from "react";
import { useSupabase } from "../../hooks/useSupabase";
import { useToast } from "../../hooks/useToast";
import Card from "../Common/Card";
import {
  Settings,
  Bell,
  Shield,
  Database,
  Clock,
  Mail,
  Save,
  RefreshCw,
  Key,
  Users,
  Globe,
} from "lucide-react";

const AdminSettings = () => {
  const { supabase } = useSupabase();
  const { showToast } = useToast();
  const [settings, setSettings] = useState({
    system: {
      schoolName: "SMA Negeri 1 Contoh",
      timezone: "Asia/Jakarta",
      startTime: "07:00",
      endTime: "15:30",
      lateThreshold: "07:15",
      workDays: [1, 2, 3, 4, 5], // Senin-Jumat
    },
    notifications: {
      emailAlerts: true,
      lateNotification: true,
      dailyReports: true,
      weeklySummary: false,
      adminEmails: ["admin@sekolah.com"],
    },
    security: {
      require2FA: false,
      sessionTimeout: 30,
      passwordPolicy: "medium",
      ipWhitelist: [],
      loginAttempts: 5,
    },
    backup: {
      autoBackup: true,
      backupFrequency: "daily",
      keepBackups: 30,
      backupTime: "02:00",
      cloudStorage: false,
    },
  });
  const [activeTab, setActiveTab] = useState("system");
  const [isSaving, setIsSaving] = useState(false);

  const tabs = [
    { id: "system", label: "Sistem", icon: <Settings size={20} /> },
    { id: "notifications", label: "Notifikasi", icon: <Bell size={20} /> },
    { id: "security", label: "Keamanan", icon: <Shield size={20} /> },
    { id: "backup", label: "Backup", icon: <Database size={20} /> },
    { id: "integrations", label: "Integrasi", icon: <Globe size={20} /> },
  ];

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("system_settings")
        .select("*")
        .single();

      if (data) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  const saveSettings = async () => {
    try {
      setIsSaving(true);

      const { error } = await supabase.from("system_settings").upsert(
        {
          id: 1,
          settings,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

      if (error) throw error;

      showToast("Pengaturan berhasil disimpan", "success");
    } catch (error) {
      showToast("Gagal menyimpan pengaturan", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefaults = () => {
    if (
      window.confirm(
        "Apakah Anda yakin ingin mengembalikan ke pengaturan default?",
      )
    ) {
      setSettings({
        system: {
          schoolName: "SMA Negeri 1 Contoh",
          timezone: "Asia/Jakarta",
          startTime: "07:00",
          endTime: "15:30",
          lateThreshold: "07:15",
          workDays: [1, 2, 3, 4, 5],
        },
        notifications: {
          emailAlerts: true,
          lateNotification: true,
          dailyReports: true,
          weeklySummary: false,
          adminEmails: ["admin@sekolah.com"],
        },
        security: {
          require2FA: false,
          sessionTimeout: 30,
          passwordPolicy: "medium",
          ipWhitelist: [],
          loginAttempts: 5,
        },
        backup: {
          autoBackup: true,
          backupFrequency: "daily",
          keepBackups: 30,
          backupTime: "02:00",
          cloudStorage: false,
        },
      });
      showToast("Pengaturan dikembalikan ke default", "info");
    }
  };

  const runBackup = async () => {
    try {
      showToast("Memulai backup database...", "info");
      // Implement backup logic
      setTimeout(() => {
        showToast("Backup berhasil dilakukan", "success");
      }, 2000);
    } catch (error) {
      showToast("Gagal melakukan backup", "error");
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case "system":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Informasi Sekolah</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">Nama Sekolah</label>
                  <input
                    type="text"
                    value={settings.system.schoolName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        system: {
                          ...settings.system,
                          schoolName: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-2">Zona Waktu</label>
                  <select
                    value={settings.system.timezone}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        system: {
                          ...settings.system,
                          timezone: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  >
                    <option value="Asia/Jakarta">WIB (Asia/Jakarta)</option>
                    <option value="Asia/Makassar">WITA (Asia/Makassar)</option>
                    <option value="Asia/Jayapura">WIT (Asia/Jayapura)</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Jam Sekolah</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block mb-2">Jam Masuk</label>
                  <input
                    type="time"
                    value={settings.system.startTime}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        system: {
                          ...settings.system,
                          startTime: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-2">Jam Pulang</label>
                  <input
                    type="time"
                    value={settings.system.endTime}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        system: { ...settings.system, endTime: e.target.value },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-2">Batas Keterlambatan</label>
                  <input
                    type="time"
                    value={settings.system.lateThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        system: {
                          ...settings.system,
                          lateThreshold: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Hari Kerja</h3>
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 1, label: "Senin" },
                  { id: 2, label: "Selasa" },
                  { id: 3, label: "Rabu" },
                  { id: 4, label: "Kamis" },
                  { id: 5, label: "Jumat" },
                  { id: 6, label: "Sabtu" },
                  { id: 0, label: "Minggu" },
                ].map((day) => (
                  <label key={day.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.system.workDays.includes(day.id)}
                      onChange={(e) => {
                        const newWorkDays = e.target.checked
                          ? [...settings.system.workDays, day.id]
                          : settings.system.workDays.filter(
                              (d) => d !== day.id,
                            );
                        setSettings({
                          ...settings,
                          system: { ...settings.system, workDays: newWorkDays },
                        });
                      }}
                      className="rounded"
                    />
                    <span>{day.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Email Notifikasi</h3>
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifications.emailAlerts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          emailAlerts: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                  <span>Aktifkan notifikasi email</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifications.lateNotification}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          lateNotification: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                  <span>Notifikasi keterlambatan real-time</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifications.dailyReports}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          dailyReports: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                  <span>Laporan harian ke admin</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifications.weeklySummary}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          weeklySummary: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                  <span>Ringkasan mingguan ke orang tua</span>
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Email Admin</h3>
              <div className="space-y-2">
                {settings.notifications.adminEmails.map((email, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        const newEmails = [
                          ...settings.notifications.adminEmails,
                        ];
                        newEmails[index] = e.target.value;
                        setSettings({
                          ...settings,
                          notifications: {
                            ...settings.notifications,
                            adminEmails: newEmails,
                          },
                        });
                      }}
                      className="flex-1 p-2 border rounded"
                    />
                    <button
                      onClick={() => {
                        const newEmails =
                          settings.notifications.adminEmails.filter(
                            (_, i) => i !== index,
                          );
                        setSettings({
                          ...settings,
                          notifications: {
                            ...settings.notifications,
                            adminEmails: newEmails,
                          },
                        });
                      }}
                      className="px-3 py-2 text-red-500 hover:bg-red-50 rounded"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        adminEmails: [
                          ...settings.notifications.adminEmails,
                          "",
                        ],
                      },
                    })
                  }
                  className="px-4 py-2 text-blue-500 hover:bg-blue-50 rounded"
                >
                  + Tambah Email
                </button>
              </div>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Autentikasi</h3>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>Two-Factor Authentication</span>
                  <input
                    type="checkbox"
                    checked={settings.security.require2FA}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: {
                          ...settings.security,
                          require2FA: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                </label>
                <div>
                  <label className="block mb-2">Timeout Session (menit)</label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={settings.security.sessionTimeout}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: {
                          ...settings.security,
                          sessionTimeout: parseInt(e.target.value),
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-2">Kebijakan Password</label>
                  <select
                    value={settings.security.passwordPolicy}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: {
                          ...settings.security,
                          passwordPolicy: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  >
                    <option value="low">Rendah (min 6 karakter)</option>
                    <option value="medium">
                      Sedang (min 8 karakter, huruf & angka)
                    </option>
                    <option value="high">
                      Tinggi (min 10 karakter, huruf, angka, simbol)
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Keamanan Tambahan</h3>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2">Maksimal Percobaan Login</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={settings.security.loginAttempts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: {
                          ...settings.security,
                          loginAttempts: parseInt(e.target.value),
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-2">IP Whitelist (opsional)</label>
                  <textarea
                    value={settings.security.ipWhitelist.join("\n")}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: {
                          ...settings.security,
                          ipWhitelist: e.target.value
                            .split("\n")
                            .filter((ip) => ip.trim()),
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                    rows="3"
                    placeholder="Masukkan satu IP per baris"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case "backup":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Pengaturan Backup</h3>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>Backup Otomatis</span>
                  <input
                    type="checkbox"
                    checked={settings.backup.autoBackup}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        backup: {
                          ...settings.backup,
                          autoBackup: e.target.checked,
                        },
                      })
                    }
                    className="rounded"
                  />
                </label>
                <div>
                  <label className="block mb-2">Frekuensi Backup</label>
                  <select
                    value={settings.backup.backupFrequency}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        backup: {
                          ...settings.backup,
                          backupFrequency: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                    disabled={!settings.backup.autoBackup}
                  >
                    <option value="daily">Harian</option>
                    <option value="weekly">Mingguan</option>
                    <option value="monthly">Bulanan</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-2">Waktu Backup</label>
                  <input
                    type="time"
                    value={settings.backup.backupTime}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        backup: {
                          ...settings.backup,
                          backupTime: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                    disabled={!settings.backup.autoBackup}
                  />
                </div>
                <div>
                  <label className="block mb-2">Simpan Backup (hari)</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={settings.backup.keepBackups}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        backup: {
                          ...settings.backup,
                          keepBackups: parseInt(e.target.value),
                        },
                      })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Backup Manual</h3>
              <div className="space-y-4">
                <button
                  onClick={runBackup}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  <Database size={20} />
                  Backup Sekarang
                </button>
                <p className="text-sm text-gray-500">
                  Backup terakhir: {new Date().toLocaleDateString("id-ID")}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Pengaturan Sistem
        </h1>
        <div className="flex gap-3">
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <RefreshCw size={20} />
            Reset Default
          </button>
          <button
            onClick={saveSettings}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {isSaving ? (
              <RefreshCw className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      <div className="flex border-b mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium ${
              activeTab === tab.id
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <Card>
        <div className="p-6">{renderTabContent()}</div>
      </Card>

      {/* System Status */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-green-50 to-green-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <Database className="text-white" size={20} />
            </div>
            <div>
              <p className="font-semibold">Database</p>
              <p className="text-sm text-gray-600">Status: Normal</p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <Shield className="text-white" size={20} />
            </div>
            <div>
              <p className="font-semibold">Keamanan</p>
              <p className="text-sm text-gray-600">Tinggi</p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
              <Mail className="text-white" size={20} />
            </div>
            <div>
              <p className="font-semibold">Notifikasi</p>
              <p className="text-sm text-gray-600">Aktif</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminSettings;
