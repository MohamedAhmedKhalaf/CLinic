import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  useScrollTrigger,
} from "@mui/material";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

const Navbar: React.FC = () => {
  const { token, logout, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const textColor = trigger ? "#1e293b" : "white";
  const iconColor = trigger ? "#2563eb" : "white";

  const isActive = (path: string) => location.pathname === path;

  const getButtonStyle = (path: string) => {
    const active = isActive(path);
    const activeBg = trigger
      ? "rgba(37, 99, 235, 0.15)"
      : "rgba(255, 255, 255, 0.2)";

    return {
      color: textColor,
      backgroundColor: active ? activeBg : "transparent",
      fontWeight: active ? 700 : 500,
      "&:hover": {
        backgroundColor: active ? activeBg : "transparent",
        opacity: active ? 1 : 0.7,
      },
    };
  };

  return (
    <AppBar
      position="sticky"
      elevation={trigger ? 4 : 0}
      sx={{
        background: trigger
          ? "rgba(255, 255, 255, 0.95)"
          : "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
        backdropFilter: trigger ? "blur(10px)" : "none",
        transition: "all 0.3s ease-in-out",
        borderBottom: trigger ? "1px solid rgba(0, 0, 0, 0.1)" : "none",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ justifyContent: "space-between", py: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              component={Link}
              to="/"
              sx={{
                background: trigger
                  ? "rgba(37, 99, 235, 0.1)"
                  : "rgba(255, 255, 255, 0.2)",
                "&:hover": {
                  background: trigger
                    ? "rgba(37, 99, 235, 0.2)"
                    : "rgba(255, 255, 255, 0.3)",
                },
              }}
            >
              <LocalHospitalIcon sx={{ color: iconColor, fontSize: 28 }} />
            </IconButton>
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{
                textDecoration: "none",
                color: textColor,
                fontWeight: 700,
                fontSize: "1.5rem",
                letterSpacing: "-0.02em",
                "&:hover": {
                  color: textColor,
                  opacity: 0.8,
                },
              }}
            >
              HealthCare+
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            {token ? (
              <>
                <Button
                  color="inherit"
                  component={Link}
                  to="/dashboard"
                  startIcon={<DashboardIcon />}
                  sx={getButtonStyle("/dashboard")}
                >
                  Dashboard
                </Button>
                {role === "Doctor" && (
                  <Button
                    color="inherit"
                    component={Link}
                    to="/admin"
                    startIcon={<AdminPanelSettingsIcon />}
                    sx={getButtonStyle("/admin")}
                  >
                    Admin
                  </Button>
                )}
                <Button
                  color="inherit"
                  component={Link}
                  to="/reports"
                  startIcon={<AssessmentIcon />}
                  sx={getButtonStyle("/reports")}
                >
                  Reports
                </Button>
                <Button
                  color="inherit"
                  component={Link}
                  to="/profile"
                  sx={getButtonStyle("/profile")}
                >
                  Profile
                </Button>
                <Button
                  color="inherit"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{
                    color: textColor,
                    "&:hover": {
                      background: "transparent",
                      opacity: 0.7,
                    },
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  color="inherit"
                  component={Link}
                  to="/login"
                  startIcon={<LoginIcon />}
                  sx={getButtonStyle("/login")}
                >
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/signup"
                  startIcon={<PersonAddIcon />}
                  sx={{
                    background: trigger ? "#2563eb" : "white",
                    color: trigger ? "white" : "#2563eb",
                    "&:hover": {
                      background: trigger
                        ? "#1d4ed8"
                        : "rgba(255, 255, 255, 0.9)",
                    },
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
