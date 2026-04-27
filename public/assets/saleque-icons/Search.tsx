import * as React from "react";
const SearchSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={28}
    height={30}
    viewBox="0 0 28 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g filter="url(#filter0_d_2057_62194)">
      <path
        d="M12.25 18C16.3921 18 19.75 14.6421 19.75 10.5C19.75 6.35786 16.3921 3 12.25 3C8.10786 3 4.75 6.35786 4.75 10.5C4.75 14.6421 8.10786 18 12.25 18Z"
        stroke={color || "currentColor"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5535 15.8035L22.75 21"
        stroke={color || "currentColor"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <filter
        id="filter0_d_2057_62194"
        x={-2.25}
        y={0}
        width={32}
        height={32}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={4} />
        <feGaussianBlur stdDeviation={2} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_2057_62194"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_2057_62194"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);
export default SearchSVGComponent;
