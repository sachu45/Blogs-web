import { ArrowLeft, MessageCircle, PenLine, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { blogApi } from "../api/blogApi.js";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Loader } from "../components/ui/Loader.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useAsync } from "../hooks/useAsync.js";
import { formatDate } from "../utils/date.js";

export function BlogPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const postState = useAsync();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: "", excerpt: "", content: "" });
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    postState.run(blogApi.get(slug)).then(({ post }) => {
      setForm({ title: post.title, excerpt: post.excerpt || "", content: post.content });
    }).catch(() => {});
  }, [slug, postState.run]);

  if (postState.loading) return <main className="full-loader"><Loader label="Loading post" /></main>;
  if (postState.error) return <main className="page container"><Alert>{postState.error}</Alert></main>;
  const post = postState.data?.post;
  if (!post) return null;

  const canManage = user && (user.role === "admin" || post.author?._id === user._id);
  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const savePost = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await blogApi.update(post._id, form);
      postState.setData(result);
      setEditing(false);
      if (result.post.slug !== slug) navigate(`/blog/${result.post.slug}`, { replace: true });
    } catch (caught) {
      setError(caught.message);
    } finally {
      setSaving(false);
    }
  };

  const removePost = async () => {
    if (!window.confirm("Delete this post?")) return;
    await blogApi.delete(post._id);
    navigate("/blog");
  };

  const addComment = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await blogApi.comment(post.slug, { body: comment });
      postState.setData(result);
      setComment("");
    } catch (caught) {
      setError(caught.message);
    } finally {
      setSaving(false);
    }
  };

  const removeComment = async (commentId) => {
    const result = await blogApi.deleteComment(post.slug, commentId);
    postState.setData(result);
  };

  return (
    <main className="page container blog-detail-page">
      <Link className="back-link" to="/blog"><ArrowLeft size={17} /> Back to blog</Link>
      <Alert>{error}</Alert>

      {editing ? (
        <form className="blog-form blog-edit-form" onSubmit={savePost}>
          <h1>Edit post</h1>
          <Input label="Title" name="title" value={form.title} onChange={setField} required minLength={3} maxLength={160} />
          <Input label="Excerpt" name="excerpt" value={form.excerpt} onChange={setField} maxLength={240} />
          <label className="field">
            <span className="field-label">Content</span>
            <textarea name="content" rows={10} value={form.content} onChange={setField} required minLength={10} maxLength={8000} />
          </label>
          <div className="blog-actions">
            <Button disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <article className="blog-article">
          <span className="eyebrow">{post.author?.name || "Author"} / {formatDate(post.createdAt)}</span>
          <div className="blog-title-row">
            <h1>{post.title}</h1>
            {canManage && (
              <div className="blog-actions">
                <Button type="button" variant="outline" onClick={() => setEditing(true)}><PenLine size={16} /> Edit</Button>
                <Button type="button" variant="outline" onClick={removePost}><Trash2 size={16} /> Delete</Button>
              </div>
            )}
          </div>
          {post.excerpt && <p className="detail-intro">{post.excerpt}</p>}
          <div className="post-content">{post.content}</div>
        </article>
      )}

      <section className="comments-panel">
        <h2><MessageCircle size={24} /> Comments</h2>
        {user ? (
          <form className="comment-form" onSubmit={addComment}>
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={4} required maxLength={1200} placeholder="Write a comment" />
            <Button disabled={saving || !comment.trim()}>Comment</Button>
          </form>
        ) : (
          <p><Link to="/login">Log in</Link> to comment.</p>
        )}

        <div className="comment-list">
          {(post.comments || []).map((item) => {
            const canDelete = user && (item.author?._id === user._id || canManage);
            return (
              <article className="comment-card" key={item._id}>
                <div>
                  <strong>{item.author?.name || "User"}</strong>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
                <p>{item.body}</p>
                {canDelete && <button className="comment-delete" onClick={() => removeComment(item._id)} aria-label="Delete comment"><Trash2 size={16} /></button>}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}