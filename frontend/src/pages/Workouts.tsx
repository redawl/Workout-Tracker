import {
    Title,
    Panel,
    PanelHeader,
    Divider,
    PanelMain,
    PanelMainBody,
    Form,
    FormGroup,
    ActionGroup,
    Button,
    ButtonVariant,
    Alert,
    Spinner,
    EmptyState,
    DatePicker,
    ActionListItem,
    ActionList,
    DataList,
    DataListItem,
    DataListItemRow,
    DataListItemCells,
    DataListAction,
    DataListCell
} from '@patternfly/react-core';
import { REP_STEP, SET_STEP, WEIGHT_STEP, WORKOUTS } from '../components/constants';
import { formatDate } from '../helpers/DateHelpers';

import { addWorkout, getExercises, getWorkoutByDate, updateWorkout, Workout } from '../workout-api-client';
import { SearchAutocomplete } from '../components/SearchAutocomplete';
import { FormProvider, get, useFieldArray, useForm, useFormState } from 'react-hook-form';
import { FormValues } from '../types';
import { useEffect, useState } from 'react';
import { FormNumberInput } from '../components/FormNumberInput';


const fetchWorkoutData = async (date: string): Promise<FormValues> => {
    return Promise.all([
        getExercises(),
        getWorkoutByDate({ query: { date } }),
    ]).then(async ([exercisesResult, workoutResult]) => {
        const fallback: FormValues = {
            date: date,
            exercises: [],
            exerciseReferences: [],
            _exists: false,
        }
        if (exercisesResult.error || exercisesResult.data === undefined) {
            console.error(exercisesResult.error);
            return fallback;
        }


        if (workoutResult.response?.status === 200 && workoutResult.data?.date !== date) {
            const error = `API response does not match current date. API Response (${workoutResult.data?.date}), Current date: ${date}`;
            console.error(error);
            return fallback;
        }

        if (workoutResult.error || !workoutResult.data) {
            console.error(workoutResult.error);
            return fallback;
        }
        return {
            date: workoutResult.data.date,
            exercises: workoutResult.data.exercises,
            exerciseReferences: exercisesResult.data,
            _exists: true,
        }
    })
}

export const Workouts = () => {
    const methods = useForm<FormValues>({ mode: 'onBlur', defaultValues: async () => fetchWorkoutData(formatDate(new Date())) });
    const { control, clearErrors, getValues, handleSubmit, reset, setError } = methods;
    const { errors, isDirty, isLoading: rhfIsLoading, isSubmitSuccessful } = useFormState({ control })
    const { append, fields, remove } = useFieldArray({ control, name: "exercises" });

    const [loading, setLoading] = useState(false);

    const isLoading = loading || rhfIsLoading;

    useEffect(() => {
        const handler: EventListener = (e) => isDirty && e.preventDefault();
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    });

    const handleAddExercise = () => append({
        name: "",
        lbs: 0,
        sets: 0,
        reps: 0
    })

    const handleUpdateWorkout = async (submittedWorkout: FormValues) => {
        setLoading(true);
        const body: Workout = {
            date: submittedWorkout.date,
            exercises: submittedWorkout.exercises,
        }
        if (submittedWorkout._exists) {
            const { response } = await updateWorkout({ body })
            if (response?.status !== 200) {
                setError("root.server", { type: String(response?.status), message: `Save response returned ${response?.status}` });
            }
        } else {
            const { error, response } = await addWorkout({ body })
            if (error) {
                setError("root.server", { type: String(response?.status), message: error.toString() });
            }
        }
        const updatedFormData = await fetchWorkoutData(submittedWorkout.date);
        reset(updatedFormData);
        setLoading(false);
    }

    return (
        <FormProvider {...methods}>
            <Panel>
                <PanelHeader>
                    <Title headingLevel='h2'>{WORKOUTS}</Title>
                </PanelHeader>
                <Divider />
                <PanelMain>
                    <PanelMainBody>
                        {!isLoading ? (<Form>
                            <FormGroup label="Workout Date">
                                <DatePicker
                                    value={getValues("date")}
                                    onChange={async (_, value) => {
                                        if (value !== getValues("date")) {
                                            setLoading(true);
                                            const newFormData = await fetchWorkoutData(value);
                                            reset(newFormData);
                                            setLoading(false);
                                        }
                                    }}
                                />
                            </FormGroup>
                            <FormGroup label="Exercises">
                                <DataList aria-label="Exercises">
                                    {fields.map((field, index) => (
                                        <DataListItem key={field.id}>
                                            <DataListItemRow>
                                                <DataListItemCells
                                                    dataListCells={[
                                                        <DataListCell>
                                                            <SearchAutocomplete
                                                                exercises={getValues("exerciseReferences")}
                                                                index={index}
                                                            />
                                                        </DataListCell>,
                                                        <DataListCell>
                                                            <FormNumberInput label="Lbs" name={`exercises.${index}.lbs`} stepSize={WEIGHT_STEP} />
                                                        </DataListCell>,
                                                        <DataListCell>
                                                            <FormNumberInput label="Reps" name={`exercises.${index}.reps`} stepSize={REP_STEP} />
                                                        </DataListCell>,
                                                        <DataListCell>
                                                            <FormNumberInput label="Sets" name={`exercises.${index}.sets`} stepSize={SET_STEP} />
                                                        </DataListCell>,
                                                    ]}
                                                />
                                                <DataListAction aria-label='Action'>
                                                    <FormGroup label="Action">
                                                        <Button
                                                            variant={ButtonVariant.danger}
                                                            onClick={() => remove(index)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </FormGroup>
                                                </DataListAction>
                                            </DataListItemRow>
                                        </DataListItem>
                                    ))}
                                    <DataListItem>
                                        <DataListItemRow>
                                            <DataListAction>
                                                <Button variant={ButtonVariant.primary} onClick={handleAddExercise}>
                                                    Add
                                                </Button>
                                            </DataListAction>
                                        </DataListItemRow>
                                    </DataListItem>
                                </DataList>
                            </FormGroup>
                            {
                                get(errors, "root.server") ?
                                    <Alert
                                        isInline
                                        isExpandable
                                        title="Workout failed to save"
                                        variant='danger'
                                        timeout={10000}
                                        onTimeout={() => clearErrors("root.server")}
                                    >
                                        {get(errors, "root.server")}
                                    </Alert> : null
                            }
                            <ActionGroup >
                                <ActionList>
                                    <ActionListItem>
                                        <Button
                                            variant={ButtonVariant.primary}
                                            onClick={handleSubmit(handleUpdateWorkout)}
                                        >
                                            Save Workout
                                        </Button>
                                    </ActionListItem>
                                    {
                                        isDirty && (
                                            <ActionListItem>
                                                <Alert
                                                    isInline
                                                    title="There are unsaved changes. Click 'Save Workout' to save."
                                                    variant='warning'
                                                />
                                            </ActionListItem>
                                        )
                                    }
                                    {
                                        isSubmitSuccessful &&
                                        <ActionListItem>
                                            <Alert
                                                title="Workout Saved"
                                                variant="success"
                                                isInline
                                            // timeout={10000}
                                            // onTimeout={() => setSaveSuccess(false)}
                                            />
                                        </ActionListItem>
                                    }
                                </ActionList>
                            </ActionGroup>
                        </Form>) : <EmptyState titleText="Loading" headingLevel="h4" icon={Spinner} />}
                    </PanelMainBody>
                </PanelMain>
            </Panel >
        </FormProvider >
    )
}
