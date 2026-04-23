import * as React from "react";
const TwoUserSVGComponent = ({color, ...props}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M8.264 14.7171C10.7025 14.7171 12.6794 12.7403 12.6794 10.3017C12.6794 7.86318 10.7025 5.88635 8.264 5.88635C5.82546 5.88635 3.84863 7.86318 3.84863 10.3017C3.84863 12.7403 5.82546 14.7171 8.264 14.7171Z"
      stroke={color ||"currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 18.1136C2.67851 17.0703 3.60685 16.213 4.70073 15.6196C5.79461 15.0262 7.0194 14.7153 8.26388 14.7153C9.50837 14.7153 10.7332 15.0262 11.827 15.6196C12.9209 16.213 13.8493 17.0703 14.5278 18.1136"
      stroke={color ||"currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.7361 14.717C16.9805 14.7163 18.2054 15.0266 19.2993 15.6198C20.3933 16.213 21.3216 17.0702 22 18.1135"
      stroke={color ||"currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.0964 6.20052C14.7004 5.95963 15.3502 5.85511 15.9992 5.89444C16.6483 5.93376 17.2806 6.11597 17.8511 6.42803C18.4216 6.74009 18.9161 7.1743 19.2993 7.69964C19.6825 8.22497 19.945 8.82847 20.0679 9.46699C20.1909 10.1055 20.1712 10.7633 20.0105 11.3934C19.8497 12.0235 19.5517 12.6102 19.1379 13.1118C18.7241 13.6134 18.2046 14.0173 17.6165 14.2948C17.0284 14.5723 16.3863 14.7165 15.7361 14.7171"
      stroke={color ||"currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TwoUserSVGComponent;
