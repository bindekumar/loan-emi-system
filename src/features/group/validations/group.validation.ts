
import { z } from "zod";

export const createGroupSchema = z.object({
  groupName: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters.")
    .max(100, "Group name cannot exceed 100 characters."),

  centerId: z
    .string()
    .regex(
      /^[a-f\d]{24}$/i,
      "Please select a valid center."
    ),
});

export const updateGroupSchema = z.object({
  groupName: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters.")
    .max(100, "Group name cannot exceed 100 characters."),
});

export type CreateGroupInput = z.infer<
  typeof createGroupSchema
>;

export type UpdateGroupInput = z.infer<
  typeof updateGroupSchema
>;
