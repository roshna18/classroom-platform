import { Schema, models, model } from "mongoose";

const ClassroomSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },

    subject: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    classroomCode: {
      type: String,
      required: true,
      unique: true,
    },

    teacherId: {
      type: String,
      required: true,
    },

    teacherName: {
      type: String,
      default: "",
    },

    teacherEmail: {
      type: String,
      default: "",
    },

    students: [
      {
        studentId: {
          type: String,
          required: true,
        },

        studentName: {
          type: String,
          default: "",
        },

        studentEmail: {
          type: String,
          default: "",
        },

        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const Classroom =
  models.Classroom || model("Classroom", ClassroomSchema);

export default Classroom;