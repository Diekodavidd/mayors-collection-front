import { useShop } from '../context/ShopContext.jsx';

/* what people see before the first products arrive, and if they never do */
export default function Waiting() {
  const { error, slow, reload } = useShop();
  if (error) {
    return (
      <div className="waiting" role="alert">
        <h1>We couldn’t open the shop</h1>
        <p>{error.message}</p>
        <button type="button" className="btn" onClick={reload}>Try again</button>
      </div>
    );
  }
  return (
    <div className="waiting" role="status">
      <h1>Hanging up the shirts</h1>
      <p>{slow ? 'The shop is just waking up. This can take up to a minute.' : 'One moment.'}</p>
    </div>
  );
}
