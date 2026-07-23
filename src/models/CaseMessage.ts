import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CaseMessageSchema = new Schema(
  {
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      required: true,
      index: true,
    },
    sender: {
      type: String,
      enum: ["survivor", "officer"],
      required: true,
      index: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 1000,
    },
    visibleToSurvivor: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

CaseMessageSchema.index({ report: 1, createdAt: 1 });
CaseMessageSchema.index({ report: 1, visibleToSurvivor: 1, createdAt: 1 });

export type ICaseMessage = InferSchemaType<typeof CaseMessageSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const CaseMessage =
  (mongoose.models.CaseMessage as Model<ICaseMessage> | undefined) ??
  mongoose.model<ICaseMessage>("CaseMessage", CaseMessageSchema);

export default CaseMessage;
