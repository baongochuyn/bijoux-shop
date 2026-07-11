import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AuthModal from './components/AuthModal.jsx';
import Toasts from './components/Toasts.jsx';
import Home from './pages/Home.jsx';
import Boutique from './pages/Boutique.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import ProductForm from './pages/admin/ProductForm.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminPlaceholder from './pages/admin/AdminPlaceholder.jsx';
import { AdminCategories, AdminBrands, AdminVariants, AdminStock } from './pages/admin/adminCatalogPages.jsx';
import {
  AdminCustomers, AdminPromotions, AdminReviews, AdminPayments,
  AdminUsers, AdminReports, AdminSettings, AdminShipping,
} from './pages/admin/adminBusinessPages.jsx';
import { useProducts } from './stores/productStore.js';

export default function App() {
  const load = useProducts.getState().load;
  const { pathname } = useLocation();

  // fetch catalogue once on mount
  useEffect(() => {
    load();
  }, [load]);

  // scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/boutique" element={<Boutique />} />
          <Route path="/produit/:id" element={<ProductDetail />} />
          <Route path="/panier" element={<Cart />} />
          <Route path="/commande" element={<Checkout />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="produits" element={<AdminProducts />} />
            <Route path="produits/nouveau" element={<ProductForm />} />
            <Route path="produits/:id/modifier" element={<ProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="marques" element={<AdminBrands />} />
            <Route path="variantes" element={<AdminVariants />} />
            <Route path="stock" element={<AdminStock />} />
            <Route path="commandes" element={<AdminOrders />} />
            <Route path="commandes/:status" element={<AdminOrders />} />
            <Route path="clients" element={<AdminCustomers />} />
            <Route path="promotions" element={<AdminPromotions />} />
            <Route path="avis" element={<AdminReviews />} />
            <Route path="livraison" element={<AdminShipping />} />
            <Route path="paiements" element={<AdminPayments />} />
            <Route path="rapports" element={<AdminReports />} />
            <Route path="utilisateurs" element={<AdminUsers />} />
            <Route path="parametres" element={<AdminSettings />} />
            <Route path="*" element={<AdminPlaceholder />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      <AuthModal />
      <Toasts />
    </>
  );
}
