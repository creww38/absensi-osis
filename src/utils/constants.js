export const APP_CONFIG = {
  APP_NAME: "AbsensiKu",
  APP_DESCRIPTION: "Sistem Absensi Siswa Berbasis Barcode",
  VERSION: "1.0.0",
  COMPANY: "WEBDEVPRO",
  THEME_COLOR: "#6366f1",
};

export const ROLES = {
  ADMIN: "admin",
  GURU: "guru",
};

export const ATTENDANCE_CATEGORIES = {
  ON_TIME: "tepat_waktu",
  LATE: "terlambat",
  VERY_LATE: "sangat_terlambat",
  PRESENT: "hadir",
};

export const ATTENDANCE_METHODS = {
  SCAN: "scan",
  MANUAL: "manual",
};

export const CLASS_LIST = [
  "7A",
  "7B",
  "7C",
  "7D",
  "8A",
  "8B",
  "8C",
  "8D",
  "9A",
  "9B",
  "9C",
  "9D",
  "10A",
  "10B",
  "10C",
  "10D",
  "11A",
  "11B",
  "11C",
  "11D",
  "12A",
  "12B",
  "12C",
  "12D",
];

export const GENDER_OPTIONS = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export const TIME_SETTINGS = {
  ON_TIME_DEADLINE: "07:30",
  LATE_DEADLINE: "08:00",
  VERY_LATE_DEADLINE: "08:30",
};

export const API_ENDPOINTS = {
  LOGIN: "/api/auth/login",
  LOGOUT: "/api/auth/logout",
  SISWA: "/api/siswa",
  ABSENSI: "/api/absensi",
  GURU: "/api/guru",
  REPORTS: "/api/reports",
  SETTINGS: "/api/settings",
};

export const STORAGE_KEYS = {
  USER: "absensi_user",
  TOKEN: "absensi_token",
  THEME: "absensi_theme",
  SETTINGS: "absensi_settings",
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Koneksi internet terputus",
  UNAUTHORIZED: "Anda tidak memiliki akses",
  NOT_FOUND: "Data tidak ditemukan",
  SERVER_ERROR: "Terjadi kesalahan pada server",
  VALIDATION_ERROR: "Data yang dimasukkan tidak valid",
};

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: "Login berhasil",
  LOGOUT_SUCCESS: "Logout berhasil",
  SAVE_SUCCESS: "Data berhasil disimpan",
  DELETE_SUCCESS: "Data berhasil dihapus",
  UPDATE_SUCCESS: "Data berhasil diperbarui",
  EXPORT_SUCCESS: "Data berhasil diexport",
};
