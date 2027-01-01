import { Link } from 'react-router';
import { useTitle } from '../hooks/useTitle.js';

export default function NotFound({ what = 'There’s nothing at this address' }) {
  useTitle('Not found');
  return (
    <main>
      <div className="waiting">
        <h1>{what}</h1>
        <p>The rest of the shop is still hanging where you left it.</p>
        <Link className="btn" to="/shop">See everything</Link>
      </div>
    </main>
  );
}
