export enum OrderStatus {
  PAUSE = "PAUSE", // created, waiting for the buyer to confirm payment
  PROCESS = "PROCESS", // paid, florist is preparing / delivering
  FINISH = "FINISH", // buyer confirmed it was received
  DELETE = "DELETE", // cancelled by the buyer while PAUSE
}
