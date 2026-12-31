// @/components/ui/Accordion/index.jsx

"use client";

import useAccordion from "@/hooks/useAccordion";
import styles from "./Accordion.module.scss";

export default function Accordion({
  question,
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
    <dl
      className={`${styles.accordion} ${className}`}
      data-open={isOpen}
    >
      <dt className={styles.question}>
        <button
          id={triggerId}
          className={styles.trigger}
          type="button"
          onClick={toggleAccordion}
          aria-expanded={isOpen}
          aria-controls={panelId}
        >
          <span className={styles.arrow} aria-hidden="true" />
          <span>{question}</span>
        </button>
      </dt>
      <dd
        ref={panelRef}
        className={styles.answer}
        aria-labelledby={triggerId}
        inert={!isOpen}
      >
        <div 
          ref={contentRef}
          className={styles.answerInner}
        >
          {children}
        </div>
      </dd>
    </dl>
  );
}