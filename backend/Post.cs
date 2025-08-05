namespace backend
{
    public class Post
    {
        public int Id { get; set; }
        public DateOnly Date { get; set; }
        public string Description { get; set; }
        public List<string> ImageUrls { get; set; } = new();
        public int UserId { get; set; }
    }
}