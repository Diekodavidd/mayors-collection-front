import Delivery from '../components/home/Delivery.jsx';
import FreakStyle from '../components/home/FreakStyle.jsx';
import Hero from '../components/home/Hero.jsx';
import JustIn from '../components/home/JustIn.jsx';
import PairBuilder from '../components/home/PairBuilder.jsx';
import Questions from '../components/home/Questions.jsx';
import SwingTags from '../components/home/SwingTags.jsx';
import Waiting from '../components/Waiting.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Home() {
  const { products, ready } = useShop();
  useTitle();
  if (!ready) return <main><Waiting /></main>;
  return (
    <main>
      {products.length > 0 && <Hero />}
      <SwingTags />
      {products.length > 0 && <JustIn />}
      <PairBuilder />
      <FreakStyle />
      <Delivery />
      <Questions />
    </main>
  );
}
