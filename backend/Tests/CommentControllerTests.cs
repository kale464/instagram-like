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
    public class CommentControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()).Options;

            var context = new AppDbContext(options);
            context.Comments.AddRange(
                new Comment { Id = 1, Content = "a", PostId = 1, UserId = 1 },
                new Comment { Id = 2, Content = "b", PostId = 2, UserId = 2 }
            );
            context.SaveChanges();
            
            return context;
        }

        [Fact]
        public async Task Get_ReturnsAllComments()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);
            
            var result = await controller.Get();
            
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var comments = Assert.IsAssignableFrom<IEnumerable<Comment>>(okResult.Value);
            Assert.Equal(2, ((List<Comment>)comments).Count);
        }

        [Fact]
        public async Task GetById_ReturnsComment_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);

            var result = controller.GetById(1);
            
            var actionResult = await controller.GetById(1);
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            Assert.IsType<Comment>(okResult.Value);
        }
        
        [Fact]
        public async Task GetById_ReturnsCommentNotFound_WhenNotFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);
            
            var result = await controller.GetById(999);

            Assert.IsType<NotFoundResult>(result.Result);
        }
        
        [Fact]
        public async Task Create_AddsComment()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);
            
            var newComment = new Comment
            {
                Content = "c",
                PostId = 3,
                UserId = 3
            };
            
            var result = await controller.Create(newComment);
            
            var createdResult = Assert.IsType<CreatedAtRouteResult>(result.Result);
            var comment = Assert.IsType<Comment>(createdResult.Value);
            Assert.Equal("c", comment.Content);
            Assert.Equal(3, await context.Comments.CountAsync());
        }
        
        [Fact]
        public async Task UpdateComment_ReturnsNoContent_WhenSuccessful()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);

            var updatedComment = new Comment
            {
                Id = 1,
                PostId = 1,
                Content = "d",
                UserId = 1
            };

            var result = await controller.Update(1, updatedComment);

            Assert.IsType<NoContentResult>(result);

            var commentInDb = await context.Comments.FindAsync(1);
            Assert.Equal("d", commentInDb.Content);
        }
        
        [Fact]
        public async Task Update_ReturnsNotFound_WhenCommentDoesNotExist()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);

            var updatedComment = new Comment
            {
                Id = 999,
                PostId = 1,
                Content = "e",
                UserId = 1
            };

            var result = await controller.Update(999, updatedComment);

            Assert.IsType<NotFoundResult>(result);
        }
        
        [Fact]
        public async Task UpdateComment_ReturnsBadRequest_WhenWrongData()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);

            var updatedComment = new Comment
            {
                Id = 1,
                PostId = 1,
                Content = "f",
                UserId = 1
            };

            var result = await controller.Update(2, updatedComment);

            Assert.IsType<BadRequestResult>(result);
        }
        
        [Fact]
        public async Task Delete_RemovesComment_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);
            
            var result = await controller.Delete(1);

            Assert.IsType<NoContentResult>(result);
            Assert.Null(await context.Comments.FindAsync(1));
        }

        [Fact]
        public async Task DeleteComment_ReturnsNotFound_WhenMissing()
        {
            var context = GetInMemoryDbContext();
            var controller = new CommentController(context);

            var result = await controller.Delete(999);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}