import { MemberStatus, MemberType } from "../enums/member.enum";

export interface Member {
  _id: string;
  memberType: MemberType;
  memberStatus: MemberStatus;
  memberNick: string;
  memberPhone: string;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

/** /member/top-users: public fields only + confirmed order count */
export interface TopUser {
  _id: string;
  memberNick: string;
  memberImage?: string;
  memberType: MemberType;
  orderCount: number;
}

export interface MemberInput {
  memberType?: MemberType;
  memberNick: string;
  memberPhone: string;
  memberPassword: string;
}

export interface LoginInput {
  memberNick: string;
  memberPassword: string;
}

// memberImage: string — serverdagi eski rasm yo'li, File — yangi tanlangan rasm.
export interface MemberUpdateInput {
  memberNick?: string;
  memberPhone?: string;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: string | File;
}
