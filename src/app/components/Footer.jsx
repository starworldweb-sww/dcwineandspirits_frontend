"use client";

// CHANGE 1: useState is needed to show/hide the popup
import { useState } from "react";
import Image from "next/image";
import { Hind_Madurai } from "next/font/google";
import {
  ChevronRight,
  Clock,
  Headphones,
  Phone,
  Mail,
  Star,
} from "lucide-react";
// Social icons: sab ek hi pack (Font Awesome 6) se, taaki look consistent rahe
import {
  FaInstagram,
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa6";
import NewsletterSection from "./NewsletterSection";
// CHANGE 2: Same popup that the corporate page uses (keep the "Sumbit" spelling, it matches your file name)
import BulkSubmitPopUp from "@/app/corporate/corporateComponent/BulkSumbitPopUp";

// 1. Font - everything in the footer uses Hind Madurai
const hindMadurai = Hind_Madurai({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-madurai",
});

// 1b. Real Trustpilot mark (green circle with the 5-pointed "star" bracket
// glyph) and the real multi-colour Google "G" logo, used in the Review Us
// row below.
function TrustpilotIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path
        fill="currentColor"
        d="M12 17.27 17.18 21l-1.64-6.31L21 10.24l-6.36-.49L12 4l-2.64 5.75L3 10.24l4.46 4.45L5.82 21z"
      />
    </svg>
  );
}

function GoogleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.57-5.17 3.57-8.84z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.94H1.28v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.28a12 12 0 0 0 0 10.8z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

// 2. Link data - edit these arrays to add/remove/rename footer links
const myAccountLinksLeft = [
  { label: "My Account", href: "/account/" },
  { label: "Order History", href: "/account/order/" },
  { label: "Affiliates", href: "/affiliate/" },
  { label: "Sitemap", href: "/sitemap/" },
];

const myAccountLinksRight = [
  { label: "Gift Certificates", href: "/voucher/" },
  { label: "Brands", href: "/brands/" },
  { label: "Blogs", href: "/blogs/" },
  { label: "Newsletter", href: "/newsletter/" },
];

const customerServiceLinksLeft = [
  { label: "About Us", href: "/about-us/" },
  { label: "Shipping & Delivery", href: "/shipping-and-delivery-policy/" },
  { label: "Privacy Policy", href: "/privacy/" },
  { label: "Return Policy", href: "/return-policy/" },
  { label: "Terms & Conditions", href: "/terms/" },
  { label: "Testimonials", href: "/testimonials" },
];

// CHANGE 11: "Download Bulk Order Form" and "Submit Bulk Order Form" were
// REMOVED from this list. They now live in their own highlighted strip
// (see step 6d below), so they no longer appear in this column.
const customerServiceLinksRight = [
  { label: "Coupon & Deals", href: "/coupon-and-deals/" },
  { label: "Corporate / Bulk Inquiry", href: "/corporate/" },

  { label: "FAQ's", href: "/frequently-asked-questions/" },
  { label: "Contact", href: "/contact/" },
];

// Social links: naya platform add karna ho toh Icon import karo aur ek object daal do.
// background = platform ka brand color (Instagram ke liye gradient).
// username   = hover pe icon ke niche yahi text dikhega.
const socialLinks = [
  {
    label: "Facebook",
    username: "dcwineandspirits.official",
    href: "https://www.facebook.com/dcwineandspirits.official/",
    Icon: FaFacebookF,
    background: "#1877F2",
  },
  {
    label: "Instagram",
    username: "@dcwineandspirits",
    href: "https://www.instagram.com/dcwineandspirits/",
    Icon: FaInstagram,
    background:
      "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
  },
  {
    label: "LinkedIn",
    username: "dc-wine-spirits",
    href: "https://www.linkedin.com/company/dc-wine-spirits/",
    Icon: FaLinkedinIn,
    background: "#0A66C2",
  },
  {
    label: "YouTube",
    username: "@dcwineandspirits",
    href: "https://www.youtube.com/@dcwineandspirits/",
    Icon: FaYoutube,
    background: "#FF0000",
  },
  {
    label: "X",
    username: "@dcwine_spirits",
    href: "https://x.com/dcwine_spirits/",
    Icon: FaXTwitter,
    background: "#000000",
  },
];

const reviewLinks = [
  {
    label: "Trustpilot",
    href: "https://www.trustpilot.com/review/dcwineandspirits.com/",
    Icon: TrustpilotIcon,
    iconBg: "bg-[#00b67a]",
    iconColor: "text-white",
  },
  {
    label: "Google",
    href: "https://g.page/r/CT-eswvbpQaMEAE/review/",
    Icon: GoogleIcon,
    iconBg: "bg-white",
    iconColor: "",
  },
];

// 4. Small reusable component for a single footer link row
// `download` is optional - jab pass hoga tab link file download karega,
// warna pehle jaisa normal navigation hoga.
// FIX: click/tap (mouse-down ya touch) ke time underline dikhega -
// `focus:underline` keyboard/tab navigation ke liye bhi feedback deta hai.
// CHANGE 4: `onClick` is optional. If it is passed, we render a <button>
// (same look as the other links) instead of an <a>, because this row opens
// a popup and does not go to a new page.
// CHANGE 10: `highlight` is optional. When true, the link becomes bold with a
// light maroon background ("w-fit" keeps the highlight only as wide as the text).
function FooterLink({ label, href, download, onClick, highlight }) {
  const linkClass = `flex items-center gap-1 text-sm ${
    highlight
      ? "w-fit rounded font-bold text-[#8a1538] hover:bg-[#8a1538]/20"
      : "text-gray-700"
  } group hover:text-[#8a1538] active:underline active:text-[#8a1538] focus:underline focus:text-[#8a1538] focus:outline-none`;

  if (onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          className={`${linkClass} cursor-pointer border-0 p-0 text-left ${
            highlight ? "" : "bg-transparent"
          }`}
        >
          <ChevronRight size={14} className="text-[#8a1538]" />
          <span> {label}</span>
        </button>
      </li>
    );
  }

  return (
    <li>
      <a href={href} {...(download ? { download } : {})} className={linkClass}>
        <ChevronRight size={14} className="text-[#8a1538]" />
        <span className="visited:text-[#8a1538]"> {label}</span>
      </a>
    </li>
  );
}

export default function Footer() {
  // CHANGE 5: Controls whether the bulk order popup is visible (false = hidden)
  const [showBulkPopup, setShowBulkPopup] = useState(false);

  return (
    <>
      <NewsletterSection />
      <footer
        className={`w-full bg-white overflow-x-hidden ${hindMadurai.variable}`}
        style={{ fontFamily: "var(--font-hind-madurai)" }}
      >
        {/* 5. Padding convention applied here */}
        <div className="px-3 2xl:px-32 py-12">
          {/* 6. Top grid - link columns + logo/contact column */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr_auto]">
            {/* 6a. My Account column */}
            <div>
              <h3 className="border-b border-gray-200 pb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                My Account
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
                <ul className="space-y-3">
                  {myAccountLinksLeft.map((link) => (
                    <FooterLink key={link.label} {...link} />
                  ))}
                </ul>
                <ul className="space-y-3">
                  {myAccountLinksRight.map((link) => (
                    <FooterLink key={link.label} {...link} />
                  ))}
                </ul>
              </div>
            </div>

            {/* 6b. Customer Service column */}
            <div>
              <h3 className="border-b border-gray-200 pb-3 text-sm font-bold uppercase tracking-wide text-gray-800">
                Customer Service
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
                <ul className="space-y-3">
                  {customerServiceLinksLeft.map((link) => (
                    <FooterLink key={link.label} {...link} />
                  ))}
                </ul>
                <ul className="space-y-3">
                  {customerServiceLinksRight.map((link) => (
                    <FooterLink key={link.label} {...link} />
                  ))}
                </ul>
              </div>
            </div>

            {/* 6c. Logo + contact info column */}
            <div className="lg:w-[300px]">
              <Image
                src="/dc-wine_logo-360x90.webp"
                alt="DC Wine & Spirits"
                width={360}
                height={90}
                className="h-14 w-auto object-contain"
              />

              <div className="mt-6 space-y-4 text-sm text-gray-700">
                <div className="flex items-start gap-3">
                  <Clock
                    size={18}
                    className="mt-0.5 flex-shrink-0 text-gray-500"
                  />
                  <p>
                    Monday – Sunday
                    <br />
                    Open 24 Hours (Online Orders)
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Headphones
                    size={18}
                    className="mt-0.5 flex-shrink-0 text-gray-500"
                  />
                  <p>
                    Customer Support: Monday–Friday,
                    <br />
                    10:00 AM – 5:00 PM (EST)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Phone size={18} className="flex-shrink-0 text-gray-500" />
                  <a
                    href="tel:+12024598489"
                    className="hover:text-[#8a1538] active:underline focus:underline focus:outline-none"
                  >
                    (202) 459-8489
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={18} className="flex-shrink-0 text-gray-500" />
                  <a
                    href="mailto:contact@dcwineandspirits.com"
                    className="hover:text-[#8a1538] active:underline focus:underline focus:outline-none"
                  >
                    contact@dcwineandspirits.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 6d. CHANGE 12: Bulk order strip - solid maroon bar with a short label
              on the left and two real buttons on the right.
              - "md:flex-row" puts them side by side on bigger screens
              - on mobile everything stacks vertically */}
          <div className="mt-10 flex flex-col gap-4 rounded-md bg-[#8a1538] px-5 py-4 text-white md:flex-row md:items-center md:justify-between">
            {/* Left: short label so people know what this strip is for */}
            <p className="text-sm font-semibold">
              Ordering in bulk? Fill in the form and send it back to us.
            </p>

            <div className="flex flex-wrap gap-3">
              {/* Outlined button - downloads the Excel form */}
              <a
                href="/bulk-order-form.xlsx"
                download="bulk-order-form.xlsx"
                className="rounded border border-white/70 px-4 py-2 text-sm font-semibold transition hover:bg-white hover:text-[#8a1538] focus:outline-none focus:ring-2 focus:ring-white"
              >
                Download Bulk Order Form
              </a>

              {/* Solid white button - opens the submit popup */}
              <button
                type="button"
                onClick={() => setShowBulkPopup(true)}
                className="cursor-pointer rounded border border-white bg-white px-4 py-2 text-sm font-semibold text-[#8a1538] transition hover:bg-transparent hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
              >
                Submit Bulk Order Form
              </button>
            </div>
          </div>

          {/* 7. Divider */}
          <hr className="mt-10 border-gray-200" />

          {/* 8. Follow Us + Review Us row */}
          {/* FIX: row ab "lg" pe row banti hai (pehle "md" pe thi, jahan
            jagah kam hoti hai) aur "flex-wrap" hai - agar kabhi content
            container se chhota bhi na fit ho to wrap ho jayega, page
            overflow kabhi nahi hoga. */}
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 py-6 lg:justify-between">
            {/* 8a. Social icons */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="text-lg font-bold text-gray-800">Follow Us</span>
              <div className="flex flex-wrap items-center gap-3">
                {socialLinks.map(
                  ({ label, username, href, Icon, background }) => (
                    // "group" wrapper - isi pe hover karne se username tooltip dikhega.
                    // "relative" isliye taaki tooltip icon ke hisaab se position ho.
                    <div key={label} className="group relative">
                      <a
                        href={href}
                        title={label}
                        aria-label={label}
                        target="_blank"
                        rel="noopener noreferrer"
                        // Round button: 36px, white border, hover pe thoda bada + halka fade
                        style={{ background }}
                        className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center border border-white text-white hover:opacity-80 hover:scale-110 transition-all cursor-pointer"
                      >
                        {/* Icon ka size yahan se badal sakte ho (16 = chhota, 20 = bada) */}
                        <Icon size={16} />
                      </a>

                      {/* Username tooltip - icon ke niche, animation ke saath.
                          Normal state: invisible + thoda neeche (translate-y-1)
                          Hover state : visible + apni jagah pe aa jata hai (translate-y-0)
                          pointer-events-none = tooltip pe mouse jaane se hover na tute */}
                      <span className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-[#C1A983]/40 bg-[#111111] px-2.5 py-1 text-[11px] tracking-wide text-[#C1A983] opacity-0 shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                        {/* Chhota arrow jo tooltip ko icon se jodta hai */}
                        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-l border-t border-[#C1A983]/40 bg-[#111111]" />
                        {username}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 8b. Review badges - labeled "pill" cards with a 5-star row
               above the platform name. Real Trustpilot (green circle +
               star bracket mark) and real multi-colour Google "G" logo. */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="text-lg font-bold text-gray-800">Review Us</span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {reviewLinks.map(({ label, href, Icon, iconBg, iconColor }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} Reviews`}
                    className="group flex shrink-0 items-center gap-2.5 rounded-full border border-gray-200 bg-white pl-1.5 pr-4 py-1.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:ring-2 active:ring-[#8a1538]/40 focus:ring-2 focus:ring-[#8a1538]/40 focus:outline-none"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconBg} ${iconColor} ${
                        label === "Google" ? "border border-gray-200" : ""
                      }`}
                    >
                      <Icon width={16} height={16} />
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={10}
                            className="fill-[#f5a623] text-[#f5a623]"
                          />
                        ))}
                      </span>
                      <span className="whitespace-nowrap text-xs font-semibold text-gray-700 group-hover:text-[#8a1538] normal-case">
                        {label}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 9. Bottom black bar - copyright, payment badges, legal disclaimer */}
        <div className="bg-black px-3 2xl:px-32 py-6 text-white">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm">
              Copyright © 2014-2026, dcwineandspirits, All Rights Reserved.
            </p>

            {/* 9a. Payment method badges - simple text badges instead of trademarked logos */}
            <div className="flex flex-wrap gap-2">
              {["Visa", "Mastercard", "Amex", "Discover", "Stripe"].map(
                (method) => (
                  <span
                    key={method}
                    className="rounded border border-gray-500 px-2 py-1 text-xs text-gray-200"
                  >
                    {method}
                  </span>
                ),
              )}
            </div>
          </div>
          <p className="mt-4 text-xs text-gray-300">
            <span className="font-semibold">Trademark Notice: </span>
            Veuve Clicquot, Dom Pérignon, Moët & Chandon, Caymus, Godiva and all
            other third-party brand names, product names, logos and trademarks
            referenced on this website are the property of their respective
            owners. Such trademarks are used to identify the genuine products
            offered for sale. DC Wine & Spirits independently curates and
            assembles its gift baskets and is not sponsored, endorsed,
            authorized, or affiliated with the respective trademark owners
            unless expressly stated otherwise.
          </p>

          <p className="mt-4 text-xs text-gray-300">
            We sell, deliver & ship wines where allowed by law. You must be 21
            years of age or older to purchase or receive an alcohol product from
            us. We will verify your ID during delivery process.
          </p>
        </div>
      </footer>

      {/* CHANGE 7: The popup itself (hidden until showBulkPopup becomes true) */}
      <BulkSubmitPopUp
        open={showBulkPopup}
        onClose={() => setShowBulkPopup(false)}
      />
    </>
  );
}