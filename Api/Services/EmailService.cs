using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;

namespace Api.Services
{
    public class EmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var emailSettings = _configuration.GetSection("EmailSettings");
            var host = emailSettings["Host"];
            var port = int.Parse(emailSettings["Port"]);
            var username = emailSettings["Username"];
            var password = emailSettings["Password"];
            var useSsl = bool.Parse(emailSettings["UseSsl"]);

            using (var client = new SmtpClient(host, port))
            {
                client.EnableSsl = useSsl;
                client.Credentials = new NetworkCredential(username, password);

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(username),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };
                mailMessage.To.Add(toEmail);

                try
                {
                    await client.SendMailAsync(mailMessage);
                }
                catch (Exception ex)
                {
                    // Log the exception or handle it gracefully
                    // For now, we just print to console so we don't crash the request
                    Console.WriteLine($"Failed to send email: {ex.Message}");
                }
            }
        }
    }
}
