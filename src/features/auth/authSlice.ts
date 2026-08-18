import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
}

const token = localStorage.getItem("gitcon_token");
const username = localStorage.getItem("gitcon_username");

const initialState: AuthState = {
  token,
  username,
  isAuthenticated: !!token,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        token: string;
        username: string;
      }>,
    ) => {
      state.token = action.payload.token;
      state.username = action.payload.username;
      state.isAuthenticated = true;

      localStorage.setItem("gitcon_token", action.payload.token);

      localStorage.setItem("gitcon_username", action.payload.username);
    },

    logout: (state) => {
      state.token = null;
      state.username = null;
      state.isAuthenticated = false;

      localStorage.removeItem("gitcon_token");
      localStorage.removeItem("gitcon_username");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;
