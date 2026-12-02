import bcrypt from "bcryptjs";
import MemberModel from "../schema/Member.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../libs/types/member";
import { isText, isValidId, shapeIntoMongooseObjectId } from "../libs/config";
import AuthService from "./Auth.service";
import OrderModel from "../schema/Order.model";
import { OrderStatus } from "../libs/enums/order.enum";

const PROFILE_FIELDS = [
  "memberNick",
  "memberPhone",
  "memberAddress",
  "memberDesc",
  "memberImage",
] as const;

class MemberService {
  private readonly memberModel;
  private readonly orderModel;
  private readonly authService;

  constructor() {
    this.memberModel = MemberModel;
    this.orderModel = OrderModel;
    this.authService = new AuthService();
  }

  private validateSignup(input: MemberInput): void {
    if (
      !isText(input?.memberNick, 40) ||
      !isText(input.memberPhone, 30) ||
      typeof input.memberPassword !== "string" ||
      input.memberPassword.length < 8 ||
      input.memberPassword.length > 100
    )
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);
  }

  private async createMember(input: MemberInput): Promise<Member> {
    try {
      const result = await this.memberModel.create({
        memberType: input.memberType,
        memberNick: input.memberNick.trim(),
        memberPhone: input.memberPhone.trim(),
        memberPassword: await bcrypt.hash(input.memberPassword, 12),
        memberImage: input.memberImage,
      });
      const { memberPassword, ...member } = result.toJSON();
      return member as unknown as Member;
    } catch (err: any) {
      console.error("Error, model:createMember:", err);
      if (err?.code === 11000 && err?.keyPattern?.memberType)
        throw new Errors(HttpCode.FORBIDDEN, Message.ADMIN_EXISTS);
      if (err?.code === 11000)
        throw new Errors(HttpCode.CONFLICT, Message.USED_NICK_PHONE);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async findForLogin(input: LoginInput): Promise<Member> {
    if (!isText(input?.memberNick, 40) || typeof input.memberPassword !== "string")
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const member = await this.memberModel
      .findOne({
        memberNick: input.memberNick.trim(),
        memberStatus: { $ne: MemberStatus.DELETE },
      })
      .select("+memberPassword")
      .lean()
      .exec();
    if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
    if (member.memberStatus === MemberStatus.BLOCK)
      throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);

    const isMatch = await bcrypt.compare(
      input.memberPassword,
      member.memberPassword as string,
    );
    if (!isMatch)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);

    const { memberPassword, ...result } = member;
    return result as unknown as Member;
  }

  /** SPA */
  public async signup(input: MemberInput): Promise<Member> {
    this.validateSignup(input);
    const memberType =
      input.memberType === MemberType.SELLER
        ? MemberType.SELLER
        : MemberType.USER;
    return await this.createMember({ ...input, memberType });
  }

  public async login(input: LoginInput): Promise<Member> {
    return await this.findForLogin(input);
  }

  public async getMemberDetail(member: Member): Promise<Member> {
    const result = await this.memberModel
      .findOne({ _id: member._id, memberStatus: MemberStatus.ACTIVE })
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result as unknown as Member;
  }

  public async updateMember(
    member: Member,
    input: Partial<MemberUpdateInput>,
  ): Promise<Member> {
    const update: Record<string, string> = {};
    for (const field of PROFILE_FIELDS) {
      const value = input?.[field];
      if (value === undefined) continue;
      if (typeof value !== "string" || value.length > 500)
        throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);
      update[field] = value.trim();
    }
    if (update.memberNick === "" || update.memberPhone === "")
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    try {
      const result = await this.memberModel
        .findOneAndUpdate({ _id: member._id }, { $set: update }, {
          new: true,
          runValidators: true,
        })
        .lean()
        .exec();
      if (!result)
        throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

      return result as unknown as Member;
    } catch (err: any) {
      if (err instanceof Errors) throw err;
      if (err?.code === 11000)
        throw new Errors(HttpCode.CONFLICT, Message.USED_NICK_PHONE);
      throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);
    }
  }

  /** Top 5 members by confirmed orders (PROCESS + FINISH). Public: no phone, address or spend. */
  public async getTopUsers(): Promise<Partial<Member>[]> {
    const result = await this.orderModel
      .aggregate([
        { $match: { orderStatus: { $in: [OrderStatus.PROCESS, OrderStatus.FINISH] } } },
        { $group: { _id: "$memberId", orderCount: { $sum: 1 }, orderTotal: { $sum: "$orderTotal" } } },
        {
          $lookup: {
            from: "members",
            localField: "_id",
            foreignField: "_id",
            as: "member",
            pipeline: [{ $project: { memberNick: 1, memberImage: 1, memberType: 1, memberStatus: 1 } }],
          },
        },
        { $unwind: "$member" },
        { $match: { "member.memberStatus": MemberStatus.ACTIVE } },
        { $sort: { orderCount: -1, orderTotal: -1 } },
        { $limit: 5 },
        {
          $project: {
            _id: "$member._id",
            memberNick: "$member.memberNick",
            memberImage: "$member.memberImage",
            memberType: "$member.memberType",
            orderCount: 1,
          },
        },
      ])
      .exec();

    return result;
  }

  /** SSR */
  public async adminExists(): Promise<boolean> {
    return !!(await this.memberModel.exists({ memberType: MemberType.ADMIN }).exec());
  }

  public async processSignup(input: MemberInput): Promise<Member> {
    if (await this.adminExists())
      throw new Errors(HttpCode.FORBIDDEN, Message.ADMIN_EXISTS);

    this.validateSignup(input);
    return await this.createMember({ ...input, memberType: MemberType.ADMIN });
  }

  public async processLogin(input: LoginInput): Promise<Member> {
    const member = await this.findForLogin(input);
    if (member.memberType !== MemberType.ADMIN)
      throw new Errors(HttpCode.FORBIDDEN, Message.NOT_ALLOWED);

    return member;
  }

  public async getUsers(): Promise<Member[]> {
    const result = await this.memberModel
      .find({
        memberType: { $ne: MemberType.ADMIN },
        memberStatus: { $ne: MemberStatus.DELETE },
      })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result as unknown as Member[];
  }

  public async updateChosenUser(input: MemberUpdateInput): Promise<Member> {
    const status = input?.memberStatus;
    if (
      !isValidId(input?._id) ||
      !Object.values(MemberStatus).includes(status as MemberStatus)
    )
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const memberId = shapeIntoMongooseObjectId(input._id);
    const result = await this.memberModel
      .findOneAndUpdate(
        { _id: memberId, memberType: { $ne: MemberType.ADMIN } },
        { $set: { memberStatus: status } },
        { new: true },
      )
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    if (status !== MemberStatus.ACTIVE)
      await this.authService.revokeMemberTokens(memberId);

    return result as unknown as Member;
  }
}

export default MemberService;
