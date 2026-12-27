import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import {
  SCAN_TYPE_NAMES,
  useGetScanHistoryQuery,
} from "../features/github/githubApi";

const ScanHistory = () => {
  const {
    data: scans = [],
    isLoading,
    isError,
  } = useGetScanHistoryQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const hasRunningScan = scans.some((scan) => scan.status === "RUNNING");

  useGetScanHistoryQuery(undefined, {
    skip: !hasRunningScan,
    pollingInterval: 5000,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "green";
      case "RUNNING":
        return "blue";
      case "FAILED":
        return "red";
      default:
        return "gray";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  return (
    <Box>
      <Heading size="lg" mb={2}>
        Scan History
      </Heading>

      <Text color="gray.500" mb={8}>
        View your previous security scans and their results.
      </Text>

      {isLoading && (
        <Flex justify="center" align="center" py={12}>
          <Spinner />
        </Flex>
      )}

      {isError && (
        <Box borderWidth="1px" borderRadius="lg" p={6}>
          <Text color="red.500">
            Unable to load scan history. Please try again.
          </Text>
        </Box>
      )}

      {!isLoading && !isError && scans.length === 0 && (
        <Box borderWidth="1px" borderRadius="lg" p={10} textAlign="center">
          <Heading size="sm" mb={2}>
            No scans found
          </Heading>

          <Text color="gray.500">
            Your security scans will appear here after you run a scan.
          </Text>
        </Box>
      )}
      {!isLoading && !isError && scans.length > 0 && (
        <Stack gap={3}>
          {scans.map((scan) => (
            <Box key={scan.scanId} borderWidth="1px" borderRadius="lg" p={5}>
              <Flex
                justify="space-between"
                align={{ base: "flex-start", md: "center" }}
                direction={{ base: "column", md: "row" }}
                gap={4}
              >
                <Box>
                  <Flex align="center" gap={3} flexWrap="wrap">
                    <Heading size="sm">
                      {scan.owner}/{scan.repository}
                    </Heading>

                    <Badge colorPalette={getStatusColor(scan.status)}>
                      {scan.status}
                    </Badge>

                    {scan.skippedFiles.length > 0 && (
                      <Badge colorPalette="orange">INCOMPLETE</Badge>
                    )}
                  </Flex>

                  <Text fontSize="sm" color="gray.500" mt={2}>
                    Commit: {scan.commitHash.substring(0, 7)}
                  </Text>

                  <Text fontSize="sm" color="gray.500" mt={1}>
                    Scan Type: {SCAN_TYPE_NAMES[scan.scanType] ?? scan.scanType}
                  </Text>
                </Box>

                <Box textAlign={{ base: "left", md: "right" }}>
                  <Text fontSize="sm" color="gray.500">
                    Findings
                  </Text>

                  <Text fontSize="lg" fontWeight="semibold">
                    {scan.status === "COMPLETED" ? scan.totalFindings : "—"}
                  </Text>

                  <Text fontSize="sm" color="gray.500" mt={1}>
                    {formatDate(scan.createdAt)}
                  </Text>

                  <Button asChild size="sm" variant="outline" mt={3}>
                    <Link to={`/security?scan=${scan.scanId}`}>
                      View result
                    </Link>
                  </Button>
                </Box>
              </Flex>

              {scan.skippedFiles.length > 0 && (
                <Box as="details" mt={4} fontSize="sm" textAlign="left">
                  <Box as="summary" color="orange.600" cursor="pointer">
                    Not scanned ({scan.skippedFiles.length}) - review manually
                  </Box>

                  {scan.skippedFiles.map((file, index) => (
                    <Text
                      key={`${file.fileName}-${index}`}
                      mt={2}
                      wordBreak="break-word"
                    >
                      {file.fileName}: {file.reason}
                    </Text>
                  ))}
                </Box>
              )}
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default ScanHistory;
