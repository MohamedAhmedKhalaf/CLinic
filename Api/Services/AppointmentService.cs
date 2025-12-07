using Api.Data;
using Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Api.Services
{
    public class AppointmentService
    {
        private readonly ApiDbContext _db;
        private readonly EmailService _emailService;

        public AppointmentService(ApiDbContext db, EmailService emailService)
        {
            _db = db;
            _emailService = emailService;
        }

        public bool HasConflict(int doctorId, DateTime start, DateTime end)
        {
            return _db.Appointments.Any(a => a.DoctorId == doctorId && a.Start < end && start < a.End && a.Status == "Booked");
        }

        public async Task<Appointment?> BookAppointment(int patientId, int doctorId, DateTime start, DateTime end)
        {
            if (HasConflict(doctorId, start, end))
                return null;
            var appointment = new Appointment
            {
                PatientId = patientId,
                DoctorId = doctorId,
                Start = start,
                End = end,
                Status = "Booked",
            };

            _db.Appointments.Add(appointment);
            await _db.SaveChangesAsync();

            try
            {
                var patient = await _db.Patients.Include(p => p.User).FirstOrDefaultAsync(p => p.Id == patientId);
                if (patient?.User?.Email != null)
                {
                    await _emailService.SendEmailAsync(
                        patient.User.Email,
                        "Appointment Confirmation",
                        $"Your appointment is booked for {start}."
                    );
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending email: {ex.Message}");
            }

            return appointment;

        }

        public async Task<bool> CancelAppointment(int appointmentId)
        {
            var appointment = await _db.Appointments
                .Include(a => a.Patient)
                .ThenInclude(p => p.User)
                .FirstOrDefaultAsync(a => a.Id == appointmentId);

            if (appointment == null) return false;

            appointment.Status = "Canceled";
            await _db.SaveChangesAsync();

            try
            {
                if (appointment.Patient?.User?.Email != null)
                {
                    await _emailService.SendEmailAsync(
                        appointment.Patient.User.Email,
                        "Appointment Canceled",
                        $"Your appointment on {appointment.Start} has been canceled."
                    );
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending email: {ex.Message}");
            }

            return true;
        }

        public List<Appointment> GetAppointmentsFor(int userId, string role)
        {
            if (role == "Doctor")
            {
                var doctor = _db.Doctors.FirstOrDefault(d => d.UserId == userId);
                if (doctor == null) return new List<Appointment>();

                return _db.Appointments
                    .Where(a => a.DoctorId == doctor.Id)
                    .ToList();
            }
            else if (role == "Patient")
            {
                var patient = _db.Patients.FirstOrDefault(p => p.UserId == userId);
                if (patient == null) return new List<Appointment>();

                return _db.Appointments
                    .Where(a => a.PatientId == patient.Id)
                    .ToList();
            }

            return new List<Appointment>();
        }


    }
}
