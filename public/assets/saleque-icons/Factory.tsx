import * as React from "react";
const FactorySVGComponent = ({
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
      d="M7.5 17.25H10.125"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.875 17.25H16.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.25 13.5H15.75L9.75 9V13.5L3.75 9V21"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.25 21H21.75"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.3945 12.4838L15.6555 3.64407C15.681 3.46499 15.7704 3.30119 15.9072 3.18283C16.044 3.06448 16.219 2.99955 16.3998 3H18.0986C18.2795 2.99955 18.4544 3.06448 18.5912 3.18283C18.728 3.30119 18.8174 3.46499 18.843 3.64407L20.2492 13.5V21"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default FactorySVGComponent;
