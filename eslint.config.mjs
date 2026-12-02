import { createRequire } from "node:module"

import { fixupPluginRules } from "@eslint/compat"
import eslintConfigPrettier from "eslint-config-prettier"
import eslintPluginJsxA11y from "eslint-plugin-jsx-a11y"
import eslintPluginReact from "eslint-plugin-react"
import eslintPluginReactHooks from "eslint-plugin-react-hooks"
import jm from "@josephmark/eslint-config"

const require = createRequire(import.meta.url)

// eslint-config-airbnb only ships legacy (eslintrc) configs, so we pull its rule sets in directly
// instead of going through FlatCompat. The base airbnb rules come from @josephmark/eslint-config.
const airbnbReact = require("eslint-config-airbnb/rules/react")
const airbnbReactA11y = require("eslint-config-airbnb/rules/react-a11y")

/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    name: "@josephmark/eslint-config-react:airbnb",
    plugins: {
      // These plugins don't officially support ESLint 10 yet, so shim any removed APIs they rely on
      react: fixupPluginRules(eslintPluginReact),
      "jsx-a11y": fixupPluginRules(eslintPluginJsxA11y),
    },
    settings: {
      react: airbnbReact.settings.react,
      propWrapperFunctions: airbnbReact.settings.propWrapperFunctions,
    },
    rules: {
      ...airbnbReact.rules,
      ...airbnbReactA11y.rules,
    },
  },
  eslintConfigPrettier,
  ...jm,
  {
    name: "@josephmark/eslint-config-react:hooks",
    plugins: {
      "react-hooks": eslintPluginReactHooks,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    name: "@josephmark/eslint-config-react:rules",
    rules: {
      "react/jsx-filename-extension": ["error", { extensions: [".jsx", ".tsx"] }],
      // https://github.com/yannickcr/eslint-plugin-react/issues/1009
      "react/require-default-props": "off",
      "react/prop-types": "off", // Since we're using Typescript
      "react/react-in-jsx-scope": "off", // https://github.com/vercel/next.js/blob/canary/docs/upgrading.md#react-16-to-17
      "react/jsx-props-no-spreading": "off",
      "react/function-component-definition": "off",
      "react/display-name": ["off"],
      "jsx-a11y/label-has-associated-control": ["error", { assert: "either" }],
    },
  },
  {
    name: "@josephmark/eslint-config-react:global",
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
]
