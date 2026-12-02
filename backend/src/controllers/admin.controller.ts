import { NextFunction, Request, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../models/Member.service";
import AuthService from "../models/Auth.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { cookieOptions } from "./member.controller";
import ProductService from "../models/Product.service";
import OrderService from "../models/Order.service";
import { ProductStatus } from "../libs/enums/product.enum";
import { adminT, parseAdminLang } from "../libs/admin-i18n";

const memberService = new MemberService();
const authService = new AuthService();
const productService = new ProductService();
const orderService = new OrderService();

export const alertAndGo = (res: Response, err: unknown, url: string) => {
  const message =
    err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
  const text = res.locals.t ? res.locals.t(message) : message;
  res.send(
    `<script> alert(${JSON.stringify(text)}); window.location.replace('${url}') </script>`,
  );
};

const adminController: T = {};
/** MIDDLEWARE: admin language (EN / KO) from the "adminLang" cookie → res.locals.t for every view. */
adminController.useLanguage = (req: Request, res: Response, next: NextFunction) => {
  const lang = parseAdminLang(req.cookies["adminLang"]);
  res.locals.lang = lang;
  res.locals.t = adminT(lang);
  res.locals.currentUrl = req.originalUrl; // header.ejs: language links come back here
  next();
};

adminController.setLanguage = (req: Request<{ lang: string }>, res: Response) => {
  res.cookie("adminLang", parseAdminLang(req.params.lang), {
    maxAge: 365 * 86400 * 1000,
    sameSite: "lax",
  });
  // ?back= comes from our own link (helmet sends no Referer); only /admin paths, so no open redirect.
  const back = req.query.back;
  const safe = typeof back === "string" && /^\/admin(\/|\?|$)/.test(back) && !back.includes("..");
  res.redirect(safe ? back : "/admin");
};

adminController.goHome = async (req: Request, res: Response) => {
  try {
    console.log("goHome");
    res.render("home", { adminExists: await memberService.adminExists() });
  } catch (err) {
    console.log("Error, goHome:", err);
    res.redirect("/admin/login");
  }
};

adminController.getSignup = async (req: Request, res: Response) => {
  try {
    console.log("getSignup");
    if (await memberService.adminExists()) return res.redirect("/admin/login");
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
    res.redirect("/admin/dashboard");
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
    res.redirect("/admin/dashboard");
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
    res.locals.member = member; // header.ejs: sidebar + profile
    res.locals.currentPath = req.baseUrl + req.path; // header.ejs: active menu item
    next();
  } catch (err) {
    console.log("Error, verifyAdmin:", err);
    alertAndGo(res, err, "/admin/login");
  }
};

adminController.getDashboard = async (req: Request, res: Response) => {
  try {
    console.log("getDashboard");
    // shortcut: counts from the full lists (fine for hundreds of rows); switch to countDocuments when they grow.
    const [products, users, orderStats] = await Promise.all([
      productService.getAllProducts(),
      memberService.getUsers(),
      orderService.getAdminStats(),
    ]);

    res.render("dashboard", {
      stats: {
        flowers: products.length,
        pending: products.filter((ele) => ele.productStatus === ProductStatus.PENDING).length,
        users: users.length,
        ...orderStats,
      },
      latest: products.slice(0, 6), // already sorted newest first
    });
  } catch (err) {
    console.log("Error, getDashboard:", err);
    res.redirect("/admin/login");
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
