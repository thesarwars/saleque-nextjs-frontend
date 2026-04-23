import * as React from "react";
const ThreeUsersSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M18 10.5C18.8734 10.4993 19.7349 10.7024 20.516 11.093C21.2972 11.4835 21.9765 12.0509 22.5 12.75"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.5 12.75C2.0235 12.0509 2.70281 11.4835 3.48398 11.093C4.26514 10.7024 5.12663 10.4993 6 10.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 16.5C14.0711 16.5 15.75 14.8211 15.75 12.75C15.75 10.6789 14.0711 9 12 9C9.92893 9 8.25 10.6789 8.25 12.75C8.25 14.8211 9.92893 16.5 12 16.5Z"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.75 19.5C7.2884 18.5864 8.0559 17.829 8.97665 17.3029C9.8974 16.7767 10.9395 16.5 12 16.5C13.0605 16.5 14.1026 16.7767 15.0233 17.3029C15.9441 17.829 16.7116 18.5864 17.25 19.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.0938 6.75C15.234 6.20678 15.5238 5.71377 15.9302 5.32697C16.3366 4.94017 16.8433 4.67508 17.3927 4.56179C17.9422 4.44851 18.5125 4.49158 19.0387 4.68611C19.5649 4.88064 20.0261 5.21883 20.3697 5.66229C20.7134 6.10574 20.9258 6.63668 20.9829 7.1948C21.04 7.75293 20.9394 8.31587 20.6926 8.81971C20.4458 9.32355 20.0627 9.74808 19.5867 10.0451C19.1108 10.3421 18.561 10.4997 18 10.5"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.99995 10.5C5.43892 10.4997 4.8892 10.3421 4.41324 10.0451C3.93727 9.74808 3.55413 9.32355 3.30733 8.81971C3.06053 8.31587 2.95996 7.75293 3.01703 7.1948C3.07411 6.63668 3.28655 6.10574 3.63022 5.66229C3.9739 5.21883 4.43504 4.88064 4.96127 4.68611C5.4875 4.49158 6.05774 4.44851 6.60722 4.56179C7.1567 4.67508 7.6634 4.94017 8.06979 5.32697C8.47617 5.71377 8.76594 6.20678 8.9062 6.75"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ThreeUsersSVGComponent;
