using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class PostController : ControllerBase
    {
        private static List<Post> _posts = new List<Post>
        {
            new Post { Id = 1, Date = new DateOnly(2025, 08, 01), UserId = 2, Description = "Paysage", ImageUrls = new List<string>{ "https://www.photo-paysage.com/albums/userpics/10001/thumb_Reflets-lac_Vallon-montagne-alpes-foret-IMG_1831.jpeg", "https://www.tousapied.be//content/uploads/2020/10/lili-popper-lu15z1m_KfM-unsplash-1400x787.jpg" }},
            new Post { Id = 2, Date = new DateOnly(2025, 06, 04), UserId = 1, Description = "Mon animal", ImageUrls = new List<string>{ "https://ik.imagekit.io/yynn3ntzglc/cms/1_contenu_1200x841_px_12_79f011f92a_poeN1uWv7.jpg" }},
            new Post { Id = 3, Date = new DateOnly(2025, 08, 05), UserId = 3, Description = "Le repas du jour", ImageUrls = new List<string>{ "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA6x_arPOw5ObSUIGTn-r7iRfvG1mXyuf_jA&s" }}
        };
        
        private readonly ILogger<PostController> _logger;

        public PostController(ILogger<PostController> logger)
        {
            _logger = logger;
        }

        [HttpGet(Name = "GetPosts")]
        public ActionResult<IEnumerable<Post>> Get()
        {
            return Ok(_posts);
        }

        [HttpGet("{id}", Name = "GetPostById")]
        public ActionResult<Post> GetById(int id)
        {
            var post = _posts.FirstOrDefault(p => p.Id == id);
            if (post == null)
            {
                return NotFound();
            }
            return Ok(post);
        }

        [HttpPost]
        public ActionResult<Post> Create(Post newPost)
        {
            newPost.Id = _posts.Count > 0 ? _posts.Max(p => p.Id) + 1 : 1;
            _posts.Add(newPost);
            return CreatedAtRoute("GetPostById", new { id = newPost.Id }, newPost);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, Post post)
        {
            var existingPost = _posts.FirstOrDefault(p => p.Id == id);
            if (existingPost == null)
            {
                return NotFound();
            }
            existingPost.Date = post.Date;
            existingPost.UserId = post.UserId;
            existingPost.Description = post.Description;
            existingPost.ImageUrls = post.ImageUrls;
            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var post = _posts.FirstOrDefault(p => p.Id == id);
            if (post == null)
            {
                return NotFound();
            }
            _posts.Remove(post);
            return NoContent();
        }
    }
}