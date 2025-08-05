using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class CommentController : ControllerBase
    {
        private readonly ILogger<CommentController> _logger;

        public CommentController(ILogger<CommentController> logger)
        {
            _logger = logger;
        }

        [HttpGet(Name = "GetComments")]
        public IEnumerable<Comment> Get()
        {
            return Enumerable.Range(1, 5).Select(index => new Comment
            {
                Id = index,
                Content = $"This is comment number {index}",
                PostId = 1,
                UserId = 1
            }).ToArray();
        }
    }
}