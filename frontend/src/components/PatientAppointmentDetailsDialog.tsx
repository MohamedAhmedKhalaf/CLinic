import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  CircularProgress,
  Alert,
  Chip,
  Avatar,
  Grid,
} from "@mui/material";
import api from "../services/api";
import PersonIcon from "@mui/icons-material/Person";
import EventIcon from "@mui/icons-material/Event";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";

import { useAuth } from "../context/AuthContext";

interface PatientAppointmentDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  appointment: any;
  onUpdate: () => void;
  onShowNotification?: (message: string) => void;
}

const PatientAppointmentDetailsDialog: React.FC<
  PatientAppointmentDetailsDialogProps
> = ({ open, onClose, appointment, onUpdate, onShowNotification }) => {
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [canceling, setCanceling] = useState(false);
  const { email } = useAuth();

  useEffect(() => {
    const fetchDoctor = async () => {
      if (!appointment || !appointment.doctorId) return;

      setLoading(true);
      setError("");
      try {
        const response = await api.get(`/doctors/${appointment.doctorId}`);
        setDoctor(response.data);
      } catch (err) {
        console.error("Failed to fetch doctor details:", err);
        setError("Failed to load doctor details.");
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchDoctor();
    }
  }, [open, appointment]);

  const handleCancelAppointment = async () => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    setCanceling(true);
    try {
      // Fetch the latest version of the appointment to ensure we have all fields
      const apptRes = await api.get(`/appointments/${appointment.id}`);
      const currentAppt = apptRes.data;

      // Create a clean payload to avoid 500 errors with nested objects
      const cancelPayload = {
        id: currentAppt.id,
        patientId: currentAppt.patientId,
        doctorId: currentAppt.doctorId,
        start: currentAppt.start,
        end: currentAppt.end,
        status: "Canceled",
      };

      await api.put(`/appointments/${appointment.id}`, cancelPayload);

      if (onShowNotification && email) {
        onShowNotification(
          `Appointment canceled. A confirmation email has been sent to ${email}`
        );
      } else if (onShowNotification) {
        onShowNotification("Appointment canceled.");
      }

      onUpdate();
      onClose();
    } catch (err) {
      console.error("Failed to cancel appointment:", err);
      setError("Failed to cancel appointment.");
    } finally {
      setCanceling(false);
    }
  };

  if (!appointment) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: "primary.main", color: "white", mb: 2 }}>
        Appointment Details
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            {/* Status Chip */}
            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
              <Chip
                label={appointment.status}
                color={
                  appointment.status === "Booked"
                    ? "success"
                    : appointment.status === "Canceled"
                    ? "error"
                    : "warning"
                }
                variant="outlined"
              />
            </Box>

            {/* Doctor Details */}
            {doctor && (
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <PersonIcon color="primary" /> Doctor Information
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item>
                      <Avatar
                        sx={{ width: 60, height: 60, bgcolor: "primary.light" }}
                      >
                        {doctor.firstName[0]}
                        {doctor.lastName[0]}
                      </Avatar>
                    </Grid>
                    <Grid item xs>
                      <Typography variant="h6">
                        Dr. {doctor.firstName} {doctor.lastName}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <MedicalServicesIcon fontSize="small" />
                        {doctor.specialty}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Appointment Time */}
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <EventIcon color="primary" /> Date & Time
              </Typography>
              <Box sx={{ pl: 4 }}>
                <Typography variant="body1" gutterBottom>
                  {new Date(appointment.start).toLocaleDateString(undefined, {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <AccessTimeIcon fontSize="small" color="action" />
                  {new Date(appointment.start).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {new Date(appointment.end).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Close</Button>
        {appointment.status !== "Canceled" && (
          <Button
            onClick={handleCancelAppointment}
            color="error"
            variant="contained"
            disabled={canceling || loading}
          >
            {canceling ? "Canceling..." : "Cancel Appointment"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

import { Paper } from "@mui/material";

export default PatientAppointmentDetailsDialog;
