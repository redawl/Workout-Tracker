import { FormGroup, NumberInput } from "@patternfly/react-core";
import { Controller } from "react-hook-form";

export const FormNumberInput = ({ label, name, stepSize }: { label: string, name: string, stepSize: number }) => {
    return (
        <Controller
            name={name}
            render={({ field: { name, onChange, ...rest } }) => (
                <FormGroup
                    label={label}
                >
                    <NumberInput
                        inputName={name}
                        {...rest}
                        onChange={(e) => onChange(+(e.target as HTMLInputElement).value)}
                        onMinus={(_, value) => onChange(Math.max(Number(value) - stepSize, 0))}
                        onPlus={(_, value) => onChange(Number(value) + stepSize)}
                    />
                </FormGroup>
            )}
        />
    );
}
