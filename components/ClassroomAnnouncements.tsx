"use client";

import { useCallback, useEffect, useState } from "react";

type Announcement = {
  _id: string;
  title: string;
  message: string;
  teacherName?: string;
  createdAt: string;
};

type ClassroomAnnouncementsProps = {
  classroomId: string;
  role: "teacher" | "student";
};

export default function ClassroomAnnouncements({
  classroomId,
  role,
}: ClassroomAnnouncementsProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await fetch(`/api/classrooms/${classroomId}/announcements`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setAnnouncements(data);
      } else {
        setAnnouncements([]);
      }
    } catch {
      setAnnouncements([]);
    } finally {
      setLoadingAnnouncements(false);
    }
  }, [classroomId]);

  useEffect(() => {
    void fetchAnnouncements();
  }, [fetchAnnouncements]);
  
  async function handleCreateAnnouncement(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      alert("Please enter announcement title and message.");
      return;
    }

    setPosting(true);

    try {
      const res = await fetch(`/api/classrooms/${classroomId}/announcements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to post announcement");
        return;
      }

      setTitle("");
      setMessage("");
      await fetchAnnouncements();
    } catch {
      alert("Something went wrong while posting announcement.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
        <div>
          <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
            Teacher Updates
          </p>

          <h2 className="text-4xl font-black">Announcements</h2>

          <p className="text-[#5c4b51] mt-2 leading-7">
            Important classroom updates, reminders, deadlines, and notes appear
            here.
          </p>
        </div>

        <div className="rounded-3xl bg-[#fff3cf] border border-[#c79a3b]/30 px-5 py-4">
          <p className="text-[#9a6a00] font-black">
            {announcements.length} update
            {announcements.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {role === "teacher" && (
        <form
          onSubmit={handleCreateAnnouncement}
          className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 mb-6"
        >
          <h3 className="text-2xl font-black mb-4">Post Announcement</h3>

          <div className="grid gap-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
            />

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the update, reminder, or instruction..."
              className="w-full min-h-28 border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
            />

            <button
              disabled={posting}
              className="btn-burgundy px-6 py-4 rounded-2xl font-black disabled:opacity-60 w-fit"
            >
              {posting ? "Posting..." : "Post Announcement"}
            </button>
          </div>
        </form>
      )}

      {loadingAnnouncements ? (
        <p className="text-[#5c4b51]">Loading announcements...</p>
      ) : announcements.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-8 text-center">
          <h3 className="text-2xl font-black mb-2">No announcements yet</h3>

          <p className="text-[#5c4b51]">
            {role === "teacher"
              ? "Post your first classroom update for students."
              : "Your teacher has not posted any announcements yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <article
              key={announcement._id}
              className="rounded-3xl bg-white border border-[#6f1d2f]/10 p-5"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-2xl font-black">
                    {announcement.title}
                  </h3>

                  <p className="text-sm text-[#5c4b51] mt-1">
                    Posted by {announcement.teacherName || "Teacher"}
                  </p>
                </div>

                <span className="rounded-full bg-[#f5e7ea] px-4 py-2 text-xs font-black text-[#6f1d2f]">
                  {new Date(announcement.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="text-[#241316] leading-8 whitespace-pre-wrap">
                {announcement.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}