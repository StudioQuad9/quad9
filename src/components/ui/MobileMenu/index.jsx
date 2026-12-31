// @/components/ui/MobileMenu/index.jsx

import Link from "next/link";
import AccordionMenu from "@/components/ui/AccordionMenu";
import { navigationItems } from "@/data/navigationItems"
import styles from "./MobileMenu.module.scss";

export default function MobileMenu({ onClose }) {
  return (
    <nav
      id="mobile-navigation"
      className={styles.mobileMenu}
      aria-label="モバイル・ナビゲーション"
    >
      <ul className={styles.subMenu}>
        {
          navigationItems.map((group) => (
            group.children?.length > 0
              ? <AccordionMenu
                  key={group.id}
                  label={group.label}
                >
                  {
                    group.children.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))
                  }
                </AccordionMenu>
              : <li key={group.id}>
                  <Link
                    className={styles.directLink}
                    href={group.href}
                    onClick={onClose}
                  >
                    {group.label}
                  </Link>
                </li>
          ))
        }
      </ul>
    </nav>
  );
}