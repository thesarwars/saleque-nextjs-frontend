import * as React from "react";
const TrackerSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M12.0001 20.5761C16.0078 20.5761 19.2567 17.3271 19.2567 13.3194C19.2567 9.31166 16.0078 6.06274 12.0001 6.06274C7.99232 6.06274 4.74341 9.31166 4.74341 13.3194C4.74341 17.3271 7.99232 20.5761 12.0001 20.5761Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 13.3194L15.2985 10.0209"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.021 3.42395H13.9792"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TrackerSVGComponent;
