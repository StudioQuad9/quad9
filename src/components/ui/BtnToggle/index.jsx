// @/components/ui/BtnToggle/index.jsx

"use client";

import Button from "@/components/ui/Button";
import styles from "./BtnToggle.module.scss";

export default function BtnToggle({ 
  children,
  activeLabel,
  isActive = false,
  onClick,
  className = "",
  ...props
}) {
  return (
    <Button
      {...props}
      className={`${styles.btn} ${className}`}
      onClick={onClick}
      data-active={isActive}
      aria-pressed={activeLabel ? undefined : isActive}
    >
      { isActive && activeLabel ? activeLabel : children }
    </Button>
  );
}