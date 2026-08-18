import { Heading, SimpleGrid, Stat, Box, Text } from "@chakra-ui/react";

const Dashboard = () => {
  return (
    <>
      <Heading size="lg" mb={6}>
        Dashboard
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Stat.Root>
            <Stat.Label>Repositories</Stat.Label>

            <Stat.ValueText>0</Stat.ValueText>
          </Stat.Root>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Stat.Root>
            <Stat.Label>Security Scans</Stat.Label>

            <Stat.ValueText>0</Stat.ValueText>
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
