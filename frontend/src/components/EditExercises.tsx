import { Button, FormGroup, HelperText, HelperTextItem } from "@patternfly/react-core";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { useFieldArray, useFormContext, useFormState } from "react-hook-form";
import { SearchAutocomplete } from "./SearchAutocomplete";
import { get } from 'lodash';
import { FormValues } from "../types";
import { FormNumberInput } from "./FormNumberInput";
import { REP_STEP, SET_STEP, WEIGHT_STEP } from "./constants";
import { useEffect } from "react";

export const EditExercises = ({ index }: { index: number }) => {
    const { control, getValues } = useFormContext<FormValues>();
    const { errors } = useFormState({ name: `workouts.${index}.exercises` });

    const { append, fields, remove } = useFieldArray<FormValues>({
        name: `workouts.${index}.exercises`,
        rules: {
            required: {
                value: true,
                message: "At least one exercise is required",
            },
            minLength: {
                value: 1,
                message: "At least one exercise is required",
            },
        },
    });

    useEffect(() => {
        control.register(`workouts.${index}.exercises`, {
            required: {
                value: true,
                message: "At least one exercise is required",
            },
            minLength: {
                value: 1,
                message: "At least one exercise is required",
            },

        });
    }, [control, index]);

    const error = get(errors, `workouts.${index}.exercises`);

    return <FormGroup label="Exercises">
        {error?.root?.message && (
            <HelperText>
                <HelperTextItem variant="error">{error?.root?.message as string}</HelperTextItem>
            </HelperText>
        )}
        <Table>
            <Thead>
                <Tr>
                    <Th>Name</Th>
                    <Th>Lbs</Th>
                    <Th>Reps</Th>
                    <Th>Sets</Th>
                    <Th>Action</Th>
                </Tr>
            </Thead>
            <Tbody>
                {fields.map((field, i) => (
                    <Tr key={field.id}>
                        <Td>
                            <SearchAutocomplete exerciseIndex={i} index={index} exercises={getValues("exerciseReferences")} />
                        </Td>
                        <Td>
                            <FormNumberInput label="Lbs" name={`workouts.${index}.exercises.${i}.lbs`} stepSize={WEIGHT_STEP} />
                        </Td>
                        <Td>
                            <FormNumberInput label="Reps" name={`workouts.${index}.exercises.${i}.reps`} stepSize={REP_STEP} />
                        </Td>
                        <Td>
                            <FormNumberInput label="Sets" name={`workouts.${index}.exercises.${i}.sets`} stepSize={SET_STEP} />
                        </Td>
                        <Td>
                            <Button variant="danger" onClick={() => remove(i)} >
                                Remove
                            </Button>
                        </Td>
                    </Tr>
                ))}
                <Tr>
                    <Td colSpan={4} />
                    <Td>
                        <Button onClick={() => append({ name: "", lbs: 0, reps: 0, sets: 0 })}>
                            Add
                        </Button>
                    </Td>
                </Tr>
            </Tbody>
        </Table>
    </FormGroup>
};
