import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AdminLayout from "../../components/AdminLayout";
import ConfirmModal from "../../components/Confirmmodal";
import { ToastProvider, useToast } from "../../components/Toastprovider";
import {
  fetchImages,
  addImage,
  updateImage,
  deleteImage,
  clearGalleryError,
  MAX_GALLERY_IMAGES,
} from "../../redux/slices/gallerySlice";

// Toasts need to render inside the provider, so the provider wraps a
// separate inner component rather than AdminGallery itself.
const AdminGallery = () => (
  <ToastProvider>
    <AdminGalleryContent />
  </ToastProvider>
);

const AdminGalleryContent = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { items, status, actionError } = useSelector((state) => state.gallery);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchImages());
  }, [dispatch]);

  useEffect(() => {
    if (actionError) toast.error(actionError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionError]);

  const atLimit = items.length >= MAX_GALLERY_IMAGES && !editingId;

  const resetForm = () => {
    setTitle("");
    setFile(null);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearGalleryError());

    if (!editingId && !file) {
      toast.error("An image file is required.");
      return;
    }

    setSubmitting(true);

    if (editingId) {
      const result = await dispatch(updateImage({ id: editingId, title, file }));
      if (updateImage.fulfilled.match(result)) toast.success("Image updated.");
    } else {
      const result = await dispatch(addImage({ title, file }));
      if (addImage.fulfilled.match(result)) toast.success("Image added.");
    }

    setSubmitting(false);
    resetForm();
  };

  const handleEdit = (image) => {
    setEditingId(image._id);
    setTitle(image.title);
    setFile(null);
  };

  const handleDelete = (id) => setDeleteTarget(id);

  const confirmDelete = async () => {
    const id = deleteTarget;
    setDeleteTarget(null);
    const result = await dispatch(deleteImage(id));
    if (deleteImage.fulfilled.match(result)) toast.success("Image deleted.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-black/90">Gallery Images</h2>
        <span className="text-sm text-black/50">
          {items.length} / {MAX_GALLERY_IMAGES} used
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-sm rounded-sm p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-end mb-10"
      >
        <div className="flex-1 w-full">
          <label className="text-xs font-semibold text-black/60">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Lekki Coastal Road"
            className="w-full mt-1 border border-black/10 rounded-sm px-4 py-2.5 text-sm outline-none focus:border-[#256a48]"
          />
        </div>

        <div className="flex-1 w-full">
          <label className="text-xs font-semibold text-black/60">
            Image {editingId && "(leave empty to keep current)"}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full mt-1 text-sm"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            type="submit"
            disabled={submitting || atLimit}
            className="bg-[#256a48] text-white text-sm font-semibold px-6 py-2.5 rounded-sm shadow-md disabled:opacity-50 whitespace-nowrap flex-1 sm:flex-none"
          >
            {editingId ? "Save changes" : "Add image"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-semibold px-4 py-2.5 rounded-sm border border-black/10 flex-1 sm:flex-none"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {atLimit && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-sm px-4 py-2 mb-6">
          You&apos;ve reached the {MAX_GALLERY_IMAGES}-image limit. Delete an image to add a new one.
        </p>
      )}

      {status === "loading" && <p className="text-sm text-black/50">Loading...</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {items.map((image) => (
          <div key={image._id} className="bg-white rounded-sm shadow-sm overflow-hidden">
            <img
              src={image.imageUrl}
              alt={image.title}
              className="w-full aspect-square object-cover"
            />
            <div className="p-2.5 sm:p-3">
              <p className="text-xs sm:text-sm font-semibold text-black/80 truncate">
                {image.title}
              </p>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => handleEdit(image)}
                  className="text-xs font-semibold text-[#256a48]"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(image._id)}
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
        title="Delete this image?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminGallery;