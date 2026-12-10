"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Upload, X, ChevronDown, Download, Star, Headset, Check, ArrowRight } from "lucide-react";
import { Sumana } from "next/font/google";
import { useUser } from "@/app/api/hooks/useAuth";
import Link from "next/link";
import { useWriteReview } from "@/app/api/hooks/useReview";

import { toast } from "sonner";
import { compressImage } from "@/libs/compressedimage";

// Image upload is temporarily disabled for customer-submitted reviews —
// the OpenCart admin panel also reads/writes oc_review.image as a file
// path, and our base64 approach isn't compatible with that yet. Flip
// this back to true once that's resolved.
const IMAGE_UPLOAD_ENABLED = false;

const sumana = Sumana({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});



const formatReviewDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { timeZone: "UTC" });
};

const decodeHtml = (str) => {
  if (!str) return "";
  if (typeof window === "undefined") {
    return String(str)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&#39;/g, "'");
  }
  const txt = document.createElement("textarea");
  txt.innerHTML = String(str);
  return txt.value;
};

const SHIPPING_CONTENT_HTML = `
<h2>Why Choose Our Delivery Service?</h2>
<p>We make gifting simple, fast, and reliable. Here's why customers trust us:</p>
<ul>
<li><strong>Fast &amp; Reliable Delivery:</strong> We work with trusted delivery partners to ensure your wine, champagne, or gift basket arrives safely and on time.</li>
<li><strong>Premium Selection:</strong> Explore a wide range of fine wines, luxury champagne, prosecco, and gourmet gift baskets from around the world.</li>
<li><strong>Easy Ordering &amp; Tracking:</strong> Our website offers a smooth shopping experience with secure checkout. Once your order is confirmed, you'll receive tracking details to monitor your delivery in real time.</li>
</ul>
<p>If a delivery cannot be completed, we offer flexible solutions:</p>
<ul>
<li><strong>Hold at UPS Facility:</strong> Request to hold your package at a nearby UPS location for up to one week.</li>
<li><strong>Reschedule Delivery:</strong> Choose a new delivery date or update the delivery address based on the recipient's availability. You can add your preferred delivery date during checkout in the order comment section, chat with our assistant, or email us directly.</li>
<li><strong>Refund or Reship Options:</strong> If the package is returned after unsuccessful delivery attempts, you may request a reshipment or receive a refund minus a small handling fee.</li>
</ul>
<h2>Shipping &amp; Delivery Details</h2>
<div class="shipping-info" style="display:flex; flex-wrap:wrap; gap:20px;">
  <div style="flex:1; min-width:260px;">
    <h3>Standard Delivery (2–5 Business Days)</h3>
    <ul>
      <li><strong>1–2 Days:</strong> NY, NJ, CT, KY, MD, MA, VA, DC</li>
      <li><strong>2–3 Days:</strong> FL, GA, IL, IN, MI, OH, TN</li>
      <li><strong>3–4 Days:</strong> ID, KS, LA, MO, MN, TX, NE, ND</li>
      <li><strong>5–6 Days:</strong> OR, WA, WY, CA</li>
    </ul>
  </div>
  <div style="flex:1; min-width:260px;">
    <h3>Shipping Upgrades (Additional Charges Apply)</h3>
    <ul>
      <li><strong>3 Day Select:</strong> Delivered in 3 business days</li>
      <li><strong>2nd Day Air:</strong> Delivered in 2 business days</li>
      <li><strong>Next Day Air:</strong> Delivered in 1 business day</li>
    </ul>
  </div>
  <div style="flex:1; min-width:260px;">
    <h3>Shipping Charges</h3>
    <ul>
      <li><strong>Standard Delivery:</strong> $20</li>
      <li><strong>Specific Locations:</strong> $30</li>
      <li><strong>Same-Day Delivery:</strong> $50</li>
      <li><strong>Free Delivery Available on Eligible Orders*</strong></li>
    </ul>
  </div>
</div>
<p><strong>Note:</strong> Same-day delivery is available in select Washington, D.C. and Virginia areas for ready-made gift baskets. Order by <strong>2:00 PM EST</strong>. Additional fees may apply.</p>
<h2>Important Information</h2>
<ul>
<li>We do <strong>not</strong> ship to <strong>PO Boxes</strong>, <strong>APO addresses</strong>, or <strong>outside the USA</strong>.</li>
<li>You must be at least <strong>21 years of age</strong> to purchase wine or spirits.</li>
<li><strong>Personalized items</strong> may require an additional <strong>2–3 business days</strong> for processing.</li>
<li>Due to state laws, we cannot ship alcohol to UT and DE. Additional restrictions may apply in MS, AL, AR, OK, IA, KS, and other states. Please refer to our shipping policy for full details, please visit our <a href="/shipping-and-delivery-policy" target="_blank">Shipping &amp; Delivery Policy</a>.</li>
</ul>
`;

const ASSISTANCE_BOX = {
  heading: "Need Help With Bulk Orders / Sending Gifts to Multiple U.S. Addresses?",
  intro:
    "Sending this gift to several people? We handle multi-address orders by invoice, so you don't need to check out once per recipient.",
  steps: [
    { text: "Download the bulk order form" },
    { text: "Add addresses and gift messages, then email it to", showEmail: true },
    { text: "Pay our invoice and we deliver to every address" },
  ],
  ticks: [
    "Secure payment by invoice",
    "Delivery to multiple addresses in states where wine shipping is permitted",
    "A free gift message card for each recipient",
    "Tracking for every shipment",
  ],
  email: "contact@dcwineandspirits.com",
  emailHref: "mailto:contact@dcwineandspirits.com",
  buttonText: "Download Bulk Order Form (Excel)",
  buttonHref: "/bulk-order-form.xlsx",
  downloadName: "Bulk-Order-Form.xlsx",
  corporateText: "Corporate gifting options",
  corporateHref: "/corporate",
};

const DescriptionAndReview = ({ product = {} }) => {
  const rawDescription = product.description || "";
  const attributes = Array.isArray(product.attributes)
    ? product.attributes
    : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const totalReviews = product.review_count ?? reviews.length;

  // Only show a tab's button/section if that tab actually has data.
  // Reviews always renders (whether there is data or not), and Shipping
  // is static content (doesn't depend on product data), so it's always
  // available too.
  const hasDescription = Boolean(String(rawDescription).trim());
  const hasSpecifications = attributes.length > 0;

  const TABS = [
    { key: "description", label: "Description", visible: hasDescription },
    {
      key: "specifications",
      label: "Specifications",
      visible: hasSpecifications,
    },
    { key: "shipping", label: "Shipping", visible: true },
    { key: "reviews", label: `Reviews (${totalReviews})`, visible: true },
  ];
  const visibleTabs = TABS.filter((t) => t.visible);

  // ============================================================
  // Desktop tab state — unchanged, same behavior as before.
  // ============================================================
  const [activeTab, setActiveTab] = useState(
    () => visibleTabs[0]?.key || "reviews",
  );

  useEffect(() => {
    if (!visibleTabs.some((t) => t.key === activeTab)) {
      setActiveTab(visibleTabs[0]?.key || "reviews");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasDescription, hasSpecifications]);

  // ============================================================
  // Mobile/tablet accordion state — more than one panel can now
  // stay open at the same time (array of open keys), whereas
  // before only one could be open at once. "description" and
  // "reviews" are open by default; the rest open on click.
  // ============================================================
  const [openAccordions, setOpenAccordions] = useState([
    "description",
    "reviews",
  ]);

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };



  // "Write a review" click par: reviews tab/accordion open karo, phir scroll karo
useEffect(() => {
  const handleOpenReviews = () => {
    // lg (1024px) se upar desktop tabs dikhte hain, neeche accordion
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    if (isDesktop) {
      setActiveTab("reviews");
    } else {
      setOpenAccordions((prev) =>
        prev.includes("reviews") ? prev : [...prev, "reviews"],
      );
    }

    // Thoda ruko taaki section render ho jaye (mobile accordion animation 300ms ka hai)
    setTimeout(
      () => {
        const el = document.getElementById(
          isDesktop ? "product-review-section" : "product-review-section-mobile",
        );
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      },
      isDesktop ? 100 : 350,
    );
  };

  window.addEventListener("open-review-section", handleOpenReviews);
  return () =>
    window.removeEventListener("open-review-section", handleOpenReviews);
}, []);

  const [rating, setRating] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isCompressingImage, setIsCompressingImage] = useState(false);

  const reviewSectionRef = useRef(null);
  const fileInputRef = useRef(null);

  // Get the logged-in user's data via the useUser hook (defined in useAuth.js)
  const { data: user } = useUser();
  const isUserLoggedIn = Boolean(user);

  // Derive the productId from the product prop, and set up the review
  // submission mutation hook. isPending is destructured as "isSubmitting"
  // so the button's disabled/text logic below keeps working unchanged.
  const productId = product?.product_id;
  const { mutate: writeReview, isPending: isSubmitting } =
    useWriteReview(productId);

  // Single image only — compress it in the browser (via the Canvas-based
  // compressImage helper), then convert it to a base64 data URL so it can
  // be sent as a plain JSON field alongside the rest of the review.
  // NOTE: this handler is currently unreachable while IMAGE_UPLOAD_ENABLED
  // is false, since the input that triggers it is disabled below.
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setIsCompressingImage(true);
    try {
      const compressedFile = await compressImage(file);
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(compressedFile);
      });

      setSelectedImage(base64);
      setPreviewUrl(base64);
    } catch (error) {
      console.error("Image compression failed:", error);
      toast.error(
        "We couldn't process the selected image. Please try a different file.",
      );
    } finally {
      setIsCompressingImage(false);
      // Allow selecting the same file again after removing it
      e.target.value = "";
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a rating before submitting your review.");
      return;
    }

    const formEl = e.target;
    const formData = new FormData(formEl);
    const author = formData.get("author");
    const text = formData.get("text");

    // Plain JSON payload now — the image (if any) is already a base64
    // data URL string, so there's no need for multipart/FormData here.
    // While IMAGE_UPLOAD_ENABLED is false, selectedImage will always be
    // null, so "image" is simply omitted from the payload.
    const payload = {
      product_id: productId,
      author,
      text,
      rating,
      image: selectedImage || undefined,
    };

    writeReview(payload, {
      onSuccess: () => {
        toast.success("Thank you — your review has been submitted!");
        formEl.reset();
        setRating(0);
        setSelectedImage(null);
        setPreviewUrl(null);
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            "Something went wrong while submitting your review. Please try again.",
        );
      },
    });
  };

  const getTabButtonClass = (tabName) => {
    const isActive = activeTab === tabName;
    return `relative hover:cursor-pointer flex flex-row items-center justify-center h-auto sm:h-[33.75px] pb-[8px] sm:pb-[10px] font-['cambriaregular',Cambria,Georgia,serif] text-[15px] sm:text-[19px] font-bold leading-[23.75px] capitalize whitespace-nowrap transition-all duration-75 ease-out ${
      isActive
        ? "text-[#98022e] border-b-2 border-[#98022e]"
        : "text-gray-500 hover:text-[#98022e]"
    }`;
  };

  // ============================================================
  // Content renderers — both the desktop tabs and the mobile
  // accordion pull their content from these same functions, so
  // the JSX isn't duplicated.
  // ============================================================
  const renderDescriptionContent = () => (
    <div
      className="product-description-text text-[15px] leading-7 text-zinc-700"
      dangerouslySetInnerHTML={{ __html: decodeHtml(rawDescription) }}
    />
  );

  const renderSpecificationsContent = () => (
    <div className="border border-gray-200 rounded-sm overflow-hidden">
      <table className="w-full text-[15px]">
        <tbody className="divide-y divide-gray-200">
          {attributes.map((attr, i) => (
            <tr
              key={attr.attribute_id || i}
              className="odd:bg-white even:bg-[#fafafa]"
            >
              <th className="w-1/3 text-left px-4 py-3 font-semibold text-black align-top">
                {decodeHtml(attr.name)}
              </th>
              <td className="px-4 py-3 text-zinc-700 align-top">
                {decodeHtml(attr.text)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderShippingContent = () => (
    <div
      className="shipping-content-text text-[15px] leading-7 text-zinc-800"
      dangerouslySetInnerHTML={{ __html: SHIPPING_CONTENT_HTML }}
    />
  );

  const renderReviewsContent = () => (
    <div>
      {reviews.length > 0 ? (
        <div className="mb-8 flex flex-col gap-4">
          {reviews.map((review, index) => {
            // Get the first letter of the reviewer's name for the avatar
            const initial = review.author?.charAt(0)?.toUpperCase() || "?";

            return (
              <div
                key={review.review_id || index}
                className="p-5 rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {/* Avatar circle */}
                    <div className="w-10 h-10 rounded-full bg-[#98022e] text-white flex items-center justify-center font-bold text-[15px] flex-shrink-0">
                      {initial}
                    </div>
                    <div>
                      <h3 className="font-bold text-black text-[15px] leading-tight">
                        {review.author}
                      </h3>
                      {/* Star rating, directly under the name */}
                      <div className="flex gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((starNumber) => (
                          <Star
                            key={starNumber}
                            size={14}
                            className={
                              starNumber <= (review.rating || 0)
                                ? "fill-[#bd8f3a] text-[#bd8f3a]"
                                : "fill-gray-200 text-gray-200"
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <span className="text-gray-400 text-[13px] whitespace-nowrap">
                     {formatReviewDate(review.date_added)}
                     
                  </span>
                </div>

                <p className="text-[15px] text-gray-700 leading-6">
                  {review.text}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-[15px] text-gray-700 mb-5">
          There are no reviews for this product.
        </p>
      )}

      <h2 className="font-sumana text-[19px] font-bold uppercase text-[#98022e] mb-6 mt-6 border-t border-gray-300 pt-6">
        Write a Review
      </h2>

      {!isUserLoggedIn ? (
        <div className="text-black font-sarabun mb-10">
          <p className="text-[15px] mb-4">
            Please{" "}
            <a
              href="/account/login"
              className="font-bold underline text-[#98022e] hover:text-black transition-colors"
            >
              login
            </a>{" "}
            or{" "}
            <a
              href="/register"
              className="font-bold underline text-[#98022e] hover:text-black transition-colors"
            >
              register
            </a>{" "}
            to write a review.
          </p>
          <div className="flex gap-4">
            <Link
              href="/account/login"
              className="bg-[#98022e] hover:bg-black text-white px-6 py-2 uppercase font-semibold text-[13px] tracking-wide transition-colors hover:cursor-pointer active:scale-95 hover:rounded-xl"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="border border-[#98022e] text-[#98022e] hover:bg-[#98022e] hover:text-white px-6 py-2 uppercase font-semibold text-[13px] tracking-wide transition-colors hover:cursor-pointer active:scale-95 hover:rounded-xl"
            >
              Register
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full max-w-[700px]">
          <div className="mb-5">
            <label className="block text-[14px] font-semibold text-black mb-2">
              Your Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="author"
              placeholder="Your Name"
              required
              className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-[#bd8f3a] text-[15px] bg-white"
            />
          </div>

          <div className="mb-3">
            <label className="block text-[14px] font-semibold text-black mb-2">
              Your Review <span className="text-red-500">*</span>
            </label>
            <textarea
              name="text"
              rows={6}
              placeholder="Write your review..."
              required
              className="w-full border border-gray-300 px-4 py-3 outline-none resize-none focus:border-[#bd8f3a] text-[15px] bg-white"
            />
          </div>

          <p className="text-[14px] text-gray-500 mb-6">
            <span className="text-red-500 font-semibold">Note:</span> HTML is
            not translated!
          </p>

          {/* Image upload — disabled for now (see IMAGE_UPLOAD_ENABLED
              above). The input can't be clicked and never fires
              handleImageChange, so customers can't attach an image. */}
          <div className="mb-8">
            <label className="block text-[14px] font-semibold text-black mb-2">
              Image
            </label>

            <div
              onClick={
                IMAGE_UPLOAD_ENABLED
                  ? () => fileInputRef.current.click()
                  : undefined
              }
              aria-disabled={!IMAGE_UPLOAD_ENABLED}
              className={`w-full border-2 border-dashed border-gray-200 p-8 flex flex-col items-center justify-center gap-2 transition-colors ${
                IMAGE_UPLOAD_ENABLED
                  ? "cursor-pointer hover:bg-gray-50"
                  : "cursor-not-allowed opacity-50"
              }`}
            >
              <Upload size={24} className="text-black" />
              <p className="text-[15px] font-medium text-black">
                {!IMAGE_UPLOAD_ENABLED
                  ? "Image upload is temporarily unavailable."
                  : isCompressingImage
                    ? "Processing image..."
                    : (
                      <>
                        Choose a file{" "}
                        <span className="font-normal text-gray-500">
                          or drag it here.
                        </span>
                      </>
                    )}
              </p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                disabled={!IMAGE_UPLOAD_ENABLED || isCompressingImage}
                className="hidden"
              />
            </div>

            {IMAGE_UPLOAD_ENABLED && previewUrl && (
              <div className="relative w-20 h-20 border border-gray-200 rounded-sm overflow-hidden mt-4">
                <Image
                  src={previewUrl}
                  alt="preview"
                  fill
                  sizes="80px"
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-0 right-0 bg-red-500 text-white p-1 hover:bg-red-600 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="mb-8">
            <label className="block text-[14px] font-semibold text-black mb-3">
              Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-4">
              <span className="text-[15px] text-black">Bad</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <input
                    key={starValue}
                    type="radio"
                    name="rating"
                    value={starValue}
                    checked={rating === starValue}
                    onChange={() => setRating(starValue)}
                    required
                    className="w-4 h-4 accent-[#bd8f3a] cursor-pointer"
                  />
                ))}
              </div>
              <span className="text-[15px] text-black">Good</span>
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-200 pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#f5f5f5] hover:bg-black hover:text-white transition-all text-black px-8 py-3 uppercase font-semibold text-[14px] tracking-wide cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? "Submitting..." : "Continue"}
              {!isSubmitting && <span>→</span>}
            </button>
          </div>
        </form>
      )}
    </div>
  );

  const getAccordionContent = (key) => {
    switch (key) {
      case "description":
        return hasDescription ? renderDescriptionContent() : null;
      case "specifications":
        return hasSpecifications ? renderSpecificationsContent() : null;
      case "shipping":
        return renderShippingContent();
      case "reviews":
        return renderReviewsContent();
      default:
        return null;
    }
  };

  return (
    <main className="px-3 2xl:px-32 py-3">
      {/* ============================================================
          DESKTOP — unchanged, original tabs behavior from "lg" and up
      ============================================================ */}
      <div className="hidden lg:block">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6 border-y border-gray-200 justify-center pt-4 font-sumana">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={getTabButtonClass(tab.key)}
            >
              <span className="font-sumana uppercase"> {tab.label}</span>
            </button>
          ))}
        </div>

        {activeTab === "description" && hasDescription && (
          <section className="py-4 mt-1 px-2 lg:px-0">
            {renderDescriptionContent()}
          </section>
        )}

        {activeTab === "specifications" && hasSpecifications && (
          <section className="py-6 mt-1">
            <h2
              className={`${sumana.className} text-2xl font-bold text-black mb-4`}
            >
              Specifications
            </h2>
            {renderSpecificationsContent()}
          </section>
        )}

        {activeTab === "shipping" && (
          <section className="py-6 mt-1">{renderShippingContent()}</section>
        )}

        {activeTab === "reviews" && (
          <section
            id="product-review-section"
            ref={reviewSectionRef}
            className="py-4 mt-1"
          >
            {renderReviewsContent()}
          </section>
        )}
      </div>

      {/* ============================================================
          MOBILE/TABLET — accordion, only shown below the "lg" breakpoint.
          Order: Description, Specifications, Shipping, Reviews
          (visibleTabs is already in this order). "description" and
          "reviews" are open by default (see openAccordions), the rest
          open on click. More than one panel can be open at once.
      ============================================================ */}
      <div className="lg:hidden">
        {visibleTabs.map((tab) => {
          const isOpen = openAccordions.includes(tab.key);
          return (
            <div key={tab.key} className="border-b border-gray-200">
              <button
                type="button"
                onClick={() => toggleAccordion(tab.key)}
                className="w-full flex items-center justify-between py-4 text-left cursor-pointer"
                aria-expanded={isOpen}
              >
                <span
                  className={`font-sumana uppercase text-[15px] font-bold tracking-wide ${
                    isOpen ? "text-[#98022e]" : "text-black"
                  }`}
                >
                  {tab.label}
                </span>
                <ChevronDown
                  size={18}
                  className={`text-gray-500 transition-transform duration-200 flex-shrink-0 ${
                    isOpen ? "rotate-180 text-[#98022e]" : ""
                  }`}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? "max-h-[10000px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div
                  id={
                    tab.key === "reviews"
                      ? "product-review-section-mobile"
                      : undefined
                  }
                  className="pb-5 px-1"
                >
                  {getAccordionContent(tab.key)}
                </div>
              </div>
            </div>
          );
        })}
      </div>


      
             {/* Assistance / bulk order box */}
          {/* Assistance / bulk order box */}
         {/* Assistance / bulk order box */}
            {/* Assistance / bulk order box */}
           {/* Assistance / bulk order box */}
      <div className="mt-8 mx-1 sm:mx-0 rounded-2xl border border-[#e8dfd6] bg-[#faf6f1] text-[#1f1a17]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 p-6 sm:p-10">
          {/* Left: text, ticks, actions */}
          <div className="flex flex-col items-start">
            <h3 className="text-xl sm:text-2xl font-bold leading-snug text-[#1f1a17]">
              {ASSISTANCE_BOX.heading}
            </h3>
            <p className="mt-3 text-[15px] sm:text-base leading-7 text-[#3d3632] max-w-xl">
              {ASSISTANCE_BOX.intro}
            </p>

            <ul className="mt-6 flex flex-col gap-3">
              {ASSISTANCE_BOX.ticks.map((tick) => (
                <li
                  key={tick}
                  className="flex items-start gap-3 text-[15px] leading-6 text-[#1f1a17]"
                >
                  <Check
                    size={18}
                    strokeWidth={3}
                    className="flex-shrink-0 mt-0.5 text-[#2f7d4a]"
                  />
                  <span>{tick}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center items-start gap-4 sm:gap-6">
              <a
                href={ASSISTANCE_BOX.buttonHref}
                download={ASSISTANCE_BOX.downloadName}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6b1a2c] text-white hover:bg-black transition-colors px-6 py-3.5 text-[13px] font-bold uppercase tracking-wide whitespace-nowrap"
              >
                <Download size={16} strokeWidth={2.25} />
                {ASSISTANCE_BOX.buttonText}
              </a>

              <Link
                href={ASSISTANCE_BOX.corporateHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-[#6b1a2c] hover:bg-black hover:text-white transition-colors px-2 py-3.5 text-[13px] font-bold uppercase tracking-wide whitespace-nowrap border-[#6b1a2c] border-1"
              >
                {ASSISTANCE_BOX.corporateText}
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Right: steps */}
          <ol className="flex flex-col gap-3 justify-center">
            {ASSISTANCE_BOX.steps.map((step, i) => (
              <li
                key={i}
                className="flex items-center gap-4 rounded-xl bg-white border border-[#eadfd6] px-5 py-4"
              >
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-[#6b1a2c] text-white text-[15px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="min-w-0 text-base leading-6">
                  <p className="text-[#1f1a17] font-medium">{step.text}</p>
                  {step.showEmail && (
                    <a
                      href={ASSISTANCE_BOX.emailHref}
                      className="block mt-0.5 font-semibold text-[#6b1a2c] underline underline-offset-2 hover:text-black break-words"
                    >
                      {ASSISTANCE_BOX.email}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <style jsx global>{`
        .product-description-text h2,
        .shipping-content-text h2 {
          font-size: 20px;
          font-weight: 700;
          color: #1a1a1a;
          margin-top: 1.5rem;
          margin-bottom: 0.6rem;
        }
        .product-description-text h3,
        .shipping-content-text h3 {
          font-size: 17px;
          font-weight: 700;
          color: #1a1a1a;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
        }
        .product-description-text p,
        .shipping-content-text p {
          margin-bottom: 0.85rem;
        }
        .product-description-text ul,
        .product-description-text ol,
        .shipping-content-text ul,
        .shipping-content-text ol {
          margin: 0.9rem 0 0.9rem 1.5rem;
          list-style: disc;
        }
        .product-description-text ol,
        .shipping-content-text ol {
          list-style: decimal;
        }
        .product-description-text li,
        .shipping-content-text li {
          margin-bottom: 0.35rem;
        }
        .product-description-text img,
        .shipping-content-text img {
          max-width: 100%;
          height: auto;
          border-radius: 4px;
          margin: 0.8rem 0;
        }
        .product-description-text blockquote,
        .shipping-content-text blockquote {
          border-left: 3px solid #98022e;
          padding: 0.5rem 1rem;
          background: #faf5f6;
          margin: 1rem 0;
          font-style: italic;
          color: #555;
        }
        .product-description-text a,
        .shipping-content-text a {
          color: #98022e;
          text-decoration: underline;
        }
        .product-description-text strong,
        .product-description-text b,
        .shipping-content-text strong,
        .shipping-content-text b {
          font-weight: 700;
        }

        /* Extra styling for h2/h3/li/p inside the description block */
        .product-description-text h2 {
          display: block;
          color: rgb(51, 51, 51);
          font-family: Sumana;
          font-size: 20px;
          font-weight: 700;
          line-height: 22px;
          text-align: start;
        }
        .product-description-text h3 {
          display: block;
          color: rgb(51, 51, 51);
          font-family: Sumana;
          font-size: 18px;
          font-weight: 700;
          line-height: 19.8px;
          text-align: start;
        }
        .product-description-text li {
          display: list-item;
          color: rgb(51, 51, 51);
          font-family: "Hind Madurai";
          font-size: 16px;
          font-weight: 400;
          line-height: 25.6px;
          text-align: start;
        }
        .product-description-text p {
          display: block;
          color: rgb(51, 51, 51);
          font-family: "Hind Madurai";
          font-size: 16px;
          font-weight: 400;
          line-height: 25.6px;
          text-align: start;
        }
      `}</style>
    </main>
  );
};

export default DescriptionAndReview;