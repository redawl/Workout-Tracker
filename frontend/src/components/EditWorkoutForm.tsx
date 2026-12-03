import { Alert, Button, EmptyState, Form, FormGroup, Modal, ModalBody, ModalFooter, ModalHeader, Spinner } from "@patternfly/react-core";
import { FormValues } from "../types";
import { useFormContext, useFormState } from "react-hook-form";
import { FormDatePicker } from "./FormDatePicker";
import { EditExercises } from "./EditExercises";


export const EditWorkoutForm = ({ title, isOpen, isAdd, onSave, onCancel, index }: { title: string, isOpen: boolean, isAdd: boolean, onSave: (values: FormValues) => Promise<void>, onCancel: () => void, index: number }) => {
    const { getValues, handleSubmit } = useFormContext<FormValues>();
    const { isDirty, isSubmitting } = useFormState();

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            variant="large"
        >
            <ModalHeader title={title} />
            <ModalBody>
                {isSubmitting && <EmptyState titleText="Loading" headingLevel="h4" icon={Spinner} />}
                <Form>
                    <FormGroup label="Date" isRequired>
                        <FormDatePicker name={`workouts.${index}.date`} rules={{
                            validate: {
                                "exists": (date) => getValues("workouts").find((workout, i) => workout.date === date && i !== index) ? "Error: Workout exists" : undefined
                            }
                        }} />
                    </FormGroup>
                    <EditExercises index={index} />
                </Form>
            </ModalBody>
            <ModalFooter>
                <Button onClick={handleSubmit(onSave)}>
                    Save
                </Button>
                {isDirty && !isAdd && <Alert variant="warning" title='There are unsaved changes. Click "Save workout" to save' />}
            </ModalFooter>
        </Modal >
    );
}
