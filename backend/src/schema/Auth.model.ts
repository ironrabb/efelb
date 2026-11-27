import mongoose, { Schema } from "mongoose";

/** Server-side session record: lets us revoke a JWT on logout or block. */
const authSchema = new Schema(
  {
    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("Auth", authSchema);
