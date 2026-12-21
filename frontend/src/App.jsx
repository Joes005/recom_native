import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PublicLayout } from "./layouts/PublicLayout";
import { SellerLayout } from "./layouts/SellerLayout";
import { OpsAdminLayout } from "./layouts/OpsAdminLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";

const HomePage = lazy(() => import("./pages/HomePage").then((m) => ({ default: m.HomePage })));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage").then((m) => ({ default: m.MarketplacePage })));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })));
const ComparePage = lazy(() => import("./pages/ComparePage").then((m) => ({ default: m.ComparePage })));
const LoginPage = lazy(() => import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("./pages/RegisterPage").then((m) => ({ default: m.RegisterPage })));
const BuyerDashboardPage = lazy(() => import("./pages/BuyerDashboardPage").then((m) => ({ default: m.BuyerDashboardPage })));
const CartPage = lazy(() => import("./pages/CartPage").then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage").then((m) => ({ default: m.CheckoutPage })));
const BuyerOrdersPage = lazy(() => import("./pages/BuyerOrdersPage").then((m) => ({ default: m.BuyerOrdersPage })));
const WishlistPage = lazy(() => import("./pages/WishlistPage").then((m) => ({ default: m.WishlistPage })));
const BuyerSupportPage = lazy(() => import("./pages/BuyerSupportPage").then((m) => ({ default: m.BuyerSupportPage })));
const SellerOnboardingPage = lazy(() => import("./pages/SellerOnboardingPage").then((m) => ({ default: m.SellerOnboardingPage })));
const SellerDashboardPage = lazy(() => import("./pages/SellerDashboardPage").then((m) => ({ default: m.SellerDashboardPage })));
const SellerProductsPage = lazy(() => import("./pages/SellerProductsPage").then((m) => ({ default: m.SellerProductsPage })));
const SellerProductFormPage = lazy(() => import("./pages/SellerProductFormPage").then((m) => ({ default: m.SellerProductFormPage })));
const SellerOrdersPage = lazy(() => import("./pages/SellerOrdersPage").then((m) => ({ default: m.SellerOrdersPage })));
const SellerEarningsPage = lazy(() => import("./pages/SellerEarningsPage").then((m) => ({ default: m.SellerEarningsPage })));
const BusinessTeamPage = lazy(() => import("./pages/BusinessTeamPage").then((m) => ({ default: m.BusinessTeamPage })));
const OpsAdminDashboardPage = lazy(() => import("./pages/OpsAdminDashboardPage").then((m) => ({ default: m.OpsAdminDashboardPage })));
const OpsModerationPage = lazy(() => import("./pages/OpsModerationPage").then((m) => ({ default: m.OpsModerationPage })));
const InspectorPortalPage = lazy(() => import("./pages/InspectorPortalPage").then((m) => ({ default: m.InspectorPortalPage })));
const OpsLogisticsPage = lazy(() => import("./pages/OpsLogisticsPage").then((m) => ({ default: m.OpsLogisticsPage })));
const OpsFinancePage = lazy(() => import("./pages/OpsFinancePage").then((m) => ({ default: m.OpsFinancePage })));
const OpsSupportPage = lazy(() => import("./pages/OpsSupportPage").then((m) => ({ default: m.OpsSupportPage })));
const PublicSellerStorePage = lazy(() => import("./pages/PublicSellerStorePage").then((m) => ({ default: m.PublicSellerStorePage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/stores/:slug" element={<PublicSellerStorePage />} />
                  <Route path="/compare" element={<ComparePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/dashboard" element={<ProtectedRoute><BuyerDashboardPage /></ProtectedRoute>} />
                  <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                  <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                  <Route path="/orders" element={<ProtectedRoute><BuyerOrdersPage /></ProtectedRoute>} />
                  <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
                  <Route path="/support" element={<ProtectedRoute><BuyerSupportPage /></ProtectedRoute>} />
                  <Route path="/seller/onboarding" element={<ProtectedRoute><SellerOnboardingPage /></ProtectedRoute>} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/seller" element={<ProtectedRoute><SellerLayout /></ProtectedRoute>}>
                  <Route index element={<SellerDashboardPage />} />
                  <Route path="products" element={<SellerProductsPage />} />
                  <Route path="products/new" element={<SellerProductFormPage />} />
                  <Route path="orders" element={<SellerOrdersPage />} />
                  <Route path="earnings" element={<SellerEarningsPage />} />
                  <Route path="team" element={<BusinessTeamPage />} />
                </Route>

                <Route path="/ops" element={<ProtectedRoute><OpsAdminLayout /></ProtectedRoute>}>
                  <Route index element={<OpsAdminDashboardPage />} />
                  <Route path="moderation" element={<OpsModerationPage />} />
                  <Route path="inspections" element={<InspectorPortalPage />} />
                  <Route path="logistics" element={<OpsLogisticsPage />} />
                  <Route path="finance" element={<OpsFinancePage />} />
                  <Route path="support" element={<OpsSupportPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
