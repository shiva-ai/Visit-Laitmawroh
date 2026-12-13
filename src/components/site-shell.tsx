"use client";

import Link from "@/components/site-link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  FileSpreadsheet,
  Menu,
  MessageCircle,
  X,
} from "lucide-react";
import Image from "next/image";
import {
  createContext,
  type FormEvent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Package, SiteSettings } from "@/lib/content";
import {
  COOPERATIVE_LOGO_PATH,
  COOPERATIVE_NAME,
  INVENTORY_WORKBOOK_URL,
} from "@/lib/site";

type EnquiryContextValue = {
  openEnquiry: (packageName?: string) => void;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function useEnquiry() {
  const context = useContext(EnquiryContext);
  if (!context) throw new Error("useEnquiry must be used within SiteShell");
  return context;
}

function whatsappUrl(message: string, phone: string) {
  const number = phone.replace(/\D/g, "");
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function SiteShell({
  children,
  settings,
  packages,
}: {
  children: ReactNode;
  settings: SiteSettings;
  packages: Package[];
}) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState("General enquiry");
  const [menuOpen, setMenuOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const enquiryDialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!enquiryOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstField = enquiryDialogRef.current?.querySelector<HTMLElement>(
      "form select, form input:not([type='hidden']), form textarea",
    );
    (firstField ?? enquiryDialogRef.current?.querySelector<HTMLElement>("button"))?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEnquiryOpen(false);
      } else if (event.key === "Tab" && enquiryDialogRef.current) {
        const focusable = Array.from(
          enquiryDialogRef.current.querySelectorAll<HTMLElement>(
            "a[href], button:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled])",
          ),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      previousFocus?.focus();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [enquiryOpen]);

  function openEnquiry(packageName = "General enquiry") {
    setSelectedPackage(packageName);
    setFormError("");
    setEnquiryOpen(true);
  }

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const whatsappWindow = window.open("about:blank", "_blank");
    const data = new FormData(form);
    const enquiry = {
      name: String(data.get("name") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      preferred_date: String(data.get("date") ?? ""),
      group_size: Number(data.get("group_size")),
      package_name: String(data.get("package_name") ?? selectedPackage),
      message: String(data.get("message") ?? "").trim(),
      website: String(data.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      const result = (await response.json()) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(result.error ?? "We couldn’t send your enquiry. Please try again.");
      }

      const url = whatsappUrl(
          `Hello ${COOPERATIVE_NAME}! I'd like to enquire about: ${enquiry.package_name}. Date: ${enquiry.preferred_date}, Group: ${enquiry.group_size}, Name: ${enquiry.name}, Phone: ${enquiry.phone}${enquiry.message ? `, Message: ${enquiry.message}` : ""}`,
          settings.whatsapp_number,
        );
      if (whatsappWindow) {
        whatsappWindow.location.href = url;
      } else {
        window.location.assign(url);
      }
      setEnquiryOpen(false);
    } catch (error) {
      whatsappWindow?.close();
      setFormError(
        error instanceof Error
          ? error.message
          : "We couldn’t send your enquiry. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <EnquiryContext.Provider value={{ openEnquiry }}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {!isAdminRoute && <header className="site-header">
        <Link className="brand-lockup" href="/" aria-label={`${COOPERATIVE_NAME} home`}>
          <Image className="brand-logo" src={COOPERATIVE_LOGO_PATH} alt="" width={44} height={44} priority />
          <span>
            <strong>LAITMAWROH RAMKHENG</strong>
            <small>VILLAGE COOPERATIVE</small>
          </span>
        </Link>

        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <Link href="/wei-kyllang-trek" onClick={() => setMenuOpen(false)}>The trek</Link>
          <Link href="/experiences" onClick={() => setMenuOpen(false)}>Experiences</Link>
          <Link href="/shop" onClick={() => setMenuOpen(false)}>Village shop</Link>
          <Link href="/village" onClick={() => setMenuOpen(false)}>Our village</Link>
          <button className="nav-booking" type="button" onClick={() => openEnquiry()}>
            Plan your visit <ArrowUpRight size={15} />
          </button>
        </nav>
      </header>}

      {children}

      {!isAdminRoute && <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand-lockup brand-lockup-light" href="/">
              <Image className="brand-logo" src={COOPERATIVE_LOGO_PATH} alt="" width={44} height={44} />
              <span>
                <strong>LAITMAWROH RAMKHENG</strong>
                <small>VILLAGE COOPERATIVE</small>
              </span>
            </Link>
            <p>One village, a waterfall trail, and a sky full of stars.</p>
          </div>
          <div className="footer-links">
            <span className="eyebrow">Explore</span>
            <Link href="/wei-kyllang-trek">Wei Kyllang trek</Link>
            <Link href="/experiences">Village experiences</Link>
            <Link href="/shop">Shop the harvest</Link>
            <a
              href={INVENTORY_WORKBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Inventory Management Workbook{" "}
              <FileSpreadsheet size={13} color="#21a366" aria-hidden="true" />
            </a>
          </div>
          <div className="footer-links">
            <span className="eyebrow">Find us</span>
            <span>{settings.contact_address || "Khasi Hills, Meghalaya · Near Shillong, India"}</span>
            {settings.contact_email && <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>}
            {settings.contact_phone && <a href={`tel:${settings.contact_phone}`}>{settings.contact_phone}</a>}
            <Link className="owner-link" href="/admin">
              Owner login
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Made together in the hills of Meghalaya</span>
          <span>© {COOPERATIVE_NAME}</span>
        </div>
      </footer>}

      {!isAdminRoute && <a
        className="floating-whatsapp"
        href={whatsappUrl(`Hello ${COOPERATIVE_NAME}! I'd like to plan a visit.`, settings.whatsapp_number)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Message ${COOPERATIVE_NAME} on WhatsApp`}
      >
        <MessageCircle size={19} />
        <span>Let’s talk</span>
      </a>}

      {enquiryOpen && !isAdminRoute && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEnquiryOpen(false);
          }}
        >
          <section
            className="enquiry-dialog"
            ref={enquiryDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-title"
          >
            <div className="dialog-heading">
              <div>
                <span className="eyebrow">A good trip starts here</span>
                <h2 id="enquiry-title">Let’s plan your visit.</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label="Close enquiry form"
                onClick={() => setEnquiryOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <p className="dialog-intro">
              Tell us a little about your plans. We’ll save your enquiry and open
              WhatsApp so our village team can help.
            </p>
            <form className="enquiry-form" onSubmit={submitEnquiry}>
              <label>
                What are you planning?
                <select
                  name="package_name"
                  value={selectedPackage}
                  onChange={(event) => setSelectedPackage(event.target.value)}
                  required
                >
                  <option value="General enquiry">General enquiry</option>
                  {packages.map((item) => (
                    <option key={item.id} value={item.name}>{item.name}</option>
                  ))}
                  {!packages.some((item) => item.name === selectedPackage) &&
                    selectedPackage !== "General enquiry" && (
                      <option value={selectedPackage}>{selectedPackage}</option>
                    )}
                </select>
              </label>
              <label>
                Your name
                <input name="name" autoComplete="name" required maxLength={100} />
              </label>
              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  minLength={7}
                  maxLength={24}
                  placeholder="+91"
                />
              </label>
              <div className="form-row">
                <label>
                  Preferred date
                  <input name="date" type="date" required />
                </label>
                <label>
                  Group size
                  <input
                    name="group_size"
                    type="number"
                    min={1}
                    max={30}
                    defaultValue={2}
                    required
                  />
                </label>
              </div>
              <label>
                Anything else we should know? <span className="optional">(optional)</span>
                <textarea name="message" rows={3} maxLength={1000} />
              </label>
              <label className="honeypot" aria-hidden="true">
                Leave this field blank
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}
              <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending your enquiry…" : "Continue to WhatsApp"}
                {!isSubmitting && <ArrowUpRight size={17} />}
              </button>
              <p className="form-note">
                No payment needed. We’ll confirm availability with you directly.
              </p>
            </form>
          </section>
        </div>
      )}
    </EnquiryContext.Provider>
  );
}
