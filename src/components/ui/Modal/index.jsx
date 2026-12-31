// @/components/ui/Modal/index.jsx

"use client";

import { useSyncExternalStore, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import styles from "./Modal.module.scss";

// Server output has no body portal; the client snapshot enables it after hydration.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function Modal({ isOpen, onClose, ariaLabel, children }) {
  const isMounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (isOpen === false) return;

    // 下のレイヤーをスクロールさせない
    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    // Escキーで閉じる
    const handleKeyDown = (event) => {
      event.key === "Escape" && onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // タブを使ってメニューを移動
  useEffect(() => {
    if (!isOpen || !isMounted) return;

    const previousElement = document.activeElement;
    const modal = modalRef.current;

    if (!modal) return;

    // 開いた時、閉じるボタンにフォーカス
    closeButtonRef.current?.focus();

    const handleTabKey = (event) => {
      if (event.key !== "Tab") return;

      const elements = [
        ...modal.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((element) => 
        element.getClientRects().length > 0 &&
        !element.closest("[inert]") &&
        getComputedStyle(element).visibility !== "hidden"
      );

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (!first) {
        event.preventDefault();
        modal.focus();
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    modal.addEventListener("keydown", handleTabKey);

    return () => {
      modal.removeEventListener("keydown", handleTabKey);

      // 閉じた時、元のボタンへ戻す
      if (previousElement instanceof HTMLElement && previousElement.isConnected) {
        previousElement.focus();
      }
    };
  }, [isOpen, isMounted]);

  if (isMounted === false) return null;

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div
      className={`
        ${styles.modal} ${isOpen ? styles.isOpen : ""}
      `}
      onClick={handleBackdropClick}
      ref={modalRef}
      tabIndex={-1}
      role={isOpen ? "dialog" : undefined}
      aria-modal={isOpen ? "true" : undefined}
      aria-label={isOpen ? ariaLabel : undefined}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        className={styles.modalBtn}
        onClick={onClose}
        ref={closeButtonRef}
        aria-label="ダイアログを閉じる"
        >
        <X
          className={styles.cross}
          size={30}
          strokeWidth={2}
          />
        CLOSE
      </button>

      {children}
    </div>,
    document.body,
  );
}