import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, test, vi } from 'vitest';
import { userEvent } from '@testing-library/user-event';
import { Workouts } from '../../pages/Workouts';
import { getAllWorkouts, addWorkout, updateWorkout } from '../../workout-api-client';

vi.mock('../../workout-api-client', () => {
    return {
        Exercise: '',
        getExercises: vi.fn(() => Promise.resolve({ data: [], error: null })),
        getAllWorkouts: vi.fn(() => Promise.resolve({ data: [], error: null })),
        getWorkoutByDate: vi.fn(() => Promise.resolve({
            error: {},
            response: {
                status: 404
            },
        })),
        updateWorkout: vi.fn(() => Promise.resolve({ error: null })),
        addWorkout: vi.fn(() => Promise.resolve({ error: null })),
    };
})

describe('Workouts', () => {
    beforeEach(() => vi.setSystemTime(new Date(2026, 9, 23)))
    test('Matches snapshot', async ({ expect }) => {
        const { container } = render(<Workouts />);

        await waitFor(() => expect(container).toMatchSnapshot());
    })

    test('Add workout succeeds', async ({ expect }) => {
        const user = userEvent.setup();
        render(<Workouts />);

        const addWorkoutButton = await screen.findByText("Add Workout");
        user.click(addWorkoutButton);

        const addExerciseButton = await screen.findByText("Add");
        user.click(addExerciseButton);

        const nameInput = await screen.findByLabelText("Search input");
        user.type(nameInput, "Bicep Curl");
        await waitFor(() => expect(nameInput).toHaveValue("Bicep Curl"));

        const lbsInput = await screen.findByLabelText("Lbs");

        user.type(lbsInput, "50");
        await waitFor(() => expect(lbsInput).toHaveValue(50));

        const saveButton = await screen.findByText("Save");
        user.click(saveButton);

        await waitFor(() => expect(addWorkout).toHaveBeenCalledWith({
            body: {
                date: "2026-10-23",
                exercises: [
                    { name: "Bicep Curl", lbs: 50, reps: 0, sets: 0 },
                ],
            },
        }));
    })

    test('Update workout succeeds', async ({ expect }) => {
        vi.mocked(getAllWorkouts).mockReturnValue(Promise.resolve({
            data: [{
                date: "2026-10-23",
                exercises: [
                    { name: "Bicep Curl", lbs: 50, reps: 0, sets: 0 },
                ],
            }],
        }));

        render(<Workouts />);

        const user = userEvent.setup();

        const editButton = await screen.findByText("Edit");

        user.click(editButton);

        const repsInput = await screen.findByLabelText("Reps");
        user.type(repsInput, "10");
        await waitFor(() => expect(repsInput).toHaveValue(10));

        const saveButton = await screen.findByText("Save");
        user.click(saveButton);

        await waitFor(() => expect(updateWorkout).toHaveBeenCalledWith({
            body: {
                date: "2026-10-23",
                exercises: [
                    { name: "Bicep Curl", lbs: 50, reps: 10, sets: 0 },
                ],
            },
        }));

    })
})
