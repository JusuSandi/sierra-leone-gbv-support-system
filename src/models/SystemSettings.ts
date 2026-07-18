import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SystemSettingsSchema = new Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
      index: true,
    },
    organizationName: {
      type: String,
      default: "Safe Path Sierra Leone",
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    defaultRegion: {
      type: String,
      default: "National",
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    emergencyContactEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    emergencyHotline: {
      type: String,
      default: "117",
      trim: true,
      maxlength: 40,
    },
    caseSlaHours: {
      type: Number,
      default: 24,
      min: 1,
      max: 168,
    },
    retentionYears: {
      type: Number,
      default: 7,
      min: 1,
      max: 25,
    },
    allowCaseManagerAssignments: {
      type: Boolean,
      default: true,
    },
    requireResolutionNotes: {
      type: Boolean,
      default: true,
    },
    notifyAdminsOnUrgentCases: {
      type: Boolean,
      default: true,
    },
    showServiceDirectory: {
      type: Boolean,
      default: true,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

export type ISystemSettings = InferSchemaType<typeof SystemSettingsSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const SystemSettings =
  (mongoose.models.SystemSettings as Model<ISystemSettings> | undefined) ??
  mongoose.model<ISystemSettings>("SystemSettings", SystemSettingsSchema);

export default SystemSettings;
