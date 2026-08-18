import { Flex, Spacer, Text, Button } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout } from "../../features/auth/authSlice";

const Navbar = () => {
  const username = useAppSelector((state) => state.auth.username);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <Flex h="64px" align="center" px={6} borderBottomWidth="1px">
      <Text fontWeight="medium">Gitcon Dashboard</Text>

      <Spacer />

      <Text mr={4}>{username}</Text>

      <Button variant="outline" size="sm" onClick={handleLogout}>
        Logout
      </Button>
    </Flex>
  );
};

export default Navbar;
