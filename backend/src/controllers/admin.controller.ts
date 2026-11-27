import { NextFunction, Request, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../models/Member.service";
import AuthService from "../models/Auth.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { cookieOptions } from "./member.controller";

const memberService = new MemberService();
const authService = new AuthService();

const alertAndGo = (res: Response, err: unknown, url: string) => {
  const message =
    err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
  res.send(
    `<script> alert("${message}"); window.location.replace('${url}') </script>`,
  );
};

const adminController: T = {};
adminController.goHome = (req: Request, res: Response) => {
  try {
    console.log("goHome");
    res.render("home");
  } catch (err) {
    console.log("Error, goHome:", err);
    res.redirect("/admin/login");
  }
};

adminController.getSignup = (req: Request, res: Response) => {
  try {
    console.log("getSignup");
    res.render("signup");
  } catch (err) {
    console.log("Error, getSignup:", err);
    res.redirect("/admin");
  }
};

adminController.getLogin = (req: Request, res: Response) => {
  try {
    console.log("getLogin");
    res.render("login");
  } catch (err) {
    console.log("Error, getLogin:", err);
    res.redirect("/admin");
  }
};

adminController.processSignup = async (req: AdminRequest, res: Response) => {
  try {
    console.log("processSignup");
    const newMember: MemberInput = req.body;
    if (req.file) newMember.memberImage = req.file.path.replace(/\\/g, "/");

    const result = await memberService.processSignup(newMember);
    const token = await authService.createToken(result);

    res.cookie("accessToken", token, cookieOptions(req));
    res.redirect("/admin/product/all");
  } catch (err) {
    console.log("Error, processSignup:", err);
    alertAndGo(res, err, "/admin/signup");
  }
};

adminController.processLogin = async (req: AdminRequest, res: Response) => {
  try {
    console.log("processLogin");
    const input: LoginInput = req.body;
    const result = await memberService.processLogin(input);
    const token = await authService.createToken(result);

    res.cookie("accessToken", token, cookieOptions(req));
    res.redirect("/admin/product/all");
  } catch (err) {
    console.log("Error, processLogin:", err);
    alertAndGo(res, err, "/admin/login");
  }
};

adminController.logout = async (req: AdminRequest, res: Response) => {
  try {
    console.log("logout");
    const token = req.cookies["accessToken"];
    if (token) await authService.revokeToken(token);

    res.clearCookie("accessToken", { ...cookieOptions(req), maxAge: undefined });
    res.redirect("/admin");
  } catch (err) {
    console.log("Error, logout:", err);
    res.redirect("/admin");
  }
};

adminController.verifyAdmin = async (
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies["accessToken"];
    const member = token ? await authService.checkAuth(token) : null;
    if (member?.memberType !== MemberType.ADMIN)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    req.member = member;
    res.locals.member = member;
    next();
  } catch (err) {
    console.log("Error, verifyAdmin:", err);
    alertAndGo(res, err, "/admin/login");
  }
};

adminController.getUsers = async (req: Request, res: Response) => {
  try {
    console.log("getUsers");
    const result = await memberService.getUsers();

    res.render("users", { users: result });
  } catch (err) {
    console.log("Error, getUsers:", err);
    res.redirect("/admin/login");
  }
};

adminController.updateChosenUser = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenUser");
    const result = await memberService.updateChosenUser(req.body);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenUser:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default adminController;
