import * as React from "react";
const HelpSVGComponent = ({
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
      d="M12 17.7634C12.6213 17.7634 13.125 17.2597 13.125 16.6384C13.125 16.0171 12.6213 15.5134 12 15.5134C11.3787 15.5134 10.875 16.0171 10.875 16.6384C10.875 17.2597 11.3787 17.7634 12 17.7634Z"
      fill={color || "currentColor"}
    />
    <path
      d="M12 14.1855V12.7498C13.6566 12.7498 15 11.5741 15 10.1248C15 8.67538 13.6566 7.49976 12 7.49976C10.3434 7.49976 9 8.67538 9 10.1248V10.4998"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 20.9998C16.9706 20.9998 21 16.9703 21 11.9998C21 7.02919 16.9706 2.99976 12 2.99976C7.02944 2.99976 3 7.02919 3 11.9998C3 16.9703 7.02944 20.9998 12 20.9998Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default HelpSVGComponent;
