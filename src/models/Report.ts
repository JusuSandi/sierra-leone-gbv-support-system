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
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    narrative: {
      type: String,
      default: "",
      trim: true,
    },
    ageRange: {
      type: String,
      default: "",
      trim: true,
    },
    genderOfSurvivor: {
      type: String,
      default: "",
      trim: true,
    },
    relationshipToConcern: {
      type: String,
      default: "",
      trim: true,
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
    },
    body: {
      type: String,
      required: true,
      trim: true,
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

export type IReport = InferSchemaType<typeof ReportSchema> & {
  _id: mongoose.Types.ObjectId;
  submittedAt: Date;
  updatedAt: Date;
};

const Report =
  (mongoose.models.Report as Model<IReport> | undefined) ??
  mongoose.model<IReport>("Report", ReportSchema);

export default Report;
