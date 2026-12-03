import { DatePicker, FormGroup, HelperText, HelperTextItem } from "@patternfly/react-core";
import { Controller, RegisterOptions } from "react-hook-form";
import { formatDate, parseDate } from "../helpers/DateHelpers";

export const FormDatePicker = ({ name, rules, ...otherProps }: { name: string, rules: RegisterOptions }) => {
    return (
        <Controller
            name={name}
            rules={{
                required: {
                    value: true,
                    message: "Date is required",
                },
                pattern: {
                    value: /\d{4}-\d{2}-\d{2}/,
                    message: "Enter a valid date (YYYY-MM-DD)",
                },
                ...rules,
            }}
            render={({ field: { onChange, ...rest }, fieldState: { error } }) => (
                <>
                    <DatePicker
                        onChange={(_, val: string) => onChange(val)}
                        dateFormat={formatDate}
                        dateParse={parseDate}
                        inputProps={{ ...rest }}
                        {...otherProps}
                    />
                    {error?.message && (
                        <HelperText>
                            <HelperTextItem variant="error">{error?.message}</HelperTextItem>
                        </HelperText>
                    )}
                </>
            )
            }
        />
    );
}
