import {
  Heading,
  SimpleGrid,
  Stat,
  Box,
  Text,
  Spinner,
  Button,
  Flex,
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
    refetch: refetchRepositories,
  } = useGetRepositoriesQuery();

  const {
    data: scans,
    isLoading: isScansLoading,
    isError: isScansError,
    refetch: refetchScanCount,
  } = useGetScanCountQuery();

  const repositoryCount = repositories?.length ?? 0;
  const scanCount = scans?.count ?? 0;
  const handleRefresh = async () => {
    await Promise.all([refetchRepositories(), refetchScanCount()]);
  };

  return (
    <>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Dashboard</Heading>

        <Button
          onClick={handleRefresh}
          loading={isReposLoading || isScansLoading}
        >
          Refresh
        </Button>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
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
