// @/components/ui/GlobalMenu/index.jsx

"use client";

import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import styles from "./GlobalMenu.module.scss";

export default function GlobalMenu({ items }) {
  const [openId, setOpenId] = useState(null);
  const menuRef = useRef(null);

  // メニューの外を押したら閉じる
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!menuRef.current.contains(event.target)) {
        setOpenId(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  return (
    <nav
      ref={menuRef}
      className={styles.globalMenu}
      aria-label="グローバル・ナビゲーション"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpenId(null);
        }
      }}
    >
      <ul className={styles.globalList}>
        {
          items.map((group) => (
            group.children?.length > 0
            ? <GlobalMenuGroup
                key={group.id}
                group={group}
                isOpen={openId === group.id}
                onOpen={() => setOpenId(group.id)}
                onClose={() => setOpenId(null)}
              />
            : <li 
                key={group.id}
                onMouseEnter={() => setOpenId(null)}
              >
                <Link 
                  className={styles.directLink}
                  href={group.href}
                  onClick={() => setOpenId(null)}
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

// 子メニューを持つ親項目
function GlobalMenuGroup({ 
  group,
  isOpen,
  onOpen,
  onClose,
}) {
  const triggerRef = useRef(null);
  const panelId = useId();

  return (
    <li 
      className={styles.groupList} 
      data-open={isOpen}
      onMouseEnter={onOpen}
      onMouseLeave={(event) => {
        // キーボードで操作中ならフォーカスを優先する
        // :focus-visible => フォーカスが当たり、視覚的な表示が必要だとブラウザが判断している。
        if (!event.currentTarget.querySelector(":focus-visible")) {
          onClose();
        }
      }}
      onFocus={onOpen}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.stopPropagation();
          triggerRef.current.focus();
          onClose();
        }
      }}
    >
      <Link 
        ref={triggerRef}
        href={group.href}
        className={styles.trigger}
        onClick={onClose}
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span>{group.label}</span>
        <span className={styles.arrow} aria-hidden="true" />
      </Link>

      <div 
        id={panelId}
        className={styles.panel}
        aria-hidden={!isOpen}
        inert={!isOpen}
        // style={{
        //   height: isOpen ? "auto" : "0px",
        // }}
      >
        <ul className={styles.childList}>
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
        </ul>
      </div>
    </li>
  );
}