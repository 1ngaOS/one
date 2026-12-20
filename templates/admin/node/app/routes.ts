import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("routes/workspace.tsx", [
    index("routes/home.tsx"),
    route("requests", "routes/requests.tsx"),
    route("requests/new", "routes/new-request.tsx"),
    route("requests/:id", "routes/request.tsx"),
    route("customers", "routes/customers.tsx"),
    route("team", "routes/team.tsx"),
    route("settings", "routes/settings.tsx"),
  ]),
] satisfies RouteConfig;
