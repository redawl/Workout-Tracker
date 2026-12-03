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
    Spinner,
    EmptyState,
    ActionListItem,
    ActionList,
    DataList,
    DataListItem,
    DataListItemRow,
    DataListItemCells,
    DataListAction,
    DataListCell,
    Alert,
    DataListToggle,
    DataListContent,
} from '@patternfly/react-core';

import { addWorkout, getAllWorkouts, getExercises, updateWorkout, Workout } from '../workout-api-client';
import { useState } from 'react';
import { EditWorkoutForm } from '../components/EditWorkoutForm';
import { formatDate } from '../helpers/DateHelpers';
import { FormProvider, useFieldArray, useForm, useFormState } from 'react-hook-form';
import { FormValues } from '../types';
import { WORKOUTS } from '../components/constants';

const fetchWorkoutData = async (): Promise<FormValues> => {
    return await Promise.allSettled([
        getAllWorkouts(),
        getExercises(),
    ]).then((values) => {
        if (values[0].status !== "fulfilled" || values[1].status !== "fulfilled") {
            console.error("Status was not fulfilled");
            return {
                workouts: [],
                exerciseReferences: [],
            };
        }
        const { data: data1, error: error1 } = values[0].value;
        if (error1 || !data1) {
            console.error(error1);
            return {
                workouts: [],
                exerciseReferences: [],
            };
        }
        const { data: data2, error: error2 } = values[1].value;

        if (error2 || !data2) {
            console.error(error2);
            return {
                workouts: data1,
                exerciseReferences: [],
            };
        }

        return {
            workouts: data1,
            exerciseReferences: data2,
        };
    });
}

export const Workouts = () => {
    const methods = useForm<FormValues>({ mode: 'onBlur', defaultValues: fetchWorkoutData });
    const { control, getValues, reset } = methods;
    const { isLoading, isSubmitSuccessful } = useFormState({ control });

    const today = formatDate(new Date());

    const { fields, append } = useFieldArray({ control, name: "workouts" });

    const [title, setTitle] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isAdd, setIsAdd] = useState(false);
    const [workoutIndex, setWorkoutIndex] = useState(-1);
    const [toggle, setToggle] = useState('');

    const openEditForm = (isAdd: boolean, index: number) => {
        setTitle(isAdd ? "Add Workout" : "Edit Workout");
        if (isAdd) {
            append({
                date: today,
                exercises: [],
            });
        }
        setIsAdd(isAdd);
        setIsEditOpen(true);
        setWorkoutIndex(index);
    };

    const onSave = async ({ workouts }: FormValues) => {
        const { date, exercises } = workouts[workoutIndex];
        if (isAdd) {
            const { error } = await addWorkout({
                body: { date, exercises },
            });

            if (error) {
                throw new Error(String(error));
            }
        } else {
            const { error } = await updateWorkout({
                body: { date, exercises },
            });

            if (error) {
                throw new Error(String(error));
            }
        }
        setIsEditOpen(false);
    };

    const onCancel = () => {
        reset();
        setIsEditOpen(false);
    };

    return (
        <Panel>
            <PanelHeader>
                <Title headingLevel='h2'>{WORKOUTS}</Title>
            </PanelHeader>
            <Divider />
            <PanelMain>
                <PanelMainBody>
                    <FormProvider {...methods}>
                        {isSubmitSuccessful && (
                            <Alert
                                style={{ marginBottom: '2em' }}
                                variant="success"
                                title="Workout has been saved"
                            />
                        )}
                        <EditWorkoutForm
                            title={title}
                            key={getValues(`workouts.${workoutIndex}`)?.date}
                            isOpen={isEditOpen}
                            isAdd={isAdd}
                            onSave={onSave}
                            onCancel={onCancel}
                            index={workoutIndex}
                        />
                        {!isLoading ? (
                            <Form>
                                <FormGroup label="Workouts">
                                    {fields?.length > 0 ? <DataList aria-label="Workouts">
                                        {fields.map((field, index) => (
                                            <DataListItem key={field.id} isExpanded={toggle === `workouts.${index}`}>
                                                <DataListItemRow>
                                                    <DataListToggle
                                                        onClick={() => setToggle(toggle !== `workouts.${index}` ? `workouts.${index}` : '')}
                                                        id={`workouts.${index}`}
                                                        isExpanded={toggle === `workouts.${index}`}
                                                        aria-controls={`workouts.${index}.content`}
                                                    />
                                                    <DataListItemCells
                                                        dataListCells={[
                                                            <DataListCell key={field.date}>
                                                                {field.date}
                                                            </DataListCell>,
                                                            ...field.exercises.map((exercise, index) => (
                                                                <DataListCell key={field.date + index}>
                                                                    {exercise.name}, {exercise.lbs}, {exercise.reps}, {exercise.sets}
                                                                </DataListCell>
                                                            )),
                                                        ]}
                                                    />
                                                    <DataListAction id={`action-${index}`} aria-label='Action' aria-labelledby={`action-${index}-edit`}>
                                                        <Button
                                                            id={`action-${index}-edit`}
                                                            variant={ButtonVariant.danger}
                                                            onClick={() => openEditForm(false, index)}
                                                        >
                                                            Edit
                                                        </Button>
                                                    </DataListAction>
                                                </DataListItemRow>
                                                <DataListContent
                                                    aria-label={`Workout details ${index + 1}`}
                                                    id={`workouts.${index}.content`}
                                                    isHidden={toggle !== `workouts.${index}`}
                                                >
                                                    {field.exercises.map((exercise, index) => (
                                                        <p key={field.date + index}>
                                                            {exercise.name}, {exercise.lbs}, {exercise.reps}, {exercise.sets}
                                                        </p>
                                                    ))}
                                                </DataListContent>
                                            </DataListItem>
                                        ))}
                                    </DataList> : <EmptyState variant="xs" titleText="No workouts" />}
                                </FormGroup>
                                <ActionGroup>
                                    <ActionList>
                                        <ActionListItem>
                                            <Button
                                                variant={ButtonVariant.primary}
                                                onClick={() => openEditForm(true, fields.length)}
                                            >
                                                Add Workout
                                            </Button>
                                        </ActionListItem>
                                    </ActionList>
                                </ActionGroup>
                            </Form>
                        ) : <EmptyState titleText="Loading" headingLevel="h4" icon={Spinner} />}
                    </FormProvider>
                </PanelMainBody>
            </PanelMain >
        </Panel >
    )
}
