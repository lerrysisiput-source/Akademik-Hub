export function LearningIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 16 400 256"
      className={className}
      role="img"
      aria-label="Ilustrasi laptop dan buku untuk belajar online"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M62 150c-14-52 22-108 84-122 56-13 98 12 148 22 52 11 82 56 72 108-10 54-60 92-120 98-62 6-122-6-160-48-12-14-20-36-24-58z"
        fill="#e0e7ff"
      />
      <circle cx="330" cy="54" r="16" fill="#fde68a" />
      <circle cx="60" cy="120" r="10" fill="#c7d2fe" />
      <circle cx="358" cy="176" r="7" fill="#fcd34d" />
      <path
        d="M96 70l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"
        fill="#fbbf24"
      />

      {/* Laptop */}
      <rect x="150" y="96" width="190" height="124" rx="10" fill="#1e1b4b" />
      <rect x="160" y="106" width="170" height="104" rx="6" fill="#ffffff" />
      <rect x="170" y="116" width="60" height="8" rx="4" fill="#c7d2fe" />
      <rect x="170" y="134" width="84" height="56" rx="6" fill="#eef2ff" />
      <circle cx="212" cy="162" r="14" fill="#4f46e5" />
      <path d="M208 155l12 7-12 7z" fill="#ffffff" />
      <rect x="264" y="134" width="56" height="8" rx="4" fill="#e2e8f0" />
      <rect x="264" y="150" width="46" height="8" rx="4" fill="#e2e8f0" />
      <rect x="264" y="166" width="52" height="8" rx="4" fill="#fde68a" />
      <rect x="170" y="196" width="150" height="6" rx="3" fill="#e0e7ff" />
      <rect x="170" y="196" width="90" height="6" rx="3" fill="#4f46e5" />
      <path
        d="M128 220h234l-10 16a8 8 0 0 1-7 4H145a8 8 0 0 1-7-4z"
        fill="#a5b4fc"
      />
      <rect x="215" y="222" width="60" height="5" rx="2.5" fill="#818cf8" />

      {/* Tumpukan buku */}
      <rect x="40" y="222" width="104" height="22" rx="5" fill="#4f46e5" />
      <rect x="50" y="228" width="36" height="3" rx="1.5" fill="#ffffff" opacity="0.6" />
      <rect x="48" y="200" width="88" height="22" rx="5" fill="#f59e0b" />
      <rect x="58" y="206" width="30" height="3" rx="1.5" fill="#ffffff" opacity="0.6" />
      <rect x="56" y="178" width="74" height="22" rx="5" fill="#10b981" />
      <rect x="66" y="184" width="26" height="3" rx="1.5" fill="#ffffff" opacity="0.6" />
    </svg>
  );
}