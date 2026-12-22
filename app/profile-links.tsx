import { Icon, type IconName } from './icon';

const links: { icon: IconName; label: string; title: string; href: string }[] = [
  { icon: 'cv', label: 'CV', title: 'CV (PDF)', href: '/cv.pdf' },
  { icon: 'github', label: 'GitHub', title: 'GitHub', href: 'https://github.com/hirmay' },
  { icon: 'linkedin', label: 'LinkedIn', title: 'LinkedIn', href: 'https://www.linkedin.com/in/hirmay-sandesara-504874198' },
];

// CV, GitHub and LinkedIn at the top right.
export function ProfileLinks() {
  return (
    <div className="profile-links">
      {links.map(({ icon, label, title, href }) => (
        <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={title} title={title}>
          <Icon name={icon} />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
