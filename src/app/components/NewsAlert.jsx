// NewsAlert.jsx - everything in one file, no library needed (Next.js + Tailwind)
const NewsAlert = () => {
  const items = [
    "Same-day delivery may be limited during the holiday season. Please check with us for availability before ordering.",
  ];

  const speed = 65; // seconds for one full loop (lower = faster)

  // Repeated 4x (2 identical halves) so the loop never shows a gap, even on wide screens
  const track = [...items, ...items, ...items, ...items];

  return (
    // Mobile: normal flow (pushes content down, so it never covers Login / Track Order)
    // md and up: absolute overlay at the top of the page (takes no space)
    <div
      role="region"
      aria-label="Site announcement"
      className="group relative md:absolute top-0 left-0 z-[9999] w-full overflow-hidden bg-[#98022e] py-0.5"
    >
      {/* Left / right fade edges (desktop only, same colour as the bar) */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 hidden h-full w-24 bg-gradient-to-r from-[#98022e] to-transparent md:block" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 hidden h-full w-24 bg-gradient-to-l from-[#98022e] to-transparent md:block" />

      <div
        className="news-alert-track flex w-max items-center will-change-transform group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${speed}s` }}
      >
        {track.map((text, i) => (
          // Only the first copy is read by screen readers, the repeats are decoration
          <div
            key={i}
            aria-hidden={i >= items.length}
            className="flex items-center"
          >
            <span className="whitespace-nowrap px-8 font-hind-madurai text-[12px] font-medium uppercase tracking-[0.1em] text-white">
              {text}
            </span>
            {/* Round dot separator */}
            <span className="h-[5px] w-[5px] rounded-full bg-white/80" />
          </div>
        ))}
      </div>

      <style>{`
        .news-alert-track {
          animation: news-alert-scroll linear infinite;
        }
        @keyframes news-alert-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        /* Respect users who turned off animations in their OS */
        @media (prefers-reduced-motion: reduce) {
          .news-alert-track { animation: none; }
        }
      `}</style>
    </div>
  );
};

export default NewsAlert;