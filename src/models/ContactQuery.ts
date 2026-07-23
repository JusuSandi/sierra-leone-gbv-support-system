import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ContactQuerySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true,
    },
    organization: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: ["general", "partnership", "media", "feedback", "technical"],
      default: "general",
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["new", "in-progress", "resolved"],
      default: "new",
      index: true,
    },
  },
  {
    timestamps: {
      createdAt: "submittedAt",
      updatedAt: "updatedAt",
    },
  },
);

ContactQuerySchema.index({ submittedAt: -1 });
ContactQuerySchema.index({ status: 1, submittedAt: -1 });

export type IContactQuery = InferSchemaType<typeof ContactQuerySchema> & {
  _id: mongoose.Types.ObjectId;
  submittedAt: Date;
  updatedAt: Date;
};

const ContactQuery =
  (mongoose.models.ContactQuery as Model<IContactQuery> | undefined) ??
  mongoose.model<IContactQuery>("ContactQuery", ContactQuerySchema);

export default ContactQuery;
