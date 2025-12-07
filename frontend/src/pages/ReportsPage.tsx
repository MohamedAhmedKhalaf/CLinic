import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Divider,
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import PrintIcon from "@mui/icons-material/Print";
import AssessmentIcon from "@mui/icons-material/Assessment";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { format, subDays, isWithinInterval, parseISO } from "date-fns";

interface Appointment {
  id: number;
  start: string;
  end: string;
  status: string;
  patientId: number;
  doctorId: number;
  patientName?: string;
  doctorName?: string;
  reason?: string; // Not in backend, will be empty
}

interface Doctor {
  id: number;
  firstName: string;
  lastName: string;
  userId: number;
}

interface Patient {
  id: number;
  firstName: string;
  lastName: string;
  userId: number;
}

const ReportsPage: React.FC = () => {
  const { role, userId } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState({
    daily: 0,
    weekly: 0,
    total: 0,
    completed: 0,
    upcoming: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch all necessary data in parallel
      // We fetch all appointments and filter client-side to avoid backend 500 error on /appointments/for
      const [apptResponse, doctorsRes, patientsRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/doctors"),
        api.get("/patients"),
      ]);

      let apptData: Appointment[] = apptResponse.data;
      const doctors: Doctor[] = doctorsRes.data;
      const patients: Patient[] = patientsRes.data;

      // Filter appointments based on role and userId
      if (role === "Patient" && userId) {
        const patient = patients.find((p) => p.userId === userId);
        if (patient) {
          apptData = apptData.filter((a) => a.patientId === patient.id);
        } else {
          apptData = []; // Patient not found
        }
      } else if (role === "Doctor" && userId) {
        const doctor = doctors.find((d) => d.userId === userId);
        if (doctor) {
          apptData = apptData.filter((a) => a.doctorId === doctor.id);
        } else {
          apptData = []; // Doctor not found
        }
      }

      // Create lookup maps
      const doctorMap = new Map(
        doctors.map((d) => [d.id, `Dr. ${d.firstName} ${d.lastName}`])
      );
      const patientMap = new Map(
        patients.map((p) => [p.id, `${p.firstName} ${p.lastName}`])
      );

      // 3. Map names to appointments
      const enrichedAppointments = apptData.map((appt) => ({
        ...appt,
        doctorName: doctorMap.get(appt.doctorId) || "Unknown Doctor",
        patientName: patientMap.get(appt.patientId) || "Unknown Patient",
      }));

      setAppointments(enrichedAppointments);
      calculateStats(enrichedAppointments);
    } catch (error) {
      console.error("Error fetching report data:", error);
    }
  };

  const calculateStats = (data: Appointment[]) => {
    const now = new Date();
    const oneDayAgo = subDays(now, 1);
    const sevenDaysAgo = subDays(now, 7);

    const daily = data.filter((a) =>
      isWithinInterval(parseISO(a.start), { start: oneDayAgo, end: now })
    ).length;

    const weekly = data.filter((a) =>
      isWithinInterval(parseISO(a.start), { start: sevenDaysAgo, end: now })
    ).length;

    const upcoming = data.filter((a) => parseISO(a.start) > now).length;
    const completed = data.filter((a) => parseISO(a.start) <= now).length; // Simplified logic

    setStats({
      daily,
      weekly,
      total: data.length,
      completed,
      upcoming,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // Prepare data for chart (Last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    const count = appointments.filter((a) =>
      a.start.startsWith(dateStr)
    ).length;
    return {
      name: format(date, "MMM dd"),
      appointments: count,
    };
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header Section */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          "@media print": {
            display: "none",
          },
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" color="primary">
            {role === "Patient" ? "My Health Reports" : "Appointment Reports"}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Overview of your appointment history and status
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          sx={{
            background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
          }}
        >
          Print Report
        </Button>
      </Box>

      {/* Print Header (Only visible when printing) */}
      <Box
        sx={{
          display: "none",
          "@media print": {
            display: "block",
            mb: 4,
            textAlign: "center",
          },
        }}
      >
        <Typography variant="h3">HealthCare+ Report</Typography>
        <Typography variant="subtitle1">
          Generated on {format(new Date(), "PPP")}
        </Typography>
        <Divider sx={{ my: 2 }} />
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              color: "white",
              borderRadius: 4,
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <CalendarTodayIcon />
                <Typography variant="h6">Last 24 Hours</Typography>
              </Box>
              <Typography variant="h3" fontWeight="bold">
                {stats.daily}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Appointments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
              color: "white",
              borderRadius: 4,
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <AssessmentIcon />
                <Typography variant="h6">Last 7 Days</Typography>
              </Box>
              <Typography variant="h3" fontWeight="bold">
                {stats.weekly}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Appointments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              borderRadius: 4,
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <AssessmentIcon />
                <Typography variant="h6">Total History</Typography>
              </Box>
              <Typography variant="h3" fontWeight="bold">
                {stats.total}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {stats.upcoming} Upcoming • {stats.completed} Past
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Chart Section (Hidden on Print to save ink/layout issues usually, but we can keep it if desired. Let's keep it.) */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          "@media print": {
            breakInside: "avoid",
          },
        }}
      >
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Weekly Activity
        </Typography>
        <Box sx={{ height: 300, width: "100%" }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "none",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <Bar
                dataKey="appointments"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Detailed Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: 3, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight="bold">
            Detailed Report
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: "grey.50" }}>
              <TableRow>
                <TableCell>Date & Time</TableCell>
                <TableCell>
                  {role === "Patient" ? "Doctor" : "Patient"}
                </TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments.map((appt) => {
                const isPast = parseISO(appt.start) < new Date();
                return (
                  <TableRow key={appt.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {format(parseISO(appt.start), "MMM dd, yyyy")}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(parseISO(appt.start), "h:mm a")}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {role === "Patient"
                        ? appt.doctorName || "Dr. Smith" // Fallback if backend doesn't send name
                        : appt.patientName || "John Doe"}
                    </TableCell>
                    <TableCell>{appt.reason || "N/A"}</TableCell>
                    <TableCell>
                      <Chip
                        label={appt.status || (isPast ? "Completed" : "Booked")}
                        size="small"
                        color={
                          appt.status === "Canceled"
                            ? "error"
                            : isPast
                            ? "success"
                            : "primary"
                        }
                        variant={isPast ? "outlined" : "filled"}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
              {appointments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No appointments found for this period.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default ReportsPage;
