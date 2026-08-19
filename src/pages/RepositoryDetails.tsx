import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Link,
  Stack,
  Tabs,
  Text,
} from "@chakra-ui/react";
import { FiArrowLeft, FiExternalLink } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";

const RepositoryDetails = () => {
  const navigate = useNavigate();

  const { owner, repo } = useParams<{
    owner: string;
    repo: string;
  }>();

  if (!owner || !repo) {
    return (
      <Box>
        <Heading size="lg">Repository not found</Heading>

        <Button mt={4} onClick={() => navigate("/repositories")}>
          Back to repositories
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        variant="ghost"
        size="sm"
        mb={6}
        onClick={() => navigate("/repositories")}
      >
        <FiArrowLeft />
        Back to repositories
      </Button>

      <Flex
        justify="space-between"
        align={{ base: "flex-start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={4}
        mb={8}
      >
        <Stack gap={1}>
          <Flex align="center" gap={3} flexWrap="wrap">
            <Heading size="lg">{repo}</Heading>

            <Badge colorPalette="green">GitHub Repository</Badge>
          </Flex>

          <Text color="gray.500">
            {owner}/{repo}
          </Text>
        </Stack>

        <Link
          href={`https://github.com/${owner}/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
          textDecoration="none"
        >
          <Button variant="outline">
            <FiExternalLink />
            View on GitHub
          </Button>
        </Link>
      </Flex>

      <Tabs.Root defaultValue="overview">
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>

          <Tabs.Trigger value="issues">Issues</Tabs.Trigger>

          <Tabs.Trigger value="commits">Commits</Tabs.Trigger>
        </Tabs.List>

        {/* Overview */}
        <Tabs.Content value="overview">
          <Box mt={6} borderWidth="1px" borderRadius="lg" p={6}>
            <Heading size="md" mb={2}>
              Repository Overview
            </Heading>

            <Text color="gray.500">
              Repository information and Gitcon features will appear here.
            </Text>
          </Box>
        </Tabs.Content>

        {/* Issues */}
        <Tabs.Content value="issues">
          <Box mt={6} borderWidth="1px" borderRadius="lg" p={6}>
            <Heading size="md" mb={2}>
              Issues
            </Heading>

            <Text color="gray.500">Repository issues will appear here.</Text>
          </Box>
        </Tabs.Content>

        {/* Commits */}
        <Tabs.Content value="commits">
          <Box mt={6} borderWidth="1px" borderRadius="lg" p={6}>
            <Heading size="md" mb={2}>
              Commits
            </Heading>

            <Text color="gray.500">Repository commits will appear here.</Text>
          </Box>
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
};

export default RepositoryDetails;
