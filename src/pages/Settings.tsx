import { useState } from "react";
import { Box, Button, Heading, Input, Stack, Text } from "@chakra-ui/react";

import {
  useGetGithubCredentialQuery,
  useSaveGithubCredentialMutation,
  useDeleteGithubCredentialMutation,
} from "../features/github/githubApi";
import { getErrorMessage } from "../services/getErrorMessage";

const Settings = () => {
  const [githubUsername, setGithubUsername] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    data: credential,
    isLoading: isCredentialLoading,
    isError,
  } = useGetGithubCredentialQuery();

  const [saveCredential, { isLoading: isSaving }] =
    useSaveGithubCredentialMutation();

  const [deleteCredential, { isLoading: isDeleting }] =
    useDeleteGithubCredentialMutation();

  const handleConnect = async () => {
    setErrorMessage("");

    if (!githubUsername.trim() || !accessToken.trim()) {
      setErrorMessage("GitHub username and access token are required");
      return;
    }

    try {
      await saveCredential({
        githubUsername: githubUsername.trim(),
        accessToken: accessToken.trim(),
      }).unwrap();

      setGithubUsername("");
      setAccessToken("");
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Unable to connect GitHub. Please try again."),
      );
    }
  };

  const handleDisconnect = async () => {
    setErrorMessage("");

    try {
      await deleteCredential().unwrap();
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          "Unable to disconnect GitHub. Please try again.",
        ),
      );
    }
  };

  if (isCredentialLoading) {
    return <Text>Loading GitHub connection...</Text>;
  }

  const isConnected = !!credential && !isError;

  return (
    <Box maxW="600px">
      <Heading size="lg" mb={2}>
        Settings
      </Heading>

      <Text color="gray.500" mb={8}>
        Manage your GitHub connection.
      </Text>

      {errorMessage && (
        <Text color="red.500" fontSize="sm" mb={4}>
          {errorMessage}
        </Text>
      )}

      {isConnected ? (
        <Box borderWidth="1px" borderRadius="lg" p={6}>
          <Stack gap={4}>
            <Box>
              <Text fontSize="sm" color="gray.500">
                GitHub Account
              </Text>

              <Text fontSize="lg" fontWeight="medium">
                {credential.githubUsername}
              </Text>
            </Box>

            <Button
              colorPalette="red"
              variant="outline"
              loading={isDeleting}
              onClick={handleDisconnect}
            >
              Disconnect GitHub
            </Button>
          </Stack>
        </Box>
      ) : (
        <Box borderWidth="1px" borderRadius="lg" p={6}>
          <Stack gap={5}>
            <Box>
              <Heading size="md" mb={2}>
                Connect GitHub
              </Heading>

              <Text fontSize="sm" color="gray.500">
                Connect your GitHub account to access repositories and perform
                GitHub operations.
              </Text>
            </Box>

            <Box>
              <Text mb={2}>GitHub Username</Text>

              <Input
                value={githubUsername}
                onChange={(event) => setGithubUsername(event.target.value)}
                placeholder="octocat"
              />
            </Box>

            <Box>
              <Text mb={2}>Personal Access Token</Text>

              <Input
                type="password"
                value={accessToken}
                onChange={(event) => setAccessToken(event.target.value)}
                placeholder="GitHub access token"
              />
            </Box>

            <Button
              colorPalette="blue"
              loading={isSaving}
              onClick={handleConnect}
            >
              Connect GitHub
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default Settings;
