import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { PublicLayout } from "./layouts/PublicLayout";
import { SellerLayout } from "./layouts/SellerLayout";
import { OpsAdminLayout } from "./layouts/OpsAdminLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { BuyerDashboardPage } from "./pages/BuyerDashboardPage";
import { SellerOnboardingPage } from "./pages/SellerOnboardingPage";
import { SellerDashboardPage } from "./pages/SellerDashboardPage";
import { BusinessTeamPage } from "./pages/BusinessTeamPage";
import { SellerProductsPage } from "./pages/SellerProductsPage";
import { SellerProductFormPage } from "./pages/SellerProductFormPage";
import { SellerOrdersPage } from "./pages/SellerOrdersPage";
import { SellerEarningsPage } from "./pages/SellerEarningsPage";
import { OpsAdminDashboardPage } from "./pages/OpsAdminDashboardPage";
import { InspectorPortalPage } from "./pages/InspectorPortalPage";
import { WishlistPage } from "./pages/WishlistPage";
import { BuyerSupportPage } from "./pages/BuyerSupportPage";
import { OpsModerationPage } from "./pages/OpsModerationPage";
import { OpsFinancePage } from "./pages/OpsFinancePage";
import { OpsLogisticsPage } from "./pages/OpsLogisticsPage";
import { OpsSupportPage } from "./pages/OpsSupportPage";
import { MarketplacePage } from "./pages/MarketplacePage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ComparePage } from "./pages/ComparePage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { BuyerOrdersPage } from "./pages/BuyerOrdersPage";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <BuyerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <CartPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <BuyerOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <WishlistPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute>
                  <BuyerSupportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/seller/onboarding"
              element={
                <ProtectedRoute>
                  <SellerOnboardingPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/seller"
            element={
              <ProtectedRoute>
                <SellerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<SellerDashboardPage />} />
            <Route path="products" element={<SellerProductsPage />} />
            <Route path="products/new" element={<SellerProductFormPage />} />
            <Route path="orders" element={<SellerOrdersPage />} />
            <Route path="earnings" element={<SellerEarningsPage />} />
            <Route path="team" element={<BusinessTeamPage />} />
          </Route>

          <Route
            path="/ops"
            element={
              <ProtectedRoute>
                <OpsAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OpsAdminDashboardPage />} />
            <Route path="moderation" element={<OpsModerationPage />} />
            <Route path="inspections" element={<InspectorPortalPage />} />
            <Route path="logistics" element={<OpsLogisticsPage />} />
            <Route path="finance" element={<OpsFinancePage />} />
            <Route path="support" element={<OpsSupportPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
