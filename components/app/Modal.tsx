"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./Modal.module.css";

/**
 * Route modal: open while its intercepting route is active; closing goes back to the page underneath.
 * Native <dialog> gives focus trapping, Escape and inert background for free.
 */
export default function Modal({ children, labelledBy }: { children: React.ReactNode; labelledBy: string }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault(); // let the router close it, so the URL and history stay in step
        router.back();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) router.back(); // click on the backdrop
      }}
    >
      <div className={styles.inner}>
        <button type="button" className={styles.close} onClick={() => router.back()} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        {children}
      </div>
    </dialog>
  );
}
