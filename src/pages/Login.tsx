import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setCredentials } from "../features/auth/authSlice";
import { Link as RouterLink } from "react-router-dom";
import { useLoginMutation } from "../features/auth/authApi";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isSessionExpired = useAppSelector(
    (state) => state.auth.isSessionExpired,
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setError("");

    try {
      const response = await login({
        username,
        password,
      }).unwrap();

      dispatch(
        setCredentials({
          token: response.token,
          username: response.username,
        }),
      );
      navigate("/dashboard");
    } catch (err: unknown) {
      const error = err as { status: number };
      if (error?.status === 401) {
        setError("Invalid username or password");
      } else {
        setError("Unable to login. Please try again.");
      }
    }
  };

  return (
    <>
      <Box
        minH="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bg="gray.50"
        px={4}
      >
        <Box
          width="100%"
          maxW="400px"
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="lg"
        >
          <Stack gap={6}>
            <Box textAlign="center">
              <Heading size="xl">Gitcon</Heading>

              <Text mt={2} color="gray.500">
                Sign in to your account
              </Text>
            </Box>

            {isSessionExpired && !error && (
              <Text color="orange.600" fontSize="sm" textAlign="center">
                Your session has expired. Please sign in again.
              </Text>
            )}

            <form onSubmit={handleSubmit}>
              <Stack gap={5}>
                <Field.Root required>
                  <Field.Label>Username</Field.Label>

                  <Input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Enter your username"
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Password</Field.Label>

                  <Input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                  />
                </Field.Root>

                {error && (
                  <Text color="red.500" fontSize="sm">
                    {error}
                  </Text>
                )}

                <Button type="submit" width="100%" loading={isLoading}>
                  Sign in
                </Button>
              </Stack>
            </form>
            <Text textAlign="center" fontSize="sm">
              Don't have an account?{" "}
              <RouterLink
                to="/signup"
                style={{
                  fontWeight: 600,
                }}
              >
                Create an account
              </RouterLink>
            </Text>
          </Stack>
        </Box>
      </Box>
    </>
  );
};

export default Login;
