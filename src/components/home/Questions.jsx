import { useShop } from '../../context/ShopContext.jsx';
import { phone, whatsapp } from '../../lib/shop.js';
import { questions } from '../../lib/words.js';
import Fold from '../Fold.jsx';

export default function Questions() {
  const { settings } = useShop();
  return (
    <section className="faq" id="faq">
      <div>
        <h2>Good to know</h2>
        <p>Can’t find your answer? We reply on WhatsApp.</p>
        <a className="btn" href={whatsapp(settings.number)} target="_blank" rel="noopener">Chat with us</a>
        <p className="num">{phone(settings.number)}</p>
      </div>
      <div>{questions(settings.dealOn).map(([q, a], i) => <Fold key={q} title={q} open={i === 0}>{a}</Fold>)}</div>
    </section>
  );
}
