"use client";

import { useId } from "react";
import { preload } from "react-dom";

/** Keep the supplied artwork's geometry, but render only its white ink.
 * The original flat brown ground has luminance below 35/255. Mapping that
 * range to zero alpha removes the rectangular canvas rather than painting
 * it the page colour, so an animated symbol cannot cover content below it.
 */
export function JaguarSymbol({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  preload("/brand/original-15.png", { as: "image" });
  const filterId = `jaguar-ink-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className={`jaguar-symbol ${className}`}
      viewBox="0 0 3000 3000"
      width="3000"
      height="3000"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0.24642 0.82898 0.08369 0 -0.15909"
          />
        </filter>
      </defs>
      <image
        href="/brand/original-15.png"
        width="3000"
        height="3000"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
}
