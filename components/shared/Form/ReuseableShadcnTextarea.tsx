import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Controller } from "react-hook-form";

type TReuseableShadcnTextarea = {
    name: string;
    label: string;
    placeholder: string;
    defaultValue?: string;
    disabled?: boolean;
    autoComplete?: string;
    rows?: number;
    textareaClassName?: string;
    labelClassName?: string;
    parentClassName?: string;
}

const ReuseableShadcnTextarea = ({
    name,
    label,
    placeholder,
    defaultValue,
    disabled,
    autoComplete,
    rows = 4,
    textareaClassName,
    labelClassName,
    parentClassName,
}: TReuseableShadcnTextarea) => {
    return (
        <div className={`space-y-3 ${parentClassName}`}>
            <Label className={labelClassName} htmlFor={name}>{label}</Label>
            <Controller
                name={name}
                defaultValue={defaultValue}
                render={({ field }) => (
                    <Textarea
                        id={name}
                        placeholder={placeholder}
                        disabled={disabled}
                        autoComplete={autoComplete}
                        rows={rows}
                        className={textareaClassName}
                        {...field}
                    />
                )}
            />
        </div>
    )
}

export default ReuseableShadcnTextarea;
