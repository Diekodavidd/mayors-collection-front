import { Outlet } from 'react-router';
import BagDialog from './BagDialog.jsx';
import FlyToBag from './FlyToBag.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

export default function ShopLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
      <BagDialog />
      <FlyToBag />
    </>
  );
}
