// Every model test, by id: what the checks read (model-test:check, morph:check) and the
// pages serve. Server only: tests are plain data, but their pages resolve cards on the server.
import { a1Mock1 } from "./a1-mock-1";
import { a2Test } from "./a2";
import { a2Mock1 } from "./a2-mock-1";
import { a2Mock2 } from "./a2-mock-2";
import { a2Mock3 } from "./a2-mock-3";
import { b1Mock1 } from "./b1-mock-1";
import { b1Mock2 } from "./b1-mock-2";
import { b1Mock3 } from "./b1-mock-3";
import type { ModelTest } from "./types";

export const modelTests: Record<string, ModelTest> = {
  [a1Mock1.id]: a1Mock1,
  [a2Test.id]: a2Test,
  [a2Mock1.id]: a2Mock1,
  [a2Mock2.id]: a2Mock2,
  [a2Mock3.id]: a2Mock3,
  [b1Mock1.id]: b1Mock1,
  [b1Mock2.id]: b1Mock2,
  [b1Mock3.id]: b1Mock3,
};
