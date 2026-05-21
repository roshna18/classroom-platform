import { Schema, models, model } from "mongoose";

const QuestionSchema = new Schema({
  questionText: {
    type: String,
    required: true,
  },

  questionType: {
    type: String,
    enum: ["single", "multiple", "short", "long"],
    default: "single",
    required: true,
  },

  marks: {
    type: Number,
    default: 1,
    required: true,
  },

  options: [
    {
      type: String,
    },
  ],

  correctAnswer: {
    type: String,
  },

  correctAnswers: [
    {
      type: String,
    },
  ],
});

const QuizSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    joinCode: {
      type: String,
      unique: true,
      index: true,
    },

    totalMarks: {
      type: Number,
      default: 0,
    },

    createdBy: {
      type: String,
      default: "",
    },

    createdByName: {
      type: String,
      default: "",
    },

    classroomId: {
      type: String,
      default: "",
      index: true,
    },

    classroomName: {
      type: String,
      default: "",
    },

    questions: [QuestionSchema],
  },
  { timestamps: true }
);

const Quiz = models.Quiz || model("Quiz", QuizSchema);

export default Quiz;