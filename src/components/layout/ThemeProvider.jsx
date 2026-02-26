import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext({});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("absensi_theme");
    return savedTheme || "default";
  });

  const themes = {
    default: {
      name: "Ungu",
      primary: "#6366f1",
      primaryDark: "#4f46e5",
    },
    ocean: {
      name: "Lautan",
      primary: "#06b6d4",
      primaryDark: "#0891b2",
    },
    forest: {
      name: "Hutan",
      primary: "#10b981",
      primaryDark: "#059669",
    },
    sunset: {
      name: "Senja",
      primary: "#f97316",
      primaryDark: "#ea580c",
    },
    midnight: {
      name: "Malam",
      primary: "#8b5cf6",
      primaryDark: "#7c3aed",
    },
  };

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("absensi_theme", theme);

    // Update CSS variables
    const currentTheme = themes[theme];
    document.documentElement.style.setProperty(
      "--primary",
      currentTheme.primary,
    );
    document.documentElement.style.setProperty(
      "--primary-dark",
      currentTheme.primaryDark,
    );
  }, [theme]);

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
  };

  const value = {
    theme,
    themes,
    toggleTheme,
    currentTheme: themes[theme],
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
