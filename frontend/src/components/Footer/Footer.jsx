import { memo } from "react";
import { BrandGithub } from "pulsoicon-react/icons/brand-github";
import { BrandLinkedin } from "pulsoicon-react/icons/brand-linkedin";
import { Mail } from "pulsoicon-react/icons/mail";
import { OWNER } from "../../constants/data";
import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.logo}>
          N<span className={styles.dot}>.</span>
        </span>

        <span className={styles.copy}>
          © {new Date().getFullYear()} {OWNER.name} - Designed &amp; built with care
        </span>

        <div className={styles.links}>
          {[
            { label: "GitHub",   href: OWNER.github,           Icon: BrandGithub },
            { label: "LinkedIn", href: OWNER.linkedin,         Icon: BrandLinkedin },
            { label: "Email",    href: `mailto:${OWNER.email}`, Icon: Mail },
          ].map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
