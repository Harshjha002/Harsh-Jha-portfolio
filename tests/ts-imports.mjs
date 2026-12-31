// The site's files import each other without an ending, such as "./money".
// Next.js understands that, but Node doesn't, so this adds ".ts" for the tests.
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({
  resolve: (name, context, next) => next(name.startsWith(".") && !extname(name) ? `${name}.ts` : name, context),
});
