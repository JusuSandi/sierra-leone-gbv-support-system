import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ContactQuerySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    organization: {
      type: String,
      default: "",
      trim: true,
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

export type IContactQuery = InferSchemaType<typeof ContactQuerySchema> & {
  _id: mongoose.Types.ObjectId;
  submittedAt: Date;
  updatedAt: Date;
};

const ContactQuery =
  (mongoose.models.ContactQuery as Model<IContactQuery> | undefined) ??
  mongoose.model<IContactQuery>("ContactQuery", ContactQuerySchema);

export default ContactQuery;
