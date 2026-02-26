import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../utils/supabaseClient";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session
    checkSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        localStorage.setItem("absensi_user", JSON.stringify(session.user));
      } else {
        setUser(null);
        localStorage.removeItem("absensi_user");
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkSession = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
      } else {
        // Check localStorage for demo user
        const storedUser = localStorage.getItem("absensi_user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
    } catch (error) {
      console.error("Error checking session:", error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password, role) => {
    try {
      setLoading(true);

      // Demo login for testing
      if (username === "admin" && password === "admin123" && role === "admin") {
        const demoUser = {
          id: "admin-001",
          username: "admin",
          role: "admin",
          nama: "Administrator",
          kelas: "Semua Kelas",
        };

        setUser(demoUser);
        localStorage.setItem("absensi_user", JSON.stringify(demoUser));
        return { success: true, user: demoUser };
      }

      if (username === "guru" && password === "guru123" && role === "guru") {
        const demoUser = {
          id: "guru-001",
          username: "guru",
          role: "guru",
          nama: "Guru Contoh",
          kelas: "7A",
        };

        setUser(demoUser);
        localStorage.setItem("absensi_user", JSON.stringify(demoUser));
        return { success: true, user: demoUser };
      }

      // Real Supabase login
      const { data, error } = await supabase.auth.signInWithPassword({
        email: `${username}@absensi.com`,
        password,
      });

      if (error) throw error;

      setUser(data.user);
      localStorage.setItem("absensi_user", JSON.stringify(data.user));
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      localStorage.removeItem("absensi_user");
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const updateProfile = async (updates) => {
    try {
      // Update in localStorage for demo
      if (user) {
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        localStorage.setItem("absensi_user", JSON.stringify(updatedUser));
      }

      // Update in Supabase for real users
      const { error } = await supabase.auth.updateUser(updates);
      if (error) throw error;

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isGuru: user?.role === "guru",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
