import { LuHouse, LuMessageCircle, LuPackage, LuShirt, LuSlidersHorizontal } from 'react-icons/lu';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { DeskProvider, useDesk } from '../../context/DeskContext.jsx';
import { Logo } from '../Logo.jsx';

const PAGES = [
  ['/admin', 'Dashboard', LuHouse],
  ['/admin/products', 'Products', LuShirt],
  ['/admin/inventory', 'Inventory', LuPackage],
  ['/admin/orders', 'Orders', LuMessageCircle],
  ['/admin/settings', 'Shop settings', LuSlidersHorizontal],
];

function Frame() {
  const { ready, error, load, waiting } = useDesk();
  const { logOut } = useAuth();
  const navigate = useNavigate();
  return (
    <div id="desk" className="desk2">
      <aside className="side">
        <Link className="dlogo" to="/admin" aria-label="Dashboard"><Logo /></Link>
        <nav aria-label="Dashboard">
          {PAGES.map(([to, name, Icon]) => (
            <NavLink key={to} to={to} end={to === '/admin'}><Icon /><span>{name}</span>{name === 'Orders' && waiting > 0 && <b aria-label={`${waiting} new`}>{waiting}</b>}</NavLink>
          ))}
        </nav>
        <div className="sfoot">
          <Link to="/">View the shop</Link>
          <button
            type="button"
            onClick={async () => {
              await navigate('/');           // gives unsaved work a chance to say so first
              if (location.pathname === '/') logOut();
            }}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="pane">
        {ready && <Outlet />}
        {!ready && !error && <div className="desk-wait" role="status"><h1>Opening your dashboard…</h1></div>}
        {!ready && error && (
          <div className="desk-wait" role="alert">
            <h1>Your dashboard didn’t open</h1>
            <p>{error.message}</p>
            <button type="button" className="btn" onClick={load}>Try again</button>
          </div>
        )}
      </main>
    </div>
  );
}

/* only for the owner: anyone else is sent to the login page, and the server refuses them too */
export default function AdminLayout() {
  const { owner, checking } = useAuth();
  const { pathname } = useLocation();
  if (checking) return <main id="desk" className="pane"><div className="desk-wait" role="status"><h1>Opening your dashboard…</h1></div></main>;
  if (!owner) return <Navigate to="/admin/login" state={{ from: pathname }} replace />;
  return <DeskProvider><Frame /></DeskProvider>;
}
