import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Card,
  CardContent,
  Chip,
  Stack,
  Avatar,
  Divider,
} from "@mui/material";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import DescriptionIcon from "@mui/icons-material/Description";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import NotesIcon from "@mui/icons-material/Notes";

interface MedicalRecord {
  id: number;
  createdAt: string;
  diagnosis: string;
  notes: string;
}

const MedicalRecordsPage: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const { userId } = useAuth();

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        // Fetch all patients and find the one matching the current user
        const patientsResponse = await api.get("/patients");
        const patient = patientsResponse.data.find(
          (p: any) => p.userId === userId
        );

        if (!patient) {
          console.error("Patient not found for user", userId);
          return;
        }

        const patientId = patient.id;

        // Fetch all medical records and filter by patientId
        const recordsResponse = await api.get("/medicalrecords");
        const patientRecords = recordsResponse.data.filter(
          (r: any) => r.patientId === patientId
        );

        setRecords(patientRecords);
      } catch (error) {
        console.error("Failed to fetch medical records:", error);
      }
    };

    if (userId) {
      fetchRecords();
    }
  }, [userId]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="lg">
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
            Medical Records
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View your complete medical history and diagnoses
          </Typography>
        </Box>

        {records.length === 0 ? (
          <Paper
            sx={{
              p: 8,
              textAlign: "center",
              borderRadius: 3,
              background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
            }}
          >
            <Avatar
              sx={{
                width: 80,
                height: 80,
                margin: "0 auto",
                mb: 2,
                background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
              }}
            >
              <DescriptionIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom fontWeight={600}>
              No Medical Records Yet
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Your medical records will appear here once your doctor adds them.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={3}>
            {records.map((record) => (
              <Card
                key={record.id}
                sx={{
                  borderRadius: 2,
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems="flex-start"
                  >
                    <Avatar
                      sx={{
                        width: 56,
                        height: 56,
                        bgcolor: "primary.light",
                        color: "primary.main",
                      }}
                    >
                      <MedicalServicesIcon />
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        sx={{ mb: 1 }}
                      >
                        <Box>
                          <Typography
                            variant="h5"
                            gutterBottom
                            fontWeight={700}
                            color="primary.main"
                          >
                            {record.diagnosis}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                          >
                            <CalendarTodayIcon
                              fontSize="small"
                              color="action"
                            />
                            <Typography variant="body2" color="text.secondary">
                              {new Date(record.createdAt).toLocaleDateString(
                                undefined,
                                {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )}
                            </Typography>
                            {(() => {
                              const doctorMatch =
                                record.notes.match(/\(Dr\. (.*?)\)$/);
                              const doctorName = doctorMatch
                                ? `Dr. ${doctorMatch[1]}`
                                : null;
                              return doctorName ? (
                                <>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    •
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight={600}
                                    color="primary"
                                  >
                                    {doctorName}
                                  </Typography>
                                </>
                              ) : null;
                            })()}
                          </Stack>
                        </Box>
                        <Chip
                          label="Medical Record"
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Stack>

                      <Divider sx={{ my: 2 }} />

                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="flex-start"
                      >
                        <NotesIcon color="action" sx={{ mt: 0.5 }} />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            fontWeight={600}
                            gutterBottom
                          >
                            Clinical Notes:
                          </Typography>
                          <Typography
                            variant="body1"
                            color="text.primary"
                            sx={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}
                          >
                            {record.notes.replace(/\(Dr\. (.*?)\)$/, "").trim()}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Container>
    </Box>
  );
};

export default MedicalRecordsPage;
