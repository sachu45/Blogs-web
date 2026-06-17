import { Route, Routes } from "react-router-dom";
import { AdminLayout } from "./components/layout/AdminLayout.jsx";
import { PublicLayout } from "./components/layout/PublicLayout.jsx";
import { BlogPage } from "./pages/BlogPage.jsx";
import { BlogPostPage } from "./pages/BlogPostPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { ProductDetailsPage } from "./pages/ProductDetailsPage.jsx";
import { ProductsPage } from "./pages/ProductsPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage.jsx";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage.jsx";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage.jsx";
import { LoginPage } from "./pages/auth/LoginPage.jsx";
import { RegisterPage } from "./pages/auth/RegisterPage.jsx";
import { AdminRoute } from "./routes/AdminRoute.jsx";
import { ProtectedRoute } from "./routes/ProtectedRoute.jsx";

export function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetailsPage />} />
        <Route element={<ProtectedRoute />}><Route path="profile" element={<ProfilePage />} /></Route>
      </Route>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route element={<AdminRoute />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}