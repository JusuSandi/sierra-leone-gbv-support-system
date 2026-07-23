import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ReportPayloadSchema = new Schema(
  {
    reportingFor: {
      type: String,
      enum: ["myself", "someone-else", ""],
      default: "",
    },
    incidentTypes: {
      type: [String],
      default: [],
    },
    timeframe: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    location: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    narrative: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2500,
    },
    ageRange: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    genderOfSurvivor: {
      type: String,
      default: "",
      trim: true,
      maxlength: 40,
    },
    relationshipToConcern: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    supportNeeded: {
      type: [String],
      default: [],
    },
    urgency: {
      type: String,
      enum: ["immediate", "ongoing", "past", ""],
      default: "",
      index: true,
    },
    consent: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const CaseNoteSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true },
);

const ReportSchema = new Schema(
  {
    trackingCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 16,
      index: true,
    },
    stage: {
      type: String,
      enum: ["received", "in-review", "in-progress", "resolved"],
      default: "received",
      index: true,
    },
    assignedOfficer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    notes: {
      type: [CaseNoteSchema],
      default: [],
    },
    report: {
      type: ReportPayloadSchema,
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: "submittedAt",
      updatedAt: "updatedAt",
    },
  },
);

ReportSchema.index({ submittedAt: -1 });
ReportSchema.index({ stage: 1, submittedAt: -1 });
ReportSchema.index({ stage: 1, updatedAt: -1 });
ReportSchema.index({ "report.urgency": 1, stage: 1, submittedAt: -1 });
ReportSchema.index({ assignedOfficer: 1, submittedAt: -1 });

export type IReport = InferSchemaType<typeof ReportSchema> & {
  _id: mongoose.Types.ObjectId;
  submittedAt: Date;
  updatedAt: Date;
};

const Report =
  (mongoose.models.Report as Model<IReport> | undefined) ??
  mongoose.model<IReport>("Report", ReportSchema);

export default Report;
