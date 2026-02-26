import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabaseClient";
import { STORAGE_KEYS } from "../utils/constants";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session
    checkUser();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
      } else {
        setUser(null);
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        // Check localStorage for demo user
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        }
      }
    } catch (error) {
      setError(error.message);
      console.error("Error checking user:", error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password, role) => {
    try {
      setLoading(true);
      setError(null);

      // For demo purposes
      if (username === "admin" && password === "admin123" && role === "admin") {
        const demoUser = {
          id: "admin-001",
          username: "admin",
          role: "admin",
          nama: "Administrator",
          kelas: "Semua Kelas",
        };

        setUser(demoUser);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(demoUser));

        return { success: true, user: demoUser };
      }

      // For guru login
      if (username === "guru" && password === "guru123" && role === "guru") {
        const demoUser = {
          id: "guru-001",
          username: "guru",
          role: "guru",
          nama: "Guru Contoh",
          kelas: "7A",
        };

        setUser(demoUser);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(demoUser));

        return { success: true, user: demoUser };
      }

      // Real Supabase login
      const { data, error } = await supabase.auth.signInWithPassword({
        email: `${username}@absensi.com`,
        password,
      });

      if (error) throw error;

      setUser(data.user);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));

      return { success: true, user: data.user };
    } catch (error) {
      setError(error.message);
      return {
        success: false,
        message: "Login gagal. Cek username dan password.",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      localStorage.removeItem(STORAGE_KEYS.USER);
      navigate("/login");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const updateProfile = async (updates) => {
    try {
      setLoading(true);

      // Update in localStorage for demo
      if (user) {
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      }

      // Update in Supabase for real users
      const { error } = await supabase.auth.updateUser(updates);
      if (error) throw error;

      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";
  const isGuru = user?.role === "guru";

  return {
    user,
    loading,
    error,
    login,
    logout,
    updateProfile,
    isAuthenticated,
    isAdmin,
    isGuru,
  };
};
