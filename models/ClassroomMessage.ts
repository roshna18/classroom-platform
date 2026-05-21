import { Schema, models, model } from "mongoose";

const ClassroomMessageSchema = new Schema(
  {
    classroomId: {
      type: String,
      required: true,
      index: true,
    },

    senderId: {
      type: String,
      required: true,
    },

    senderName: {
      type: String,
      default: "",
    },

    senderRole: {
      type: String,
      enum: ["teacher", "student"],
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const ClassroomMessage =
  models.ClassroomMessage ||
  model("ClassroomMessage", ClassroomMessageSchema);

export default ClassroomMessage;