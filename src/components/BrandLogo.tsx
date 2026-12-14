interface BrandLogoProps {
  className?: string;
  showBadge?: boolean;
}

export function BrandLogo({
  className = 'w-10 h-10',
  showBadge = true,
}: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-full ${
        showBadge
          ? 'bg-white/95 p-0.5 ring-1 ring-dark-primary/35 shadow-sm'
          : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Compass Cardinal Letters */}
        <text
          x="100"
          y="22"
          textAnchor="middle"
          fill="#0B3B84"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="21"
        >
          N
        </text>
        <text
          x="100"
          y="192"
          textAnchor="middle"
          fill="#0B3B84"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="21"
        >
          S
        </text>
        <text
          x="14"
          y="107"
          textAnchor="middle"
          fill="#0B3B84"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="21"
        >
          W
        </text>
        <text
          x="186"
          y="107"
          textAnchor="middle"
          fill="#0B3B84"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="21"
        >
          E
        </text>

        {/* Outer Compass Ring with top break for tallest sun ray */}
        <path
          d="M 92 34 A 67 67 0 1 0 108 34"
          stroke="#0B3B84"
          strokeWidth="5.2"
          strokeLinecap="round"
        />

        {/* Inner subtle framing arcs left & right */}
        <path
          d="M 41 84 A 60 60 0 0 1 56 59"
          stroke="#0B3B84"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M 142 57 A 60 60 0 0 1 157 118"
          stroke="#0B3B84"
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Rising Sun Disc */}
        <path
          d="M 85 83 A 19 19 0 0 1 118 71"
          stroke="#0B3B84"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Wavy Sun Rays radiating upward & outward */}
        <path
          d="M 100 57 C 98 47, 103 39, 100 28"
          stroke="#0B3B84"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M 90 59 C 85 51, 88 43, 83 37"
          stroke="#0B3B84"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 110 58 C 113 49, 110 42, 116 36"
          stroke="#0B3B84"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 82 65 C 74 59, 75 51, 68 47"
          stroke="#0B3B84"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 119 63 C 125 56, 125 48, 132 45"
          stroke="#0B3B84"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 76 74 C 67 72, 65 65, 57 64"
          stroke="#0B3B84"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 75 83 C 66 84, 62 79, 55 81"
          stroke="#0B3B84"
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Curling Ocean Wave Crest */}
        <path
          d="M 45 76 C 53 96, 75 113, 100 107 C 114 104, 120 90, 108 83 C 101 79, 94 84, 96 90 C 98 94, 103 93, 103 89"
          stroke="#0B3B84"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 76 92 C 85 73, 114 67, 135 76 C 143 79, 148 75, 149 71"
          stroke="#0B3B84"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path
          d="M 96 78 C 112 76, 126 81, 136 88"
          stroke="#0B3B84"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M 52 103 C 74 123, 114 122, 134 94"
          stroke="#0B3B84"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Coral Reef Branches at Base */}
        <path
          d="M 99 166 C 98 152, 92 142, 82 135 M 92 146 C 89 135, 92 126, 86 121 M 82 135 C 74 132, 70 124, 66 125"
          stroke="#0B3B84"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 101 166 C 103 148, 114 134, 131 116 M 113 138 C 113 125, 122 113, 122 105 M 123 126 C 132 123, 138 113, 142 103"
          stroke="#0B3B84"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 78 160 C 66 151, 53 136, 46 112 M 62 145 C 57 132, 60 120, 56 109 M 71 153 C 73 143, 68 135, 72 127"
          stroke="#0B3B84"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 121 161 C 136 151, 148 135, 152 106 M 136 146 C 141 133, 138 122, 143 114 M 115 156 C 122 146, 130 144, 133 136"
          stroke="#0B3B84"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 88 164 Q 100 168 112 164"
          stroke="#0B3B84"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
