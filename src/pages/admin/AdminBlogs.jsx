import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AdminLayout from "../../components/AdminLayout";
import ConfirmModal from "../../components/Confirmmodal";
import { ToastProvider, useToast } from "../../components/Toastprovider";
import {
  fetchBlogs,
  addBlog,
  updateBlog,
  deleteBlog,
  clearBlogError,
  MAX_BLOG_POSTS,
} from "../../redux/slices/blogSlice";

const emptyForm = { title: "", category: "", excerpt: "", content: "", date: "" };

// Toasts need to render inside the provider, so the provider wraps a
// separate inner component rather than AdminBlogs itself.
const AdminBlogs = () => (
  <ToastProvider>
    <AdminBlogsContent />
  </ToastProvider>
);

const AdminBlogsContent = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { items, status, actionError } = useSelector((state) => state.blog);

  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchBlogs());
  }, [dispatch]);

  useEffect(() => {
    if (actionError) toast.error(actionError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionError]);

  const atLimit = items.length >= MAX_BLOG_POSTS && !editingId;

  const resetForm = () => {
    setForm(emptyForm);
    setFile(null);
    setEditingId(null);
  };

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearBlogError());

    if (!editingId && !file) {
      toast.error("A cover image is required.");
      return;
    }

    setSubmitting(true);

    if (editingId) {
      const result = await dispatch(updateBlog({ id: editingId, ...form, file }));
      if (updateBlog.fulfilled.match(result)) toast.success("Blog post updated.");
    } else {
      const result = await dispatch(addBlog({ ...form, file }));
      if (addBlog.fulfilled.match(result)) toast.success("Blog post added.");
    }

    setSubmitting(false);
    resetForm();
  };

  const handleEdit = (blog) => {
    setEditingId(blog._id);
    setForm({
      title: blog.title,
      category: blog.category,
      excerpt: blog.excerpt,
      content: blog.content,
      date: blog.date,
    });
    setFile(null);
  };

  const handleDelete = (id) => setDeleteTarget(id);

  const confirmDelete = async () => {
    const id = deleteTarget;
    setDeleteTarget(null);
    const result = await dispatch(deleteBlog(id));
    if (deleteBlog.fulfilled.match(result)) toast.success("Blog post deleted.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-black/90">Blog Posts</h2>
        <span className="text-sm text-black/50">
          {items.length} / {MAX_BLOG_POSTS} used
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-sm rounded-sm p-4 sm:p-6 flex flex-col gap-4 mb-10"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-black/60">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/60">Category</label>
            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48]"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-black/60">Excerpt</label>
          <textarea
            name="excerpt"
            value={form.excerpt}
            onChange={handleChange}
            required
            rows={2}
            maxLength={300}
            className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48] resize-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-black/60">Content</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            required
            rows={6}
            className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48] resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="text-xs font-semibold text-black/60">
              Display date (optional, e.g. "Aug 28, 2026")
            </label>
            <input
              type="text"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/60">
              Cover image {editingId && "(leave empty to keep current)"}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full mt-1 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={submitting || atLimit}
            className="bg-[#256a48] text-white text-sm font-semibold px-6 py-2.5 rounded-sm shadow-md disabled:opacity-50 w-full sm:w-auto"
          >
            {editingId ? "Save changes" : "Add post"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-semibold px-4 py-2.5 rounded-sm border border-black/10 w-full sm:w-auto"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {atLimit && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-sm px-4 py-2 mb-6">
          You&apos;ve reached the {MAX_BLOG_POSTS}-post limit. Delete a post to add a new one.
        </p>
      )}
      {status === "loading" && <p className="text-sm text-black/50">Loading...</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((blog) => (
          <div
            key={blog._id}
            className="bg-white rounded-sm shadow-sm overflow-hidden flex flex-col sm:flex-row"
          >
            <img
              src={blog.image}
              alt={blog.title}
              className="w-full h-40 sm:w-32 sm:h-auto object-cover"
            />
            <div className="p-4 flex-1 min-w-0">
              <p className="text-xs text-black/50">{blog.date}</p>
              <p className="text-sm font-semibold text-black/80 wrap-break-words">{blog.title}</p>
              <p className="text-xs text-black/50 mt-1">{blog.category}</p>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => handleEdit(blog)}
                  className="text-xs font-semibold text-[#256a48]"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(blog._id)}
                  className="text-xs font-semibold text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this blog post?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminBlogs;