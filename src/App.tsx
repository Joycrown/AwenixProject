import { Suspense } from "react";
import { AuthProvider } from "./utils/authProvider";
import { CartProvider } from "./utils/cartProvider";
import AppStatus from "./components/appStatus";
import RouteIdentifier from "./layout/routeIdentifier";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// Layouts
import DefaultRoutes from "./layout/defaultRoutes";
import ProtectedRoutes from "./layout/protectedRoutes";

// Routes
import {
  AboutPage,
  ContactPage,
  IngredientsPage,
  LandingPage,
  SignPage,
} from "./pages/default";
import {
  HomePage,
  Cart,
  PaymentStatus,
  PaymentVerification,
  Dashboard,
  CustomOrder,
  Product,
} from "./pages/protected";
import { OpenMessage, Unsubscribe } from "./pages/message";
import Preloader from "./components/preloader";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
      <AppStatus />
      <BrowserRouter>
        <Suspense fallback={<Preloader />}>
          <Routes>
            <Route element={<RouteIdentifier />}>
              <Route element={<DefaultRoutes />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact-us" element={<ContactPage />} />
                <Route path="/account/*" element={<SignPage />} />
                <Route
                  path="/products/ingredients"
                  element={<IngredientsPage />}
                />
                <Route path="/unsubscribe" element={<Unsubscribe />} />
              </Route>

              <Route path="/go" element={<OpenMessage />} />

              <Route element={<ProtectedRoutes />}>
                <Route path="/account/home" element={<HomePage />} />
                <Route
                  path="/account/products/custom-order"
                  element={<CustomOrder />}
                />
                <Route path="/account/products" element={<Product />} />
                <Route path="/account/cart" element={<Cart />} />
                {/* <Route
                  path="/account/payment/*"
                  element={<PaymentCredentials />}
                  /> */}
                <Route
                  path="/account/payment/payment-status"
                  element={<PaymentStatus />}
                />
                <Route
                  path="/account/payment/payment-verification"
                  element={<PaymentVerification />}
                />
                <Route path="/account/dashboard/*" element={<Dashboard />} />
              </Route>

              <Route path="*" element={<Navigate to="/" />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
