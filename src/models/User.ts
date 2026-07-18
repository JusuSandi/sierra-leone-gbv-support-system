import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema(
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
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["superadmin", "admin", "case-manager"],
      default: "case-manager",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "disabled"],
      default: "active",
      index: true,
    },
    region: {
      type: String,
      default: "National",
      trim: true,
      maxlength: 80,
    },
    initials: {
      type: String,
      required: true,
      trim: true,
      maxlength: 8,
    },
    color: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

UserSchema.index({ status: 1, role: 1, name: 1 });

export type IUser = InferSchemaType<typeof UserSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const existingUserModel = mongoose.models.User as Model<IUser> | undefined;
const existingRoleValues = existingUserModel?.schema.path("role").options.enum as string[] | undefined;

if (existingUserModel && !existingRoleValues?.includes("superadmin")) {
  mongoose.deleteModel("User");
}

const User =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", UserSchema);

export default User;
