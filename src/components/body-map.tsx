/**
 * A simple drawing of the body, with the selected parts in red. With onPick, tapping
 * a part selects it. Screen readers skip it, because the same choices have text labels.
 */
export function BodyMap({ selected, onPick, className }: {
  selected: string[];
  onPick?: (id: string) => void;
  className: string;
}) {
  const whole = selected.includes("whole");
  // The back is shown from behind: hair instead of a face, and the whole torso is coloured.
  const fromBehind = !onPick && selected.includes("back");
  const part = (id: string, ...alsoRedFor: string[]) => {
    const red = whole || [id, ...alsoRedFor].some((name) => selected.includes(name));
    return {
      onClick: onPick && (() => onPick(id)),
      className: `${red ? "fill-red-500" : "fill-amber-200"} ${onPick ? "cursor-pointer hover:opacity-80" : ""}`,
    };
  };
  const torso = fromBehind ? ["back"] : [];
  return (
    <svg viewBox="0 0 220 440" aria-hidden="true" strokeWidth="4" strokeLinejoin="round" className={`stroke-ink ${className}`}>
      <g {...part("arm")}>
        <path d="M66 126 Q46 126 40 148 L22 236 A15 15 0 1 0 50 244 L70 172 Z" />
        <path d="M154 126 Q174 126 180 148 L198 236 A15 15 0 1 1 170 244 L150 172 Z" />
      </g>
      <g {...part("leg")}>
        <path d="M66 262 H109 V414 Q109 428 95 428 H62 Q50 428 56 416 L68 406 Z" />
        <path d="M154 262 H111 V414 Q111 428 125 428 H158 Q170 428 164 416 L152 406 Z" />
      </g>
      <path d="M96 90 h28 v34 h-28 z" {...part("throat")} />
      <path d="M96 114 Q70 116 62 130 L66 196 H154 L158 130 Q150 116 124 114 Q110 126 96 114 Z" {...part("chest", ...torso)} />
      <path d="M66 196 H154 L156 262 Q156 274 144 274 H76 Q64 274 64 262 Z" {...part("belly", ...torso)} />
      <ellipse cx="68" cy="60" rx="9" ry="13" {...part("ear")} />
      <ellipse cx="152" cy="60" rx="9" ry="13" {...part("ear")} />
      <ellipse cx="110" cy="56" rx="41" ry="45" {...part("head")} />
      {fromBehind ? (
        <ellipse cx="110" cy="52" rx="41" ry="42" className="fill-ink" />
      ) : (
        <>
          <path d="M70 48 Q72 10 110 10 Q148 10 150 48 Q130 30 104 30 Q82 32 70 48 Z" className="pointer-events-none fill-ink" />
          <ellipse cx="93" cy="58" rx="10" ry="8" {...part("eye")} />
          <ellipse cx="127" cy="58" rx="10" ry="8" {...part("eye")} />
          <path d="M93 58 v.1 M127 58 v.1" strokeWidth="8" strokeLinecap="round" className="pointer-events-none" />
          <ellipse cx="110" cy="82" rx="14" ry="6" {...part("mouth")} />
        </>
      )}
    </svg>
  );
}
