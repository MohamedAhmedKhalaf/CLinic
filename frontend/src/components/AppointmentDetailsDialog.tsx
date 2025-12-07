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
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  Chip,
} from "@mui/material";
import api from "../services/api";

interface AppointmentDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  appointment: any;
  onUpdate: () => void;
}

const AppointmentDetailsDialog: React.FC<AppointmentDetailsDialogProps> = ({
  open,
  onClose,
  appointment,
  onUpdate,
}) => {
  const [patient, setPatient] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!appointment || !appointment.patientId) return;

      setLoading(true);
      setError("");
      try {
        // Fetch Patient
        const patientRes = await api.get(`/patients/${appointment.patientId}`);
        setPatient(patientRes.data);

        // Fetch Medical Records
        const recordsRes = await api.get("/medicalrecords");
        const patientRecords = recordsRes.data.filter(
          (r: any) => r.patientId === appointment.patientId
        );
        setRecords(patientRecords);
      } catch (err) {
        console.error("Failed to fetch details:", err);
        setError("Failed to load patient details.");
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open, appointment]);

  const handleCancelAppointment = async () => {
    try {
      // We need to fetch the full appointment object first to not lose data,
      // or just send the fields we know if the API supports partial updates (unlikely for generic controller).
      // Assuming we need to send the full object with updated status.

      // First get the fresh appointment data from API to be safe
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

      onUpdate();
      onClose();
    } catch (err) {
      console.error("Failed to cancel appointment:", err);
      setError("Failed to cancel appointment.");
    }
  };

  if (!appointment) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Appointment Details</DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Appointment Info
          </Typography>
          <Typography>
            <strong>Status:</strong>{" "}
            <Chip
              label={appointment.status}
              color={appointment.status === "Booked" ? "success" : "default"}
              size="small"
            />
          </Typography>
          <Typography>
            <strong>Start:</strong> {appointment.start.toLocaleString()}
          </Typography>
          <Typography>
            <strong>End:</strong> {appointment.end.toLocaleString()}
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {patient && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Patient Information
                </Typography>
                <Typography>
                  <strong>Name:</strong> {patient.firstName} {patient.lastName}
                </Typography>
                <Typography>
                  <strong>Birth Date:</strong>{" "}
                  {new Date(patient.birthDate).toLocaleDateString()}
                </Typography>
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            <Box>
              <Typography variant="h6" gutterBottom>
                Medical History
              </Typography>
              {records.length === 0 ? (
                <Typography color="text.secondary">
                  No medical records found.
                </Typography>
              ) : (
                <List dense>
                  {records.map((record) => (
                    <ListItem
                      key={record.id}
                      sx={{
                        bgcolor: "background.paper",
                        mb: 1,
                        borderRadius: 1,
                        border: "1px solid #eee",
                      }}
                    >
                      <ListItemText
                        primary={record.diagnosis}
                        secondary={
                          <>
                            <Typography
                              component="span"
                              variant="body2"
                              color="text.primary"
                            >
                              {new Date(record.createdAt).toLocaleDateString()}
                            </Typography>
                            {" — " + record.notes}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {appointment.status !== "Canceled" && (
          <Button
            onClick={handleCancelAppointment}
            color="error"
            variant="contained"
          >
            Cancel Appointment
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AppointmentDetailsDialog;
