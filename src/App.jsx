import { MotionConfig } from 'motion/react';
import { IconContext } from 'react-icons';
import { createBrowserRouter, Outlet } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ParallaxProvider } from 'react-scroll-parallax';
import Defs from './components/art/Defs.jsx';
import ScrollManager from './components/ScrollManager.jsx';
import ShopLayout from './components/ShopLayout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { BagProvider } from './context/BagContext.jsx';
import { ShopProvider } from './context/ShopContext.jsx';
import { WallProvider } from './context/WallContext.jsx';
import Broken from './pages/Broken.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Product from './pages/Product.jsx';
import Shop from './pages/Shop.jsx';

const Root = () => (
  <>
    <ScrollManager />
    <Outlet />
  </>
);
/* the dashboard is only downloaded by people who open it */
const page = (load) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter([
  {
    Component: Root,
    ErrorBoundary: Broken,
    HydrateFallback: () => null,
    children: [
      {
        Component: ShopLayout,
        children: [
          { index: true, Component: Home },
          { path: 'shop', Component: Shop },
          { path: 'product/:id', Component: Product },
          { path: '*', Component: NotFound },
        ],
      },
      { path: 'admin/login', lazy: page(() => import('./pages/admin/Login.jsx')) },
      { path: 'admin/forgot', lazy: page(() => import('./pages/admin/Forgot.jsx')) },
      { path: 'admin/reset', lazy: page(() => import('./pages/admin/Reset.jsx')) },
      {
        path: 'admin',
        lazy: page(() => import('./components/admin/AdminLayout.jsx')),
        children: [
          { index: true, lazy: page(() => import('./pages/admin/Dashboard.jsx')) },
          { path: 'products', lazy: page(() => import('./pages/admin/Products.jsx')) },
          { path: 'products/new', lazy: page(() => import('./pages/admin/EditProduct.jsx')) },
          { path: 'products/:id', lazy: page(() => import('./pages/admin/EditProduct.jsx')) },
          { path: 'inventory', lazy: page(() => import('./pages/admin/Inventory.jsx')) },
          { path: 'orders', lazy: page(() => import('./pages/admin/Orders.jsx')) },
          { path: 'settings', lazy: page(() => import('./pages/admin/Settings.jsx')) },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <IconContext.Provider value={{ className: 'icon', 'aria-hidden': true }}>
        <ParallaxProvider>
          <ShopProvider>
            <AuthProvider>
              <BagProvider>
                <WallProvider>
                  <Defs />
                  <RouterProvider router={router} />
                </WallProvider>
              </BagProvider>
            </AuthProvider>
          </ShopProvider>
        </ParallaxProvider>
      </IconContext.Provider>
    </MotionConfig>
  );
}
