export enum HttpCode {
  OK = 200,
  CREATED = 201,
  NOT_MODIFIED = 304,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
}

export enum Message {
  SOMETHING_WENT_WRONG = "Something went wrong!",
  NO_DATA_FOUND = "No data is found!",
  CREATE_FAILED = "Create is failed!",
  UPDATE_FAILED = "Update is failed!",
  INVALID_INPUT = "Please fill in all fields correctly!",
  UPLOAD_FAILED = "Only jpg, png or webp images up to the size limit are allowed!",

  USED_NICK_PHONE = "You are inserting already used nick or phone!",
  NO_MEMBER_NICK = "No member with that member nick!",
  BLOCKED_USER = "You have been blocked, contact the admin!",
  WRONG_PASSWORD = "Wrong password, please try again!",
  NOT_AUTHENTICATED = "You are not authenticated, Please login first!",
  NOT_ALLOWED = "You are not allowed to do this action!",
  TOKEN_CREATION_FAILED = "Token creation error!",
  ADMIN_EXISTS = "Admin account already exists!",
  OUT_OF_STOCK = "Not enough flowers in stock!",
  PAYMENT_FAILED = "Payment failed, please try again!",
  ALREADY_PAID = "This order is already paid!",
  NOT_PAYABLE = "Only confirmed (in progress) orders can be paid!",
  METHOD_NOT_CONFIGURED = "This payment method is not set up yet!",
  RATE_UNAVAILABLE = "Exchange rate is unavailable, please try again later!",
  PAY_FIRST = "Please pay for the order first!",
}

class Errors extends Error {
  public code: HttpCode;
  public message: Message;

  static standard = {
    code: HttpCode.INTERNAL_SERVER_ERROR,
    message: Message.SOMETHING_WENT_WRONG,
  };

  constructor(statusCode: HttpCode, statusMessage: Message) {
    super();
    this.code = statusCode;
    this.message = statusMessage;
  }
}

export default Errors;
