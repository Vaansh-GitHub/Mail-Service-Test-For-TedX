import { Schema, model } from "mongoose";
import type { EmailTemplate } from "../types/email_template.interface";

const EmailTemplateSchema = new Schema<EmailTemplate>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    subject: {
      type: String,
      required: true,
    },
    htmlBody: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const EmailTemplateModel = model<EmailTemplate>("EmailTemplate", EmailTemplateSchema);
