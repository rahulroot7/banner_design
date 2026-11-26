import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { HomePage } from '../pages/Home';
import { TemplatesPage } from '../pages/Templates';
import { GalleryPage } from '../pages/Gallery';
import { OrderBannerPage } from '../pages/OrderBanner';
import { ProductsPage } from '../pages/Products';
import { ProductDetailsPage } from '../pages/ProductDetails';
import { CartPage } from '../pages/Cart';
import { CheckoutPage } from '../pages/Checkout';
import { AboutPage } from '../pages/About';
import { ContactPage } from '../pages/Contact';
import { CustomerAccountPage } from '../pages/CustomerAccount';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'templates',
        element: <TemplatesPage />,
      },
      {
        path: 'gallery',
        element: <GalleryPage />,
      },
      {
        path: 'order-banner',
        element: <OrderBannerPage />,
      },
      {
        path: 'products',
        element: <ProductsPage />,
      },
      {
        path: 'products/:slug',
        element: <ProductDetailsPage />,
      },
      {
        path: 'cart',
        element: <CartPage />,
      },
      {
        path: 'checkout',
        element: <CheckoutPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'contact',
        element: <ContactPage />,
      },
      {
        path: 'account',
        element: <CustomerAccountPage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
