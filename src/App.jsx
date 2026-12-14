import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import ShopHeader from './components/ShopHeader';
import ShopFooter from './components/ShopFooter';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import ListingPage from './pages/ListingPage';
import KitDetailPage from './pages/KitDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmPage from './pages/OrderConfirmPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  return (
    <BrowserRouter>
      <ShopProvider>
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
          <ShopHeader />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/listing" element={<ListingPage />} />
              <Route path="/store/:sku" element={<KitDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirm/:orderId?" element={<OrderConfirmPage />} />
              <Route path="/orders" element={<OrderHistoryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <ShopFooter />
          <AuthModal />
        </div>
      </ShopProvider>
    </BrowserRouter>
  );
}
