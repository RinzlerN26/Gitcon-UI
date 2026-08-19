import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Card,
  Badge,
  Spinner,
  Center,
  Stack,
  Button,
} from "@chakra-ui/react";
import { useGetRepositoriesQuery } from "../features/github/githubApi";
import { useNavigate } from "react-router-dom";

const Repositories = () => {
  const { data: repositories, isLoading, isError } = useGetRepositoriesQuery();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Center minH="300px">
        <Spinner size="xl" />
      </Center>
    );
  }

  if (isError) {
    return (
      <Box>
        <Heading size="lg">Repositories</Heading>

        <Text mt={4} color="red.500">
          Failed to load repositories. Please try again.
        </Text>
      </Box>
    );
  }

  if (!repositories || repositories.length === 0) {
    return (
      <Box>
        <Heading size="lg">Repositories</Heading>

        <Text mt={4} color="gray.500">
          No repositories found.
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      <Stack gap={1} mb={6}>
        <Heading size="lg">Repositories</Heading>

        <Text color="gray.500">
          Repositories available through your GitHub account
        </Text>
      </Stack>

      <SimpleGrid
        columns={{
          base: 1,
          md: 2,
          lg: 3,
        }}
        gap={5}
      >
        {repositories.map((repository) => {
          const [owner, repo] = repository.full_name.split("/");
          return (
            <Card.Root key={repository.full_name}>
              <Card.Body>
                <Stack gap={3}>
                  <Box>
                    <Heading size="md">{repository.name}</Heading>

                    <Text fontSize="sm" color="gray.500">
                      {repository.full_name}
                    </Text>
                  </Box>
                  <Badge
                    width="fit-content"
                    colorPalette={repository.private ? "orange" : "green"}
                  >
                    {repository.private ? "Private" : "Public"}
                  </Badge>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/repositories/${owner}/${repo}`)}
                  >
                    View Details
                  </Button>
                </Stack>
              </Card.Body>
            </Card.Root>
          );
        })}
      </SimpleGrid>
    </Box>
  );
};

export default Repositories;
