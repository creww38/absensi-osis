import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: localStorage,
  },
  db: {
    schema: "public",
  },
});

// Helper functions
export const loginUser = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  } catch (error) {
    return { error };
  }
};

export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
};

export const fetchSiswa = async () => {
  const { data, error } = await supabase
    .from("siswa")
    .select("*")
    .order("nama");
  return { data, error };
};

export const fetchAbsensiHariIni = async () => {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("absensi")
    .select(
      `
      *,
      siswa (nis, nama, kelas)
    `,
    )
    .eq("tanggal", today)
    .order("waktu", { ascending: false });
  return { data, error };
};

export const recordAbsensi = async (
  siswaId,
  metode = "scan",
  keterangan = "",
) => {
  const user = await getCurrentUser();
  const now = new Date();

  const { data, error } = await supabase
    .from("absensi")
    .insert([
      {
        siswa_id: siswaId,
        tanggal: now.toISOString().split("T")[0],
        waktu: now.toISOString(),
        kategori: "hadir",
        metode,
        keterangan,
        guru_id: user?.id,
      },
    ])
    .select()
    .single();

  return { data, error };
};

export const generateBarcode = async (siswaId) => {
  const { data, error } = await supabase
    .from("siswa")
    .select("nis, nama")
    .eq("id", siswaId)
    .single();

  return { data, error };
};

export const exportToExcel = async (startDate, endDate) => {
  const { data, error } = await supabase
    .from("absensi")
    .select(
      `
      *,
      siswa (nis, nama, kelas)
    `,
    )
    .gte("tanggal", startDate)
    .lte("tanggal", endDate);

  return { data, error };
};
