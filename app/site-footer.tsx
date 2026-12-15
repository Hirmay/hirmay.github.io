import { GraduationCap, Mail } from 'lucide-react';

const links = {
  email: 'mailto:hirmaysandesara@gmail.com',
  github: 'https://github.com/hirmay',
  linkedin: 'https://www.linkedin.com/in/hirmay-sandesara-504874198',
  scholar: 'https://scholar.google.com/citations?user=NhJzdIsAAAAJ&hl=en',
};

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.09c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.71 2.63 1.22 3.27.93.1-.72.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.55.23 2.69.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.64 5.27-5.15 5.55.41.35.77 1.03.77 2.08v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M20.45 2H3.55C2.7 2 2 2.68 2 3.51v16.98c0 .83.7 1.51 1.55 1.51h16.9c.86 0 1.55-.68 1.55-1.51V3.51C22 2.68 21.3 2 20.45 2ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.46 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.29 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.52V9.2h2.82v1.3h.04c.39-.74 1.35-1.53 2.78-1.53 2.97 0 3.59 1.95 3.59 4.49v5.29Z" />
    </svg>
  );
}

// Shared site footer, used on every page so they stay identical.
export function SiteFooter() {
  return (
    <footer>
      <p>© 2026 Hirmay Sandesara</p>
      <div className="social-links">
        <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
          <GithubIcon />
        </a>
        <a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
          <LinkedinIcon />
        </a>
        <a href={links.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar">
          <GraduationCap size={20} />
        </a>
        <a href={links.email} aria-label="Email">
          <Mail size={19} />
        </a>
      </div>
    </footer>
  );
}
