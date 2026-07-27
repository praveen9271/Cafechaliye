import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { MenuProvider } from "./context/MenuContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import PageLoader from "./components/PageLoader.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Menu = lazy(() => import("./pages/Menu.jsx"));
const Offers = lazy(() => import("./pages/Offers.jsx"));
const Gallery = lazy(() => import("./pages/Gallery.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const Reviews = lazy(() => import("./pages/Reviews.jsx"));
const Faq = lazy(() => import("./pages/Faq.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));
const TrackOrder = lazy(() => import("./pages/TrackOrder.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Waste = lazy(() => import("./pages/Waste.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));
const Inventory = lazy(() => import("./pages/Inventory.jsx"));
const Reports = lazy(() => import("./pages/Reports.jsx"));
const MenuAdmin = lazy(() => import("./pages/MenuAdmin.jsx"));

const ProtectedRoute = ({ children }) => {
const { token, user } = useAuth();
return token && user?.role === "admin" ? children : <Navigate to="/login" replace />;
};

const ScrollManager = () => {
const location = useLocation();
const { pathname, hash } = location;

useEffect(() => {
if (location.state?.authModal) return undefined;
if (pathname === "/login" || pathname === "/signup") return undefined;
const timer = window.setTimeout(() => {
if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
else window.scrollTo({ top: 0, behavior: "auto" });
}, 40);
return () => window.clearTimeout(timer);
}, [pathname, hash, location.state?.authModal]);

return null;
};

const AppContent = () => {
const location = useLocation();
const { pathname } = location;
const authPage = pathname === "/login" || pathname === "/signup";
const authModal = location.state?.authModal;
const authOverlay = authPage || authModal;
const backgroundLocation = location.state?.backgroundLocation;
const pageLocation = backgroundLocation || (authPage ? "/" : location);
const dashboardPage = pathname.startsWith("/dashboard");

return (
<ThemeProvider>
<AuthProvider>
<MenuProvider>
<CartProvider>
<ScrollManager />
<div className="luxury-page min-h-screen text-white">
<a href="#main-content" className="skip-link">Skip to main content</a>
<div className="grain-overlay" aria-hidden="true" />
<div className={authOverlay ? "pointer-events-none select-none blur-[4px] brightness-[.55] transition duration-300" : "transition duration-300"}>
<Navbar />
<main id="main-content" className="min-h-[calc(100vh-88px)] pt-[88px]">
<Suspense fallback={<PageLoader />}>
<Routes location={pageLocation}>
<Route path="/" element={<Home />} />
<Route path="/menu" element={<Menu />} />
<Route path="/offers" element={<Offers />} />
<Route path="/gallery" element={<Gallery />} />
<Route path="/about" element={<About />} />
<Route path="/contact" element={<Contact />} />
<Route path="/reviews" element={<Reviews />} />
<Route path="/faq" element={<Faq />} />
<Route path="/privacy" element={<Privacy />} />
<Route path="/terms" element={<Terms />} />
<Route path="/orders" element={<TrackOrder />} />
<Route path="/login" element={<Login />} />
<Route path="/signup" element={<Login />} />
<Route path="/cart" element={<Cart />} />
<Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
<Route path="/dashboard/waste" element={<ProtectedRoute><Waste /></ProtectedRoute>} />
<Route path="/dashboard/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
<Route path="/dashboard/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
<Route path="/dashboard/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
<Route path="/dashboard/menu" element={<ProtectedRoute><MenuAdmin /></ProtectedRoute>} />
<Route path="*" element={<Navigate to="/" replace />} />
</Routes>
</Suspense>
</main>
{!dashboardPage && <Footer />}
</div>
{authOverlay && (
<Suspense fallback={<PageLoader compact />}>
<Login />
</Suspense>
)}
</div>
</CartProvider>
</MenuProvider>
</AuthProvider>
</ThemeProvider>
);
};

const App = () => (
<ErrorBoundary>
<BrowserRouter>
<AppContent />
</BrowserRouter>
</ErrorBoundary>
);

export default App;
