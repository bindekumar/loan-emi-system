
import PaymentCounter from "../models/PaymentCounter.model";

export async function generatePaymentId(): Promise<string> {
  const counter = await PaymentCounter.findOneAndUpdate(
    { _id: "payment" },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new Error("Payment ID generate nahi ho paya.");
  }

  return `PAY-${String(counter.sequence).padStart(6, "0")}`;
}
