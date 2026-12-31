// @/components/ui/SideBarMenu/index.jsx

"use client";

import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import styles from "./SideBarMenu.module.scss";

// メニュー全体の外枠
export default function SideBarMenu({ items, onNavigate }) {
  return (
    <nav className={styles.menu} aria-label="サイド・バー・メニュー">
      <ul className={styles.list}>
        {
          items.map((group) => {
            const hasChildren = group.children?.length > 0;

            if (!hasChildren) {
              return (
                <li key={group.id}>
                  <Link 
                    className={styles.directLink}
                    href={group.href}
                    onClick={onNavigate}
                  >
                    {group.label}
                  </Link>
                </li>
              );
            }            

            return (
              <MenuGroup key={group.id} label={group.label}>
                {
                  group.children.map((item) => (
                    <li key={item.href}>
                      <Link 
                        href={item.href}
                        onClick={onNavigate}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))
                }
              </MenuGroup>
            );
          })
        }
      </ul>
    </nav>
  );
}

// 子メニューを持つ親項目
export function MenuGroup({ label, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    const panel = panelRef.current;
    const list = listRef.current;

    const startHeight = panel.getBoundingClientRect().height;
    const endHeight = isOpen ? list.scrollHeight : 0;

    const animation = panel.animate(
      [
        { height: `${startHeight}px` },
        { height: `${endHeight}px` },
      ],
      {
        duration: 400,
        easing: "ease-in-out",
        fill: "both",
      }
    );

    animation.finished
      .then(() => {
        panel.style.height = isOpen ? "auto" : "0px";
        animation.cancel();
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });

    return () => {
      const currentHeight = panel.getBoundingClientRect().height;

      panel.style.height = `${currentHeight}px`;
      animation.cancel();
    };
  }, [isOpen]);

  return (
    <li 
      className={styles.group} 
      data-open={isOpen}
    >
      <button 
        type="button"
        className={styles.trigger}
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span>{label}</span>
        <span className={styles.arrow} aria-hidden="true" />
      </button>

      <div 
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <ul 
          ref={listRef} 
          className={styles.childList}
        >
          {children}    
        </ul>
      </div>
    </li>
  );
}