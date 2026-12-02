import { createRequire } from "node:module"

import { fixupPluginRules } from "@eslint/compat"
import jm from "@josephmark/eslint-config"
import eslintConfigPrettier from "eslint-config-prettier"
import eslintPluginJsxA11y from "eslint-plugin-jsx-a11y"
import eslintPluginReact from "eslint-plugin-react"
import eslintPluginReactHooks from "eslint-plugin-react-hooks"

const require = createRequire(import.meta.url)

// eslint-config-airbnb only ships legacy (eslintrc) configs, so we pull its rule sets in directly
// instead of going through FlatCompat. The base airbnb rules come from @josephmark/eslint-config.
const airbnbReact = require("eslint-config-airbnb/rules/react")
const airbnbReactA11y = require("eslint-config-airbnb/rules/react-a11y")

// React and its routers come first, then other packages, then internal aliases grouped by role
const reactImportOrderPathGroups = [
  // React at the very top
  { pattern: "react{,-dom}{,/**}", group: "builtin", position: "before" },
  // Routing straight after React
  { pattern: "react-router{,-dom}", group: "builtin", position: "after" },
  // Project-level vendor wrappers sit with external packages
  { pattern: "@/lib/**", group: "external", position: "after" },
  // Internal: utils & hooks, then components, then icons
  { pattern: "@/utils/**", group: "internal", position: "before" },
  { pattern: "@/hooks/**", group: "internal", position: "before" },
  { pattern: "@/components/**", group: "internal", position: "before" },
  { pattern: "@/icons/**", group: "internal", position: "before" },
]

/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    name: "@josephmark/eslint-config-react:files",
    // ESLint only lints .js/.mjs/.cjs out of the box (and typescript-eslint adds .ts/.tsx etc.)
    files: ["**/*.jsx"],
  },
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
    name: "@josephmark/eslint-config-react:import-order",
    rules: {
      "import/order": [
        "warn",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"], "object", "type"],
          pathGroups: reactImportOrderPathGroups,
          pathGroupsExcludedImportTypes: ["builtin"],
          alphabetize: { order: "asc", caseInsensitive: true },
          "newlines-between": "always",
        },
      ],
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
