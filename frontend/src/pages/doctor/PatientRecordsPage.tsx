import React, { useState } from "react";
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  Stack,
  Divider,
  Chip,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import AddIcon from "@mui/icons-material/Add";
import HistoryIcon from "@mui/icons-material/History";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";

interface Patient {
  id: number;
  firstName: string;
  lastName: string;
  birthDate?: string;
}

interface MedicalRecord {
  id: number;
  createdAt: string;
  diagnosis: string;
  notes: string;
}

const PatientRecordsPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const { userId } = useAuth();
  const [doctorName, setDoctorName] = useState("");

  // Edit State
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(
    null
  );
  const [editDiagnosis, setEditDiagnosis] = useState("");
  const [editNotes, setEditNotes] = useState("");

  // Fetch current doctor name
  React.useEffect(() => {
    const fetchDoctor = async () => {
      if (userId) {
        try {
          const res = await api.get("/doctors");
          const doc = res.data.find((d: any) => d.userId === userId);
          if (doc) {
            setDoctorName(`${doc.firstName} ${doc.lastName}`);
          }
        } catch (e) {
          console.error("Failed to fetch doctor info", e);
        }
      }
    };
    fetchDoctor();
  }, [userId]);

  // Fetch patients associated with the doctor
  React.useEffect(() => {
    const fetchPatients = async () => {
      if (!userId) return;

      try {
        // 1. Get Doctor ID
        const doctorsRes = await api.get("/doctors");
        const doctor = doctorsRes.data.find((d: any) => d.userId === userId);

        if (!doctor) return;

        // 2. Get Appointments for this doctor
        const apptsRes = await api.get("/appointments");
        const doctorAppts = apptsRes.data.filter(
          (a: any) => a.doctorId === doctor.id
        );

        // 3. Get unique patient IDs
        const patientIds = new Set(doctorAppts.map((a: any) => a.patientId));

        // 4. Get all patients and filter
        const patientsRes = await api.get("/patients");
        const myPatients = patientsRes.data.filter((p: any) =>
          patientIds.has(p.id)
        );

        setPatients(myPatients);
        setFilteredPatients(myPatients);
      } catch (error) {
        console.error("Failed to fetch patients:", error);
      }
    };
    fetchPatients();
  }, [userId]);

  // Filter patients when search changes
  React.useEffect(() => {
    const filtered = patients.filter((p) =>
      `${p.firstName} ${p.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
    setFilteredPatients(filtered);
  }, [search, patients]);

  const handleSelectPatient = async (patient: Patient) => {
    setSelectedPatient(patient);
    setLoading(true);
    try {
      // Fetch all medical records and filter by patientId
      const response = await api.get("/medicalrecords");
      const patientRecords = response.data.filter(
        (r: any) => r.patientId === patient.id
      );
      // Sort by date descending
      patientRecords.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRecords(patientRecords);
    } catch (error) {
      console.error("Failed to fetch medical records:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecord = async () => {
    if (!selectedPatient) return;
    if (!diagnosis.trim() || !notes.trim()) return;

    try {
      const finalNotes = doctorName ? `${notes} (Dr. ${doctorName})` : notes;
      await api.post("/medicalrecords", {
        patientId: selectedPatient.id,
        diagnosis,
        notes: finalNotes,
      });
      // Refresh records
      handleSelectPatient(selectedPatient);
      setDiagnosis("");
      setNotes("");
    } catch (error) {
      console.error("Failed to add medical record:", error);
    }
  };

  const handleEditClick = (record: MedicalRecord) => {
    setEditingRecord(record);
    setEditDiagnosis(record.diagnosis);
    // Remove the doctor signature if present for editing
    const doctorMatch = record.notes.match(/\(Dr\. (.*?)\)$/);
    const cleanNotes = doctorMatch
      ? record.notes.replace(doctorMatch[0], "").trim()
      : record.notes;
    setEditNotes(cleanNotes);
    setEditDialogOpen(true);
  };

  const handleUpdateRecord = async () => {
    if (!editingRecord || !selectedPatient) return;
    try {
      const finalNotes = doctorName
        ? `${editNotes} (Dr. ${doctorName})`
        : editNotes;
      await api.put(`/medicalrecords/${editingRecord.id}`, {
        id: editingRecord.id,
        patientId: selectedPatient.id,
        diagnosis: editDiagnosis,
        notes: finalNotes,
        createdAt: editingRecord.createdAt,
      });
      // Refresh records
      handleSelectPatient(selectedPatient);
      setEditDialogOpen(false);
      setEditingRecord(null);
    } catch (error) {
      console.error("Failed to update medical record:", error);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="xl">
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
            Patient Medical Records
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage patient history and diagnoses
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Left Sidebar: Patient List */}
          <Grid item xs={12} md={4} lg={3}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                height: "calc(100vh - 200px)",
                display: "flex",
                flexDirection: "column",
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <TextField
                fullWidth
                placeholder="Search patients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <Box sx={{ overflowY: "auto", flexGrow: 1, pr: 1 }}>
                <Stack spacing={1}>
                  {filteredPatients.map((patient) => (
                    <Card
                      key={patient.id}
                      onClick={() => handleSelectPatient(patient)}
                      sx={{
                        cursor: "pointer",
                        transition: "all 0.2s",
                        bgcolor:
                          selectedPatient?.id === patient.id
                            ? "primary.light"
                            : "background.paper",
                        color:
                          selectedPatient?.id === patient.id
                            ? "white"
                            : "text.primary",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: 2,
                          bgcolor:
                            selectedPatient?.id === patient.id
                              ? "primary.main"
                              : "action.hover",
                        },
                      }}
                    >
                      <CardContent sx={{ p: "16px !important" }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor:
                                selectedPatient?.id === patient.id
                                  ? "white"
                                  : "primary.main",
                              color:
                                selectedPatient?.id === patient.id
                                  ? "primary.main"
                                  : "white",
                            }}
                          >
                            {patient.firstName[0]}
                            {patient.lastName[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {patient.firstName} {patient.lastName}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color:
                                  selectedPatient?.id === patient.id
                                    ? "rgba(255,255,255,0.8)"
                                    : "text.secondary",
                              }}
                            >
                              ID: #{patient.id}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Box>
            </Paper>
          </Grid>

          {/* Right Content: Details & Records */}
          <Grid item xs={12} md={8} lg={9}>
            {selectedPatient ? (
              <Stack spacing={3}>
                {/* Patient Header */}
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background:
                      "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                    color: "white",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Stack direction="row" spacing={3} alignItems="center">
                      <Avatar
                        sx={{
                          width: 80,
                          height: 80,
                          bgcolor: "white",
                          color: "primary.main",
                          fontSize: "2rem",
                          fontWeight: "bold",
                        }}
                      >
                        {selectedPatient.firstName[0]}
                        {selectedPatient.lastName[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="h4" fontWeight={700}>
                          {selectedPatient.firstName} {selectedPatient.lastName}
                        </Typography>
                        <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                          <Chip
                            icon={
                              <PersonIcon
                                style={{ color: "white" }}
                                fontSize="small"
                              />
                            }
                            label={`Patient ID: ${selectedPatient.id}`}
                            sx={{
                              bgcolor: "rgba(255,255,255,0.2)",
                              color: "white",
                              border: "none",
                            }}
                          />
                          <Chip
                            icon={
                              <HistoryIcon
                                style={{ color: "white" }}
                                fontSize="small"
                              />
                            }
                            label={`${records.length} Records`}
                            sx={{
                              bgcolor: "rgba(255,255,255,0.2)",
                              color: "white",
                              border: "none",
                            }}
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Stack>
                </Paper>

                {/* Add New Record */}
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  >
                    <AddIcon color="primary" /> Add New Medical Record
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        label="Diagnosis"
                        fullWidth
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        placeholder="e.g. Acute Bronchitis"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Clinical Notes"
                        fullWidth
                        multiline
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter detailed clinical notes, observations, and treatment plan..."
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleAddRecord}
                        disabled={!diagnosis || !notes}
                        sx={{
                          background:
                            "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                          color: "white",
                        }}
                      >
                        Save Record
                      </Button>
                    </Grid>
                  </Grid>
                </Paper>

                {/* Records History */}
                <Box>
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    gutterBottom
                    sx={{ mb: 2 }}
                  >
                    Medical History
                  </Typography>
                  {records.length > 0 ? (
                    <Stack spacing={2}>
                      {records.map((record) => (
                        <Card
                          key={record.id}
                          sx={{
                            borderRadius: 2,
                            transition: "transform 0.2s",
                            "&:hover": { transform: "translateY(-2px)" },
                          }}
                        >
                          <CardContent>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="flex-start"
                              sx={{ mb: 2 }}
                            >
                              <Box>
                                <Typography
                                  variant="h6"
                                  color="primary"
                                  fontWeight={600}
                                >
                                  {record.diagnosis}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Recorded on{" "}
                                  {new Date(
                                    record.createdAt
                                  ).toLocaleDateString(undefined, {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </Typography>
                              </Box>
                              <Stack direction="row" spacing={1}>
                                <IconButton
                                  size="small"
                                  onClick={() => handleEditClick(record)}
                                  color="primary"
                                >
                                  <EditIcon />
                                </IconButton>
                                <Chip
                                  label="Record"
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              </Stack>
                            </Stack>
                            <Divider sx={{ my: 1.5 }} />
                            <Typography
                              variant="body1"
                              color="text.secondary"
                              sx={{ whiteSpace: "pre-wrap" }}
                            >
                              {record.notes}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  ) : (
                    <Paper
                      sx={{
                        p: 4,
                        textAlign: "center",
                        bgcolor: "background.default",
                        borderStyle: "dashed",
                      }}
                    >
                      <MedicalServicesIcon
                        sx={{ fontSize: 48, color: "text.disabled", mb: 2 }}
                      />
                      <Typography color="text.secondary">
                        No medical records found for this patient.
                      </Typography>
                    </Paper>
                  )}
                </Box>
              </Stack>
            ) : (
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: 0.7,
                }}
              >
                <MedicalServicesIcon
                  sx={{ fontSize: 100, color: "text.disabled", mb: 2 }}
                />
                <Typography variant="h5" color="text.secondary">
                  Select a patient to view records
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>

        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit Medical Record</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Diagnosis"
                fullWidth
                value={editDiagnosis}
                onChange={(e) => setEditDiagnosis(e.target.value)}
              />
              <TextField
                label="Clinical Notes"
                fullWidth
                multiline
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleUpdateRecord}
              variant="contained"
              disabled={!editDiagnosis || !editNotes}
            >
              Update Record
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default PatientRecordsPage;
