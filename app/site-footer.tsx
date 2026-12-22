import { Icon, type IconName } from './icon';

const links: [IconName, string, string][] = [
  ['mail', 'Email', 'mailto:hirmaysandesara@gmail.com'],
  ['github', 'GitHub', 'https://github.com/hirmay'],
  ['scholar', 'Google Scholar', 'https://scholar.google.com/citations?user=NhJzdIsAAAAJ&hl=en'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/hirmay-sandesara-504874198'],
  ['cv', 'CV', '/cv.pdf'],
  ['resume', 'Résumé', '/resume_main.pdf'],
];

// Shared site footer, used on every page so they stay identical.
export function SiteFooter() {
  return (
    <footer>
      <p>© 2026 Hirmay Sandesara</p>
      <ul>{links.map(([icon, label, href]) => <li key={href}><a href={href}><Icon name={icon} size={18} /><span>{label}</span></a></li>)}</ul>
    </footer>
  );
}
