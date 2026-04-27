import { Outlet, createRootRoute } from "@tanstack/react-router";
import { Layout } from "../components/layout/Layout";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
