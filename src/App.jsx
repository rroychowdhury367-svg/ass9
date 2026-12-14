import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:3001/blogs";

function App() {

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);

  const [form, setForm] = useState({
    title: "",
    author: "",
    content: "",
    imageUrl: "",
    videoUrl: ""
  });

  // Count Words
  const wordCount = form.content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Fetch Blogs
  const fetchBlogs = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch blogs");
      }

      const data = await response.json();

      setBlogs(data);

    } catch (err) {

      setError(
        "Unable to load blogs. Please start JSON Server."
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Handle Input
  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));

  };

  // Reset Form
  const resetForm = () => {

    setForm({
      title: "",
      author: "",
      content: "",
      imageUrl: "",
      videoUrl: ""
    });

    setEditingId(null);

  };

  // Add and Update Blog
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.author.trim() ||
      !form.content.trim()
    ) {

      alert("Please fill all required fields.");
      return;

    }

    if (wordCount > 1000) {

      alert("Maximum 1000 words allowed.");
      return;

    }

    const blogData = {

      title: form.title.trim(),
      author: form.author.trim(),
      content: form.content.trim(),
      imageUrl: form.imageUrl.trim(),
      videoUrl: form.videoUrl.trim(),

      createdAt: editingId
        ? blogs.find(b => String(b.id) === String(editingId))?.createdAt
        : new Date().toISOString().split("T")[0]

    };

    try {

      setError("");

      const response = await fetch(
        editingId
          ? `${API_URL}/${editingId}`
          : API_URL,
        {
          method: editingId ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(blogData)

        }
      );

      if (!response.ok) {
        throw new Error("Unable to save blog");
      }

      await fetchBlogs();

      resetForm();

      alert(
        editingId
          ? "Blog updated successfully!"
          : "Blog published successfully!"
      );

    } catch (err) {

      setError("Unable to save blog. Please try again.");

    }

  };

  // Edit Blog
  const editBlog = (blog) => {

    setForm({

      title: blog.title,
      author: blog.author,
      content: blog.content,
      imageUrl: blog.imageUrl || "",
      videoUrl: blog.videoUrl || ""

    });

    setEditingId(blog.id);

    setSelectedBlog(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };

  // Delete Blog
  const deleteBlog = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) return;

    try {

      const response = await fetch(
        `${API_URL}/${id}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setSelectedBlog(null);

      await fetchBlogs();

      alert("Blog deleted successfully!");

    } catch (err) {

      setError("Unable to delete blog.");

    }

  };

  // Search Blog
  const filteredBlogs = blogs.filter(blog => {

    const keyword = search.toLowerCase();

    return (
      blog.title.toLowerCase().includes(keyword) ||
      blog.author.toLowerCase().includes(keyword) ||
      blog.content.toLowerCase().includes(keyword)
    );

  });

  return (

    <div className="app">

      {/* Header */}

      <header className="header">

        <h1>📝 My Blog Application</h1>

        <p>Create, Read, Update and Delete Blogs</p>

      </header>

      <main className="container">

        {/* Blog Form */}

        <section className="form-section">

          <h2>
            {editingId ? "✏️ Edit Blog" : "➕ Create New Blog"}
          </h2>

          <form onSubmit={handleSubmit}>

            <label>Blog Title *</label>

            <input
              type="text"
              name="title"
              placeholder="Enter blog title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <label>Author Name *</label>

            <input
              type="text"
              name="author"
              placeholder="Enter author name"
              value={form.author}
              onChange={handleChange}
              required
            />

            <label>Blog Content *</label>

            <textarea
              name="content"
              placeholder="Write your blog content..."
              value={form.content}
              onChange={handleChange}
              rows="7"
              required
            />

            <div className={
              wordCount > 1000
                ? "word-count error-text"
                : "word-count"
            }>
              Word Count: {wordCount}/1000
            </div>

            <label>Image URL (Optional)</label>

            <input
              type="url"
              name="imageUrl"
              placeholder="Enter image URL"
              value={form.imageUrl}
              onChange={handleChange}
            />

            <label>Video URL (Optional)</label>

            <input
              type="url"
              name="videoUrl"
              placeholder="Enter video URL"
              value={form.videoUrl}
              onChange={handleChange}
            />

            <div className="form-buttons">

              <button
                type="submit"
                disabled={wordCount > 1000}
              >
                {editingId ? "Update Blog" : "Publish Blog"}
              </button>

              {editingId && (

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              )}

            </div>

          </form>

        </section>

        {/* Blog List */}

        <section className="blogs-section">

          <div className="blog-heading">

            <h2>📚 All Blog Posts</h2>

            <input
              type="search"
              placeholder="🔍 Search blogs..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          {/* Loading */}

          {loading && (

            <div className="message">
              <h3>⏳ Loading blogs...</h3>
            </div>

          )}

          {/* Error */}

          {!loading && error && (

            <div className="error-message">

              <p>{error}</p>

              <button onClick={fetchBlogs}>
                Retry
              </button>

            </div>

          )}

          {/* No Blogs */}

          {!loading && !error && blogs.length === 0 && (

            <div className="message">
              <h3>No blogs available.</h3>
              <p>Create your first blog post!</p>
            </div>

          )}

          {/* No Search Result */}

          {!loading && !error &&
            blogs.length > 0 &&
            filteredBlogs.length === 0 && (

              <div className="message">
                <h3>No matching blogs found.</h3>
              </div>

            )}

          {/* Blog Cards */}

          {!loading && !error && (

            <div className="blog-grid">

              {filteredBlogs.map(blog => (

                <div className="blog-card" key={blog.id}>

                  {blog.imageUrl && (

                    <img
                      src={blog.imageUrl}
                      alt={blog.title}
                      className="blog-image"
                    />

                  )}

                  <div className="blog-content">

                    <h3>{blog.title}</h3>

                    <p className="author">
                      ✍️ By {blog.author}
                    </p>

                    <p className="date">
                      📅 {blog.createdAt}
                    </p>

                    <p className="description">
                      {blog.content.slice(0, 150)}
                      {blog.content.length > 150 ? "..." : ""}
                    </p>

                    <div className="card-buttons">

                      <button
                        onClick={() => setSelectedBlog(blog)}
                      >
                        View
                      </button>

                      <button
                        className="edit-btn"
                        onClick={() => editBlog(blog)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteBlog(blog.id)}
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

      {/* View Blog Modal */}

      {selectedBlog && (

        <div
          className="modal-overlay"
          onClick={() => setSelectedBlog(null)}
        >

          <div
            className="modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="close-btn"
              onClick={() => setSelectedBlog(null)}
            >
              ✕
            </button>

            <h2>{selectedBlog.title}</h2>

            <p className="author">
              ✍️ By {selectedBlog.author}
            </p>

            <p className="date">
              📅 {selectedBlog.createdAt}
            </p>

            {selectedBlog.imageUrl && (

              <img
                src={selectedBlog.imageUrl}
                alt={selectedBlog.title}
                className="modal-image"
              />

            )}

            <p className="full-content">
              {selectedBlog.content}
            </p>

            {selectedBlog.videoUrl && (

              <p>
                🎥 <a
                  href={selectedBlog.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Watch Video
                </a>
              </p>

            )}

            <div className="modal-buttons">

              <button
                className="edit-btn"
                onClick={() => editBlog(selectedBlog)}
              >
                Edit Blog
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteBlog(selectedBlog.id)}
              >
                Delete Blog
              </button>

            </div>

          </div>

        </div>

      )}

      {/* Footer */}

      <footer>
        <p>© 2026 My Blog Application | Developed using React.js</p>
      </footer>

    </div>

  );

}

export default App;