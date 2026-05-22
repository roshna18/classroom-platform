import { Schema, models, model } from "mongoose";

const ClassroomMaterialSchema = new Schema(
  {
    classroomId: {
      type: String,
      required: true,
      index: true,
    },

    classroomName: {
      type: String,
      default: "",
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    materialType: {
      type: String,
      enum: ["note", "link", "pdf", "video", "assignment", "other"],
      default: "link",
    },

    url: {
      type: String,
      required: true,
    },

    postedById: {
      type: String,
      required: true,
    },

    postedByName: {
      type: String,
      default: "",
    },

    postedByEmail: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const ClassroomMaterial =
  models.ClassroomMaterial ||
  model("ClassroomMaterial", ClassroomMaterialSchema);

export default ClassroomMaterial;