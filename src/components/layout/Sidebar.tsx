import { Box, Flex, SimpleGrid, Text } from "@chakra-ui/react";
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
    <Box
      w={{ base: "100%", md: "250px" }}
      flexShrink={0}
      borderRightWidth={{ base: "0", md: "1px" }}
      borderBottomWidth={{ base: "1px", md: "0" }}
      p={{ base: 3, md: 5 }}
    >
      <Text fontSize="2xl" fontWeight="bold" mb={{ base: 2, md: 8 }}>
        Gitcon
      </Text>

      <SimpleGrid columns={{ base: 5, md: 1 }} gap={{ base: 1, md: 2 }}>
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink key={item.path} to={item.path}>
              {({ isActive }) => (
                <Flex
                  direction={{ base: "column", md: "row" }}
                  align="center"
                  gap={{ base: 1, md: 3 }}
                  px={{ base: 0, md: 4 }}
                  py={{ base: 2, md: 3 }}
                  borderRadius="md"
                  bg={isActive ? "gray.100" : "transparent"}
                >
                  <Icon />

                  <Text
                    fontSize={{ base: "2xs", md: "inherit" }}
                    whiteSpace="nowrap"
                  >
                    {item.label}
                  </Text>
                </Flex>
              )}
            </NavLink>
          );
        })}
      </SimpleGrid>
    </Box>
  );
};

export default Sidebar;
