import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { EmailAddresses } from '@/constants/rene';
import { SocialUrls } from '@/constants/social';

import classes from './SocialMediaLinks.module.scss';

interface SocialMediaLink {
  name: string;
  url: string;
  icon: IconDefinition;
  color: string;
}

interface SocialMediaLinksProps {
  compact?: boolean;
}

const socialLinks: SocialMediaLink[] = [
  {
    name: 'GitHub',
    url: SocialUrls.GITHUB,
    icon: faGithub,
    color: '#777',
  },
  {
    name: 'LinkedIn',
    url: SocialUrls.LINKEDIN,
    icon: faLinkedin,
    color: '#0077b5',
  },
  {
    name: 'Email',
    url: `mailto:${EmailAddresses.INFO}`,
    icon: faEnvelope,
    color: '#999',
  },
];

const SocialMediaLinks = ({ compact = false }: SocialMediaLinksProps) => {
  return (
    <div className={`${classes.container} ${compact ? classes.compact : ''}`}>
      <div className={classes.socialLinks}>
        {socialLinks.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target={link.url.startsWith('mailto:') ? undefined : '_blank'}
            rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            className={classes.socialLink}
            title={link.name}
            style={{ '--social-color': link.color } as React.CSSProperties}
          >
            <FontAwesomeIcon icon={link.icon} />
          </a>
        ))}
      </div>
    </div>
  );
};

export default SocialMediaLinks;
