import { lazy } from "react";

const OpenMessage = lazy(() => import("./open"));
const Unsubscribe = lazy(() => import("./unsubscribe"));

export { OpenMessage, Unsubscribe };
