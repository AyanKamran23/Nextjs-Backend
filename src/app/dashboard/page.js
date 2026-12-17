"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { uploadFileAction } from "@/app/actions/upload";
import Link from "next/link";  

export default function DashboardPage() {
  const { data: session, status } = useSession();

  const [items, setItems] = useState([]);
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Dashboard heading ke saath sirf ek avatar state + long-press remove state
  const [dashboardAvatar, setDashboardAvatar] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [showAvatarRemoveOption, setShowAvatarRemoveOption] = useState(false);
  const avatarHoldTimerRef = useRef(null);

  const [loadingItems, setLoadingItems] = useState(true);
  const [addingItem, setAddingItem] = useState(false);
  const [savingEditId, setSavingEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchItems = useCallback(async () => {
    setLoadingItems(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/add", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.message || "Items load nahi ho sake.");
        setItems([]);
        return;
      }

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.data)
        ? data.data
        : [];

      setItems(list);

      const savedAvatar =
        data.avatarUrl ||
        list.find((it) => typeof it.imageUrl === "string" && it.imageUrl)
          ?.imageUrl ||
        "";
      if (savedAvatar) {
        setDashboardAvatar(savedAvatar);
      }
    } catch {
      setErrorMsg("Network error aaya items load karte waqt.");
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      fetchItems();
    } else if (status === "unauthenticated") {
      setLoadingItems(false);
    }
  }, [status, fetchItems]);

  useEffect(() => {
    return () => clearTimeout(avatarHoldTimerRef.current);
  }, []);

  const startAvatarHold = () => {
    if (!dashboardAvatar || uploadingAvatar || removingAvatar) return;
    clearTimeout(avatarHoldTimerRef.current);
    avatarHoldTimerRef.current = setTimeout(() => {
      setShowAvatarRemoveOption(true);
    }, 600);
  };

  const cancelAvatarHold = () => {
    clearTimeout(avatarHoldTimerRef.current);
  };

  const handleDashboardAvatarChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setUploadingAvatar(true);
    setShowAvatarRemoveOption(false);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", selected);

      const upRes = await uploadFileAction(formData);
      if (!upRes?.success || !upRes?.url) {
        setErrorMsg(upRes?.message || "Failed to upload image.");
        return;
      }

      setDashboardAvatar(upRes.url);

      if (items[0]?._id) {
        const patchRes = await fetch(`/api/add/${items[0]._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: upRes.url }),
        });
        const patchData = await patchRes.json().catch(() => ({}));

        if (patchRes.ok && patchData.success && patchData.item) {
          setItems((prev) =>
            prev.map((it) => (it._id === items[0]._id ? patchData.item : it))
          );
        }
      }
    } catch {
      setErrorMsg("Failed to upload image.");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleRemoveDashboardAvatar = async () => {
    if (!dashboardAvatar || removingAvatar) return;

    setRemovingAvatar(true);
    setErrorMsg("");

    try {
      const targetItem = items.find((it) => it.imageUrl) || items[0];

      if (targetItem?._id) {
        const patchRes = await fetch(`/api/add/${targetItem._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: "" }),
        });
        const patchData = await patchRes.json().catch(() => ({}));

        if (!patchRes.ok || !patchData.success) {
          setErrorMsg(patchData.message || "Avatar remove nahi ho saka.");
          return;
        }

        setItems((prev) =>
          prev.map((it) => (it._id === targetItem._id ? patchData.item : it))
        );
      }

      setDashboardAvatar("");
      setShowAvatarRemoveOption(false);
    } catch {
      setErrorMsg("Avatar remove karte waqt error aaya.");
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newText.trim()) return;

    setAddingItem(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newText.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.success === false) {
        setErrorMsg(data.message || "Item add nahi ho saka.");
        return;
      }

      const createdItem = data.item || data.data || data;
      if (createdItem && createdItem._id) {
        setItems((prev) => [createdItem, ...prev]);
      } else {
        await fetchItems();
      }
      setNewText("");
    } catch {
      setErrorMsg("Network error aaya item add karte waqt.");
    } finally {
      setAddingItem(false);
    }
  };

  const startEditing = (item) => {
    setEditingId(item._id);
    setEditingText(item.text || "");
    setErrorMsg("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText("");
  };

  const handleSaveEdit = async (id) => {
    if (!editingText.trim()) {
      setErrorMsg("Text zaroori hai.");
      return;
    }

    setSavingEditId(id);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/add/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: editingText.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Update nahi ho saka.");
        return;
      }

      setItems((prev) =>
        prev.map((it) => (it._id === id ? data.item : it))
      );
      setEditingId(null);
      setEditingText("");
    } catch {
      setErrorMsg("Network error aaya edit save karte waqt.");
    } finally {
      setSavingEditId(null);
    }
  };

  const handleDeleteItem = async (id) => {
    setDeletingId(id);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/add/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Item delete nahi ho saka.");
        return;
      }

      setItems((prev) => prev.filter((it) => it._id !== id));
    } catch {
      setErrorMsg("Network error aaya item delete karte waqt.");
    } finally {
      setDeletingId(null);
    }
  };

  const currentUserId = session?.user?.id?.toString() || "";
  const currentRole = (session?.user?.role || "USER").toString().toUpperCase();

  return (
    <div
      className="mx-auto max-w-2xl p-6"
      onClick={() => setShowAvatarRemoveOption(false)}
    >
      {/* Header: Sirf ek circular '+' avatar Dashboard ke saath */}
      <div className="flex items-start justify-between border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="relative flex select-none flex-col items-center">
            <label
              title={
                dashboardAvatar
                  ? "Click karke change karein ya press & hold karke remove karein"
                  : "Avatar add karein"
              }
              onMouseDown={startAvatarHold}
              onMouseUp={cancelAvatarHold}
              onMouseLeave={cancelAvatarHold}
              onTouchStart={startAvatarHold}
              onTouchEnd={cancelAvatarHold}
              onTouchCancel={cancelAvatarHold}
              onClick={(e) => e.stopPropagation()}
              className="relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-400 hover:border-blue-500"
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingAvatar || removingAvatar}
                onChange={handleDashboardAvatarChange}
              />

              {uploadingAvatar || removingAvatar ? (
                <span className="text-xs font-medium text-blue-600">...</span>
              ) : dashboardAvatar ? (
                <img
                  src={dashboardAvatar}
                  alt="Dashboard avatar"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-semibold leading-none text-gray-600 absolute top-2.5">
                  +
                </span>
              )}
            </label>

            {dashboardAvatar && showAvatarRemoveOption && (
              <button
                type="button"
                disabled={removingAvatar}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveDashboardAvatar();
                }}
                className="mt-1.5 rounded bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {removingAvatar ? "Removing..." : "Remove"}
              </button>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold leading-tight">Dashboard</h1>
            {session?.user && (
              <p className="mt-1 text-xs text-gray-600">
                {session.user.name || "User"} ({session.user.email}) &bull; Role:{" "}
                <strong>{currentRole}</strong>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="rounded border px-3 py-1.5 text-sm hover:bg-gray-100"
        >
          Logout
        </button>
      </div>

      {/* Add Item Form */}
      <form onSubmit={handleAddItem} className="mt-6 flex gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Naya item likho..."
          className="flex-1 rounded border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={addingItem}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {addingItem ? "Adding..." : "Add Item"}
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <p className="mt-4 text-sm font-medium text-red-600">{errorMsg}</p>
      )}

      {/* Items List */}
      <div className="mt-6 space-y-3">
        {loadingItems ? (
          <p className="text-sm text-gray-500">Items load ho rahe hain...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">Abhi koi item nahi hai.</p>
        ) : (
          items.map((item) => {
            const ownerObj =
              item.userId && typeof item.userId === "object"
                ? item.userId
                : null;
            const ownerId = ownerObj
              ? ownerObj._id?.toString()
              : item.userId?.toString() || "";
            const ownerName =
              ownerObj?.name || item.ownerName || "Unknown User";
            const ownerEmail = ownerObj?.email || item.ownerEmail || "";
            const isOwner = Boolean(currentUserId && ownerId === currentUserId);
            const isAdmin = currentRole === "ADMIN";
            const canModify = isOwner || isAdmin;

            const isEditing = editingId === item._id;

            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded border p-3"
              >
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full rounded border px-2 py-1 text-sm"
                    />
                  ) : (
                    <p className="truncate font-medium">{item.text}</p>
                  )}

                  <span className="block truncate text-xs text-gray-500">
                    {isOwner ? "Yours:" : "Other Person:"}{" "}
                    <strong>{ownerName}</strong>
                    {ownerEmail ? ` (${ownerEmail})` : ""}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        disabled={savingEditId === item._id}
                        onClick={() => handleSaveEdit(item._id)}
                        className="rounded bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {savingEditId === item._id ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded border px-2.5 py-1 text-xs hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    canModify && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="rounded border px-3 py-1 text-xs hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item._id}
                          onClick={() => handleDeleteItem(item._id)}
                          className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingId === item._id ? "Deleting..." : "Delete"}
                        </button>
                      </>
                    )
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      <Link href="/uploadfile" className="pt-2 flex items-center justify-center text-xs text-gray-600 underline hover:text-purple-700  " >Upload Images on Cloudinary with FormData </Link>
    </div>
  );
}