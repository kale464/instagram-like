using Microsoft.AspNetCore.Mvc;
using MailKit.Net.Smtp;
using MimeKit;

namespace backend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class RecoveryController : ControllerBase
    {
        [HttpPost]
        public IActionResult SendRecoveryCode([FromBody] RecoveryCodeRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Code))
            {
                return BadRequest(new { error = "Email and code are required." });
            }

            try
            {
                return SendEmail(request.Email, request.Code);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to send email", details = ex.Message });
            }
        }

        protected virtual IActionResult SendEmail(string email, string code)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("No Reply", "no-reply@instagram-like.com"));
            message.To.Add(new MailboxAddress("", email));
            message.Subject = "Your Password Recovery Code";
            message.Body = new TextPart("plain")
            {
                Text = $"Your recovery code is: {code}"
            };

            using (var client = new SmtpClient())
            {
                client.Connect("mailhog", 1025, false);
                client.Send(message);
                client.Disconnect(true);
            }

            return Ok(new { success = true });
        }
    }
}