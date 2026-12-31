// @/components/ui/Disclosure/index.jsx

"use client";

import useAccordion from "@/hooks/useAccordion";
import styles from "./Disclosure.module.scss";

export default function Disclosure({
  label,
  closeLabel,
  variant = "line",
  openEyeCatch,
  closeEyeCatch,
  children,
  className = "",
}) {
  const {
    isOpen,
    toggleAccordion,
    panelRef,
    contentRef,
    triggerId,
    panelId,
  } = useAccordion();

  return (
    <div
      className={`${styles.disclosure} ${styles[variant]} ${className}`}
      data-open={isOpen}
    >
      <button
        type="button"
        id={triggerId}
        className={styles.triggerBtn}
        onClick={toggleAccordion}
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span>
          {isOpen && closeLabel ? closeLabel : label}
        </span>
        {
          variant === "line"
            ? (<span className={styles.arrow} aria-hidden="true" />)
            : variant === "card"
              ? (
                  <span className={styles.eyeCatch}>
                    {isOpen && closeEyeCatch ? closeEyeCatch : openEyeCatch}
                  </span>
                )
              : ("")
        }
      </button>

      <div 
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        inert={!isOpen}
      >
        <div 
          ref={contentRef}
          className={styles.content}
        >
          {children}
        </div>
      </div>
    </div>
  );
}