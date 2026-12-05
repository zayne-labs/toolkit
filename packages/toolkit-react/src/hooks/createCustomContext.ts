import { createContext, use } from "react";

export type CustomContextOptions<TContextValue, TStrict extends boolean> = {
	defaultValue?: TContextValue | null;
	errorMessage?: string;
	hookName?: string;
	name?: string;
	providerName?: string;
	strict?: TStrict;
};

export type UseCustomContext<TContextValue, TStrict extends boolean> = () => TStrict extends true ?
	TContextValue
:	TContextValue | null;

export const createCustomContext = <TContextValue = null, TStrict extends boolean = true>(
	options: CustomContextOptions<TContextValue, TStrict> = {}
) => {
	const {
		defaultValue = null,
		errorMessage,
		hookName = "useUnnamedContext",
		name,
		providerName = "UnnamedContextProvider",
		strict = true,
	} = options;

	const Context = createContext(defaultValue as TContextValue);

	Context.displayName =
		name ?? (providerName.endsWith("Provider") ? providerName.slice(0, -8) : "UnnamedContext");

	const useCustomContext: UseCustomContext<TContextValue, TStrict> = () => {
		const contextValue = use(Context);

		if (strict && contextValue === null) {
			throw new ContextError(errorMessage ?? getErrorMessage(hookName, providerName));
		}

		return contextValue;
	};

	return [Context, useCustomContext] as [
		Provider: typeof Context,
		useCustomContext: typeof useCustomContext,
	];
};

export class ContextError extends Error {
	override name = "ContextError";
}

export const getErrorMessage = (hook: string, provider: string) => {
	return `${hook} returned "null". Did you forget to wrap the necessary components within ${provider}?`;
};
