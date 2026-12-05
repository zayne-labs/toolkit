import { zayne } from "@zayne-labs/eslint-config";

export default zayne(
	{
		type: "lib",
		ignores: ["eslint.config.js"],
		react: true,
		typescript: true,
	},
	{
		files: ["packages/**/*.ts"],
		rules: {
			"ts-eslint/consistent-type-definitions": "off",
			"unicorn/prefer-object-iterable-methods": "off",
		},
	}
);
