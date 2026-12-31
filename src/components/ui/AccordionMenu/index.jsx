// @/components/ui/AccordionMenu/index.jsx

"use client";

import useAccordion from "@/hooks/useAccordion";
import styles from "./AccordionMenu.module.scss"

export default function AccordionMenu({ label, children }) {
  const {
    isOpen,
    toggleAccordion,
    panelRef,
    contentRef,
    triggerId,
    panelId,
  } = useAccordion();

  return (
    <li
      className={styles.group}
      data-open={isOpen}
    >
      <button
        type="button"
        id={triggerId}
        className={styles.trigger}
        onClick={toggleAccordion}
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
        aria-labelledby={triggerId}
        inert={!isOpen}
      >
        <ul 
          ref={contentRef}
          className={styles.childList}
        >
          {children}
        </ul>
      </div>
    </li>
  );
}