import { RouterProvider, createRouter } from "@tanstack/react-router";
import { Route as rootRoute } from "./routes/__root";
import { Route as habitsRoute } from "./routes/habits";
import { Route as indexRoute } from "./routes/index";
import { Route as learningRoute } from "./routes/learning";
import { Route as mentalRoute } from "./routes/mental";
import { Route as physicalRoute } from "./routes/physical";
import { Route as recreationRoute } from "./routes/recreation";
import { Route as remindersRoute } from "./routes/reminders";
import { Route as statsRoute } from "./routes/stats";
import { Route as voiceRoute } from "./routes/voice";
import { Route as workoutsRoute } from "./routes/workouts";

const routeTree = rootRoute.addChildren([
  indexRoute,
  physicalRoute,
  mentalRoute,
  learningRoute,
  recreationRoute,
  workoutsRoute,
  habitsRoute,
  statsRoute,
  voiceRoute,
  remindersRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
