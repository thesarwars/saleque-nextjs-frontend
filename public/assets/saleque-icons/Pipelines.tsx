import * as React from "react";
const PipelinesSVGComponent = ({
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
      d="M8.57086 5.9176H2V18.0825H8.57086M8.57086 5.9176V18.0825M8.57086 5.9176H15.4291M15.4291 5.9176H22V18.0825H15.4291M15.4291 5.9176V18.0825M15.4291 18.0825H8.57086"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default PipelinesSVGComponent;
