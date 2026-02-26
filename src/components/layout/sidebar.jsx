import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Users,
  QrCode,
  UserCog,
  BarChart3,
  Settings,
  LogOut,
  BookOpen,
  UserCheck,
  Camera,
  FileText,
} from "lucide-react";
import { useAuth } from "../Auth/AuthContext";
import Button from "../Common/Button";

const Sidebar = () => {
  const { user, logout, isAdmin, isGuru } = useAuth();
  const navigate = useNavigate();

  const adminMenu = [
    { path: "/admin", label: "Dashboard", icon: Home },
    { path: "/admin/siswa", label: "Data Siswa", icon: Users },
    { path: "/admin/barcode", label: "Cetak Barcode", icon: QrCode },
    { path: "/admin/guru", label: "Kelola Guru", icon: UserCog },
    { path: "/admin/laporan", label: "Laporan", icon: BarChart3 },
    { path: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
    { path: "/admin/artikel", label: "Artikel", icon: BookOpen },
    { path: "/admin/dokumentasi", label: "Dokumentasi", icon: Camera },
  ];

  const guruMenu = [
    { path: "/guru", label: "Scan Barcode", icon: QrCode },
    { path: "/guru/manual", label: "Input Manual", icon: UserCheck },
    { path: "/guru/riwayat", label: "Riwayat", icon: FileText },
    { path: "/guru/profile", label: "Profil", icon: UserCog },
    { path: "/guru/artikel", label: "Artikel", icon: BookOpen },
  ];

  const menuItems = isAdmin ? adminMenu : guruMenu;

  const handleLogout = async () => {
    if (window.confirm("Apakah Anda yakin ingin logout?")) {
      await logout();
      navigate("/login");
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">AbsensiKu</h1>
            <p className="text-xs text-gray-500">
              {isAdmin ? "Admin Panel" : "Guru Panel"}
            </p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">
              {user?.nama?.charAt(0) || "U"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.nama || "User"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {user?.role === "admin" ? "Administrator" : `Guru ${user?.kelas}`}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive
                      ? "bg-primary-50 text-primary-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="ghost"
          onClick={handleLogout}
          fullWidth
          className="justify-start text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Created by{" "}
            <span className="font-medium text-primary-600">WEBDEVPRO</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
