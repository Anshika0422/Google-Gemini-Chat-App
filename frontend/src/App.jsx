import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { UserProvider } from "./context/user.context";
import { Toaster } from "sonner";
import { AnimatePresence } from "framer-motion";

const App = () => {
  return (
    <UserProvider>
      <main className="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased">
        <Toaster position="top-center" richColors closeButton />
        <AnimatePresence mode="wait" initial={false}>
          <AppRoutes />
        </AnimatePresence>
      </main>
    </UserProvider>
  );
};

export default App;
