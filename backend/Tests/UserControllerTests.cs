using System.Threading.Tasks;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using backend.Controllers;
using backend.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;

namespace backend.Tests
{
    public class UserControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()).Options;

            var context = new AppDbContext(options);
            context.Users.AddRange(
                new User { Id = 1, Email = "user1@gmail.com", Password = "password1", Username = "user1" },
                new User { Id = 2, Email = "user2@gmail.com", Password = "password2", Username = "user2" }
            );
            context.SaveChanges();
            
            return context;
        }

        [Fact]
        public async Task Get_ReturnsAllUsers()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);
            
            var result = await controller.Get();
            
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var users = Assert.IsAssignableFrom<IEnumerable<User>>(okResult.Value);
            Assert.Equal(2, ((List<User>)users).Count);
        }

        [Fact]
        public async Task GetById_ReturnsUser_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);

            var result = controller.GetById(1);
            
            var actionResult = await controller.GetById(1);
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            Assert.IsType<User>(okResult.Value);
        }
        
        [Fact]
        public async Task GetById_ReturnsUserNotFound_WhenNotFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);
            
            var result = await controller.GetById(999);

            Assert.IsType<NotFoundResult>(result.Result);
        }
        
        [Fact]
        public async Task Create_AddsUser()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);
            
            var newUser = new User
            {
                Email = "user3@gmail.com",
                Password = "password3",
                Username = "user3"
            };
            
            var result = await controller.Create(newUser);
            
            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            var user = Assert.IsType<User>(createdResult.Value);
            Assert.Equal("user3", user.Username);
            Assert.Equal(3, await context.Users.CountAsync());
        }
        
        [Fact]
        public async Task UpdateUser_ReturnsNoContent_WhenSuccessful()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);

            var updatedUser = new User
            {
                Id = 1,
                Email = "user4@gmail.com",
                Username = "user4",
                Password = "password4"
            };

            var result = await controller.Update(1, updatedUser);

            Assert.IsType<NoContentResult>(result);

            var userInDb = await context.Users.FindAsync(1);
            Assert.Equal("user4", userInDb.Username);
        }
        
        [Fact]
        public async Task Update_ReturnsNotFound_WhenUserDoesNotExist()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);

            var updatedUser = new User
            {
                Id = 999,
                Email = "user5@gmail.com",
                Username = "user5",
                Password = "password5"
            };

            var result = await controller.Update(999, updatedUser);

            Assert.IsType<NotFoundResult>(result);
        }
        
        [Fact]
        public async Task UpdateUser_ReturnsBadRequest_WhenWrongData()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);

            var updatedUser = new User
            {
                Id = 1,
                Email = "user6@gmail.com",
                Username = "user6",
                Password = "password6"
            };

            var result = await controller.Update(2, updatedUser);

            Assert.IsType<BadRequestResult>(result);
        }
        
        [Fact]
        public async Task Delete_RemovesUser_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);
            
            var result = await controller.Delete(1);

            Assert.IsType<NoContentResult>(result);
            Assert.Null(await context.Users.FindAsync(1));
        }

        [Fact]
        public async Task DeleteUser_ReturnsNotFound_WhenMissing()
        {
            var context = GetInMemoryDbContext();
            var controller = new UserController(context);

            var result = await controller.Delete(999);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}