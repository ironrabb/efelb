import mongoose, { Schema } from "mongoose";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";

const memberSchema = new Schema(
  {
    memberType: {
      type: String,
      enum: MemberType,
      default: MemberType.USER,
    },

    memberStatus: {
      type: String,
      enum: MemberStatus,
      default: MemberStatus.ACTIVE,
    },

    memberNick: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
      trim: true,
      maxlength: 40,
    },

    memberPhone: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
      trim: true,
    },

    memberPassword: {
      type: String,
      select: false,
      required: true,
    },

    memberAddress: {
      type: String,
      maxlength: 200,
    },

    memberDesc: {
      type: String,
      maxlength: 500,
    },

    memberImage: {
      type: String,
    },
  },
  { timestamps: true }, // updatedAt, createdAt
);

// Only one ADMIN may exist: the database rejects a second one even if two signups race.
memberSchema.index(
  { memberType: 1 },
  { unique: true, partialFilterExpression: { memberType: MemberType.ADMIN } },
);

export default mongoose.model("Member", memberSchema);
