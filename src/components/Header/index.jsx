// @/components/contents/Header/index.jsx

"use client";

import { useState } from "react";
import GlobalMenu from "@/components/ui/GlobalMenu";
import MobileMenu from "@/components/ui/MobileMenu";
import Modal from "@/components/ui/Modal";
import { Menu, X } from "lucide-react";
import { navigationItems } from "@/data/navigationItems";
import Link from "next/link";
import styles from "./Header.module.scss";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };
  const handleCloseMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className={styles.headerNav}>
      <Link href="/" className={styles.logo}>
        Web Foundation
      </Link>

      <button 
        type="button"
        className={styles.menuButton}
        onClick={handleToggleMenu}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        aria-label={isMenuOpen ? "メニューを閉じる" : "メニューを開く"}
      >
        <span aria-hidden="true">
          {
            isMenuOpen 
              ? <X size={30} strokeWidth={2} /> 
              : <Menu size={30} strokeWidth={2} /> 
          }
        </span>          
      </button>

      <Modal 
        isOpen={isMenuOpen} 
        onClose={handleCloseMenu}
        ariaLabel="モバイルメニューのモーダル"
      >
        <MobileMenu onClose={handleCloseMenu} />
      </Modal>

      <div 
        className={styles.pcMenu}
        aria-label="グローバル・ナビゲーション"
      >
        <GlobalMenu items={navigationItems} />
      </div>
    </header>
  );  
}