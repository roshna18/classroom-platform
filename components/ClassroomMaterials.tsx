"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type MaterialType =
  | "note"
  | "link"
  | "pdf"
  | "video"
  | "assignment"
  | "image"
  | "other";

type ClassroomMaterial = {
  _id: string;
  classroomId: string;
  classroomName?: string;
  title: string;
  description?: string;
  materialType: MaterialType;
  url: string;
  postedByName?: string;
  createdAt?: string;
};

type ClassroomMaterialsProps = {
  classroomId: string;
  role: "teacher" | "student";
};

function formatDate(dateValue?: string) {
  if (!dateValue) {
    return "Unknown date";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString();
}

function getMaterialButtonText(materialType: MaterialType) {
  if (materialType === "image") {
    return "Open Image";
  }

  if (materialType === "pdf") {
    return "Open PDF";
  }

  if (materialType === "video") {
    return "Open Video";
  }

  if (materialType === "assignment") {
    return "Open Assignment";
  }

  return "Open";
}

function detectMaterialTypeFromFile(file: File): MaterialType {
  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  if (fileType.includes("image") || /\.(png|jpg|jpeg|webp|gif|svg)$/.test(fileName)) {
    return "image";
  }

  if (fileType.includes("pdf") || fileName.endsWith(".pdf")) {
    return "pdf";
  }

  if (fileType.includes("video") || /\.(mp4|mov|webm|mkv)$/.test(fileName)) {
    return "video";
  }

  return "link";
}

export default function ClassroomMaterials({
  classroomId,
  role,
}: ClassroomMaterialsProps) {
  const [materials, setMaterials] = useState<ClassroomMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [materialType, setMaterialType] = useState<MaterialType>("link");
  const [url, setUrl] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchMaterials = useCallback(async () => {
    try {
      const res = await fetch(`/api/classrooms/${classroomId}/materials`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setMaterials(data);
      } else {
        setMaterials([]);
      }
    } catch {
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  }, [classroomId]);

  useEffect(() => {
    void fetchMaterials();
  }, [fetchMaterials]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const detectedType = detectMaterialTypeFromFile(file);

    setUploading(true);
    setUploadedFileName(file.name);
    setMaterialType(detectedType);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Upload failed");
        setUploadedFileName("");
        return;
      }

      setUrl(data.url);

      if (!title.trim()) {
        const nameWithoutExtension = file.name.replace(/\.[^/.]+$/, "");
        setTitle(nameWithoutExtension);
      }

      alert("File uploaded successfully. Now click Add Material.");
    } catch {
      alert("Upload failed");
      setUploadedFileName("");
    } finally {
      setUploading(false);
    }
  }

  async function handleAddMaterial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !url.trim()) {
      alert("Please enter title and URL, or upload a file.");
      return;
    }

    setAdding(true);

    try {
      const res = await fetch(`/api/classrooms/${classroomId}/materials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          materialType,
          url: url.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to add material");
        return;
      }

      setTitle("");
      setDescription("");
      setMaterialType("link");
      setUrl("");
      setUploadedFileName("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchMaterials();
    } catch {
      alert("Something went wrong while adding material.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="mb-6">
        <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
          Study Resources
        </p>

        <h2 className="text-4xl font-black">Classroom Materials</h2>

        <p className="text-[#5c4b51] mt-2">
          {role === "teacher"
            ? "Share notes, videos, PDFs, assignments, images, and useful links with this classroom."
            : "View notes, videos, assignments, images, and useful links shared by your teacher."}
        </p>
      </div>

      {role === "teacher" && (
        <form
          onSubmit={handleAddMaterial}
          className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 mb-6"
        >
          <h3 className="text-2xl font-black mb-4">Add Material</h3>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Material title"
              className="border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
            />

            <select
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value as MaterialType)}
              className="border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
            >
              <option value="link">Link</option>
              <option value="note">Note</option>
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
              <option value="assignment">Assignment</option>
              <option value="image">Image</option>
              <option value="other">Other</option>
            </select>
          </div>

          <input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setUploadedFileName("");
            }}
            placeholder="Paste material URL or upload a file below"
            className="w-full border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15 mb-4"
          />

          <div className="rounded-2xl bg-white/70 border border-[#6f1d2f]/10 p-4 mb-4">
            <label className="block font-black mb-2">Upload PDF/Image</label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileUpload}
              className="w-full"
            />

            {uploading && (
              <p className="text-sm text-[#6f1d2f] font-bold mt-2">
                Uploading file...
              </p>
            )}

            {!uploading && uploadedFileName && (
              <div className="mt-3 rounded-2xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-3">
                <p className="text-sm font-black text-[#6f1d2f]">
                  Uploaded file:
                </p>

                <p className="text-sm text-[#241316] break-all">
                  {uploadedFileName}
                </p>

                <p className="text-xs text-[#5c4b51] mt-1">
                  Type selected: {materialType}
                </p>
              </div>
            )}

            {!uploading && url && uploadedFileName && (
              <p className="text-xs text-[#5c4b51] mt-2 break-all">
                Uploaded URL saved. Click Add Material to share it.
              </p>
            )}
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            rows={3}
            className="w-full border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15 mb-4"
          />

          <button
            disabled={adding || uploading}
            className="btn-burgundy px-6 py-3 rounded-2xl font-black disabled:opacity-60"
          >
            {adding ? "Adding..." : uploading ? "Uploading..." : "Add Material"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[#5c4b51]">Loading materials...</p>
      ) : materials.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 text-center">
          <h3 className="text-2xl font-black mb-2">No materials yet</h3>

          <p className="text-[#5c4b51] leading-7">
            {role === "teacher"
              ? "Add the first classroom resource above."
              : "Your teacher has not shared any classroom material yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {materials.map((material) => (
            <div
              key={material._id}
              className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
                    {material.materialType} • {formatDate(material.createdAt)}
                  </p>

                  <h3 className="text-2xl font-black">{material.title}</h3>

                  {material.description && (
                    <p className="text-[#5c4b51] leading-7 mt-2">
                      {material.description}
                    </p>
                  )}

                  {material.postedByName && (
                    <p className="text-sm text-[#5c4b51] mt-2">
                      Shared by {material.postedByName}
                    </p>
                  )}

                  {material.materialType === "image" && (
                    <img
                      src={material.url}
                      alt={material.title}
                      className="mt-4 max-h-64 rounded-2xl border border-[#6f1d2f]/10 object-contain bg-white"
                    />
                  )}
                </div>

                <a
                  href={material.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-burgundy px-5 py-3 rounded-2xl font-black text-center"
                >
                  {getMaterialButtonText(material.materialType)}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}