import * as React from "react";
const AlarmSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M11.9999 21C16.3864 21 19.9424 17.444 19.9424 13.0575C19.9424 8.67097 16.3864 5.11499 11.9999 5.11499C7.61335 5.11499 4.05737 8.67097 4.05737 13.0575C4.05737 17.444 7.61335 21 11.9999 21Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <path
      d="M5.15253 3C4.38279 3.20615 3.6809 3.61134 3.11743 4.17481C2.55396 4.73828 2.14878 5.44017 1.94263 6.2099M18.8477 3C19.6174 3.20615 20.3193 3.61134 20.8828 4.17481C21.4462 4.73828 21.8514 5.44017 22.0576 6.2099M12.0001 8.5189V12.7738C12.0001 12.9304 12.1272 13.0575 12.2838 13.0575H15.404"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default AlarmSVGComponent;
