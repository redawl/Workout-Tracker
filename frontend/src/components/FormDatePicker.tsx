import { DatePicker } from "@patternfly/react-core";
import { Controller } from "react-hook-form";
import { formatDate, parseDate } from "../helpers/DateHelpers";

export const FormDatePicker = ({ name, ...otherProps }: { name: string }) => {
    return (
        <Controller
            name={name}
            render={({ field: { onChange, ...rest } }) => (
                <DatePicker
                    onChange={(_, val: string) => onChange(val)}
                    dateFormat={formatDate}
                    dateParse={parseDate}
                    {...rest}
                    {...otherProps}
                />
            )}
        />
    );
}
