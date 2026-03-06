import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminDepartments from "./pages/admin/Departments";
import AdminComplaints from "./pages/admin/Complaints";
import AdminTracking from "./pages/admin/ComplaintTracking";
import AdminTrackingSearch from "./pages/admin/TrackingSearch";
import AdminProfile from "./pages/admin/AdminProfile";
import UserLayout from "./layouts/UserLayout";
import UserDashboard from "./pages/user/UserDashboard";
import MyComplaints from "./pages/user/MyComplaints";
import ComplaintForm from "./pages/user/ComplaintForm";
import ComplaintTracking from "./pages/user/ComplaintTracking";
import UserTrackingSearch from "./pages/user/TrackingSearch";
import UserProfile from "./pages/user/UserProfile";
import DepartmentLayout from "./layouts/DepartmentLayout";
import DepartmentDashboard from "./pages/department/Dashboard";
import DepartmentTablePage from "./pages/department/DepartmentTablePage";
import AddDepartmentPage from "./pages/department/AddDepartmentPage";
import ComplaintListPage from "./pages/department/ComplaintListPage";
import { Toaster } from "react-hot-toast";

import { LanguageProvider } from "./context/LanguageContext";

function App() {
  return (
    <LanguageProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Module Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="tracking" element={<AdminTrackingSearch />} />
            <Route path="tracking/:id" element={<AdminTracking />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          {/* User Module Routes */}
          <Route path="/user" element={<UserLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="complaints" element={<MyComplaints />} />
            <Route path="create-complaint" element={<ComplaintForm />} />
            <Route path="edit-complaint/:id" element={<ComplaintForm />} />
            <Route path="tracking/:id" element={<ComplaintTracking />} />
            <Route path="tracking" element={<UserTrackingSearch />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>

          <Route path="/department" element={<DepartmentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DepartmentDashboard />} />
            <Route path="departments" element={<DepartmentTablePage />} />
            <Route path="departments/new" element={<AddDepartmentPage />} />
            <Route
              path="departments/edit/:id"
              element={<AddDepartmentPage />}
            />
            <Route
              path="complaints/:district?"
              element={<ComplaintListPage />}
            />
          </Route>
        </Routes>
        <Toaster position="top-center" reverseOrder={false} />
      </Router>
    </LanguageProvider>
  );
}

export default App;
