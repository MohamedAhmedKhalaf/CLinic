import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Alert,
  Box,
  Typography,
  Chip,
} from "@mui/material";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Doctor {
  id: number;
  firstName: string;
  lastName: string;
  specialty: string;
}

interface BookingDialogProps {
  open: boolean;
  onClose: () => void;
  onBooking: () => void;
  onShowNotification?: (message: string) => void;
}

const BookingDialog: React.FC<BookingDialogProps> = ({
  open,
  onClose,
  onBooking,
  onShowNotification,
}) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<number | "">("");
  const [doctorAppointments, setDoctorAppointments] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<{
    start: string;
    end: string;
    label: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { userId, email } = useAuth();

  useEffect(() => {
    if (open) {
      const fetchDoctors = async () => {
        try {
          const response = await api.get("/doctors");
          setDoctors(response.data);
        } catch (error) {
          console.error("Failed to fetch doctors:", error);
          setError("Failed to load doctors. Please try again.");
        }
      };
      fetchDoctors();
      // Reset form when dialog opens
      setSelectedDoctor("");
      setDoctorAppointments([]);
      setSelectedDate("");
      setSelectedSlot(null);
      setError("");
    }
  }, [open]);

  // Fetch doctor's appointments when doctor is selected
  useEffect(() => {
    const fetchDoctorAppointments = async () => {
      if (!selectedDoctor) {
        setDoctorAppointments([]);
        return;
      }

      try {
        const response = await api.get("/appointments");
        const apps = response.data.filter(
          (a: any) => a.doctorId === selectedDoctor && a.status !== "Canceled"
        );
        setDoctorAppointments(apps);
      } catch (error) {
        console.error("Failed to fetch doctor appointments:", error);
      }
    };

    fetchDoctorAppointments();
  }, [selectedDoctor]);

  const availableSlots = React.useMemo(() => {
    if (!selectedDate || !selectedDoctor) return [];

    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    const slotDuration = 30; // minutes

    const date = new Date(selectedDate);
    // Set to start of working day
    date.setHours(startHour, 0, 0, 0);

    const endDate = new Date(selectedDate);
    endDate.setHours(endHour, 0, 0, 0);

    while (date < endDate) {
      const slotStart = new Date(date);
      const slotEnd = new Date(date.getTime() + slotDuration * 60000);

      // Check for overlaps
      const isBusy = doctorAppointments.some((appt) => {
        const apptStart = new Date(appt.start);
        const apptEnd = new Date(appt.end);
        return (
          (slotStart >= apptStart && slotStart < apptEnd) ||
          (slotEnd > apptStart && slotEnd <= apptEnd) ||
          (slotStart <= apptStart && slotEnd >= apptEnd)
        );
      });

      // Also check if slot is in the past
      const now = new Date();
      const isPast = slotStart < now;

      if (!isBusy && !isPast) {
        // Adjust for timezone offset to send "Local Time" as UTC to the backend
        // This ensures that if the user selects 9:00 AM, the backend receives 9:00 AM
        const offset = slotStart.getTimezoneOffset() * 60000;
        const localIsoStart = new Date(
          slotStart.getTime() - offset
        ).toISOString();
        const localIsoEnd = new Date(slotEnd.getTime() - offset).toISOString();

        slots.push({
          start: localIsoStart,
          end: localIsoEnd,
          label: `${slotStart.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${slotEnd.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}`,
        });
      }

      // Move to next slot
      date.setMinutes(date.getMinutes() + slotDuration);
    }

    return slots;
  }, [selectedDate, selectedDoctor, doctorAppointments]);

  const handleBooking = async () => {
    setError("");

    if (!selectedDoctor) {
      setError("Please select a doctor.");
      return;
    }

    if (!selectedSlot) {
      setError("Please select a time slot.");
      return;
    }

    setLoading(true);

    try {
      const patientsResponse = await api.get("/patients");
      const patient = patientsResponse.data.find(
        (p: any) => p.userId === userId
      );

      if (!patient) {
        throw {
          response: {
            status: 404,
            data: { message: "Patient profile not found for this user." },
          },
        };
      }

      const patientId = patient.id;

      const bookingData = {
        patientId,
        doctorId: selectedDoctor,
        start: selectedSlot.start,
        end: selectedSlot.end,
      };

      await api.post("/appointments/book", bookingData);

      if (onShowNotification && email) {
        onShowNotification(
          `Appointment booked successfully! A confirmation email has been sent to ${email}`
        );
      } else if (onShowNotification) {
        onShowNotification("Appointment booked successfully!");
      }

      onBooking();
      onClose();
    } catch (error: any) {
      console.error("Failed to book appointment:", error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to book appointment. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Book a New Appointment
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Schedule your appointment with a healthcare professional
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <FormControl fullWidth margin="normal">
          <InputLabel id="doctor-select-label">Select Doctor</InputLabel>
          <Select
            labelId="doctor-select-label"
            value={selectedDoctor}
            label="Select Doctor"
            onChange={(e) => {
              setSelectedDoctor(e.target.value as number);
              setError("");
            }}
          >
            {doctors.map((doctor) => (
              <MenuItem key={doctor.id} value={doctor.id}>
                <Box>
                  <Typography variant="body1">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {doctor.specialty}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {selectedDoctor && (
          <TextField
            label="Select Date"
            type="date"
            fullWidth
            margin="normal"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlot(null);
              setError("");
            }}
            InputLabelProps={{
              shrink: true,
            }}
            inputProps={{
              min: new Date().toISOString().split("T")[0],
            }}
          />
        )}

        {selectedDate && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Available Time Slots (30 mins):
            </Typography>
            {availableSlots.length > 0 ? (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {availableSlots.map((slot, index) => (
                  <Chip
                    key={index}
                    label={slot.label}
                    onClick={() => setSelectedSlot(slot)}
                    color={
                      selectedSlot?.start === slot.start ? "primary" : "default"
                    }
                    variant={
                      selectedSlot?.start === slot.start ? "filled" : "outlined"
                    }
                    clickable
                  />
                ))}
              </Box>
            ) : (
              <Alert severity="info">
                No available slots for this date. Please choose another day.
              </Alert>
            )}
          </Box>
        )}

        {selectedSlot && (
          <Box
            sx={{
              mt: 3,
              p: 2,
              bgcolor: "primary.light",
              borderRadius: 2,
              color: "white",
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              Selected: {selectedSlot.label}
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleBooking}
          variant="contained"
          disabled={loading || !selectedDoctor || !selectedSlot}
          sx={{
            background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #1e40af 0%, #5b21b6 100%)",
            },
          }}
        >
          {loading ? "Booking..." : "Book Appointment"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BookingDialog;
