using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class CommentController : ControllerBase
    {
        private static List<Comment> _comments = new List<Comment>
        {
            new Comment { Id = 1, UserId = 3, PostId = 1, Content = "C'est magnifique !" },
            new Comment { Id = 2, UserId = 2, PostId = 2, Content = "Trop mignon !"},
            new Comment { Id = 3, UserId = 1, PostId = 1, Content = "J'adore !"}
        };
        
        private readonly ILogger<CommentController> _logger;

        public CommentController(ILogger<CommentController> logger)
        {
            _logger = logger;
        }

        [HttpGet(Name = "GetComments")]
        public ActionResult<IEnumerable<Comment>> Get()
        {
            return Ok(_comments);
        }

        [HttpGet("{id}", Name = "GetCommentById")]
        public ActionResult<Comment> GetById(int id)
        {
            var comment = _comments.FirstOrDefault(c => c.Id == id);
            if (comment == null)
            {
                return NotFound();
            }
            return Ok(comment);
        }

        [HttpPost]
        public ActionResult<Comment> Create(Comment newComment)
        {
            newComment.Id = _comments.Count > 0 ? _comments.Max(c => c.Id) + 1 : 1;
            _comments.Add(newComment);
            return CreatedAtRoute("GetCommentById", new { id = newComment.Id }, newComment);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, Comment comment)
        {
            var existingComment = _comments.FirstOrDefault(c => c.Id == id);
            if (existingComment == null)
            {
                return NotFound();
            }
            existingComment.Content = comment.Content;
            existingComment.PostId = comment.PostId;
            existingComment.UserId = comment.UserId;
            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var comment = _comments.FirstOrDefault(c => c.Id == id);
            if (comment == null)
            {
                return NotFound();
            }
            _comments.Remove(comment);
            return NoContent();
        }
    }
}