import React, { useEffect, useState } from 'react';
import { Paper, Typography, Box } from '@mui/material';
import api from '../services/api';
import { subDays, isWithinInterval } from 'date-fns';

interface Appointment {
  id: number;
  start: string;
}

const Reports: React.FC = () => {
  const [dailyCount, setDailyCount] = useState(0);
  const [weeklyCount, setWeeklyCount] = useState(0);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get('/appointments');
        const appointments: Appointment[] = response.data;
        const now = new Date();
        const twentyFourHoursAgo = subDays(now, 1);
        const sevenDaysAgo = subDays(now, 7);

        const daily = appointments.filter((appt) =>
          isWithinInterval(new Date(appt.start), { start: twentyFourHoursAgo, end: now })
        ).length;

        const weekly = appointments.filter((appt) =>
          isWithinInterval(new Date(appt.start), { start: sevenDaysAgo, end: now })
        ).length;

        setDailyCount(daily);
        setWeeklyCount(weekly);
      } catch (error) {
        console.error('Failed to fetch appointments for reports:', error);
      }
    };

    fetchAppointments();
  }, []);

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Appointment Reports
      </Typography>
      <Box>
        <Typography variant="body1">Appointments in the last 24 hours: {dailyCount}</Typography>
        <Typography variant="body1">Appointments in the last 7 days: {weeklyCount}</Typography>
      </Box>
    </Paper>
  );
};

export default Reports;
