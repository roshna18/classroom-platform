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
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    questions: [QuestionSchema],
  },
  { timestamps: true }
);

if (models.Quiz) {
  delete models.Quiz;
}

const Quiz = model("Quiz", QuizSchema);

export default Quiz;