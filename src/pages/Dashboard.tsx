import {
  Heading,
  SimpleGrid,
  Stat,
  Box,
  Text,
  Spinner,
} from "@chakra-ui/react";
import {
  useGetRepositoriesQuery,
  useGetScanCountQuery,
} from "../features/github/githubApi";

const Dashboard = () => {
  const {
    data: repositories,
    isLoading: isReposLoading,
    isError: isReposError,
  } = useGetRepositoriesQuery();
  const {
    data: scans,
    isLoading: isScansLoading,
    isError: isScansError,
  } = useGetScanCountQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const repositoryCount = repositories?.length ?? 0;
  const scanCount = scans?.count ?? 0;

  return (
    <>
      <Heading size="lg" mb={6}>
        Dashboard
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Stat.Root>
            <Stat.Label>Repositories</Stat.Label>

            <Stat.ValueText>
              {isReposLoading ? (
                <Spinner size="sm" />
              ) : isReposError ? (
                "—"
              ) : (
                repositoryCount
              )}
            </Stat.ValueText>
          </Stat.Root>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Stat.Root>
            <Stat.Label>Security Scans</Stat.Label>

            <Stat.ValueText>
              {isScansLoading ? (
                <Spinner size="sm" />
              ) : isScansError ? (
                "—"
              ) : (
                scanCount
              )}
            </Stat.ValueText>
          </Stat.Root>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Stat.Root>
            <Stat.Label>Issues</Stat.Label>

            <Stat.ValueText>0</Stat.ValueText>
          </Stat.Root>
        </Box>
      </SimpleGrid>

      <Box mt={8}>
        <Text color="gray.500">
          Welcome to Gitcon. Connect your GitHub account to get started.
        </Text>
      </Box>
    </>
  );
};

export default Dashboard;
