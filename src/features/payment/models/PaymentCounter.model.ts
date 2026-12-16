
import mongoose, { Schema, Model } from "mongoose";

export interface IPaymentCounter {
  _id: string;
  sequence: number;
}

const PaymentCounterSchema = new Schema<IPaymentCounter>(
  {
    _id: {
      type: String,
      required: true,
    },

    sequence: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    versionKey: false,
  }
);

const PaymentCounter: Model<IPaymentCounter> =
  mongoose.models.PaymentCounter ||
  mongoose.model<IPaymentCounter>(
    "PaymentCounter",
    PaymentCounterSchema
  );

export default PaymentCounter;
