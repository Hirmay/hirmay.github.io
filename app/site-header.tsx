import { ProfileLinks } from './profile-links';
import { ScrollChain } from './scroll-chain';

const items = [
  { id: 'research', label: 'Research' },
  { id: 'papers', label: 'Papers' },
  { id: 'work', label: 'Past work' },
  { id: 'background', label: 'About' },
];

// Shared header. `home` is empty on the home page and "/" everywhere else.
export function SiteHeader({ home = '', current }: { home?: string; current?: string }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="wordmark" href={home || '#top'} aria-label="Hirmay Sandesara, home">
          H<i><b>irmay&nbsp;</b></i>S<i><b>andesara</b></i><span>.</span>
        </a>
        <nav aria-label="Primary navigation">
          {items.map(({ id, label }) => (
            <a key={id} href={`${home}#${id}`} aria-current={current === id ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <ProfileLinks />
      </div>
      <ScrollChain />
    </header>
  );
}
