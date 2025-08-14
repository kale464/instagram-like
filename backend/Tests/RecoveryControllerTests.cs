using System.Threading.Tasks;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using backend.Controllers;
using Microsoft.AspNetCore.Mvc;

namespace backend.Tests
{
    public class RecoveryControllerTests
    {
        private class FakeRecoveryController : RecoveryController
        {
            protected override IActionResult SendEmail(string email, string code)
            {
                return Ok(new { success = true });
            }
        }

        [Fact]
        public void SendRecoveryCode_ReturnsOk_WhenValidRequest()
        {
            var controller = new FakeRecoveryController();
            var request = new RecoveryCodeRequest
            {
                Email = "test@example.com",
                Code = "123456"
            };

            var result = controller.SendRecoveryCode(request);

            var okResult = Assert.IsAssignableFrom<ObjectResult>(result);
            Assert.Equal(200, okResult.StatusCode ?? 200);
            Assert.Contains("success", okResult.Value?.ToString());
        }

        [Fact]
        public void SendRecoveryCode_ReturnsBadRequest_WhenMissingEmail()
        {
            var controller = new FakeRecoveryController();
            var request = new RecoveryCodeRequest
            {
                Email = "",
                Code = "123456"
            };

            var result = controller.SendRecoveryCode(request);

            var badRequest = Assert.IsType<BadRequestObjectResult>(result);
            var value = badRequest.Value;
            Assert.Contains("Email and code are required", value.ToString());
        }

        [Fact]
        public void SendRecoveryCode_ReturnsBadRequest_WhenMissingCode()
        {
            var controller = new FakeRecoveryController();
            var request = new RecoveryCodeRequest
            {
                Email = "test@example.com",
                Code = ""
            };

            var result = controller.SendRecoveryCode(request);

            var badRequest = Assert.IsType<BadRequestObjectResult>(result);
            var value = badRequest.Value;
            Assert.Contains("Email and code are required", value.ToString());
        }
    }
}
