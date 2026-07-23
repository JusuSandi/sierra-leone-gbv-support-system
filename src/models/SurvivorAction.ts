import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SurvivorActionSchema = new Schema(
  {
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "support-received",
        "support-not-received",
        "closure-approved",
        "reopen-request",
        "complaint",
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "resolved"],
      default: "new",
      index: true,
    },
    body: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true },
);

SurvivorActionSchema.index({ report: 1, createdAt: -1 });
SurvivorActionSchema.index({ report: 1, status: 1, createdAt: -1 });

export type ISurvivorAction = InferSchemaType<typeof SurvivorActionSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const SurvivorAction =
  (mongoose.models.SurvivorAction as Model<ISurvivorAction> | undefined) ??
  mongoose.model<ISurvivorAction>("SurvivorAction", SurvivorActionSchema);

export default SurvivorAction;
