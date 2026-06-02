import * as React from "react";
const HelpCenterSVGComponent = ({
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
      d="M11.6641 7.08252C11.6641 6.28687 11.9801 5.52381 12.5427 4.9612C13.1054 4.39859 13.8684 4.08252 14.6641 4.08252H21.4141V17.5825H14.6641C13.8684 17.5825 13.1054 17.8986 12.5427 18.4612C11.9801 19.0238 11.6641 19.7869 11.6641 20.5825"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.91406 17.5825H8.66406C9.45971 17.5825 10.2228 17.8986 10.7854 18.4612C11.348 19.0238 11.6641 19.7869 11.6641 20.5825V7.08252C11.6641 6.28687 11.348 5.52381 10.7854 4.9612C10.2228 4.39859 9.45971 4.08252 8.66406 4.08252H1.91406V17.5825Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default HelpCenterSVGComponent;
