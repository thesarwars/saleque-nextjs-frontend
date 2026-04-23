import * as React from "react";
const EyeShowSVGComponent = ({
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
      d="M12 6.10596C5.4511 6.10596 2.83154 12 2.83154 12C2.83154 12 5.4511 17.894 12 17.894C18.5489 17.894 21.1685 12 21.1685 12C21.1685 12 18.5489 6.10596 12 6.10596Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 15.2745C13.8085 15.2745 15.2745 13.8085 15.2745 12C15.2745 10.1916 13.8085 8.72559 12 8.72559C10.1916 8.72559 8.72559 10.1916 8.72559 12C8.72559 13.8085 10.1916 15.2745 12 15.2745Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default EyeShowSVGComponent;
