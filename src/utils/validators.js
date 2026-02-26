export const validateLogin = (data) => {
  const errors = {};

  if (!data.username?.trim()) {
    errors.username = "Username harus diisi";
  }

  if (!data.password) {
    errors.password = "Password harus diisi";
  }

  if (!data.role) {
    errors.role = "Role harus dipilih";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateSiswa = (data) => {
  const errors = {};

  if (!data.nis?.trim()) {
    errors.nis = "NIS harus diisi";
  } else if (!/^\d{8,10}$/.test(data.nis)) {
    errors.nis = "NIS harus 8-10 digit angka";
  }

  if (!data.nama?.trim()) {
    errors.nama = "Nama harus diisi";
  } else if (data.nama.length < 3) {
    errors.nama = "Nama minimal 3 karakter";
  }

  if (!data.kelas) {
    errors.kelas = "Kelas harus dipilih";
  }

  if (!data.jenis_kelamin) {
    errors.jenis_kelamin = "Jenis kelamin harus dipilih";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateGuru = (data) => {
  const errors = {};

  if (!data.username?.trim()) {
    errors.username = "Username harus diisi";
  } else if (data.username.length < 3) {
    errors.username = "Username minimal 3 karakter";
  }

  if (!data.nama?.trim()) {
    errors.nama = "Nama harus diisi";
  }

  if (!data.kelas) {
    errors.kelas = "Kelas harus dipilih";
  }

  if (!data.id && !data.password) {
    errors.password = "Password harus diisi untuk guru baru";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateSettings = (data) => {
  const errors = {};

  if (!data.jam_tepat_waktu) {
    errors.jam_tepat_waktu = "Jam tepat waktu harus diisi";
  }

  if (!data.jam_terlambat) {
    errors.jam_terlambat = "Jam terlambat harus diisi";
  }

  const waktuTepat = data.jam_tepat_waktu.split(":").map(Number);
  const waktuTerlambat = data.jam_terlambat.split(":").map(Number);

  if (
    waktuTepat[0] > waktuTerlambat[0] ||
    (waktuTepat[0] === waktuTerlambat[0] && waktuTepat[1] >= waktuTerlambat[1])
  ) {
    errors.jam_terlambat =
      "Jam terlambat harus lebih besar dari jam tepat waktu";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateSearch = (query) => {
  const errors = {};

  if (!query?.trim()) {
    errors.query = "Kata kunci pencarian harus diisi";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateDateRange = (startDate, endDate) => {
  const errors = {};

  if (!startDate) {
    errors.startDate = "Tanggal mulai harus diisi";
  }

  if (!endDate) {
    errors.endDate = "Tanggal akhir harus diisi";
  }

  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    errors.endDate = "Tanggal akhir harus lebih besar dari tanggal mulai";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
