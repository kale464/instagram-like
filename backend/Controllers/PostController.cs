using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class PostController : ControllerBase
    {
        private readonly ILogger<PostController> _logger;

        public PostController(ILogger<PostController> logger)
        {
            _logger = logger;
        }

        [HttpGet(Name = "GetPosts")]
        public IEnumerable<Post> Get()
        {
            return Enumerable.Range(1, 5).Select(index => new Post
                {
                    Id = index,
                    Date = DateOnly.FromDateTime(DateTime.Now.AddDays(-index)),
                    Description = $"Post number {index}",
                    ImageUrls = Enumerable.Range(1, Random.Shared.Next(1, 11))
                        .Select(i => $"https://example.com/images/post{index}_img{i}.jpg")
                        .ToList(),
                    UserId = 1
                }).ToArray();
        }
    }
}