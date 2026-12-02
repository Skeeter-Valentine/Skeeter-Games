import { Link, useLocation } from 'react-router-dom';

// The EPL pool's menu, the same on every pool page. The Admin link only shows
// for pool admins (and the site owner).
export const EPL_OWNER_UID = 'QtQwYuCN4vWR1XNyz9K6fe9G7jl1';
const LINKS = [
  { to: '/eplpool', label: 'My picks' },
  { to: '/eplpool/standings?tab=standings', label: 'Standings' },
  { to: '/eplpool/standings?tab=survivor', label: 'Survivor' },
  { to: '/eplpool/standings?tab=player', label: 'Players' },
];

export default function EplNav({ user, member }) {
  const { pathname, search } = useLocation();
  if (!user || (!member && user.uid !== EPL_OWNER_UID)) return null;
  const tab = new URLSearchParams(search).get('tab') || 'standings';
  const here = to => {
    const [path, query] = to.split('?');
    if (path !== pathname) return false;
    return !query || new URLSearchParams(query).get('tab') === tab;
  };
  const links = [...LINKS, ...(member?.admin || user.uid === EPL_OWNER_UID ? [{ to: '/eplpool/admin', label: 'Admin' }] : [])];
  return <nav className="epl-menu" aria-label="EPL pool">
    {links.map(link => <Link key={link.to} to={link.to} className={here(link.to) ? 'active' : ''} aria-current={here(link.to) ? 'page' : undefined}>{link.label}</Link>)}
  </nav>;
}
