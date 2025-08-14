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
    public class PostControllerTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()).Options;

            var context = new AppDbContext(options);

            context.Posts.AddRange(
                new Post { Id = 1, Date = DateOnly.FromDateTime(DateTime.Now), Description = "a", UserId = 1 },
                new Post { Id = 2, Date = DateOnly.FromDateTime(DateTime.Now), Description = "b", UserId = 2 }
            );
            context.SaveChanges();

            return context;
        }

        [Fact]
        public async Task Get_ReturnsAllPosts()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var result = await controller.Get();

            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var posts = Assert.IsAssignableFrom<IEnumerable<Post>>(okResult.Value);
            Assert.Equal(2, ((List<Post>)posts).Count);
        }

        [Fact]
        public async Task GetById_ReturnsPost_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);
            
            var result = await controller.GetById(1);

            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var post = Assert.IsType<Post>(okResult.Value);
            Assert.Equal(1, post.Id);
        }

        [Fact]
        public async Task GetById_ReturnsPostNotFound_WhenMissing()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var result = await controller.GetById(999);

            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task Create_AddsPost()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);
            
            var newPost = new Post
            {
                Date = DateOnly.FromDateTime(DateTime.Now),
                Description = "c",
                UserId = 3,
                ImageUrls = [""]
            };
            
            var result = await controller.Create(newPost);

            var createdResult = Assert.IsType<CreatedAtRouteResult>(result.Result);
            var post = Assert.IsType<Post>(createdResult.Value);
            Assert.Equal("c", post.Description);
            Assert.Equal(3, await context.Posts.CountAsync());
        }
        
        [Fact]
        public async Task UpdatePost_ReturnsNoContent_WhenSuccessful()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var updatedPost = new Post
            {
                Id = 1,
                Date = DateOnly.FromDateTime(DateTime.Now),
                Description = "d",
                UserId = 1,
                ImageUrls = [""]
            };

            var result = await controller.Update(1, updatedPost);

            Assert.IsType<NoContentResult>(result);

            var postInDb = await context.Posts.FindAsync(1);
            Assert.Equal("d", postInDb.Description);
        }

        [Fact]
        public async Task Update_ReturnsNotFound_WhenPostDoesNotExist()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var updatedPost = new Post
            {
                Id = 999,
                Date = DateOnly.FromDateTime(DateTime.Now),
                Description = "e",
                UserId = 1,
                ImageUrls = [""]
            };

            var result = await controller.Update(999, updatedPost);

            Assert.IsType<NotFoundResult>(result);
        }
        
        [Fact]
        public async Task UpdatePost_ReturnsBadRequest_WhenWrongData()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var updatedPost = new Post
            {
                Id = 1,
                Date = DateOnly.FromDateTime(DateTime.Now),
                Description = "f",
                UserId = 1,
                ImageUrls = [""]
            };

            var result = await controller.Update(2, updatedPost);

            Assert.IsType<BadRequestResult>(result);
        }

        [Fact]
        public async Task Delete_RemovesPost_WhenFound()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);
            
            var result = await controller.Delete(1);

            Assert.IsType<NoContentResult>(result);
            Assert.Null(await context.Posts.FindAsync(1));
        }

        [Fact]
        public async Task DeletePost_ReturnsNotFound_WhenMissing()
        {
            var context = GetInMemoryDbContext();
            var controller = new PostController(context);

            var result = await controller.Delete(999);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}
