using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Api.Models;
using Api.Repsitories;
using Api.Services;
using System.Security.Claims;
namespace Api.Controllers
{

    [Route("api/appointments")]
    public class AppointmentsController : GenericController<Appointment>
    {
        private readonly AppointmentService _svc;
        public AppointmentsController(IRepository<Appointment> repo, AppointmentService svc) : base(repo)
        {
            _svc = svc;
        }

        [HttpPost("book")]
        public async Task<IActionResult> Book(AppointmentRequest req)
        {
            var appt = await _svc.BookAppointment(req.PatientId, req.DoctorId, req.Start, req.End);
            if (appt == null)
                return Conflict("Conflicting appointment.");
            return Ok(appt);
        }

        [HttpPut("{id}")]
        public override async Task<IActionResult> Update(int id, [FromBody] Appointment entity)
        {
            if (id != entity.Id) return BadRequest("ID mismatch");

            if (entity.Status.Equals("Canceled", StringComparison.OrdinalIgnoreCase))
            {
                var success = await _svc.CancelAppointment(id);
                if (!success) return NotFound();
                return NoContent();
            }

            return await base.Update(id, entity);
        }

        [Authorize]
        [HttpGet("for")]
        public IActionResult GetWithToken()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role)!;
            var appointments = _svc.GetAppointmentsFor(userId, role);
            return Ok(appointments);
        }
    }
    public record AppointmentRequest(int PatientId, int DoctorId, DateTime Start, DateTime End);

}

