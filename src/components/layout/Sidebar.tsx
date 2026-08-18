import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import {
  FiHome,
  FiGithub,
  FiShield,
  FiClock,
  FiSettings,
} from "react-icons/fi";
import { NavLink } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: FiHome,
  },
  {
    label: "Repositories",
    path: "/repositories",
    icon: FiGithub,
  },
  {
    label: "Security",
    path: "/security",
    icon: FiShield,
  },
  {
    label: "Scan History",
    path: "/scan-history",
    icon: FiClock,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: FiSettings,
  },
];

const Sidebar = () => {
  return (
    <Box w="250px" borderRightWidth="1px" p={5}>
      <Text fontSize="2xl" fontWeight="bold" mb={8}>
        Gitcon
      </Text>

      <VStack align="stretch" gap={2}>
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink key={item.path} to={item.path}>
              {({ isActive }) => (
                <Flex
                  align="center"
                  gap={3}
                  px={4}
                  py={3}
                  borderRadius="md"
                  bg={isActive ? "gray.100" : "transparent"}
                >
                  <Icon />

                  <Text>{item.label}</Text>
                </Flex>
              )}
            </NavLink>
          );
        })}
      </VStack>
    </Box>
  );
};

export default Sidebar;
