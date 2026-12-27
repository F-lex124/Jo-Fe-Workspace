/**
 * Technical placeholder illustration for motorcycle cards and detail pages.
 * Deliberately a drawing, not a fake product photo. Replace with real imagery via motorcycle.imageUrl.
 */
export function BikeArt({
  bikeType = 'Naked',
  label = '—',
  className = '',
  plain = false,
}: {
  bikeType?: string;
  label?: string;
  className?: string;
  plain?: boolean;
}) {
  const kind = bikeType.toLowerCase();
  const isSport = kind.includes('sport');
  const isNaked = kind.includes('naked');
  const isSupermoto = kind.includes('supermoto');
  const isEnduro = kind.includes('enduro');
  const isMotocross = kind.includes('motocross');
  const isAdventure = kind.includes('adventure');
  const isRetro = kind.includes('retro');
  const showMirror = !isMotocross;

  const spokes = (cx: number, cy: number, count: number, inner: number, outer: number) =>
    Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 + 0.18;
      return (
        <line
          key={`${cx}-${index}`}
          x1={cx + Math.cos(angle) * inner}
          y1={cy + Math.sin(angle) * inner}
          x2={cx + Math.cos(angle) * outer}
          y2={cy + Math.sin(angle) * outer}
          stroke="#8fa6b3"
          strokeWidth="1.15"
          opacity="0.82"
        />
      );
    });

  const wheel = (cx: number, isFront: boolean) => (
    <g key={isFront ? 'front-wheel' : 'rear-wheel'}>
      <circle cx={cx} cy="206" r="52" fill="none" stroke="#0a1117" strokeWidth="15" />
      <circle cx={cx} cy="206" r="59.4" fill="none" stroke="#3c5261" strokeWidth="1.1" />
      <circle cx={cx} cy="206" r="44.6" fill="none" stroke="#526b7a" strokeWidth="1.1" />
      {/* tread ticks */}
      {Array.from({ length: 20 }, (_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        const x1 = cx + Math.cos(angle) * 56.2;
        const y1 = 206 + Math.sin(angle) * 56.2;
        const x2 = cx + Math.cos(angle + 0.06) * 59.3;
        const y2 = 206 + Math.sin(angle + 0.06) * 59.3;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#526b7a" strokeWidth="1.6" opacity="0.75" />;
      })}
      <circle cx={cx} cy="206" r="35" fill="#101820" fillOpacity="0.55" stroke="#a9d6e5" strokeWidth="2.4" />
      <circle cx={cx} cy="206" r="30.5" fill="none" stroke="#526b7a" strokeWidth="0.9" opacity="0.8" />
      {spokes(cx, 206, isFront ? 12 : 12, 8, 33.5)}
      <circle cx={cx} cy="206" r="9" fill="#182631" stroke="#a9d6e5" strokeWidth="2" />
      <circle cx={cx} cy="206" r="3.2" fill="#a9d6e5" />
      {!isFront && (
        <circle cx={cx - 5} cy="206" r="17" fill="none" stroke="#526b7a" strokeWidth="1.6" strokeDasharray="5 3.5" opacity="0.9" />
      )}
    </g>
  );

  return (
    <svg
      viewBox="0 0 480 300"
      className={`bike-art ${plain ? 'bike-art--plain' : ''} ${className}`.trim()}
      role="img"
      aria-label={`Technische Platzhaltergrafik: ${bikeType}-Motorrad in Seitenansicht`}
    >
      {/* blueprint grid and background label */}
      <g className="bike-art__bg">
      {Array.from({ length: 8 }, (_, i) => (
        <line key={`v-${i}`} x1={i * 64 + 8} y1="0" x2={i * 64 + 8} y2="300" stroke="#344956" strokeWidth="0.7" opacity="0.32" />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <line key={`h-${i}`} x1="0" y1={i * 62 + 22} x2="480" y2={i * 62 + 22} stroke="#344956" strokeWidth="0.7" opacity="0.28" />
      ))}
      <circle cx="366" cy="204" r="118" fill="none" stroke="#344956" strokeWidth="0.8" strokeDasharray="3 7" opacity="0.4" />
      <text
        x="244"
        y="240"
        textAnchor="middle"
        fontFamily="'Archivo Variable', Archivo, sans-serif"
        fontWeight="800"
        fontSize="196"
        fill="none"
        stroke="#526b7a"
        strokeWidth="1.1"
        opacity="0.42"
        letterSpacing="-8"
      >
        {label}
      </text>
      </g>

      <ellipse cx="244" cy="267" rx="184" ry="9" fill="#070d12" opacity="0.7" />

      {/* rear wheel */}
      {wheel(116, false)}

      {/* swingarm + chain */}
      <line x1="118" y1="208" x2="180" y2="196" stroke="#526b7a" strokeWidth="8" strokeLinecap="round" />
      <line x1="122" y1="197" x2="178" y2="188" stroke="#a9d6e5" strokeWidth="1.4" opacity="0.55" />
      <line x1="124" y1="222" x2="200" y2="223" stroke="#8fa6b3" strokeWidth="2.2" strokeDasharray="4 3" opacity="0.65" />

      {/* exhaust system */}
      <path d="M 272 178 C 300 205 288 232 248 235 C 208 238 182 231 152 219" fill="none" stroke="#8fa6b3" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M 152 219 L 146 205 L 86 178 L 74 195 L 134 223 Z" fill="#223441" stroke="#a9d6e5" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="84" y1="185" x2="72" y2="201" stroke="#a9d6e5" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="140" y1="207" x2="112" y2="193" stroke="#526b7a" strokeWidth="1.3" />

      {/* frame */}
      <path d="M 310 114 L 252 136 L 176 158 L 186 198" fill="none" stroke="#526b7a" strokeWidth="5" strokeLinejoin="round" />
      <path d="M 318 122 L 266 190" fill="none" stroke="#526b7a" strokeWidth="4" />
      <path d="M 250 135 L 152 127" fill="none" stroke="#344956" strokeWidth="4" />
      <path d="M 308 116 L 252 136" fill="none" stroke="#a9d6e5" strokeWidth="1.4" opacity="0.7" />

      {/* engine */}
      <rect x="228" y="146" width="38" height="38" rx="3" transform="rotate(16 247 165)" fill="#223441" stroke="#a9d6e5" strokeWidth="1.3" />
      <line x1="234" y1="155" x2="256" y2="161" stroke="#526b7a" strokeWidth="1.4" />
      <line x1="232" y1="163" x2="254" y2="169" stroke="#526b7a" strokeWidth="1.4" />
      <line x1="230" y1="171" x2="252" y2="177" stroke="#526b7a" strokeWidth="1.4" />
      <path d="M 208 178 L 262 170 L 277 204 L 258 232 L 214 228 L 196 205 Z" fill="#1b2c38" stroke="#526b7a" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="232" cy="207" r="16" fill="#101820" stroke="#526b7a" strokeWidth="2" />
      <circle cx="232" cy="207" r="5.5" fill="#a9d6e5" opacity="0.9" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={250 + i * 4} y1={184 - i * 0.6} x2={258 + i * 4} y2={196 - i * 0.6} stroke="#526b7a" strokeWidth="1.4" />
      ))}
      <line x1="188" y1="216" x2="204" y2="226" stroke="#526b7a" strokeWidth="3" strokeLinecap="round" />

      {/* seat and tail */}
      <polygon points="104,114 148,126 166,141 152,146 92,128" fill="#223441" stroke="#526b7a" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="148,126 250,118 260,136 162,146" fill="#0b141b" stroke="#526b7a" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="166" y1="128" x2="246" y2="122" stroke="#526b7a" strokeWidth="1" opacity="0.65" />
      <polygon points="96,121 108,119 110,124 98,127" fill="#e79084" opacity="0.9" />

      {/* tank */}
      <polygon points="250,124 304,108 330,124 324,152 270,160 244,144" fill="#a9d6e5" stroke="#d5edf5" strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points="270,160 324,152 330,124 310,146 272,150" fill="#526b7a" opacity="0.62" />
      <polygon points="286,111 300,108 278,160 264,162" fill="#182631" opacity="0.86" />
      <path d="M 256 127 L 296 115" fill="none" stroke="#f3f6f8" strokeWidth="2" opacity="0.8" strokeLinecap="round" />

      {/* fork */}
      <line x1="368" y1="206" x2="322" y2="88" stroke="#526b7a" strokeWidth="8" strokeLinecap="round" />
      <line x1="362" y1="188" x2="327" y2="102" stroke="#a9d6e5" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <line x1="348" y1="160" x2="358" y2="156" stroke="#182631" strokeWidth="5" />
      <circle cx="368" cy="206" r="6" fill="#182631" stroke="#a9d6e5" strokeWidth="1.8" />

      {/* handlebar + mirror */}
      <line x1="322" y1="88" x2="298" y2="81" stroke="#526b7a" strokeWidth="5" strokeLinecap="round" />
      <line x1="302" y1="82" x2="288" y2="78" stroke="#a9d6e5" strokeWidth="7" strokeLinecap="round" />
      {showMirror && (
        <>
          <line x1="306" y1="82" x2="298" y2="60" stroke="#526b7a" strokeWidth="2" />
          <ellipse cx="296" cy="55" rx="6.5" ry="9.5" fill="#223441" stroke="#a9d6e5" strokeWidth="1.6" />
          <ellipse cx="295" cy="53" rx="3" ry="5" fill="#a9d6e5" opacity="0.25" />
        </>
      )}

      {/* type-specific front and bodywork */}
      {isSupermoto && (
        <>
          <path d="M 344 132 Q 392 112 436 143" fill="none" stroke="#a9d6e5" strokeWidth="7" strokeLinecap="round" />
          <path d="M 356 127 Q 392 115 424 135" fill="none" stroke="#d5edf5" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <polygon points="330,108 318,82 344,88 352,108" fill="#d5edf5" opacity="0.16" stroke="#a9d6e5" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="334,113 354,114 357,131 336,134" fill="#d5edf5" stroke="#a9d6e5" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="344,118 352,119 354,128 346,130" fill="#182631" opacity="0.72" />
        </>
      )}
      {isSport && (
        <>
          <polygon points="286,214 330,196 344,216 302,235" fill="#223441" stroke="#526b7a" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="310,108 362,128 356,176 310,172 286,150" fill="#a9d6e5" opacity="0.3" stroke="#a9d6e5" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 314 108 Q 322 72 352 82 L 361 121 Z" fill="#d5edf5" fillOpacity="0.16" stroke="#d5edf5" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="334,123 358,132 352,143 330,134" fill="#f3f6f8" />
          <path d="M 308 150 L 344 158" stroke="#182631" strokeWidth="3" opacity="0.8" />
          <path d="M 296 166 L 310 170" stroke="#f3f6f8" strokeWidth="1.5" opacity="0.5" />
        </>
      )}
      {isNaked && (
        <>
          <circle cx="342" cy="121" r="12" fill="#d5edf5" stroke="#a9d6e5" strokeWidth="2.2" />
          <circle cx="342" cy="121" r="6" fill="#182631" opacity="0.85" />
          <circle cx="339" cy="118" r="2.4" fill="#f3f6f8" />
          <polygon points="327,105 325,84 347,92 350,107" fill="#d5edf5" opacity="0.16" stroke="#a9d6e5" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="286" y1="168" x2="308" y2="176" stroke="#526b7a" strokeWidth="1.4" />
          <line x1="284" y1="176" x2="306" y2="184" stroke="#526b7a" strokeWidth="1.4" />
          <line x1="288" y1="190" x2="304" y2="190" stroke="#a9d6e5" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {isAdventure && (
        <>
          <polygon points="316,108 311,70 350,82 357,116" fill="#d5edf5" fillOpacity="0.14" stroke="#a9d6e5" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 346 142 Q 398 138 436 160 L 408 171 Q 378 156 348 156 Z" fill="#a9d6e5" stroke="#d5edf5" strokeWidth="1.1" strokeLinejoin="round" />
          <polygon points="338,118 357,122 354,137 336,134" fill="#f3f6f8" stroke="#a9d6e5" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M 294 184 Q 316 218 342 204" fill="none" stroke="#a9d6e5" strokeWidth="2.2" opacity="0.7" strokeLinecap="round" />
          <line x1="176" y1="158" x2="206" y2="150" stroke="#526b7a" strokeWidth="3" />
        </>
      )}
      {(isEnduro || isMotocross) && (
        <>
          <path d="M 344 136 Q 392 106 438 134" fill="none" stroke="#a9d6e5" strokeWidth="6" strokeLinecap="round" />
          <path d="M 356 130 Q 392 110 428 128" fill="none" stroke="#d5edf5" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          {isMotocross ? (
            <>
              <polygon points="331,101 352,95 361,122 338,131" fill="#223441" stroke="#a9d6e5" strokeWidth="1.8" strokeLinejoin="round" />
              <text x="346" y="118" textAnchor="middle" fontFamily="'JetBrains Mono Variable', monospace" fontSize="10" fontWeight="600" fill="#a9d6e5">
                01
              </text>
            </>
          ) : (
            <>
              <circle cx="342" cy="118" r="8.5" fill="#d5edf5" stroke="#a9d6e5" strokeWidth="2" />
              <polygon points="328,104 323,84 345,91 349,106" fill="#d5edf5" opacity="0.14" stroke="#a9d6e5" strokeWidth="1.4" />
            </>
          )}
          <line x1="262" y1="124" x2="246" y2="120" stroke="#526b7a" strokeWidth="3" />
          <polygon points="150,118 250,113 258,129 162,138" fill="#0b141b" stroke="#526b7a" strokeWidth="1.6" />
        </>
      )}
      {isRetro && (
        <>
          <circle cx="342" cy="120" r="14" fill="#d5edf5" stroke="#a9d6e5" strokeWidth="2.4" />
          <circle cx="342" cy="120" r="9" fill="none" stroke="#526b7a" strokeWidth="1.2" />
          <circle cx="338" cy="116" r="3" fill="#f3f6f8" />
          <path d="M 327 104 Q 324 88 345 92 L 349 106 Z" fill="#d5edf5" opacity="0.15" stroke="#a9d6e5" strokeWidth="1.4" />
          <path d="M 350 151 Q 388 139 422 160" fill="none" stroke="#526b7a" strokeWidth="4" strokeLinecap="round" />
          <line x1="256" y1="142" x2="272" y2="152" stroke="#182631" strokeWidth="3" opacity="0.7" />
          <line x1="122" y1="150" x2="168" y2="146" stroke="#a9d6e5" strokeWidth="2.2" opacity="0.65" />
        </>
      )}

      {/* front wheel */}
      {wheel(368, true)}

      {/* measurement marks */}
      <g className="bike-art__bg">
      <line x1="24" y1="266" x2="456" y2="266" stroke="#526b7a" strokeWidth="1" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={24 + i * 39.3} y1="266" x2={24 + i * 39.3} y2={i % 3 === 0 ? 274 : 270} stroke="#526b7a" strokeWidth="1" />
      ))}
      <path d="M 30 30 h 16 M 30 30 v 16 M 450 30 h -16 M 450 30 v 16" stroke="#526b7a" strokeWidth="1.4" opacity="0.7" fill="none" />
      <circle cx="438" cy="48" r="2.4" fill="#a9d6e5" />
      <line x1="404" y1="48" x2="428" y2="48" stroke="#526b7a" strokeWidth="1" opacity="0.7" />
      </g>
    </svg>
  );
}
