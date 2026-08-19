import React, { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useAppDispatch } from "../store/hooks";
import { setCredentials } from "../features/auth/authSlice";
import { useRegisterMutation } from "../features/auth/authApi";

const SignUp = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [register, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const response = await register({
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
      if (error?.status === 409) {
        setError("Username already exists");
      } else {
        setError("Unable to create account. Please try again.");
      }
    }
  };

  return (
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
        maxW="420px"
        bg="white"
        p={8}
        borderRadius="xl"
        boxShadow="lg"
      >
        <Stack gap={6}>
          <Box textAlign="center">
            <Heading size="xl">Create your Gitcon account</Heading>

            <Text mt={2} color="gray.500">
              Start managing your GitHub workflow
            </Text>
          </Box>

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
                  placeholder="Create a password"
                />
              </Field.Root>

              <Field.Root required>
                <Field.Label>Confirm Password</Field.Label>

                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm your password"
                />
              </Field.Root>

              {error && (
                <Text color="red.500" fontSize="sm">
                  {error}
                </Text>
              )}

              <Button type="submit" width="100%" loading={isLoading}>
                Create Account
              </Button>
            </Stack>
          </form>

          <Text textAlign="center" fontSize="sm">
            Already have an account?{" "}
            <RouterLink
              to="/login"
              style={{
                fontWeight: 600,
              }}
            >
              Sign in
            </RouterLink>
          </Text>
        </Stack>
      </Box>
    </Box>
  );
};

export default SignUp;
