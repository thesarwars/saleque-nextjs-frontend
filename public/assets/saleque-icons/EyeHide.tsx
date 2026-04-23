import * as React from "react";

const EyeHideSVGComponent = ({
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
      d="M17.94 17.9429C16.19 19.3529 14.11 20.105 12 20.105C5.4511 20.105 2.83154 12 2.83154 12C2.83154 12 3.99 9.38296 6.06 7.46296M9.9 4.24296C10.58 4.07296 11.28 3.995 12 3.995C18.5489 3.995 21.1685 12 21.1685 12C21.1685 12 20.27 14.043 18.66 16.033"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.88 9.87891C9.17244 10.5865 8.77539 11.5461 8.77539 12.5467C8.77539 13.5473 9.17244 14.5069 9.88 15.2145C10.5876 15.9221 11.5472 16.3191 12.5478 16.3191C13.5484 16.3191 14.508 15.9221 15.2155 15.2145"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.20312 2.1582L21.7969 21.8418"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default EyeHideSVGComponent;
