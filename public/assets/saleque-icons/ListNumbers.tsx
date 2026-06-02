import * as React from "react";
const ListNumbersSVGComponent = ({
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
      d="M9.75 12H20.25"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.75 6H20.25"
      stroke="#636360"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.75 18H20.25"
      stroke="#636360"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.25 9.75V3.75L3.75 4.5"
      stroke="#636360"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.75 19.4999H3.75L6.43875 15.9028C6.56071 15.7464 6.64981 15.567 6.70068 15.3754C6.75155 15.1837 6.76314 14.9838 6.73477 14.7875C6.7064 14.5913 6.63864 14.4028 6.53557 14.2334C6.4325 14.064 6.29625 13.9172 6.135 13.8018C5.8064 13.5619 5.39764 13.4587 4.99454 13.5137C4.59144 13.5688 4.22535 13.7779 3.97313 14.0971C3.87824 14.2191 3.80296 14.3551 3.75 14.5003"
      stroke="#636360"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ListNumbersSVGComponent;
