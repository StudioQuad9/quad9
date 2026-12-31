// @/components/ui/BtnSwitch/index.jsx

"use client";

import { useEffect, useRef } from "react";
import styles from "./BtnSwitch.module.scss";

export default function BtnSwitch({ 
  children,
  isActive = false,
  onClick,
  className = "",
}) {
  const thumbRef = useRef(null);

  useEffect(() => {
    const thumb = thumbRef.current;
    const start = getComputedStyle(thumb).transform;
    const end = isActive
      ? "translateX(24px)"
      : "translateX(0)";

    const reduceMotion = window.matchMedia(
      "(prefers-redued-motion: reduce"
    ).matches;

    if (reduceMotion) {
      thumb.style.transform = end;
      return;
    }
    
    const animation = thumb.animate(
      [
        { transform: start },
        { transform: end },
      ],
      {
        duration: 220,
        easing: "ease-in-out",
        fill: "both",
      }
    );

    return () => {
      // 今の位置を残してから、前の動きを解除する。
      thumb.style.transform = getComputedStyle(thumb).transform;
      animation.cancel();
    };
  }, [isActive]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isActive}
      data-active={isActive}
      className={`${styles.btn} ${className}`}
      onClick={() => onClick?.()}
    >
      <span
        className={styles.track}
        aria-hidden="true"
      >
        <span
          ref={thumbRef}
          className={styles.thumb}
        />
      </span>
      <div>{children}</div>
    </button>
  );
}