import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { HealthProvider } from "./context/HealthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { AboutPage } from "./pages/AboutPage";
import { AdminVerificationPage } from "./pages/AdminVerificationPage";
import { CreateListingPage } from "./pages/CreateListingPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { DiscoveryAnalyticsPage } from "./pages/DiscoveryAnalyticsPage";
import { EditListingPage } from "./pages/EditListingPage";
import { HomePage } from "./pages/HomePage";
import { OpportunitiesPage } from "./pages/OpportunitiesPage";
import { OpportunityDetailPage } from "./pages/OpportunityDetailPage";
import { PreviewListingPage } from "./pages/PreviewListingPage";
import { ProviderDashboardPage } from "./pages/ProviderDashboardPage";
import { ProviderEnquiriesPage } from "./pages/ProviderEnquiriesPage";
import { ProviderListingsPage } from "./pages/ProviderListingsPage";
import { ProviderLoginPage } from "./pages/ProviderLoginPage";
import { ProviderProfilePage } from "./pages/ProviderProfilePage";
import { SeekerProfilePage } from "./pages/SeekerProfilePage";
import { WithdrawEnquiryPage } from "./pages/WithdrawEnquiryPage";

export function AppRoutes() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <HealthProvider>
          <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/discovery/analytics" element={<DiscoveryAnalyticsPage />} />
          <Route path="/opportunities" element={<OpportunitiesPage />} />
          <Route path="/opportunities/:listingId" element={<OpportunityDetailPage />} />
          <Route path="/enquiries/withdraw" element={<WithdrawEnquiryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/provider/login" element={<ProviderLoginPage />} />
          <Route
            path="/provider/dashboard"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <ProviderDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/profile"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <ProviderProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/listings"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <ProviderListingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/enquiries"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <ProviderEnquiriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/listings/new"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <CreateListingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/listings/:listingId/edit"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <EditListingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/listings/:listingId/preview"
            element={
              <ProtectedRoute allowedRoles={["provider", "admin"]}>
                <PreviewListingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/listings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminVerificationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/profile"
            element={
              <ProtectedRoute allowedRoles={["seeker", "admin"]}>
                <SeekerProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
          </Layout>
        </HealthProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
