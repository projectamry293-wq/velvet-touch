
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./customer/Home";
import ProductDetails from "./customer/ProductDetails";

import { SearchProvider } from "./context/SearchContext";

import Header from "./components/Header";
import Footer from "./components/Footer";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ProtectedRoute from "./admin/ProtectedRoute";
import ProductManager from "./admin/ProductManager";
import CategoryManager from "./admin/CategoryManager";

function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EF]">
      <Header />

      <main className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <SearchProvider>
        <Routes>

          {/* CUSTOMER HOME */}
          <Route
            path="/"
            element={
              <MainLayout>
                <Home />
              </MainLayout>
            }
          />

          {/* PRODUCT DETAILS */}
          <Route
            path="/product/:id"
            element={
              <MainLayout>
                <ProductDetails />
              </MainLayout>
            }
          />

          {/* ADMIN LOGIN */}
          <Route
            path="/admin"
            element={<AdminLogin />}
          />

          {/* ADMIN DASHBOARD */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* PRODUCT MANAGER */}
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute>
                <ProductManager />
              </ProtectedRoute>
            }
          />

          {/* CATEGORY MANAGER */}
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute>
                <CategoryManager />
              </ProtectedRoute>
            }
          />

        </Routes>
      </SearchProvider>
    </BrowserRouter>
  );
}

export default App;
