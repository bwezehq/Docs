import { TodoApp } from "./todo-app";

const DASHBOARD_URL = "https://platform.bweze.com";

export default function Home() {
  return <TodoApp dashboardUrl={DASHBOARD_URL} />;
}
