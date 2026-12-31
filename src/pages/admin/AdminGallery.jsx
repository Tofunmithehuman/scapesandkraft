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
import { Video, FilePreview } from "../../components/Media";
import { checkFile, MEDIA_ACCEPT, MAX_IMAGE_MB, MAX_VIDEO_MB } from "../../utils/media";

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
  const [progress, setProgress] = useState(0);
  const [inputKey, setInputKey] = useState(0); // remounts the file input to clear it
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchImages());
  }, [dispatch]);

  useEffect(() => {
    if (actionError) toast.error(actionError);
  }, [actionError]);

  const atLimit = items.length >= MAX_GALLERY_IMAGES && !editingId;

  const resetForm = () => {
    setTitle("");
    setFile(null);
    setEditingId(null);
    setInputKey((k) => k + 1);
  };

  const handleFileChange = (e) => {
    const picked = e.target.files[0] || null;
    const problem = picked && checkFile(picked);
    if (problem) {
      toast.error(problem);
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearGalleryError());

    if (!editingId && !file) {
      toast.error("An image or video file is required.");
      return;
    }

    setSubmitting(true);
    setProgress(0);

    const action = editingId ? updateImage : addImage;
    const result = await dispatch(
      action({ id: editingId, title, file, onProgress: setProgress }),
    );

    setSubmitting(false);

    // Keep the form filled in if the upload failed, so it can be retried
    if (action.fulfilled.match(result)) {
      toast.success(editingId ? "Item updated." : "Item added.");
      resetForm();
    }
  };

  const handleEdit = (image) => {
    setEditingId(image._id);
    setTitle(image.title);
    setFile(null);
    setInputKey((k) => k + 1);
  };

  const handleDelete = (id) => setDeleteTarget(id);

  const confirmDelete = async () => {
    const id = deleteTarget;
    setDeleteTarget(null);
    const result = await dispatch(deleteImage(id));
    if (deleteImage.fulfilled.match(result)) toast.success("Item deleted.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-black/90">
          Gallery
        </h2>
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
            Image or video {editingId && "(leave empty to keep current)"}
          </label>
          <input
            key={inputKey}
            type="file"
            accept={MEDIA_ACCEPT}
            onChange={handleFileChange}
            className="w-full mt-1 text-sm"
          />
          <p className="text-xs text-black/50 mt-1">
            Images up to {MAX_IMAGE_MB}MB, videos up to {MAX_VIDEO_MB}MB
          </p>
          {file && (
            <FilePreview file={file} className="mt-2 h-24 rounded-sm object-cover" />
          )}
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            type="submit"
            disabled={submitting || atLimit}
            className="bg-[#256a48] text-white text-sm font-semibold px-6 py-2.5 rounded-sm shadow-md disabled:opacity-50 whitespace-nowrap flex-1 sm:flex-none"
          >
            {submitting
              ? progress < 100
                ? `Uploading ${progress}%`
                : "Processing..."
              : editingId
                ? "Save changes"
                : "Add to gallery"}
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
          You&apos;ve reached the {MAX_GALLERY_IMAGES}-item limit. Delete
          one to add something new.
        </p>
      )}

      {status === "loading" && (
        <p className="text-sm text-black/50">Loading...</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {items.map((image) => (
          <div
            key={image._id}
            className="bg-white rounded-sm shadow-sm overflow-hidden"
          >
            {image.mediaType === "video" ? (
              <Video
                url={image.imageUrl}
                controls
                className="w-full aspect-square object-cover"
              />
            ) : (
              <img
                src={image.imageUrl}
                alt={image.title}
                className="w-full aspect-square object-cover"
              />
            )}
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
        title="Delete this item?"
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