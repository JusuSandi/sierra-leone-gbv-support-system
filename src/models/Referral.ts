import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ReferralSchema = new Schema(
  {
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      required: true,
      index: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["planned", "sent", "completed", "cancelled"],
      default: "planned",
      index: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export type IReferral = InferSchemaType<typeof ReferralSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const Referral =
  (mongoose.models.Referral as Model<IReferral> | undefined) ??
  mongoose.model<IReferral>("Referral", ReferralSchema);

export default Referral;
