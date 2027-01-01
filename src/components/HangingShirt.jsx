import Hanger from './Hanger.jsx';

/* One side of a shirt on its hanger. Seen from behind, the collar covers the wood,
   so the hanger is drawn first and the shirt goes over it. */
export default function HangingShirt({ product, side = 'front', alt = '' }) {
  if (side === 'back') {
    return (
      <>
        <Hanger neck={product.neck} bh={product.bh} behind />
        <img src={product.rear} alt={alt} draggable="false" />
      </>
    );
  }
  return (
    <>
      <img src={product.front} alt={alt} draggable="false" />
      <Hanger neck={product.neck} bh={product.bh} />
    </>
  );
}
