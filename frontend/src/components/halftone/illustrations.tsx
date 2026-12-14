import { useId } from "react"

type ArtProps = {
  className?: string
}

function usePatternId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
}

export function WhaleMark({ className }: ArtProps) {
  const dots = usePatternId("whale-dots")

  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Whaledb whale mark"
      className={className}
    >
      <defs>
        <pattern
          id={dots}
          width="3.4"
          height="3.4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="1.7" cy="1.7" r="0.75" fill="var(--press-blue)" />
        </pattern>
        <clipPath id={`${dots}-body`}>
          <ellipse cx="30" cy="38" rx="22" ry="11" />
        </clipPath>
      </defs>

      <g
        transform="translate(1.5,-1.2)"
        fill="var(--press-red)"
        opacity="0.75"
      >
        <ellipse cx="30" cy="38" rx="22" ry="11" />
        <path d="M48 31 L63 21 L58 34 L65 47 L49 41 Z" />
      </g>

      <path d="M48 31 L63 21 L58 34 L65 47 L49 41 Z" fill="var(--art-ink)" />
      <ellipse cx="30" cy="38" rx="22" ry="11" fill="var(--art-ink)" />

      <g clipPath={`url(#${dots}-body)`}>
        <rect x="4" y="40" width="56" height="16" fill={`url(#${dots})`} />
      </g>

      <path
        d="M17 33 C14.5 27 17 22.5 21.5 20.5"
        fill="none"
        stroke="var(--steel)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 32 C24 26.5 26.5 23 30.5 21"
        fill="none"
        stroke="var(--steel)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M25 45 L18 53 L32 48 Z" fill="var(--steel)" />
      <circle cx="16.5" cy="37.5" r="1.8" fill="var(--press-red)" />
    </svg>
  )
}

export function CardCatalogArt({ className }: ArtProps) {
  const dots = usePatternId("catalog-dots")
  const steelDots = usePatternId("catalog-steel")

  return (
    <svg
      viewBox="0 0 420 420"
      role="img"
      aria-label="A mid-century card catalog cabinet with a tape reel and index cards"
      className={className}
    >
      <defs>
        <pattern
          id={dots}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3.5" cy="3.5" r="1.7" fill="var(--press-blue)" />
        </pattern>
        <pattern
          id={steelDots}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3" cy="3" r="1.35" fill="var(--steel)" />
        </pattern>
        <clipPath id={`${dots}-side`}>
          <rect x="294" y="134" width="14" height="212" />
        </clipPath>
      </defs>

      <ellipse cx="212" cy="367" rx="124" ry="13" fill={`url(#${steelDots})`} />

      <g
        transform="translate(3,-2.5)"
        fill="none"
        stroke="var(--press-red)"
        strokeWidth="2.5"
        opacity="0.65"
      >
        <rect x="94" y="118" width="214" height="228" />
        <rect x="88" y="104" width="224" height="16" />
      </g>

      <rect x="88" y="104" width="224" height="16" fill="var(--art-ink)" />
      <rect x="94" y="120" width="214" height="228" fill="var(--art-ink)" />
      <rect x="294" y="120" width="14" height="228" fill="var(--steel)" />
      <g clipPath={`url(#${dots}-side)`}>
        <rect x="294" y="120" width="14" height="228" fill={`url(#${dots})`} />
      </g>

      <rect x="99" y="352" width="13" height="12" fill="var(--art-ink)" />
      <rect x="286" y="352" width="13" height="12" fill="var(--art-ink)" />

      {[0, 1].map((col) =>
        [0, 1, 2].map((row) => {
          const x = 103 + col * 91
          const y = 139 + row * 64
          return (
            <g key={`${col}-${row}`}>
              <rect
                x={x}
                y={y}
                width="83"
                height="57"
                fill="var(--steel)"
                stroke="var(--press-blue)"
                strokeWidth="2"
              />
              <rect
                x={x + 20}
                y={y + 11}
                width="43"
                height="15"
                fill="var(--newsprint)"
              />
              <path
                d={`M${x + 27} ${y + 18.5} H${x + 56}`}
                stroke="var(--press-blue)"
                strokeWidth="1.4"
              />
              <circle
                cx={x + 41.5}
                cy={y + 44}
                r="3.6"
                fill="var(--press-red)"
              />
            </g>
          )
        })
      )}

      <g transform="translate(118 64) rotate(-5 45 30)">
        <rect
          x="0"
          y="0"
          width="86"
          height="52"
          fill="var(--newsprint)"
          stroke="var(--press-blue)"
          strokeWidth="2"
        />
        <rect
          x="6"
          y="-5"
          width="86"
          height="52"
          fill="var(--newsprint)"
          stroke="var(--press-blue)"
          strokeWidth="2"
        />
        {[0, 1, 2].map((line) => (
          <path
            key={line}
            d={`M14 ${16 + line * 10} H${62 - line * 6}`}
            stroke="var(--steel)"
            strokeWidth="1.7"
          />
        ))}
        <rect x="64" y="12" width="12" height="12" fill="var(--press-red)" />
      </g>

      <g transform="translate(248 66)">
        <circle
          cx="28"
          cy="28"
          r="28"
          fill="var(--steel)"
          stroke="var(--press-blue)"
          strokeWidth="2.5"
        />
        <circle cx="28" cy="28" r="18" fill="var(--newsprint)" />
        {[0, 60, 120].map((angle) => (
          <rect
            key={angle}
            x="25.5"
            y="12"
            width="5"
            height="16"
            fill="var(--press-blue)"
            transform={`rotate(${angle} 28 28)`}
          />
        ))}
        <circle cx="28" cy="28" r="6" fill="var(--press-red)" />
        <path
          d="M2 28 A26 26 0 0 0 54 28"
          fill="none"
          stroke="var(--press-blue)"
          strokeWidth="2"
          opacity="0.5"
        />
      </g>

      <g fill="none" stroke="var(--press-red)" strokeWidth="2">
        <path d="M72 92 h14 M79 85 v14" />
        <circle cx="347" cy="70" r="9" strokeDasharray="2 3" />
      </g>
    </svg>
  )
}

export function TapeReelArt({ className }: ArtProps) {
  const dots = usePatternId("reel-dots")
  const steelDots = usePatternId("reel-steel")

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label="A two-colour reel-to-reel tape machine"
      className={className}
    >
      <defs>
        <pattern
          id={dots}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3.5" cy="3.5" r="1.7" fill="var(--press-blue)" />
        </pattern>
        <pattern
          id={steelDots}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3" cy="3" r="1.3" fill="var(--steel)" />
        </pattern>
      </defs>

      <ellipse cx="202" cy="262" rx="138" ry="14" fill={`url(#${steelDots})`} />

      <g
        transform="translate(3,-2)"
        fill="var(--press-red)"
        opacity="0.55"
      >
        <rect x="54" y="96" width="292" height="150" />
        <rect x="48" y="82" width="304" height="16" />
      </g>

      <rect x="54" y="96" width="292" height="150" fill="var(--art-ink)" />
      <rect x="48" y="82" width="304" height="16" fill="var(--steel)" />

      <rect x="70" y="112" width="50" height="118" fill={`url(#${dots})`} />
      <rect x="280" y="112" width="50" height="118" fill={`url(#${dots})`} />

      {[148, 258].map((cx) => (
        <g key={cx}>
          <circle
            cx={cx}
            cy="162"
            r="54"
            fill="var(--newsprint)"
            stroke="var(--press-blue)"
            strokeWidth="3"
          />
          <circle cx={cx} cy="162" r="41" fill="var(--steel)" />
          <circle cx={cx} cy="162" r="12" fill="var(--press-red)" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <rect
              key={angle}
              x={cx - 3}
              y="124"
              width="6"
              height="26"
              fill="var(--press-blue)"
              transform={`rotate(${angle} ${cx} 162)`}
            />
          ))}
        </g>
      ))}

      <path
        d="M150 108 C186 96 220 96 256 108"
        fill="none"
        stroke="var(--steel)"
        strokeWidth="5"
      />

      <rect x="176" y="196" width="44" height="30" fill="var(--newsprint)" />
      <path d="M184 216 h28" stroke="var(--press-red)" strokeWidth="2.5" />
      <circle cx="206" cy="204" r="3" fill="var(--press-blue)" />

      <circle cx="302" cy="214" r="8" fill="var(--press-red)" />
      <circle cx="324" cy="214" r="8" fill="var(--newsprint)" />

      <g fill="none" stroke="var(--art-ink)" strokeWidth="2" opacity="0.6">
        <path d="M32 120 h12 M38 114 v12" />
        <path d="M354 52 h12 M360 46 v12" />
      </g>
    </svg>
  )
}

export function IndexCardArt({ className }: ArtProps) {
  const dots = usePatternId("card-dots")
  const steelDots = usePatternId("card-steel")

  return (
    <svg
      viewBox="0 0 360 260"
      role="img"
      aria-label="A mid-century index card with registration marks"
      className={className}
    >
      <defs>
        <pattern
          id={dots}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3" cy="3" r="1.4" fill="var(--press-red)" />
        </pattern>
        <pattern
          id={steelDots}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <circle cx="3" cy="3" r="1.4" fill="var(--steel)" />
        </pattern>
      </defs>

      <ellipse cx="188" cy="228" rx="112" ry="12" fill={`url(#${steelDots})`} />

      <g transform="rotate(-4 180 130)">
        <rect
          x="62"
          y="56"
          width="244"
          height="156"
          fill="var(--press-red)"
          opacity="0.5"
          transform="translate(3,-3)"
        />
        <rect
          x="62"
          y="56"
          width="244"
          height="156"
          fill="var(--newsprint)"
          stroke="var(--press-blue)"
          strokeWidth="2.5"
        />
        <path
          d="M92 56 v-14 h54 v14"
          fill="var(--newsprint)"
          stroke="var(--press-blue)"
          strokeWidth="2.5"
        />
        <path d="M104 160 h168" stroke="var(--press-red)" strokeWidth="2" />
        {[0, 1, 2, 3, 4].map((line) => (
          <path
            key={line}
            d={`M80 ${84 + line * 16} H${line === 4 ? 200 : 272}`}
            stroke="var(--steel)"
            strokeWidth="2"
          />
        ))}
        <rect
          x="238"
          y="150"
          width="42"
          height="42"
          fill={`url(#${dots})`}
        />
        <circle
          cx="252"
          cy="92"
          r="18"
          fill="none"
          stroke="var(--press-red)"
          strokeWidth="2"
          strokeDasharray="3 4"
        />
      </g>

      <g fill="none" stroke="var(--art-ink)" strokeWidth="2" opacity="0.6">
        <path d="M28 44 h12 M34 38 v12" />
        <path d="M318 208 h12 M324 202 v12" />
      </g>
    </svg>
  )
}

export function RegistrationMark({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle
        cx="16"
        cy="16"
        r="8"
        stroke="var(--press-red)"
        strokeWidth="1.4"
        strokeDasharray="2 3"
      />
      <path
        d="M16 1v7M16 24v7M1 16h7M24 16h7"
        stroke="var(--art-ink)"
        strokeWidth="1.4"
      />
      <circle cx="16" cy="16" r="1.6" fill="var(--press-red)" />
    </svg>
  )
}
