import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./components/Auth/AuthContext";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import Layout from "./components/Layout/Layout";
import Login from "./pages/Login";
import GuruDashboard from "./pages/GuruDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import SiswaManager from "./components/Admin/SiswaManager";
import GuruManager from "./components/Admin/GuruManager";
import BarcodeGenerator from "./components/Admin/BarcodeGenerator";
import Reports from "./components/Admin/Reports";
import Settings from "./components/Admin/Settings";
import ActivityLog from "./components/Admin/ActivityLog";

const AppRoutes = () => {
  return (
    <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Guru Routes */}
          <Route
            path="/guru"
            element={
              <ProtectedRoute allowedRoles={["guru", "admin"]}>
                <Layout>
                  <GuruDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/siswa"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <SiswaManager />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/guru"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <GuruManager />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/barcode"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <BarcodeGenerator />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <Reports />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/activity-log"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Layout>
                  <ActivityLog />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
  );
};

export default AppRoutes;
