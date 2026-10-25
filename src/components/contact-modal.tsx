"use client";

import { createContext, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useLang } from "../app/i18n";
import ContactForm from "./contact-form";
import { trackWebsite } from "./growth-tracker";

const ContactModalContext = createContext<(() => void) | null>(null);

export function ContactModalProvider({ children }: { children: ReactNode }) {
  const { locale, t } = useLang();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  function show() {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    setOpen(true);
    trackWebsite("contact_opened");
  }

  return (
    <ContactModalContext.Provider value={show}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="contact-dialog-title"
        aria-describedby="contact-dialog-description"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            event.currentTarget.close();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border-0 bg-white p-0 text-primary shadow-2xl backdrop:bg-black/45"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-white px-6 py-5 sm:px-8">
          <h2 id="contact-dialog-title" className="text-xl font-bold tracking-tight">{locale === "ko" ? "문의하기" : "Contact us"}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={locale === "ko" ? "문의 창 닫기" : "Close contact form"} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-bg-alt hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="px-6 pb-7 pt-5 sm:px-8 sm:pb-8">
          <p id="contact-dialog-description" className="mb-6 text-sm leading-relaxed text-muted">{t.contact.body}</p>
          <ContactForm />
        </div>
      </dialog>
    </ContactModalContext.Provider>
  );
}

export function ContactButton({ onClick, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const show = useContext(ContactModalContext);
  return <button {...props} className={`action-link hover:bg-orange focus-visible:bg-orange active:bg-orange ${className}`} type="button" aria-haspopup="dialog" onClick={(event) => {
    onClick?.(event);
    if (!event.defaultPrevented) show?.();
  }} />;
}
