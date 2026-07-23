import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CaseAppointmentSchema = new Schema(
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
    scheduledFor: {
      type: Date,
      required: true,
      index: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 600,
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdByName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
  },
  { timestamps: true },
);

CaseAppointmentSchema.index({ report: 1, scheduledFor: 1 });
CaseAppointmentSchema.index({ report: 1, status: 1, scheduledFor: 1 });

export type ICaseAppointment = InferSchemaType<typeof CaseAppointmentSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const CaseAppointment =
  (mongoose.models.CaseAppointment as Model<ICaseAppointment> | undefined) ??
  mongoose.model<ICaseAppointment>("CaseAppointment", CaseAppointmentSchema);

export default CaseAppointment;
