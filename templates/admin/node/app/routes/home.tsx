import { formatPageTitle } from "../lib/app-info";
import { Welcome } from "../welcome/welcome";

export function meta() {
  return [
    { title: formatPageTitle("__PROJECT_NAME__") },
    { name: "description", content: "Admin dashboard for __PROJECT_NAME__" },
  ];
}

export default function Home() {
  return <Welcome title={formatPageTitle("__PROJECT_NAME__")} />;
}
