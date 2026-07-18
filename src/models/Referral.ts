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
      maxlength: 120,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: ["medical", "legal", "psychosocial", "shelter"],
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
      maxlength: 1000,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

ReferralSchema.index({ report: 1, createdAt: -1 });
ReferralSchema.index({ createdAt: -1 });
ReferralSchema.index({ status: 1, createdAt: -1 });

export type IReferral = InferSchemaType<typeof ReferralSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const Referral =
  (mongoose.models.Referral as Model<IReferral> | undefined) ??
  mongoose.model<IReferral>("Referral", ReferralSchema);

export default Referral;
