import React from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Stack,
  Chip,
} from "@mui/material";
import { Link } from "react-router-dom";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import GroupsIcon from "@mui/icons-material/Groups";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const HomePage: React.FC = () => {
  const features = [
    {
      icon: <CalendarMonthIcon sx={{ fontSize: 40 }} />,
      title: "Easy Appointment Booking",
      description:
        "Schedule appointments with your preferred doctors in just a few clicks. Our intuitive system makes healthcare accessible.",
      color: "#2563eb",
    },
    {
      icon: <HealthAndSafetyIcon sx={{ fontSize: 40 }} />,
      title: "Complete Medical Records",
      description:
        "Access your complete medical history securely. All your health information in one convenient location.",
      color: "#10b981",
    },
    {
      icon: <MedicalServicesIcon sx={{ fontSize: 40 }} />,
      title: "Expert Healthcare Providers",
      description:
        "Connect with certified healthcare professionals across various specialties. Quality care you can trust.",
      color: "#7c3aed",
    },
    {
      icon: <AccessTimeIcon sx={{ fontSize: 40 }} />,
      title: "24/7 Access",
      description:
        "Manage your healthcare anytime, anywhere. View appointments, records, and communicate with your care team.",
      color: "#f59e0b",
    },
  ];

  const stats = [
    { icon: <GroupsIcon />, value: "10,000+", label: "Patients Served" },
    { icon: <LocalHospitalIcon />, value: "50+", label: "Expert Doctors" },
    { icon: <TrendingUpIcon />, value: "98%", label: "Satisfaction Rate" },
    { icon: <VerifiedUserIcon />, value: "24/7", label: "Support Available" },
  ];

  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
          color: "white",
          py: { xs: 8, md: 12 },
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Chip
                label="Modern Healthcare Platform"
                sx={{
                  mb: 3,
                  background: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: 600,
                }}
              />
              <Typography
                variant="h1"
                gutterBottom
                sx={{
                  fontSize: { xs: "2.5rem", md: "3.5rem" },
                  fontWeight: 800,
                  mb: 2,
                }}
              >
                Your Health,{" "}
                <Box component="span" sx={{ color: "#fbbf24" }}>
                  Our Priority
                </Box>
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  fontWeight: 400,
                  lineHeight: 1.6,
                }}
              >
                Experience seamless healthcare management with our advanced
                platform. Book appointments, access medical records, and connect
                with top healthcare professionals.
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Button
                  component={Link}
                  to="/signup"
                  variant="contained"
                  size="large"
                  sx={{
                    background: "white",
                    color: "#2563eb",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    "&:hover": {
                      background: "rgba(255,255,255,0.9)",
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.3s",
                  }}
                >
                  Get Started Free
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: "white",
                    color: "white",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    "&:hover": {
                      borderColor: "white",
                      background: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  Sign In
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: "relative",
                  height: { xs: 300, md: 400 },
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Box
                  sx={{
                    width: { xs: 250, md: 350 },
                    height: { xs: 250, md: 350 },
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(10px)",
                    border: "2px solid rgba(255,255,255,0.2)",
                  }}
                >
                  <LocalHospitalIcon
                    sx={{ fontSize: { xs: 100, md: 150 }, opacity: 0.9 }}
                  />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="lg" sx={{ mt: -6, position: "relative", zIndex: 2 }}>
        <Grid container spacing={3}>
          {stats.map((stat, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Card
                sx={{
                  textAlign: "center",
                  py: 3,
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 12px 24px rgba(0,0,0,0.15)",
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    margin: "0 auto",
                    mb: 2,
                    background:
                      "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                  }}
                >
                  {stat.icon}
                </Avatar>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="primary"
                  gutterBottom
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  fontWeight={500}
                >
                  {stat.label}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Box sx={{ textAlign: "center", mb: 8 }}>
          <Typography variant="h2" gutterBottom fontWeight={700}>
            Why Choose{" "}
            <Box component="span" sx={{ color: "primary.main" }}>
              HealthCare+
            </Box>
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ maxWidth: 700, mx: "auto" }}
          >
            We provide comprehensive healthcare solutions designed to make your
            medical journey seamless, secure, and efficient.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Card
                sx={{
                  height: "100%",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 12px 24px rgba(0,0,0,0.15)",
                  },
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Avatar
                    sx={{
                      width: 70,
                      height: 70,
                      mb: 3,
                      background: `${feature.color}15`,
                      color: feature.color,
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <Typography variant="h5" gutterBottom fontWeight={700}>
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ lineHeight: 1.8 }}
                  >
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #1e40af 0%, #5b21b6 100%)",
          color: "white",
          py: 8,
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h3" gutterBottom fontWeight={700}>
              Ready to Get Started?
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.95 }}>
              Join thousands of patients who trust us with their healthcare
              needs.
            </Typography>
            <Button
              component={Link}
              to="/signup"
              variant="contained"
              size="large"
              sx={{
                background: "white",
                color: "#2563eb",
                px: 5,
                py: 2,
                fontSize: "1.1rem",
                "&:hover": {
                  background: "rgba(255,255,255,0.9)",
                },
              }}
            >
              Create Your Account
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
