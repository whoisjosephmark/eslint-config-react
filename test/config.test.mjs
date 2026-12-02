import assert from "node:assert/strict"
import { describe, it } from "node:test"

// Node ESM needs the file extension
// eslint-disable-next-line import/extensions
import { fix, lint, messagesFor, ruleIds, source } from "./helpers.mjs"

describe("config", () => {
  it("lints an idiomatic TSX component without complaint", async () => {
    const code = source(
      'import { useEffect, useState } from "react"',
      "",
      'import { useThing } from "@/hooks/useThing"',
      "",
      'import { Button } from "@/components/Button"',
      "",
      "type Props = { label: string; onReady?: () => void }",
      "",
      "const Greeting = ({ label, onReady, ...rest }: Props & Record<string, unknown>) => {",
      "  const [count, setCount] = useState(useThing())",
      "",
      "  useEffect(() => {",
      "    onReady?.()",
      "  }, [onReady])",
      "",
      "  return (",
      "    <section {...rest}>",
      "      <h1>{label}</h1>",
      "      <Button>{count}</Button>",
      '      <button type="button" onClick={() => setCount((value) => value + 1)}>',
      "        Increment",
      "      </button>",
      "    </section>",
      "  )",
      "}",
      "",
      "export default Greeting"
    )
    assert.deepEqual(await lint(code, "Greeting.tsx"), [])
  })

  it("lints .jsx files", async () => {
    const code = source("const Thing = () => <div />", "", "export default Thing")
    assert.deepEqual(await lint(code, "Thing.jsx"), [])
  })

  it("still applies the base config", async () => {
    const ids = await ruleIds(source("var a = 1", "if (a) a = 2", "export default a"), "base.tsx")
    assert.ok(ids.includes("no-var"))
    assert.ok(ids.includes("curly"))
  })
})

describe("hooks", () => {
  it("errors on conditional hooks", async () => {
    const code = source(
      'import { useState } from "react"',
      "",
      "const Thing = ({ on }: { on: boolean }) => {",
      "  if (on) {",
      "    useState(0)",
      "  }",
      "  return null",
      "}",
      "",
      "export default Thing"
    )
    const [message] = await messagesFor("react-hooks/rules-of-hooks", code, "conditional.tsx")
    assert.equal(message?.severity, 2)
  })

  it("errors on missing effect dependencies", async () => {
    const code = source(
      'import { useEffect } from "react"',
      "",
      "const Thing = ({ value }: { value: number }) => {",
      "  useEffect(() => {",
      "    console.log(value)",
      "  }, [])",
      "  return null",
      "}",
      "",
      "export default Thing"
    )
    const [message] = await messagesFor("react-hooks/exhaustive-deps", code, "deps.tsx")
    assert.equal(message?.severity, 2)
  })
})

describe("accessibility", () => {
  it("requires alt text on images", async () => {
    const code = source('const Thing = () => <img src="/a.png" />', "", "export default Thing")
    assert.ok((await ruleIds(code, "alt.tsx")).includes("jsx-a11y/alt-text"))
  })

  it("accepts labels that either wrap or point at their control", async () => {
    const code = source(
      "const Thing = () => (",
      "  <form>",
      "    <label>",
      "      Wrapped",
      '      <input type="text" />',
      "    </label>",
      '    <label htmlFor="pointed">Pointed</label>',
      '    <input id="pointed" type="text" />',
      "  </form>",
      ")",
      "",
      "export default Thing"
    )
    assert.deepEqual(await messagesFor("jsx-a11y/label-has-associated-control", code, "labels.tsx"), [])
  })

  it("rejects labels without a control", async () => {
    const code = source("const Thing = () => <label>Lonely</label>", "", "export default Thing")
    assert.equal((await messagesFor("jsx-a11y/label-has-associated-control", code, "lonely.tsx")).length, 1)
  })

  it("requires keyboard support for click handlers on static elements", async () => {
    const code = source("const Thing = () => <div onClick={() => null} />", "", "export default Thing")
    assert.ok((await ruleIds(code, "click.tsx")).includes("jsx-a11y/click-events-have-key-events"))
  })
})

describe("react rules", () => {
  it("requires explicit button types", async () => {
    const code = source("const Thing = () => <button>Go</button>", "", "export default Thing")
    assert.ok((await ruleIds(code, "button.tsx")).includes("react/button-has-type"))
  })

  it("only allows JSX in .jsx and .tsx files", async () => {
    const code = source("const Thing = () => <div />", "", "export default Thing")
    assert.ok((await ruleIds(code, "Thing.js")).includes("react/jsx-filename-extension"))
    assert.ok(!(await ruleIds(code, "Thing.tsx")).includes("react/jsx-filename-extension"))
  })

  it("doesn't require prop-types, default props, a React import or function declarations", async () => {
    const code = source(
      "const Thing = ({ title = 'Hi' }: { title?: string }) => <h1>{title}</h1>",
      "",
      "export default Thing"
    )
    assert.deepEqual(await lint(code, "relaxed.tsx"), [])
  })
})

describe("import ordering", () => {
  it("puts React and routing first, then packages, then internal modules by role", async () => {
    const shuffled = source(
      'import type { Thing } from "@/types"',
      'import { sibling } from "./sibling"',
      'import { Button } from "@/components/Button"',
      'import { format } from "@/utils/format"',
      'import { useThing } from "@/hooks/useThing"',
      'import { client } from "@/lib/client"',
      'import ts from "typescript"',
      'import path from "node:path"',
      'import { Link } from "react-router"',
      'import { createRoot } from "react-dom/client"',
      'import { useState } from "react"',
      "",
      "export const all = [sibling, Button, format, useThing, client, ts, path, Link, createRoot, useState] as Thing[]"
    )
    const sorted = source(
      'import { useState } from "react"',
      'import { createRoot } from "react-dom/client"',
      "",
      'import path from "node:path"',
      "",
      'import { Link } from "react-router"',
      "",
      'import ts from "typescript"',
      "",
      'import { client } from "@/lib/client"',
      "",
      'import { format } from "@/utils/format"',
      "",
      'import { useThing } from "@/hooks/useThing"',
      "",
      'import { Button } from "@/components/Button"',
      "",
      'import { sibling } from "./sibling"',
      "",
      'import type { Thing } from "@/types"',
      "",
      "export const all = [sibling, Button, format, useThing, client, ts, path, Link, createRoot, useState] as Thing[]"
    )
    assert.equal(await fix(shuffled, "order.tsx"), sorted)
  })
})
