import * as React from "react";
const CommandSVGComponent = ({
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
      d="M16.9153 19.4577C16.9153 20.8618 18.0535 22 19.4577 22C20.8618 22 22 20.8618 22 19.4577C22 18.3506 21.3862 17.4421 20.3051 17.0599C18.7763 16.5194 16.9153 17.1877 16.9153 19.4577ZM16.9153 19.4577C16.9153 15.9496 16.9153 10.4746 16.9153 10.4746"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.9153 11.2174V7.08475V4.54237C16.9153 3.13826 18.0535 2 19.4576 2C20.8617 2 22 3.13826 22 4.54237C22 5.94648 20.8617 7.08475 19.4576 7.08475H4.54237C3.13826 7.08475 2 5.94648 2 4.54237C2 3.13826 3.13826 2 4.54237 2C5.94648 2 7.08475 3.13826 7.08475 4.54237V19.4578C7.08475 20.8619 5.94648 22 4.54237 22C3.13826 22 2 20.8617 2 19.4576C2 18.0535 3.13826 16.9153 4.54237 16.9153H13.5254H16.9153"
      stroke={color || "currentColor"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default CommandSVGComponent;
