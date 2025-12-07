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
  Stack,
  Paper,
  TextField,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import AppointmentCalendar from "../../components/AppointmentCalendar";
import AppointmentDetailsDialog from "../../components/AppointmentDetailsDialog";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import FolderSharedIcon from "@mui/icons-material/FolderShared";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CancelIcon from "@mui/icons-material/Cancel";

interface Appointment {
  id: number;
  title: string;
  start: Date;
  end: Date;
  status: string;
}

const DoctorDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<
    Appointment[]
  >([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { userId } = useAuth();

  // Dialog State
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleSelectEvent = (event: any) => {
    setSelectedAppointment(event);
    setDetailsOpen(true);
  };

  const fetchAppointments = async () => {
    try {
      // 1. Find the Doctor entity for the current user
      const doctorsResponse = await api.get("/doctors");
      const doctor = doctorsResponse.data.find((d: any) => d.userId === userId);

      if (!doctor) {
        console.log("Doctor profile not found for user", userId);
        return;
      }

      // 2. Fetch ALL appointments and filter by doctorId
      const response = await api.get("/appointments");
      console.log("Raw appointments response (Doctor):", response.data);

      const doctorAppointments = response.data.filter(
        (a: any) => a.doctorId === doctor.id
      );

      if (!doctorAppointments || doctorAppointments.length === 0) {
        console.log("No appointments found for doctor");
        setAppointments([]);
        setFilteredAppointments([]);
        return;
      }

      const data = await Promise.all(
        doctorAppointments.map(async (appt: any) => {
          console.log("Mapping appointment (Doctor):", appt);
          let patientName = "Unknown";
          if (appt.patient) {
            patientName = `${appt.patient.firstName} ${appt.patient.lastName}`;
          } else if (appt.patientId) {
            try {
              const patientResponse = await api.get(
                `/patients/${appt.patientId}`
              );
              patientName = `${patientResponse.data.firstName} ${patientResponse.data.lastName}`;
            } catch (e) {
              console.error("Failed to fetch patient details", e);
            }
          }

          return {
            id: appt.id,
            title: `Appointment with ${patientName}`,
            start: new Date(appt.start),
            end: new Date(appt.end),
            status: appt.status,
            patientId: appt.patientId,
          };
        })
      );
      console.log("Mapped appointments (Doctor):", data);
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
            Doctor Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your schedule and patient records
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
            <Button
              variant="contained"
              startIcon={<FolderSharedIcon />}
              onClick={() => navigate("/patient-records")}
              sx={{
                background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #1e40af 0%, #5b21b6 100%)",
                },
                px: 3,
              }}
            >
              Manage Patient Records
            </Button>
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
              Your Schedule
            </Typography>
          </Stack>
          <Box sx={{ "& .rbc-calendar": { bgcolor: "transparent" } }}>
            <AppointmentCalendar
              appointments={filteredAppointments}
              onSelectEvent={handleSelectEvent}
            />
          </Box>
        </Paper>

        <AppointmentDetailsDialog
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          appointment={selectedAppointment}
          onUpdate={fetchAppointments}
        />
      </Container>
    </Box>
  );
};

export default DoctorDashboard;
