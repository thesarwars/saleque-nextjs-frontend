import * as React from "react";
const LeadChartSVGComponent = ({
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
      d="M21.124 21.3706H2.87598"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M20.2117 21.3706V14.5275C20.2117 14.1646 20.0675 13.8165 19.8109 13.5598C19.5542 13.3031 19.2061 13.1589 18.8431 13.1589H16.1059C15.7429 13.1589 15.3948 13.3031 15.1382 13.5598C14.8815 13.8165 14.7373 14.1646 14.7373 14.5275V21.3706"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <path
      d="M14.7371 21.3706V5.85977C14.7371 4.56963 14.7371 3.92456 14.3357 3.52402C13.936 3.12256 13.291 3.12256 11.9999 3.12256C10.7089 3.12256 10.0647 3.12256 9.66415 3.52402C9.26269 3.92365 9.2627 4.56872 9.2627 5.85977V21.3706"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
    <path
      d="M9.26274 21.3706V9.96553C9.26274 9.60255 9.11855 9.25444 8.86189 8.99778C8.60523 8.74112 8.25712 8.59692 7.89414 8.59692H5.15693C4.79396 8.59692 4.44585 8.74112 4.18918 8.99778C3.93252 9.25444 3.78833 9.60255 3.78833 9.96553V21.3706"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
    />
  </svg>
);
export default LeadChartSVGComponent;
