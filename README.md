# @josephmark/eslint-config-react

The Josephmark team's basic typescript linter config

## Installation

`npm i -D @josephmark/eslint-config-react`

## Usage

Add this to your eslint config `eslint.config.js` or `eslint.config.mjs`

```js
import jmReact from "@josephmark/eslint-config-react"

export default [
  ...jmReact,
  // Add any additional rules here
]
```

## Compatibility

Requires ESLint 9 or 10 with a flat config (`eslint.config.js` / `eslint.config.mjs`).
