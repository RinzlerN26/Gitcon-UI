import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  NativeSelect,
  Progress,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";

import {
  useGetRepositoriesQuery,
  useGetCommitsInfiniteQuery,
  mergeCommitPages,
  useScanForSecretsMutation,
  useGetScanResultQuery,
} from "../features/github/githubApi";
import { getErrorMessage } from "../services/getErrorMessage";

const Security = () => {
  const [selectedRepository, setSelectedRepository] = useState("");
  const [selectedCommit, setSelectedCommit] = useState("");
  const [scanType, setScanType] = useState("SECRETS");

  const [searchParams, setSearchParams] = useSearchParams();
  const scanId = searchParams.get("scan") ?? "";

  const {
    currentData: scan,
    isError: scanLoadError,
    isFetching: isLoadingScan,
  } = useGetScanResultQuery(scanId, {
    skip: !scanId,
    refetchOnMountOrArgChange: true,
  });

  const isRunning = scan?.status === "RUNNING";
  const scanResult = scan?.status === "COMPLETED" ? scan : null;

  useGetScanResultQuery(scanId, { skip: !isRunning, pollingInterval: 2000 });

  const { data: repositories = [], isLoading: repositoriesLoading } =
    useGetRepositoriesQuery();

  const [owner, repo] = selectedRepository.split("/");

  const {
    currentData: commitPages,
    isFetching: commitsFetching,
    isError: commitsError,
    isFetchingNextPage: isLoadingMoreCommits,
    hasNextPage: hasMoreCommits,
    fetchNextPage: fetchMoreCommits,
  } = useGetCommitsInfiniteQuery(
    {
      owner,
      repo,
    },
    {
      skip: !owner || !repo,
    },
  );

  const commits = mergeCommitPages(commitPages?.pages);
  const commitsLoading = commitsFetching && !commitPages;

  const [
    scanForSecrets,
    { isLoading: isStarting, error: startError, reset: clearStartError },
  ] = useScanForSecretsMutation();

  const closeScan = () => {
    clearStartError();
    setSearchParams({}, { replace: true });
  };

  const handleRepositoryChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const value = event.target.value;

    setSelectedRepository(value);
    setSelectedCommit("");
    closeScan();
  };

  const handleCommitChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCommit(event.target.value);
    closeScan();
  };

  const handleScan = async () => {
    if (!owner || !repo || !selectedCommit) {
      return;
    }
    closeScan();

    const { data } = await scanForSecrets({
      owner,
      repository: repo,
      commitHash: selectedCommit,
      scanType,
    });

    if (data) {
      setSearchParams({ scan: data.scanId });
    }
  };

  const isIncomplete =
    !!scanResult &&
    !scanResult.secretsFound &&
    scanResult.skippedFiles.length > 0;

  return (
    <Box>
      <Heading size="lg" mb={2}>
        Security
      </Heading>

      <Text color="gray.500" mb={8}>
        Scan your GitHub repositories for exposed secrets and credentials.
      </Text>

      <Box borderWidth="1px" borderRadius="lg" p={6}>
        <Heading size="md" mb={6}>
          Security Scanner
        </Heading>

        <Stack gap={5}>
          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              Repository
            </Text>

            <NativeSelect.Root disabled={repositoriesLoading}>
              <NativeSelect.Field
                value={selectedRepository}
                onChange={handleRepositoryChange}
              >
                <option value="">
                  {repositoriesLoading
                    ? "Loading repositories..."
                    : "Select a repository"}
                </option>

                {repositories.map((repository) => (
                  <option
                    key={repository.full_name}
                    value={repository.full_name}
                  >
                    {repository.full_name}
                  </option>
                ))}
              </NativeSelect.Field>

              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              Commit
            </Text>

            <NativeSelect.Root disabled={!selectedRepository || commitsLoading}>
              <NativeSelect.Field
                value={selectedCommit}
                onChange={handleCommitChange}
              >
                <option value="">
                  {commitsLoading ? "Loading commits..." : "Select a commit"}
                </option>

                {commits.map((commit) => (
                  <option key={commit.sha} value={commit.sha}>
                    {commit.sha.substring(0, 7)} - {commit.message}
                  </option>
                ))}
              </NativeSelect.Field>

              <NativeSelect.Indicator />
            </NativeSelect.Root>

            {commitsError && (
              <Text color="red.500" fontSize="sm" mt={2}>
                Unable to load commits. Please try again.
              </Text>
            )}

            {hasMoreCommits && (
              <Button
                variant="outline"
                size="sm"
                mt={2}
                loading={isLoadingMoreCommits}
                onClick={() => fetchMoreCommits()}
              >
                Load more commits
              </Button>
            )}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              Scan Type
            </Text>
            <NativeSelect.Root>
              <NativeSelect.Field
                value={scanType}
                onChange={(event) => setScanType(event.target.value)}
              >
                <option value="SECRETS">Secrets Scan</option>
              </NativeSelect.Field>

              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>
          <Button
            width={{ base: "100%", md: "fit-content" }}
            alignSelf={{ base: "stretch", md: "flex-start" }}
            disabled={!selectedRepository || !selectedCommit}
            loading={isStarting || isLoadingScan || isRunning}
            onClick={handleScan}
          >
            Run Security Scan
          </Button>

          {startError && (
            <Text color="red.500" fontSize="sm">
              {getErrorMessage(
                startError,
                "Unable to start the security scan. Please try again.",
              )}
            </Text>
          )}
        </Stack>
      </Box>
      {scanLoadError && !scan && (
        <Text color="red.500" mt={6}>
          Unable to load this scan. Please try again.
        </Text>
      )}
      {scan && isRunning && (
        <Box borderWidth="1px" borderRadius="lg" p={6} mt={6}>
          <Heading size="md" mb={2}>
            Scan Running
          </Heading>

          <Text fontSize="sm" color="gray.500" mb={4}>
            {scan.owner}/{scan.repository} · {scan.commitHash.substring(0, 7)}
          </Text>

          <Progress.Root
            aria-label="Scan progress"
            value={
              scan.totalFiles
                ? (scan.scannedFiles / scan.totalFiles) * 100
                : null
            }
          >
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>

          <Text fontSize="sm" mt={3}>
            {scan.totalFiles
              ? `${scan.scannedFiles} of ${scan.totalFiles} files scanned`
              : "Starting scan..."}
          </Text>
        </Box>
      )}
      {scan?.status === "FAILED" && (
        <Box
          borderWidth="1px"
          borderColor="red.300"
          borderRadius="lg"
          p={6}
          mt={6}
        >
          <Heading size="md" mb={2}>
            Scan Failed
          </Heading>

          <Text fontSize="sm" color="gray.500" mb={4}>
            {scan.owner}/{scan.repository} · {scan.commitHash.substring(0, 7)}
          </Text>

          <Text color="red.500">
            {scan.errorMessage ?? "The scan could not be completed."}
          </Text>
        </Box>
      )}
      {scanResult && (
        <Box borderWidth="1px" borderRadius="lg" p={6} mt={6}>
          <Flex
            justify="space-between"
            align={{ base: "flex-start", md: "center" }}
            direction={{ base: "column", md: "row" }}
            gap={3}
            mb={6}
          >
            <Box>
              <Heading size="md">Scan Result</Heading>

              <Text fontSize="sm" color="gray.500" mt={1}>
                {scanResult.owner}/{scanResult.repository} ·{" "}
                {scanResult.commitHash.substring(0, 7)}
              </Text>
            </Box>

            <Badge
              colorPalette={
                scanResult.secretsFound
                  ? "red"
                  : isIncomplete
                    ? "orange"
                    : "green"
              }
              fontSize="sm"
            >
              {scanResult.secretsFound
                ? "Secrets Found"
                : isIncomplete
                  ? "Scan Incomplete"
                  : "No Secrets Found"}
            </Badge>
          </Flex>

          <SimpleGrid columns={{ base: 1, md: 4 }} gap={5} mb={6}>
            <Box>
              <Text fontSize="sm" color="gray.500">
                Risk Level
              </Text>

              <Badge
                mt={1}
                colorPalette={
                  scanResult.riskLevel === "LOW"
                    ? "green"
                    : scanResult.riskLevel === "MEDIUM"
                      ? "yellow"
                      : scanResult.riskLevel === "UNKNOWN"
                        ? "orange"
                        : scanResult.riskLevel === null
                          ? "gray"
                          : "red"
                }
              >
                {scanResult.riskLevel ?? "Not recorded"}
              </Badge>
            </Box>

            <Box>
              <Text fontSize="sm" color="gray.500">
                Author
              </Text>

              <Text fontWeight="medium">{scanResult.author || "Unknown"}</Text>
            </Box>

            <Box>
              <Text fontSize="sm" color="gray.500">
                Scan ID
              </Text>

              <Text fontSize="sm" wordBreak="break-all">
                {scanResult.scanId}
              </Text>
            </Box>

            <Box>
              <Text fontSize="sm" color="gray.500">
                Timestamp
              </Text>

              <Text fontSize="sm">
                {scanResult.completedAt
                  ? new Date(scanResult.completedAt).toLocaleString()
                  : "—"}
              </Text>
            </Box>
          </SimpleGrid>
          {scanResult.skippedFiles.length > 0 && (
            <Box
              borderWidth="1px"
              borderColor="orange.300"
              borderRadius="md"
              p={5}
              mb={4}
            >
              <Text color="orange.600" fontWeight="medium" mb={2}>
                Not scanned ({scanResult.skippedFiles.length}) - review manually
              </Text>

              {scanResult.skippedFiles.map((file) => (
                <Text key={file.fileName} fontSize="sm" wordBreak="break-all">
                  {file.fileName}: {file.reason}
                </Text>
              ))}
            </Box>
          )}
          {!scanResult.secretsFound || scanResult.findings.length === 0 ? (
            <Box borderWidth="1px" borderRadius="md" p={5}>
              <Text
                color={isIncomplete ? "orange.600" : "green.600"}
                fontWeight="medium"
              >
                {isIncomplete
                  ? "No secrets found in the scanned files, but some files were not scanned."
                  : "No secrets were detected in this commit."}
              </Text>
            </Box>
          ) : (
            <Stack gap={4}>
              <Heading size="sm">
                Findings ({scanResult.findings.length})
              </Heading>

              {scanResult.findings.map((finding, index) => (
                <Box
                  key={`${finding.fileName}-${finding.lineNumber}-${index}`}
                  borderWidth="1px"
                  borderRadius="md"
                  p={5}
                >
                  <Flex justify="space-between" align="flex-start" gap={4}>
                    <Box>
                      <Text fontWeight="semibold">{finding.secretType}</Text>

                      <Text fontSize="sm" color="gray.500" mt={1}>
                        {finding.fileName} ·{" "}
                        {finding.lineNumber
                          ? `Line ${finding.lineNumber}`
                          : "Line unknown"}
                      </Text>
                    </Box>

                    <Badge colorPalette="red">{finding.severity}</Badge>
                  </Flex>

                  <Text mt={4} fontSize="sm">
                    {finding.description}
                  </Text>

                  {finding.lineContext && (
                    <Box
                      mt={4}
                      p={3}
                      borderRadius="md"
                      bg="gray.50"
                      overflowX="auto"
                    >
                      <Text fontFamily="mono" fontSize="sm" whiteSpace="pre">
                        {finding.lineContext}
                      </Text>
                    </Box>
                  )}

                  <Text mt={3} fontSize="sm" color="gray.500">
                    Confidence: {finding.confidence}
                  </Text>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
};

export default Security;
