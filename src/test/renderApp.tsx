import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider as ReduxProvider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { Provider as ChakraProvider } from "@/components/ui/provider";
import { setCredentials } from "../features/auth/authSlice";
import AppRoutes from "../routes/AppRoutes";
import { store } from "../store/store";

export const signIn = () => {
  store.dispatch(setCredentials({ token: "test-token", username: "octocat" }));
};

export const renderApp = (path: string) => {
  render(
    <ChakraProvider>
      <ReduxProvider store={store}>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </ReduxProvider>
    </ChakraProvider>,
  );

  return userEvent.setup();
};
