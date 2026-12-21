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
  Spinner,
  Dialog,
  Field,
  Input,
  Textarea,
  SimpleGrid,
} from "@chakra-ui/react";
import { FiArrowLeft, FiExternalLink, FiPlus } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import {
  useGetIssuesQuery,
  useCreateIssueMutation,
  useGetCommitsInfiniteQuery,
  mergeCommitPages,
} from "../features/github/githubApi";
import { getErrorMessage } from "../services/getErrorMessage";
import { useState } from "react";

const RepositoryDetails = () => {
  const navigate = useNavigate();

  const { owner, repo } = useParams<{
    owner: string;
    repo: string;
  }>();

  const {
    data: issuePage,
    isLoading: issuesLoading,
    isError: issuesError,
    refetch: refetchIssues,
  } = useGetIssuesQuery(
    {
      owner: owner!,
      repo: repo!,
    },
    {
      skip: !owner || !repo,
    },
  );

  const {
    data: commitPages,
    isLoading: commitsLoading,
    isError: commitsError,
    isFetchingNextPage: isLoadingMoreCommits,
    hasNextPage: hasMoreCommits,
    fetchNextPage: fetchMoreCommits,
  } = useGetCommitsInfiniteQuery(
    {
      owner: owner!,
      repo: repo!,
    },
    {
      skip: !owner || !repo,
    },
  );

  const issues = issuePage?.items ?? [];
  const commits = mergeCommitPages(commitPages?.pages);

  const [issueTitle, setIssueTitle] = useState("");
  const [issueBody, setIssueBody] = useState("");
  const [isCreateIssueOpen, setIsCreateIssueOpen] = useState(false);

  const [
    createIssue,
    {
      isLoading: isCreatingIssue,
      error: createIssueError,
      reset: resetCreateIssue,
    },
  ] = useCreateIssueMutation();

  const handleCreateIssue = async () => {
    if (!owner || !repo || !issueTitle.trim()) {
      return;
    }

    try {
      await createIssue({
        owner,
        repo,
        title: issueTitle.trim(),
        body: issueBody.trim(),
      }).unwrap();
      setIsCreateIssueOpen(false);
      setIssueTitle("");
      setIssueBody("");
      for (let attempt = 0; attempt < 3; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const result = await refetchIssues();

        const newIssueExists = result.data?.items.some(
          (issue) => issue.title === issueTitle.trim(),
        );

        if (newIssueExists) {
          break;
        }
      }
    } catch {
      // The dialog shows createIssueError.
    }
  };

  const closeCreateIssue = () => {
    setIsCreateIssueOpen(false);
    resetCreateIssue();
  };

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
        <Tabs.Content value="overview">
          <Box mt={6}>
            <Heading size="md" mb={5}>
              Repository Overview
            </Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={5} mb={8}>
              <Box borderWidth="1px" borderRadius="lg" p={6}>
                <Text fontSize="sm" color="gray.500" mb={2}>
                  Open Issues
                </Text>

                <Heading size="2xl">
                  {issues.length}
                  {issuePage?.hasMore && "+"}
                </Heading>
              </Box>

              <Box borderWidth="1px" borderRadius="lg" p={6}>
                <Text fontSize="sm" color="gray.500" mb={2}>
                  Commits
                </Text>

                <Heading size="2xl">
                  {commits.length}
                  {hasMoreCommits && "+"}
                </Heading>
              </Box>
            </SimpleGrid>
            <Box borderWidth="1px" borderRadius="lg" p={6} mb={8}>
              <Heading size="md" mb={5}>
                Repository Information
              </Heading>

              <Stack gap={4}>
                <Flex justify="space-between">
                  <Text color="gray.500">Repository</Text>

                  <Text fontWeight="medium">
                    {owner}/{repo}
                  </Text>
                </Flex>
                <Flex justify="space-between">
                  <Text color="gray.500">GitHub</Text>

                  <Link
                    href={`https://github.com/${owner}/${repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Repository
                  </Link>
                </Flex>
              </Stack>
            </Box>

            {/* Quick actions */}
            <Box borderWidth="1px" borderRadius="lg" p={6}>
              <Heading size="md" mb={4}>
                Quick Actions
              </Heading>

              <Button onClick={() => setIsCreateIssueOpen(true)}>
                <FiPlus />
                Create Issue
              </Button>
            </Box>
          </Box>
        </Tabs.Content>
        <Tabs.Content value="issues">
          <Box mt={6}>
            <Flex justify="space-between" align="center" mb={4}>
              <Heading size="md">Issues</Heading>

              <Button onClick={() => setIsCreateIssueOpen(true)}>
                <FiPlus />
                Create Issue
              </Button>
            </Flex>

            {issuesLoading && (
              <Flex justify="center" align="center" py={10}>
                <Spinner />
              </Flex>
            )}

            {issuesError && (
              <Box borderWidth="1px" borderRadius="lg" p={6}>
                <Text color="red.500">Unable to load repository issues.</Text>
              </Box>
            )}

            {!issuesLoading && !issuesError && issues.length === 0 && (
              <Box borderWidth="1px" borderRadius="lg" p={8} textAlign="center">
                <Heading size="sm" mb={2}>
                  No issues found
                </Heading>

                <Text color="gray.500">
                  This repository currently has no issues.
                </Text>
              </Box>
            )}

            {!issuesLoading && !issuesError && issues.length > 0 && (
              <Stack gap={3}>
                {issues.map((issue) => (
                  <Box key={issue.id} borderWidth="1px" borderRadius="lg" p={5}>
                    <Flex justify="space-between" align="start" gap={4}>
                      <Box>
                        <Link
                          href={issue.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          fontWeight="semibold"
                          fontSize="md"
                        >
                          {issue.title}
                        </Link>

                        <Text fontSize="sm" color="gray.500" mt={1}>
                          #{issue.id}
                        </Text>

                        {issue.body && (
                          <Text mt={3} fontSize="sm" color="gray.600">
                            {issue.body}
                          </Text>
                        )}
                      </Box>

                      <Badge
                        colorPalette={issue.state === "open" ? "green" : "gray"}
                      >
                        {issue.state}
                      </Badge>
                    </Flex>
                  </Box>
                ))}

                {issuePage?.hasMore && (
                  <Text color="gray.500" fontSize="sm" textAlign="center">
                    This repository has more issues. View them on GitHub.
                  </Text>
                )}
              </Stack>
            )}
          </Box>
        </Tabs.Content>
        <Tabs.Content value="commits">
          <Box mt={6}>
            <Heading size="md" mb={4}>
              Commits
            </Heading>

            {commitsLoading && (
              <Flex justify="center" align="center" py={10}>
                <Spinner />
              </Flex>
            )}

            {commitsError && commits.length === 0 && (
              <Box borderWidth="1px" borderRadius="lg" p={6}>
                <Text color="red.500">Unable to load repository commits.</Text>
              </Box>
            )}

            {!commitsLoading && !commitsError && commits.length === 0 && (
              <Box borderWidth="1px" borderRadius="lg" p={8} textAlign="center">
                <Heading size="sm" mb={2}>
                  No commits found
                </Heading>

                <Text color="gray.500">
                  This repository currently has no commits.
                </Text>
              </Box>
            )}

            {commits.length > 0 && (
              <Stack gap={3}>
                {commits.map((commit) => (
                  <Box
                    key={commit.sha}
                    borderWidth="1px"
                    borderRadius="lg"
                    p={5}
                  >
                    <Flex justify="space-between" align="start" gap={4}>
                      <Box minW={0}>
                        <Text fontWeight="semibold" fontSize="md" mb={2}>
                          {commit.message}
                        </Text>

                        <Flex
                          gap={3}
                          flexWrap="wrap"
                          fontSize="sm"
                          color="gray.500"
                        >
                          <Text>{commit.sha.substring(0, 7)}</Text>

                          <Text>•</Text>

                          <Text>{commit.authorName}</Text>
                        </Flex>
                      </Box>

                      <Link
                        href={commit.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        flexShrink={0}
                      >
                        <Button variant="outline" size="sm">
                          <FiExternalLink />
                          GitHub
                        </Button>
                      </Link>
                    </Flex>
                  </Box>
                ))}

                {commitsError && (
                  <Text color="red.500" fontSize="sm">
                    Unable to load more commits. Please try again.
                  </Text>
                )}

                {hasMoreCommits && (
                  <Button
                    variant="outline"
                    alignSelf="center"
                    loading={isLoadingMoreCommits}
                    onClick={() => fetchMoreCommits()}
                  >
                    Load more commits
                  </Button>
                )}
              </Stack>
            )}
          </Box>
        </Tabs.Content>
      </Tabs.Root>
      <Dialog.Root open={isCreateIssueOpen} onOpenChange={closeCreateIssue}>
        <Dialog.Backdrop />

        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Create Issue</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap={5}>
                <Field.Root required>
                  <Field.Label>Title</Field.Label>

                  <Input
                    value={issueTitle}
                    onChange={(event) => setIssueTitle(event.target.value)}
                    placeholder="Issue title"
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Description</Field.Label>

                  <Textarea
                    value={issueBody}
                    onChange={(event) => setIssueBody(event.target.value)}
                    placeholder="Describe the issue..."
                    rows={6}
                  />
                </Field.Root>

                {createIssueError && (
                  <Text color="red.500" fontSize="sm">
                    {getErrorMessage(
                      createIssueError,
                      "Unable to create the issue. Please try again.",
                    )}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" onClick={closeCreateIssue}>
                Cancel
              </Button>

              <Button
                loading={isCreatingIssue}
                disabled={!issueTitle.trim()}
                onClick={handleCreateIssue}
              >
                Create Issue
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </Box>
  );
};

export default RepositoryDetails;
