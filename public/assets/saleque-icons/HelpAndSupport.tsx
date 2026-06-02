import * as React from "react";
const HelpAndSupportSVGComponent = ({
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
      d="M21 18V18.75C21 19.5456 20.6839 20.3087 20.1213 20.8713C19.5587 21.4339 18.7956 21.75 18 21.75H12.75"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 11.25H18C17.6022 11.25 17.2206 11.408 16.9393 11.6893C16.658 11.9706 16.5 12.3522 16.5 12.75V16.5C16.5 16.8978 16.658 17.2794 16.9393 17.5607C17.2206 17.842 17.6022 18 18 18H21V11.25ZM21 11.25C21 10.0681 20.7672 8.89778 20.3149 7.80585C19.8626 6.71392 19.1997 5.72177 18.364 4.88604C17.5282 4.05031 16.5361 3.38738 15.4442 2.93508C14.3522 2.48279 13.1819 2.25 12 2.25C10.8181 2.25 9.64778 2.48279 8.55585 2.93508C7.46392 3.38738 6.47177 4.05031 5.63604 4.88604C4.80031 5.72177 4.13738 6.71392 3.68508 7.80585C3.23279 8.89778 3 10.0681 3 11.25M3 11.25V16.5C3 16.8978 3.15804 17.2794 3.43934 17.5607C3.72064 17.842 4.10218 18 4.5 18H6C6.39782 18 6.77936 17.842 7.06066 17.5607C7.34196 17.2794 7.5 16.8978 7.5 16.5V12.75C7.5 12.3522 7.34196 11.9706 7.06066 11.6893C6.77936 11.408 6.39782 11.25 6 11.25H3Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default HelpAndSupportSVGComponent;
