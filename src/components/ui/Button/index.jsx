// @/components/ui/Button/index.jsx

"use client";

import { useEffect, useRef } from "react";
import styles from "./Button.module.scss";

export default function Button({ 
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  ...props
}) {
  const buttonRef = useRef(null);
  const animationRef = useRef(null);

  const handleClick = (event) => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    animationRef.current?.cancel();

    if (!reducedMotion) {
      animationRef.current = buttonRef.current.animate(
        [
          { transform: "translateY(0) scale(1)" },
          { transform: "translateY(-5px) scale(1.2)" },
          { transform: "translateY(0) scale(1)" },
        ],
        {
          duration: 500,
          easing: "ease-in-out",
        }
      );
    }

    onClick?.(event);
  };

  useEffect(() => {
    return () => {
      animationRef.current?.cancel();
    };
  }, []);

  return (
    <button
      {...props}
      type={type}
      ref={buttonRef}
      className={`${styles.btn} ${className}`}
      onClick={handleClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}