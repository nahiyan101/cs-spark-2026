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
  // The back is shown from behind: no face, and the body is coloured.
  const fromBehind = !onPick && selected.includes("back");
  const part = (id: string, ...alsoRedFor: string[]) => {
    const red = whole || [id, ...alsoRedFor].some((name) => selected.includes(name));
    return {
      onClick: onPick && (() => onPick(id)),
      className: `stroke-slate-600 stroke-2 ${red ? "fill-red-500" : "fill-amber-100"} ${onPick ? "cursor-pointer hover:opacity-80" : ""}`,
    };
  };
  const torso = fromBehind ? ["back"] : [];
  return (
    <svg viewBox="0 0 220 440" aria-hidden="true" className={className}>
      <ellipse cx="70" cy="58" rx="9" ry="14" {...part("ear")} />
      <ellipse cx="150" cy="58" rx="9" ry="14" {...part("ear")} />
      <ellipse cx="110" cy="52" rx="40" ry="46" {...part("head")} />
      {!fromBehind && (
        <>
          <ellipse cx="94" cy="50" rx="10" ry="8" {...part("eye")} />
          <ellipse cx="126" cy="50" rx="10" ry="8" {...part("eye")} />
          <ellipse cx="110" cy="78" rx="15" ry="7" {...part("mouth")} />
        </>
      )}
      <rect x="95" y="97" width="30" height="24" {...part("throat")} />
      <rect x="22" y="126" width="34" height="140" rx="17" {...part("arm")} />
      <rect x="164" y="126" width="34" height="140" rx="17" {...part("arm")} />
      <path d="M60 121 h100 v72 h-100 z" {...part("chest", ...torso)} />
      <path d="M60 195 h100 v75 h-100 z" {...part("belly", ...torso)} />
      <rect x="63" y="272" width="44" height="158" rx="18" {...part("leg")} />
      <rect x="113" y="272" width="44" height="158" rx="18" {...part("leg")} />
    </svg>
  );
}
