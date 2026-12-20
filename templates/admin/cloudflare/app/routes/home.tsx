import { env } from "cloudflare:workers";

import type { Route } from "./+types/home";
import { formatPageTitle } from "../lib/app-info";
import { Welcome } from "../welcome/welcome";

export function meta() {
  return [
    { title: formatPageTitle("__PROJECT_NAME__") },
    { name: "description", content: "Admin dashboard for __PROJECT_NAME__" },
  ];
}

export function loader() {
  return {
    message: `Connected Cloudflare Worker for ${env.PROJECT_NAME}`,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <Welcome
      title={formatPageTitle("__PROJECT_NAME__")}
      message={loaderData.message}
    />
  );
}
