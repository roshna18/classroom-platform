import { Schema, models, model } from "mongoose";

const AiHistorySchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },

    userName: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["teacher", "student"],
      required: true,
    },

    classroomId: {
      type: String,
      default: "",
    },

    toolType: {
      type: String,
      enum: [
        "doubt",
        "explain",
        "flashcards",
        "question-generator",
        "summary",
        "feedback",
      ],
      required: true,
    },

    prompt: {
      type: String,
      required: true,
    },

    response: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const AiHistory =
  models.AiHistory || model("AiHistory", AiHistorySchema);

export default AiHistory;