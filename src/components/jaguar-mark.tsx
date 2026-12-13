import { jaguarMarkPaths } from "@/lib/jaguar-mark-paths";

/** The supplied mark as individual vector islands, so zooming stays crisp. */
export function JaguarMark({
  className = "",
  fragmented = false,
}: {
  className?: string;
  fragmented?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 960 1412"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {jaguarMarkPaths.map((path, index) => (
        <g key={index} data-jaguar-fragment={fragmented ? index : undefined}>
          <path d={path} fillRule="evenodd" />
        </g>
      ))}
    </svg>
  );
}
