import { NumberInput } from "@patternfly/react-core";
import { Controller } from "react-hook-form";

export const FormNumberInput = ({ name, stepSize }: { name: string, stepSize: number }) => {
    return (
        <Controller
            name={name}
            render={({ field: { value, name, onChange, ...rest } }) => (
                <NumberInput
                    inputName={name}
                    {...rest}
                    value={value}
                    onChange={(e) => onChange(+(e.target as HTMLInputElement).value)}
                    onMinus={() => {
                        onChange(Math.max((value as number) - stepSize, 0));
                    }}
                    onPlus={() => onChange((value as number) + stepSize)}
                />
            )}
        />
    );
}
