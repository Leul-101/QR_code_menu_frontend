import { Routes, Route, Navigate } from "react-router-dom";

import HomePage from "../pages/customer/HomePage.jsx";
import CategoryPage from "../pages/customer/CategoryPage.jsx";
import ItemDetailPage from "../pages/customer/ItemDetailPage.jsx";

import LoginPage from "../pages/staff/LoginPage.jsx";
import DashboardPage from "../pages/staff/DashboardPage.jsx";
import MenuManagementPage from "../pages/staff/MenuManagementPage.jsx";
import AddItemPage from "../pages/staff/AddItemPage.jsx";
import EditItemPage from "../pages/staff/EditItemPage.jsx";
import AddCategoryPage from "../pages/staff/AddCategoryPage.jsx";
import RatingsCommentsPage from "../pages/staff/RatingsCommentsPage.jsx";
import StatisticsPage from "../pages/staff/StatisticsPage.jsx";
import StaffLayout from "../components/staff/StaffLayout.jsx";

import NotFoundPage from "../pages/NotFoundPage.jsx";

// Phase 3: staff routes are now guarded. StaffLayout checks AuthContext and
// redirects to /staff/login when unauthenticated — every route nested
// under it (as children, rendered through StaffLayout's <Outlet />) is
// protected for free, so no individual staff page needs its own auth
// check.
function AppRoutes() {
  return (
    <Routes>
      {/* Customer */}
      <Route path="/" element={<HomePage />} />
      <Route path="/category/:categoryId" element={<CategoryPage />} />
      <Route path="/item/:itemId" element={<ItemDetailPage />} />

      {/* Staff — login is the one staff route outside the guard */}
      <Route path="/staff/login" element={<LoginPage />} />
      <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />

      <Route element={<StaffLayout />}>
        <Route path="/staff/dashboard" element={<DashboardPage />} />
        <Route path="/staff/menu" element={<MenuManagementPage />} />
        <Route path="/staff/menu/add" element={<AddItemPage />} />
        <Route path="/staff/menu/edit/:itemId" element={<EditItemPage />} />
        <Route path="/staff/categories/add" element={<AddCategoryPage />} />
        <Route path="/staff/feedback" element={<RatingsCommentsPage />} />
        <Route path="/staff/statistics" element={<StatisticsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
