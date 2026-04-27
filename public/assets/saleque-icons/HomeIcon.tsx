import * as React from "react";
const HomeIconSVGComponent = ({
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
      d="M8.984 20.663H5.694C4.482 20.663 3.5 19.681 3.5 18.469V12.015C3.50074 11.5448 3.60194 11.0803 3.79682 10.6524C3.99171 10.2245 4.27578 9.84319 4.63 9.53402L10.56 4.36902C10.9593 4.02164 11.4707 3.83032 12 3.83032C12.5293 3.83032 13.0407 4.02164 13.44 4.36902L19.37 9.53502C19.7241 9.84408 20.0081 10.2252 20.203 10.6529C20.3978 11.0806 20.4991 11.545 20.5 12.015V18.469C20.5 19.0507 20.269 19.6086 19.8577 20.0201C19.4465 20.4315 18.8887 20.6628 18.307 20.663H15.29V14.082C15.29 13.174 14.554 12.437 13.645 12.437H10.63C9.721 12.437 8.985 13.174 8.985 14.082L8.984 20.663ZM8.984 20.663H15.291"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  </svg>
);
export default HomeIconSVGComponent;
