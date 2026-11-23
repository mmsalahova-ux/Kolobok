import { lazy, Suspense } from 'react';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';

/** The shareable preview has no server for deep links, so it keeps the route in memory. */
const Router = import.meta.env.VITE_SHARE ? MemoryRouter : BrowserRouter;
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog, { CollectionPage } from './pages/Catalog';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import { About, Confirm, Favorites, NotFound } from './pages/Misc';

export default function App() {
  return (
    <Router>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="collections/:id" element={<CollectionPage />} />
            <Route path="book/:id" element={<Product />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="confirm" element={<Confirm />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}
