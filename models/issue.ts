import mongoose, { Schema, model } from "mongoose";

const statusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: "" },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new Schema(
  {
    referenceId: { type: String, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      default: "Public Infrastructure",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "in-progress", "in_progress", "resolved", "closed"],
      default: "open",
    },
    images: [{ type: String }],
    createdById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    createdByType: {
      type: String,
      enum: ["user", "anonymous", "guest"],
      required: true,
      default: "anonymous",
    },
    createdByName: {
      type: String,
      required: true,
      default: "Anonymous",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (coords: number[]) {
            return (
              coords.length === 2 &&
              typeof coords[0] === "number" &&
              typeof coords[1] === "number"
            );
          },
          message: "Coordinates must be an array of two numbers",
        },
      },
      address: {
        type: String,
        required: true,
      },
    },
  },
  { timestamps: true }
);

issueSchema.index({ location: "2dsphere" });

if (mongoose.models.Issue) {
  delete mongoose.models.Issue;
}

export default model("Issue", issueSchema);
