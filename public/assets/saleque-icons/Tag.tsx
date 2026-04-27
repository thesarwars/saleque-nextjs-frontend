import * as React from "react";
const TagSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M2.84438 11.8444C2.70399 11.7038 2.62509 11.5133 2.625 11.3147V2.625H11.3147C11.5133 2.62509 11.7038 2.70399 11.8444 2.84438L21.1556 12.1556C21.2962 12.2963 21.3751 12.487 21.3751 12.6858C21.3751 12.8846 21.2962 13.0753 21.1556 13.2159L13.2188 21.1556C13.0781 21.2962 12.8874 21.3751 12.6886 21.3751C12.4898 21.3751 12.2991 21.2962 12.1584 21.1556L2.84438 11.8444Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.75 7.875C7.37132 7.875 7.875 7.37132 7.875 6.75C7.875 6.12868 7.37132 5.625 6.75 5.625C6.12868 5.625 5.625 6.12868 5.625 6.75C5.625 7.37132 6.12868 7.875 6.75 7.875Z"
      fill={color || "currentColor"}
    />
  </svg>
);
export default TagSVGComponent;
