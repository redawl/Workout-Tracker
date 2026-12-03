import React, { useEffect, useRef, useState } from 'react';
import { FormHelperText, HelperText, HelperTextItem, Menu, MenuContent, MenuItem, MenuList, Popper, SearchInput } from '@patternfly/react-core';

import { Exercise } from '../workout-api-client/types.gen.js';
import { Controller, get, useFormContext } from 'react-hook-form';
import { FormValues } from '../types.js';

export const SearchAutocomplete = ({ exercises, index, exerciseIndex }:
    {
        exercises: Exercise[],
        index: number,
        exerciseIndex: number,
    }) => {
    const { setValue, subscribe } = useFormContext<FormValues>();
    const [hint, setHint] = useState('');
    const [autocompleteOptions, setAutocompleteOptions] = useState([] as React.ReactElement[]);

    const [isAutocompleteOpen, setIsAutocompleteOpen] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<HTMLInputElement>(null);
    const callback = ({ values }: { values: FormValues }) => {
        const value: string = get(values, `workouts.${index}.exercises.${exerciseIndex}.name`);
        if (
            value !== '' &&
            searchInputRef?.current?.contains(document.activeElement)
        ) {
            setIsAutocompleteOpen(true);

            // When the value of the search input changes, build a list of no more than 10 autocomplete options.
            // Options which start with the search input value are listed first, followed by options which contain
            // the search input value.
            const startOptions = exercises
                .filter((option) => option.name.toLowerCase().startsWith(value.toLowerCase()))
                .map((option, index) => (
                    <MenuItem itemId={option.name} key={index}>
                        {option.name}
                    </MenuItem>
                ));
            let options = [...startOptions];
            if (options.length > 10) {
                options = options.slice(0, 10);
            } else {
                options = [
                    ...options,
                    ...exercises
                        .filter((option) =>
                            !option.name.toLowerCase().startsWith(value.toLowerCase())
                            && option.name.toLowerCase().includes(value.toLowerCase())
                        )
                        .map((option) => (
                            <MenuItem itemId={option.name} key={option.name}>
                                {option.name}
                            </MenuItem>
                        ))
                ].slice(0, 10);
            }

            // The hint is set whenever there is only one autocomplete option left.
            setHint(options.length === 1 && value.startsWith(options[0].props.children[0]) ? options[0].props.itemId : '');
            // The menu is hidden if there are no options
            setIsAutocompleteOpen(options.length > 0);
            setAutocompleteOptions(options);
        } else {
            setHint('');
            setIsAutocompleteOpen(false);
        }
    }

    useEffect(() => subscribe({
        name: `workouts.${index}.exercises.${exerciseIndex}.name`,
        callback,
        formState: { values: true },
    }))

    const onClear = () => {
        setHint('');
        setValue(`workouts.${index}.exercises.${exerciseIndex}.name`, '', { shouldDirty: true });
    };

    // Whenever an autocomplete option is selected, set the search input value, close the menu, and put the browser
    // focus back on the search input
    const onSelect = (e: React.MouseEvent<Element, MouseEvent> | undefined, itemId: string | number | undefined) => {
        e?.stopPropagation();
        const selectedExercise = exercises.find(exercise => exercise.name.toLowerCase() === (itemId as string).toLowerCase());
        if (selectedExercise) {
            setValue(`workouts.${index}.exercises.${exerciseIndex}`, selectedExercise, { shouldDirty: true });
            setIsAutocompleteOpen(false);
        }
    };


    useEffect(() => {
        const handleMenuKeys = (event: KeyboardEvent) => {
            // If there is a hint while the browser focus is on the search input, tab or right arrow will 'accept' the hint value
            // and set it as the search input value
            if (hint && (event.key === 'Tab' || event.key === 'ArrowRight') && searchInputRef.current === event.target) {
                setValue(`workouts.${index}.exercises.${exerciseIndex}.name`, hint);
                setHint('');
                setIsAutocompleteOpen(false);
                if (event.key === 'ArrowRight') {
                    event.preventDefault();
                }
                // if the autocomplete is open and the browser focus is on the search input,
            } else if (isAutocompleteOpen && searchInputRef.current && searchInputRef.current === event.target) {
                // the escape key closes the autocomplete menu and keeps the focus on the search input.
                if (event.key === 'Escape') {
                    setIsAutocompleteOpen(false);
                    searchInputRef.current.focus();
                    // the up and down arrow keys move browser focus into the autocomplete menu
                } else if (autocompleteRef.current && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                    const firstElement: HTMLInputElement | null = autocompleteRef.current.querySelector('li > button:not(:disabled)');
                    firstElement?.focus();
                    event.preventDefault(); // by default, the up and down arrow keys scroll the window
                    // the tab, enter, and space keys will close the menu, and the tab key will move browser
                    // focus forward one element (by default)
                } else if (event.key === 'Tab' || event.key === 'Enter' || event.key === 'Space') {
                    setIsAutocompleteOpen(false);
                    if (event.key === 'Enter' || event.key === 'Space') {
                        event.preventDefault();
                    }
                }
                // If the autocomplete is open and the browser focus is in the autocomplete menu
                // hitting tab will close the autocomplete and but browser focus back on the search input.
            } else if (isAutocompleteOpen && autocompleteRef.current?.contains(event.target as Node) && event.key === 'Tab') {
                event.preventDefault();
                setIsAutocompleteOpen(false);
                searchInputRef.current?.focus();
            }
        };

        // The autocomplete menu should close if the user clicks outside the menu.
        const handleClickOutside = (event: MouseEvent) => {
            if (
                isAutocompleteOpen &&
                !autocompleteRef?.current?.contains(event.target as Node)
            ) {
                setIsAutocompleteOpen(false);
            }
        };
        window.addEventListener('keydown', handleMenuKeys);
        window.addEventListener('click', handleClickOutside);
        return () => {
            window.removeEventListener('keydown', handleMenuKeys);
            window.removeEventListener('click', handleClickOutside);
        };
    }, [`workouts.${index}.exercises.${exerciseIndex}.name`, setValue, isAutocompleteOpen, hint]);

    const searchInput = (
        <Controller
            name={`workouts.${index}.exercises.${exerciseIndex}.name`}
            rules={{
                required: {
                    value: true,
                    message: "Name is required",
                },
            }}
            render={({ field: { ref, ...rest }, fieldState: { error } }) => (
                <>
                    <SearchInput
                        {...rest}
                        onClear={onClear}
                        ref={(e) => {
                            ref(e);
                            searchInputRef.current = e;
                        }}
                        hint={hint}
                        id="autocomplete-search"
                    />
                    {error?.message ? (
                        <FormHelperText>
                            <HelperText id="search-required">
                                <HelperTextItem variant="error">{error?.message}</HelperTextItem>
                            </HelperText>
                        </FormHelperText>
                    ) : null}
                </>
            )}
        />
    );

    const autocomplete = (
        <Menu ref={autocompleteRef} onSelect={onSelect}>
            <MenuContent>
                <MenuList>{autocompleteOptions}</MenuList>
            </MenuContent>
        </Menu>
    );

    return (
        <Popper
            trigger={searchInput}
            triggerRef={searchInputRef}
            popper={autocomplete}
            popperRef={autocompleteRef}
            isVisible={isAutocompleteOpen}
            enableFlip={false}
            // append the autocomplete menu to the search input in the DOM for the sake of the keyboard navigation experience
            appendTo={() => document.querySelector('#autocomplete-search') as HTMLElement}
        />
    );
};
