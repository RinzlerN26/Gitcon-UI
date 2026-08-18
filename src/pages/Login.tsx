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
import { useAuth } from "../hooks/useAuth";
import { Link as RouterLink } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(username, password);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      setError("Invalid username or password");
    } finally {
      setLoading(false);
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

                <Button type="submit" width="100%" loading={loading}>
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
