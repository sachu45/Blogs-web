import { MessageCircle, PenLine, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { blogApi } from "../api/blogApi.js";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Pagination } from "../components/ui/Pagination.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useAsync } from "../hooks/useAsync.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { formatDate } from "../utils/date.js";

const emptyPost = { title: "", excerpt: "", content: "" };

export function BlogPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const listing = useAsync({ posts: [] });
  const [filters, setFilters] = useState({ search: "", sort: "newest", page: 1, limit: 9 });
  const [form, setForm] = useState(emptyPost);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const debouncedSearch = useDebounce(filters.search);

  useEffect(() => {
    listing.run(blogApi.list({ ...filters, search: debouncedSearch })).catch(() => {});
  }, [debouncedSearch, filters.sort, filters.page, listing.run]);

  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submitPost = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const result = await blogApi.create(form);
      setForm(emptyPost);
      navigate(`/blog/${result.post.slug}`);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page container blog-page">
      <header className="catalog-header">
        <span className="eyebrow">Community notes</span>
        <h1>Blog posts and conversations.</h1>
        <p>Read updates from users, share a post, and keep the discussion going in comments.</p>
      </header>

      <section className="blog-workspace">
        {user ? (
          <form className="blog-form" onSubmit={submitPost}>
            <h2><PenLine size={22} /> Create post</h2>
            <Alert>{formError}</Alert>
            <Input label="Title" name="title" value={form.title} onChange={setField} required minLength={3} maxLength={160} />
            <Input label="Excerpt" name="excerpt" value={form.excerpt} onChange={setField} maxLength={240} />
            <label className="field">
              <span className="field-label">Content</span>
              <textarea name="content" rows={8} value={form.content} onChange={setField} required minLength={10} maxLength={8000} />
            </label>
            <Button disabled={saving}>{saving ? "Publishing..." : "Publish post"}</Button>
          </form>
        ) : (
          <div className="blog-form blog-auth-box">
            <h2>Start writing</h2>
            <p>Log in to create posts and join the comment threads.</p>
            <Link className="button button-primary" to="/login">Log in</Link>
          </div>
        )}

        <div className="blog-list-area">
          <div className="filters blog-filters">
            <label className="search-field">
              <Search size={17} />
              <input
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value, page: 1 }))}
                placeholder="Search posts"
              />
            </label>
            <select className="input" value={filters.sort} onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title</option>
            </select>
          </div>
          <Alert>{listing.error}</Alert>
          <div className="blog-grid">
            {(listing.data?.posts || []).map((post) => (
              <Link className="blog-card" to={`/blog/${post.slug}`} key={post._id}>
                <span className="eyebrow">{post.author?.name || "Author"} / {formatDate(post.createdAt)}</span>
                <h2>{post.title}</h2>
                <p>{post.excerpt || `${post.content.slice(0, 140)}...`}</p>
                <span className="comment-count"><MessageCircle size={16} /> {post.comments?.length || 0} comments</span>
              </Link>