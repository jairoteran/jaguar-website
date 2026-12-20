import { assertProductionEnv } from "./check-env.mjs";
assertProductionEnv();
await import("../server.js");
