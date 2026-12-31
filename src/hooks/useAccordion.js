// @/hooks/useAccordion.js

"use client";

import { useState, useEffect, useRef, useId } from "react";

export default function useAccordion() {
  // 開閉状態
  const [isOpen, setIsOpen] = useState(false);

  // アニメーション対象
  const panelRef = useRef(null);
  const contentRef = useRef(null);

  // アクセシビリティ用ID
  const id = useId();
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  // 開閉を切り替えるisOpen ? "auto" : "0px";
  const toggleAccordion = () => {
    setIsOpen((prev) => !prev);
  };

  // 高さをアニメーションさせる
  useEffect(() => {
    const panel = panelRef.current;
    const content = contentRef.current;

    if (!panel || !content) return;

    const startHeight = panel.getBoundingClientRect().height;
    const endHeight = isOpen ? content.scrollHeight : 0;

    // 動きを減らす設定に対応
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.style.height = isOpen ? "auto" : "0px";
      return;
    }

    const animation = panel.animate(
      [
        { height: `${startHeight}px` }, 
        { height: `${endHeight}px` }
      ],
      {
        duration: 300,
        easing: "ease-in-out",
        fill: "both",
      },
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

  return {
    isOpen,
    toggleAccordion,
    panelRef,
    contentRef,
    triggerId,
    panelId,
  };
}