import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Stack,
  Paper,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import AppointmentCalendar from "../../components/AppointmentCalendar";
import BookingDialog from "../../components/BookingDialog";
import PatientAppointmentDetailsDialog from "../../components/PatientAppointmentDetailsDialog";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AddIcon from "@mui/icons-material/Add";
import DescriptionIcon from "@mui/icons-material/Description";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CancelIcon from "@mui/icons-material/Cancel";

interface Appointment {
  id: number;
  title: string;
  start: Date;
  end: Date;
  status: string;
  doctorId: number;
}

const PatientDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<
    Appointment[]
  >([]);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const navigate = useNavigate();
  const { userId } = useAuth();

  const handleNotification = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const fetchAppointments = async () => {
    try {
      // 1. Find the Patient entity for the current user
      const patientsResponse = await api.get("/patients");
      const patient = patientsResponse.data.find(
        (p: any) => p.userId === userId
      );

      if (!patient) {
        console.log("Patient profile not found for user", userId);
        return;
      }

      // 2. Fetch ALL appointments and filter by patientId
      const response = await api.get("/appointments");
      console.log("Raw appointments response:", response.data);

      const patientAppointments = response.data.filter(
        (a: any) => a.patientId === patient.id
      );

      if (!patientAppointments || patientAppointments.length === 0) {
        console.log("No appointments found");
        setAppointments([]);
        setFilteredAppointments([]);
        return;
      }

      const data = await Promise.all(
        patientAppointments.map(async (appt: any) => {
          console.log("Mapping appointment:", appt);
          let doctorName = "Unknown";
          if (appt.doctor) {
            doctorName = `${appt.doctor.firstName} ${appt.doctor.lastName}`;
          } else if (appt.doctorId) {
            try {
              const doctorResponse = await api.get(`/doctors/${appt.doctorId}`);
              doctorName = `${doctorResponse.data.firstName} ${doctorResponse.data.lastName}`;
            } catch (e) {
              console.error("Failed to fetch doctor details", e);
            }
          }

          return {
            id: appt.id,
            title: `Appointment with Dr. ${doctorName}`,
            start: new Date(appt.start),
            end: new Date(appt.end),
            status: appt.status,
            doctorId: appt.doctorId,
          };
        })
      );
      console.log("Mapped appointments:", data);
      setAppointments(data);
      setFilteredAppointments(data);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }
    }
  };

  useEffect(() => {
    if (userId) {
      fetchAppointments();
    }
  }, [userId]);
  useEffect(() => {
    let result = appointments;

    if (statusFilter !== "All") {
      result = result.filter((a) => a.status === statusFilter);
    }

    if (searchTerm) {
      result = result.filter((a) =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAppointments(result);
  }, [statusFilter, searchTerm, appointments]);

  const handleBooking = () => {
    fetchAppointments();
  };

  const handleEventClick = (event: Appointment) => {
    setSelectedAppointment(event);
    setDetailsDialogOpen(true);
  };

  const stats = [
    {
      icon: <EventAvailableIcon />,
      label: "Booked",
      value: appointments.filter((a) => a.status === "Booked").length,
      color: "#10b981",
    },
    {
      icon: <PendingActionsIcon />,
      label: "Pending",
      value: appointments.filter((a) => a.status === "Pending").length,
      color: "#f59e0b",
    },
    {
      icon: <CancelIcon />,
      label: "Canceled",
      value: appointments.filter((a) => a.status === "Canceled").length,
      color: "#ef4444",
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h3"
            gutterBottom
            fontWeight={700}
            sx={{
              background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Patient Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your appointments and medical records
          </Typography>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {stats.map((stat, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, ${stat.color}15 0%, ${stat.color}05 100%)`,
                  border: `2px solid ${stat.color}30`,
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: `0 8px 16px ${stat.color}30`,
                  },
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      sx={{
                        background: stat.color,
                        width: 56,
                        height: 56,
                      }}
                    >
                      {stat.icon}
                    </Avatar>
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ color: stat.color }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={600}
                      >
                        {stat.label}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Action Buttons */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ sm: "center" }}
            justifyContent="space-between"
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setBookingDialogOpen(true)}
                sx={{
                  background:
                    "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #1e40af 0%, #5b21b6 100%)",
                  },
                }}
              >
                Book Appointment
              </Button>
              <Button
                variant="outlined"
                startIcon={<DescriptionIcon />}
                onClick={() => navigate("/medical-records")}
                sx={{ px: 3 }}
              >
                View Medical Records
              </Button>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Search Appointments"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <FormControl sx={{ minWidth: 150 }} size="small">
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status Filter"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="All">All Status</MenuItem>
                  <MenuItem value="Booked">Booked</MenuItem>
                  <MenuItem value="Canceled">Canceled</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Stack>
        </Paper>

        {/* Calendar */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
            <CalendarMonthIcon color="primary" />
            <Typography variant="h5" fontWeight={700}>
              Your Appointments
            </Typography>
          </Stack>
          <Box sx={{ "& .rbc-calendar": { bgcolor: "transparent" } }}>
            <AppointmentCalendar
              appointments={filteredAppointments}
              onSelectEvent={handleEventClick}
            />
          </Box>
        </Paper>

        <BookingDialog
          open={bookingDialogOpen}
          onClose={() => setBookingDialogOpen(false)}
          onBooking={handleBooking}
          onShowNotification={handleNotification}
        />

        <PatientAppointmentDetailsDialog
          open={detailsDialogOpen}
          onClose={() => setDetailsDialogOpen(false)}
          appointment={selectedAppointment}
          onUpdate={fetchAppointments}
          onShowNotification={handleNotification}
        />

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity="success"
            sx={{ width: "100%" }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default PatientDashboard;
