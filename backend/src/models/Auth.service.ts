import jwt from "jsonwebtoken";
import { createHmac, randomUUID } from "node:crypto";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { AUTH_TIMER, config } from "../libs/config";
import { Member } from "../libs/types/member";
import { MemberStatus } from "../libs/enums/member.enum";
import AuthModel from "../schema/Auth.model";
import MemberModel from "../schema/Member.model";

class AuthService {
  private readonly authModel;
  private readonly memberModel;
  private readonly secretToken: string;

  constructor() {
    this.authModel = AuthModel;
    this.memberModel = MemberModel;
    this.secretToken = config.secretToken;
  }

  private hashToken(token: string): string {
    return createHmac("sha256", config.sessionSecret).update(token).digest("hex");
  }

  public async createToken(member: Member): Promise<string> {
    try {
      const token = jwt.sign({ sub: String(member._id) }, this.secretToken, {
        expiresIn: `${AUTH_TIMER}h`,
        jwtid: randomUUID(),
      });
      await this.authModel.create({
        memberId: member._id,
        tokenHash: this.hashToken(token),
        expiresAt: new Date(Date.now() + AUTH_TIMER * 3600 * 1000),
      });
      return token;
    } catch (err) {
      console.log("Error, model:createToken:", err);
      throw new Errors(HttpCode.UNAUTHORIZED, Message.TOKEN_CREATION_FAILED);
    }
  }

  /** Verifies JWT + session record and returns the fresh, ACTIVE member. */
  public async checkAuth(token: string): Promise<Member> {
    try {
      if (!token)
        throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

      const payload = jwt.verify(token, this.secretToken) as jwt.JwtPayload;
      const session = await this.authModel
        .findOne({
          tokenHash: this.hashToken(token),
          revokedAt: null,
          expiresAt: { $gt: new Date() },
        })
        .lean()
        .exec();
      if (!session || String(session.memberId) !== payload.sub)
        throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

      const member = await this.memberModel
        .findOne({ _id: payload.sub, memberStatus: MemberStatus.ACTIVE })
        .lean()
        .exec();
      if (!member)
        throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

      console.log(` --- [AUTH] memberNick: ${member.memberNick} --- `);
      return member as unknown as Member;
    } catch (err) {
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);
    }
  }

  public async revokeToken(token: string): Promise<void> {
    await this.authModel
      .updateOne(
        { tokenHash: this.hashToken(token), revokedAt: null },
        { $set: { revokedAt: new Date() } },
      )
      .exec();
  }

  public async revokeMemberTokens(memberId: unknown): Promise<void> {
    await this.authModel
      .updateMany(
        { memberId, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      )
      .exec();
  }
}

export default AuthService;
