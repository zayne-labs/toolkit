"use client";

import { isFunction } from "@zayne-labs/toolkit-type-helpers";
import { useCallback, useMemo, useState } from "react";
import { useCallbackRef } from "./useCallbackRef";

type UseControllablePropOptions<TProp> = {
	prop: TProp | undefined;
	state: TProp;
};

/**
 * @description Given a prop value and state value, the useControllableProp hook is used to determine whether a component is controlled or uncontrolled, and also returns the computed value.
 */
export const useControllableProp = <TProp>(options: UseControllablePropOptions<TProp>) => {
	const { prop, state } = options;

	const isControlled = prop !== undefined;

	const value = isControlled ? prop : state;

	const result = useMemo<[isControlled: typeof isControlled, value: typeof value]>(
		() => [isControlled, value],
		[isControlled, value]
	);

	return result;
};

type UseControllableStateOptions<TProp, TParameters extends unknown[] = []> = {
	defaultProp?: TProp | (() => TProp);
	isControlled?: boolean;
	onChange?: (prop: TProp, ...parameters: TParameters) => void;
	prop?: TProp;
};

/**
 * @description React hook to manage state that can be either controlled or uncontrolled.
 * - When `options.prop` is provided, the hook operates in controlled mode.
 *   In this mode, `value` always equals `options.prop` and `setState` will
 *   invoke `options.onChange(next)` without mutating internal state.
 * - When `options.prop` is not provided, the hook operates in uncontrolled
 *   mode, initializing internal state from `options.defaultProp` and updating
 *   it via `setState`.
 *
 * @param options - Configuration options for the hook.
 * @param options.prop - Controlled value. If defined, the state is controlled.
 * @param options.defaultProp - Initial value for the uncontrolled state. Can be a
 * function for lazy initialization or a direct value.
 * @param options.onChange - Callback fired when a new value is requested. In
 * controlled mode, this is invoked instead of updating internal state. In
 * uncontrolled mode, it is called after the internal state updates.
 * @returns A tuple `[state, setState]`  just like React.useState.
 *
 * @example
 * // Uncontrolled usage
 * const [state, setState] = useControllableState({ defaultProp: 0 });
 *
 * @example
 * // Controlled usage
 * const [state, setState] = useControllableState({
 *   prop: props.value,
 *   onChange: props.onChange,
 * });
 */
export const useControllableState = <TProp, TParameters extends unknown[] = []>(
	options: UseControllableStateOptions<TProp, TParameters>
) => {
	const { defaultProp, isControlled: isControlledProp, onChange, prop } = options;

	const isControlled = isControlledProp ?? prop !== undefined;

	const stableOnPropChange = useCallbackRef(onChange);

	const [unControlledState, setUnControlledState] = useState(defaultProp);

	const state = (isControlled ? prop : unControlledState) as TProp;

	type ControllableStateSetter<TInnerProp, TInnerParameters extends unknown[]> = (
		newValue: React.SetStateAction<TInnerProp>,
		...parameters: TInnerParameters
	) => void;

	const setState: ControllableStateSetter<TProp, TParameters> = useCallback(
		(newValue, ...parameters) => {
			const nextValue = isFunction(newValue) ? newValue(state) : newValue;

			if (isControlled) {
				stableOnPropChange?.(nextValue, ...parameters);
				return;
			}

			setUnControlledState(nextValue);
			stableOnPropChange?.(nextValue, ...parameters);
		},
		[state, isControlled, stableOnPropChange]
	);

	return [state, setState] as [state: typeof state, setState: typeof setState];
};
