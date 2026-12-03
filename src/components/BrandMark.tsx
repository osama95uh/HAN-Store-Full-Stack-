import React from "react";

export function HNLogo({
  showSubtitle = false,
  className = "",
}: {
  showSubtitle?: boolean;
  className?: string;
}) {
  return (
    <div className={`inline-flex flex-col items-start select-none ${className}`}>
      <img
        src="/images/logo.png"
        alt="H&N — Hook & Needles"
        className="h-6 sm:h-7 w-auto object-contain"
      />
      {showSubtitle && (
        <span className="mt-1 text-[9px] font-medium tracking-[0.26em] text-[#5B4B42] uppercase">
          HOOK &amp; NEEDLES
        </span>
      )}
    </div>
  );
}

export function HeroStencilTitle() {
  return (
    <div className="flex flex-col items-center text-center select-none w-full">
      <h1 className="font-display-clean font-medium uppercase text-white tracking-[0.22em] sm:tracking-[0.26em] text-[2.35rem] sm:text-5xl md:text-[3.6rem] lg:text-[4.25rem] leading-[1.2] drop-shadow-[0_2px_16px_rgba(44,34,30,0.35)]">
        <span className="block md:inline">HOOK &amp;</span>{" "}
        <span className="block md:inline">NEEDLES</span>
      </h1>
    </div>
  );
}

export function HandmadeBadge({ className = "" }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#E8D5BE]/90 border border-[#C6A787] shadow-md text-[#5B402D] select-none ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full p-1">
        <defs>
          <path
            id="topArc"
            d="M 18,50 A 32,32 0 1,1 82,50"
          />
          <path
            id="bottomArc"
            d="M 16,52 A 34,34 0 0,0 84,52"
          />
        </defs>
        <text
          fill="#5B402D"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="1.6"
        >
          <textPath href="#topArc" startOffset="50%" textAnchor="middle">
            • 100% HANDMADE •
          </textPath>
        </text>
        <text
          fill="#5B402D"
          fontSize="8"
          fontWeight="600"
          letterSpacing="1.5"
        >
          <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">
            ORGANIC YARN
          </textPath>
        </text>
        {/* Center yarn ball icon */}
        <circle
          cx="50"
          cy="50"
          r="15"
          fill="none"
          stroke="#5B402D"
          strokeWidth="1.4"
        />
        <path
          d="M38 45C45 41 55 41 62 45M37 52C45 48 55 48 63 52M41 58C48 54 55 55 60 58M44 37C47 45 47 55 43 62M54 36C51 45 51 55 55 63"
          fill="none"
          stroke="#5B402D"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function BotanicalCorner({
  position = "top-left",
  className = "",
}: {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
}) {
  const posClasses = {
    "top-left": "top-0 left-0",
    "top-right": "top-0 right-0 scale-x-[-1]",
    "bottom-left": "bottom-0 left-0 scale-y-[-1]",
    "bottom-right": "bottom-0 right-0 scale-[-1]",
  }[position];

  return (
    <svg
      viewBox="0 0 180 180"
      className={`pointer-events-none absolute w-36 h-36 md:w-48 md:h-48 text-[#B7A392]/45 ${posClasses} ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 140C35 110 62 82 110 42"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M42 106C35 88 42 70 58 64C58 82 52 98 42 106Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M68 82C62 64 70 46 86 42C86 58 78 74 68 82Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M52 104C70 108 88 100 94 84C76 84 60 92 52 104Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M82 76C100 80 116 70 122 56C106 56 90 64 82 76Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M110 42C118 28 134 22 148 26C140 38 124 46 110 42Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function YarnIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none text-[#B7A392]/55 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="50" cy="48" r="30" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M24 38C38 30 62 30 76 38M21 50C38 42 62 42 79 50M26 62C42 54 58 54 74 62M36 22C42 40 42 58 34 74M56 20C50 38 50 58 58 76M66 26C62 42 62 56 66 72"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M58 76C65 88 80 86 92 92"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
