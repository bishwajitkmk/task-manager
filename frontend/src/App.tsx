import type { JSX } from "react";
import { useAuth } from "./context/AuthContext";
import AppLayout from "./components/AppLayout";
import AuthView from "./views/AuthView";
import TaskView from "./views/TaskView";

export default function App(): JSX.Element {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <>
      <div className="flex min-h-screen items-center justify-center text-gray-500">Loading...</div>;
      </>
    )
  }
  if (!user) return <AuthView />;

  return (
    <AppLayout>
      <TaskView />
    </AppLayout>
  );
}