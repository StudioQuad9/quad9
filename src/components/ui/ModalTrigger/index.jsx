// @/components/ui/ModalTrigger/index.jsx

"use client";

import { useState, useCallback } from "react";
import Modal from "@/components/ui/Modal";
import styles from "./ModalTrigger.module.scss"

export default function ModalTrigger({ label, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        {label}
      </button>

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        ariaLabel={label}
      >
        <div className={styles.content}>
          {children}
        </div>
      </Modal>
    </>
  );
}