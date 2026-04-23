import * as React from "react";
const InvoiceSVGComponent = ({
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
      d="M8.22754 9.68091H14.9629"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.22754 12.6809H14.9629"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.85986 19.4309V5.18091C4.85986 4.982 4.919 4.79123 5.02426 4.65058C5.12952 4.50993 5.27228 4.43091 5.42114 4.43091H17.7693C17.9181 4.43091 18.0609 4.50993 18.1662 4.65058C18.2714 4.79123 18.3306 4.982 18.3306 5.18091V19.4309L16.0854 17.9309L13.8403 19.4309L11.5952 17.9309L9.3501 19.4309L7.10498 17.9309L4.85986 19.4309Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default InvoiceSVGComponent;
