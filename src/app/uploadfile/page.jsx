"use client";

import { useEffect, useRef, useState } from "react";
import { uploadFileAction } from "@/app/actions/upload";

export default function UploadTestPage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [images, setImages] = useState([]);
  const [activeDeleteId, setActiveDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const holdTimerRef = useRef(null);

  
  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch("/api/gallery", { cache: "no-store" });
        const data = await res.json();
        if (res.ok && Array.isArray(data.images)) {
          setImages(data.images);
        }
      } catch (err) {
        console.error("Gallery load error:", err);
      }
    };

    fetchGallery();

    return () => clearTimeout(holdTimerRef.current);
  }, []);

  const startHold = (id) => {
    clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      setActiveDeleteId(id);
    }, 600);
  };

  const cancelHold = () => {
    clearTimeout(holdTimerRef.current);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setStatusMsg("");
    setPreviewUrl(selected ? URL.createObjectURL(selected) : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatusMsg("Pehle koi image select karo.");
      return;
    }

    setLoading(true);
    setStatusMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const upRes = await uploadFileAction(formData);
      if (!upRes.success || !upRes.url) {
        setStatusMsg(upRes.message || "Cloudinary upload fail ho gaya.");
        return;
      }

      const saveRes = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: upRes.url,
          publicId: upRes.publicId || "",
          name: file.name,
        }),
      });
      const saveData = await saveRes.json();

      if (!saveRes.ok || !saveData.image) {
        setStatusMsg(saveData.message || "DB mein save nahi ho saka.");
        return;
      }

      setImages((prev) => [saveData.image, ...prev]);
      setFile(null);
      setPreviewUrl("");
      setStatusMsg("Image upload aur save ho gayi!");
    } catch {
      setStatusMsg("Error aaya, dobara try karo.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteImage = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/gallery/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setImages((prev) => prev.filter((img) => img._id !== id));
        if (activeDeleteId === id) setActiveDeleteId(null);
        setStatusMsg("Image delete ho gayi.");
      } else {
        const data = await res.json();
        setStatusMsg(data.message || "Delete nahi ho saka.");
      }
    } catch {
      setStatusMsg("Delete karte waqt error aaya.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="mx-auto max-w-4xl select-none p-6 flex flex-col items-center justify-center"
      onClick={() => setActiveDeleteId(null)}
    >
      <h1 className="mb-4 text-xl font-bold">Upload Images</h1>

      <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="rounded border p-2"
        />

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="h-36 w-36 rounded border object-cover"
          />
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload to Cloudinary"}
        </button>
      </form>

      {statusMsg && <p className="mt-3 text-sm font-medium">{statusMsg}</p>}

      <div className=" mt-8 relative w-full ">
        <h2 className="mb-1 text-xl font-semibold ">Uploaded Images :</h2>
        <p className="mb-4 text-xs text-gray-500">
          press &amp;  hold for Delete option.
        </p>

        {images.length === 0 ? (
          <p className="text-sm text-gray-500">Abhi koi image saved nahi hai.</p>
        ) : (
          <div className="pl-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {images.map((img) => {
              const showDelete = activeDeleteId === img._id;

              return (
                <div
                  key={img._id}
                  onMouseDown={() => startHold(img._id)}
                  onMouseUp={cancelHold}
                  onMouseLeave={cancelHold}
                  onTouchStart={() => startHold(img._id)}
                  onTouchEnd={cancelHold}
                  onTouchCancel={cancelHold}
                  onClick={(e) => e.stopPropagation()}
                  className="rounded border p-2"
                >
                  <img
                    src={img.url}
                    alt={img.name}
                    draggable={false}
                    className="h-32 w-full rounded object-cover"
                  />
                  <p className="mt-2 truncate text-xs text-gray-600">{img.name}</p>

                  {showDelete && (
                    <button
                      type="button"
                      disabled={deletingId === img._id}
                      onClick={() => handleDeleteImage(img._id)}
                      className="mt-2 w-full rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {deletingId === img._id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}