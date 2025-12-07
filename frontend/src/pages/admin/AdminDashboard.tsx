import React from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import UserManagement from "../../components/UserManagement";
import { useNavigate } from "react-router-dom";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
          borderRadius: 4,
          p: 4,
          mb: 4,
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            System Administration
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.8 }}>
            Manage users, view system reports, and configure settings.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AssessmentIcon />}
          onClick={() => navigate("/reports")}
          sx={{
            bgcolor: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(10px)",
            "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
          }}
        >
          View Reports
        </Button>
      </Box>

      {/* Quick Stats / Actions */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              height: "100%",
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "primary.lighter",
                    color: "primary.main",
                  }}
                >
                  <PeopleIcon />
                </Box>
                <Typography variant="h6" fontWeight="bold">
                  User Management
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Add, remove, or update user roles and permissions across the
                system.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              height: "100%",
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "success.lighter",
                    color: "success.main",
                  }}
                >
                  <AssessmentIcon />
                </Box>
                <Typography variant="h6" fontWeight="bold">
                  System Health
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Monitor system performance and appointment statistics.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              height: "100%",
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "warning.lighter",
                    color: "warning.main",
                  }}
                >
                  <SettingsIcon />
                </Box>
                <Typography variant="h6" fontWeight="bold">
                  Configuration
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Global system settings and maintenance tools.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Area */}
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        All Users
      </Typography>
      <UserManagement />
    </Container>
  );
};

export default AdminDashboard;
