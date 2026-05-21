import { Schema, models, model } from "mongoose";

const AnnouncementSchema = new Schema(
  {
    classroomId: {
      type: String,
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    teacherId: {
      type: String,
      required: true,
    },

    teacherName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Announcement =
  models.Announcement || model("Announcement", AnnouncementSchema);

export default Announcement;