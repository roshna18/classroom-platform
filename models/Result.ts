import { Schema, models, model } from "mongoose";

const AnswerSchema = new Schema({
  questionId: {
    type: String,
    required: true,
  },

  questionText: {
    type: String,
    default: "",
  },

  questionType: {
    type: String,
    enum: ["single", "multiple", "short", "long"],
    default: "single",
  },

  selectedAnswer: {
    type: Schema.Types.Mixed,
    default: "",
  },

  correctAnswer: {
    type: String,
    default: "",
  },

  correctAnswers: [
    {
      type: String,
    },
  ],

  isCorrect: {
    type: Boolean,
    default: false,
  },

  awardedMarks: {
    type: Number,
    default: 0,
  },

  marks: {
    type: Number,
    default: 1,
  },

  teacherFeedback: {
    type: String,
    default: "",
  },
});

const ResultSchema = new Schema(
  {
    quizId: {
      type: String,
      required: true,
      index: true,
    },

    quizTitle: {
      type: String,
      required: true,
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

    studentId: {
      type: String,
      default: "",
      index: true,
    },

    studentName: {
      type: String,
      default: "",
    },

    studentEmail: {
      type: String,
      default: "",
    },

    score: {
      type: Number,
      required: true,
    },

    totalMarks: {
      type: Number,
      default: 0,
    },

    totalQuestions: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "graded"],
      default: "pending",
    },

    answers: [AnswerSchema],
  },
  { timestamps: true }
);

const Result = models.Result || model("Result", ResultSchema);

export default Result;