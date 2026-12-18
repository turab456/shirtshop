import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/navigation/CartDrawer';
import { Footer } from './components/navigation/Footer';
import { WishlistDrawer } from './components/navigation/WishlistDrawer';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { useProducts } from './hooks/useProducts';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionPage } from './pages/CollectionPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { PolicyPage } from './pages/PolicyPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CollectionSection } from './sections/collection/CollectionSection';
import { HeroSection } from './sections/hero/HeroSection';

const ROUTE_TITLES = {
  '/': 'THE SHIRT SHOP — Editorial Menswear',
  '/checkout': 'Checkout — THE SHIRT SHOP',
  '/login': 'Sign In — THE SHIRT SHOP',
  '/account': 'My Account — THE SHIRT SHOP',
  '/about': 'About — THE SHIRT SHOP',
  '/shipping-returns': 'Shipping & Returns — THE SHIRT SHOP',
  '/privacy-policy': 'Privacy Policy — THE SHIRT SHOP',
  '/terms': 'Terms of Service — THE SHIRT SHOP',
};

function RouteTitleUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (ROUTE_TITLES[pathname]) {
      document.title = ROUTE_TITLES[pathname];
    } else if (pathname.startsWith('/product/')) {
      document.title = 'Product Details — THE SHIRT SHOP';
    } else if (pathname.startsWith('/collection/')) {
      document.title = 'Collection — THE SHIRT SHOP';
    } else if (pathname.startsWith('/order/')) {
      document.title = 'Order Confirmed — THE SHIRT SHOP';
    } else {
      document.title = 'THE SHIRT SHOP';
    }
  }, [pathname]);

  return null;
}

function HomePage() {
  const products = useProducts();
  return (
    <>
      <HeroSection products={products} />
      <CollectionSection products={products} />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <RouteTitleUpdater />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/collection/:category" element={<CollectionPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order/:orderId" element={<OrderConfirmationPage />} />
                <Route
                  path="/shipping-returns"
                  element={<PolicyPage type="shipping-returns" />}
                />
                <Route
                  path="/privacy-policy"
                  element={<PolicyPage type="privacy-policy" />}
                />
                <Route path="/terms" element={<PolicyPage type="terms" />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <CartDrawer />
            <WishlistDrawer />
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
