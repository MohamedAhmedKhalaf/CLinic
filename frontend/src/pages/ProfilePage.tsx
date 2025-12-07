import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  Avatar,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const ProfilePage: React.FC = () => {
  const { userId, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Profile Data
  const [profileId, setProfileId] = useState<number | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [birthDate, setBirthDate] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;

      try {
        setLoading(true);
        // Fetch User Data (for email)
        const userRes = await api.get(`/users/${userId}`);
        setEmail(userRes.data.email);

        if (role === "Doctor") {
          const docRes = await api.get("/doctors");
          const doctor = docRes.data.find((d: any) => d.userId === userId);
          if (doctor) {
            setProfileId(doctor.id);
            setFirstName(doctor.firstName);
            setLastName(doctor.lastName);
            setSpecialty(doctor.specialty);
          }
        } else if (role === "Patient") {
          const patRes = await api.get("/patients");
          const patient = patRes.data.find((p: any) => p.userId === userId);
          if (patient) {
            setProfileId(patient.id);
            setFirstName(patient.firstName);
            setLastName(patient.lastName);
            setBirthDate(
              patient.birthDate ? patient.birthDate.split("T")[0] : ""
            );
          }
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, role]);

  const handleSave = async () => {
    if (!profileId || !userId) return;
    setError("");
    setSuccess("");

    try {
      if (role === "Doctor") {
        await api.put(`/doctors/${profileId}`, {
          id: profileId,
          userId: userId,
          firstName,
          lastName,
          specialty,
        });
      } else if (role === "Patient") {
        await api.put(`/patients/${profileId}`, {
          id: profileId,
          userId: userId,
          firstName,
          lastName,
          birthDate: new Date(birthDate).toISOString(),
        });
      }
      setSuccess("Profile updated successfully!");
    } catch (err) {
      console.error("Failed to update profile:", err);
      setError("Failed to update profile.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4, mt: 4, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              mr: 3,
              bgcolor: role === "Doctor" ? "primary.main" : "secondary.main",
              fontSize: "2rem",
            }}
          >
            {firstName.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h4">My Profile</Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {role} Account
            </Typography>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Email"
              value={email}
              disabled
              helperText="Email cannot be changed"
            />
          </Grid>

          {role === "Doctor" && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              />
            </Grid>
          )}

          {role === "Patient" && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Birth Date"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          )}

          <Grid item xs={12}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSave}
              sx={{ mt: 2 }}
            >
              Save Changes
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default ProfilePage;
