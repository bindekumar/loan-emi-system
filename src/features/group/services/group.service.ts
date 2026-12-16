
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Group from "../models/Group.model";
import GroupCounter from "../models/GroupCounter.model";

import Center from "@/src/features/center/models/Center.model";
import Village from "@/src/features/village/models/Village.model";
import Branch from "@/src/features/branch/models/Branch.model";

import {
  createGroupSchema,
  updateGroupSchema,
} from "../validations/group.validation";

import type {
  CreateGroupInput,
  UpdateGroupInput,
  GroupResponse,
} from "../types/group.types";

// Register referenced models
void Village;
void Branch;

export class GroupServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "GroupServiceError";
    this.statusCode = statusCode;
  }
}

const GROUP_COUNTER_ID = "group";

const MAX_GROUPS_PER_CENTER = 5;
const MAX_MEMBERS_PER_GROUP = 10;

function isDuplicateGroupSlot(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const mongoError = error as {
    code?: number;
    keyPattern?: Record<string, unknown>;
    message?: string;
  };

  if (mongoError.code !== 11000) return false;

  if (
    mongoError.keyPattern?.center &&
    mongoError.keyPattern?.groupNumber
  ) {
    return true;
  }

  return mongoError.message?.includes(
    "center_1_groupNumber_1"
  ) ?? false;
}

function formatGroup(group: any): GroupResponse {
  const center = group.center;

  return {
    _id: group._id.toString(),
    groupId: group.groupId,
    groupName: group.groupName,
    groupNumber: group.groupNumber,
    center:
      center && typeof center === "object"
        ? {
            _id: center._id.toString(),
            centerId: center.centerId,
            centerName: center.centerName,
            village:
              center.village && typeof center.village === "object"
                ? {
                    _id: center.village._id.toString(),
                    villageId: center.village.villageId,
                    villageName: center.village.villageName,
                    branch:
                      center.village.branch &&
                      typeof center.village.branch === "object"
                        ? {
                            _id: center.village.branch._id.toString(),
                            branchId: center.village.branch.branchId,
                            branchName: center.village.branch.branchName,
                            branchCode: center.village.branch.branchCode,
                          }
                        : null,
                  }
                : center.village?.toString() ?? null,
          }
        : group.center?.toString(),
    memberCount: group.memberCount,
    isActive: group.isActive,
    createdAt: group.createdAt.toISOString(),
    updatedAt: group.updatedAt.toISOString(),
  };
}

async function populateGroup(groupId: Types.ObjectId | string) {
  return Group.findById(groupId).populate({
    path: "center",
    populate: {
      path: "village",
      populate: {
        path: "branch",
      },
    },
  });
}

async function validateActiveCenter(centerId: string) {
  if (!Types.ObjectId.isValid(centerId)) {
    throw new GroupServiceError("Invalid center ID.", 400);
  }

  const center = await Center.findById(centerId).populate({
    path: "village",
    populate: {
      path: "branch",
    },
  });

  if (!center) {
    throw new GroupServiceError("Center not found.", 404);
  }

  if (!center.isActive) {
    throw new GroupServiceError(
      "Cannot create a group under an inactive center.",
      400
    );
  }

  const village = center.village as any;

  if (!village || typeof village !== "object") {
    throw new GroupServiceError(
      "Center village information is unavailable.",
      400
    );
  }

  if (!village.isActive) {
    throw new GroupServiceError(
      "Cannot create a group under an inactive village.",
      400
    );
  }

  const branch = village.branch;

  if (!branch || typeof branch !== "object" || !branch.isActive) {
    throw new GroupServiceError(
      "Cannot create a group under an inactive branch.",
      400
    );
  }

  return center;
}

async function generateGroupId(): Promise<string> {
  const counter = await GroupCounter.findOneAndUpdate(
    { _id: GROUP_COUNTER_ID },
    {
      $inc: { sequence: 1 },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new GroupServiceError(
      "Unable to generate Group ID.",
      500
    );
  }

  return `GRP-${String(counter.sequence).padStart(6, "0")}`;
}

async function checkDuplicateGroupName(
  centerId: string,
  groupName: string,
  excludeId?: string
) {
  const escapedName = groupName.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const query: Record<string, unknown> = {
    center: new Types.ObjectId(centerId),
    groupName: {
      $regex: `^${escapedName}$`,
      $options: "i",
    },
  };

  if (excludeId) {
    query._id = { $ne: new Types.ObjectId(excludeId) };
  }

  const existingGroup = await Group.findOne(query).select("_id");

  if (existingGroup) {
    throw new GroupServiceError(
      "A group with this name already exists in this center.",
      409
    );
  }
}

// CREATE GROUP
export async function createGroup(input: CreateGroupInput) {
  await connectToDatabase();

  const data = createGroupSchema.parse(input);

  await validateActiveCenter(data.centerId);

  await checkDuplicateGroupName(
    data.centerId,
    data.groupName
  );

  const groupId = await generateGroupId();

  // Reserve one of the five unique Group slots.
  for (
    let groupNumber = 1;
    groupNumber <= MAX_GROUPS_PER_CENTER;
    groupNumber++
  ) {
    try {
      const group = await Group.create({
        groupId,
        groupName: data.groupName,
        groupNumber,
        center: new Types.ObjectId(data.centerId),
        memberCount: 0,
        isActive: true,
      });

      const populatedGroup = await populateGroup(group._id);

      if (!populatedGroup) {
        throw new GroupServiceError(
          "Group created but could not be loaded.",
          500
        );
      }

      return {
        success: true,
        message: "Group created successfully.",
        group: formatGroup(populatedGroup),
      };
    } catch (error) {
      if (isDuplicateGroupSlot(error)) {
        // Another request reserved this slot.
        // Try the next available Group Number.
        continue;
      }

      if (error instanceof GroupServiceError) {
        throw error;
      }

      throw error;
    }
  }

  throw new GroupServiceError(
    "This center already has the maximum of 5 groups.",
    409
  );
}

// GET ALL GROUPS
export async function getAllGroups(
  page = 1,
  limit = 10,
  centerId?: string
) {
  await connectToDatabase();

  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    throw new GroupServiceError(
      "Invalid pagination parameters.",
      400
    );
  }

  const filter: Record<string, unknown> = {};

  if (centerId) {
    if (!Types.ObjectId.isValid(centerId)) {
      throw new GroupServiceError("Invalid center ID.", 400);
    }

    filter.center = new Types.ObjectId(centerId);
  }

  const skip = (page - 1) * limit;

  const [groups, totalRecords] = await Promise.all([
    Group.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "center",
        populate: {
          path: "village",
          populate: {
            path: "branch",
          },
        },
      }),

    Group.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit);

  return {
    success: true,
    groups: groups.map(formatGroup),
    pagination: {
      currentPage: page,
      limit,
      totalRecords,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

// GET GROUP BY ID
export async function getGroupById(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new GroupServiceError("Invalid group ID.", 400);
  }

  const group = await populateGroup(id);

  if (!group) {
    throw new GroupServiceError("Group not found.", 404);
  }

  return formatGroup(group);
}

// UPDATE GROUP
export async function updateGroup(
  id: string,
  input: UpdateGroupInput
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new GroupServiceError("Invalid group ID.", 400);
  }

  const data = updateGroupSchema.parse(input);

  const group = await Group.findById(id);

  if (!group) {
    throw new GroupServiceError("Group not found.", 404);
  }

  await checkDuplicateGroupName(
    group.center.toString(),
    data.groupName,
    id
  );

  group.groupName = data.groupName;

  await group.save();

  const updatedGroup = await populateGroup(id);

  if (!updatedGroup) {
    throw new GroupServiceError(
      "Unable to load updated group.",
      500
    );
  }

  return {
    success: true,
    message: "Group updated successfully.",
    group: formatGroup(updatedGroup),
  };
}

// UPDATE GROUP STATUS
export async function updateGroupStatus(
  id: string,
  isActive: boolean
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new GroupServiceError("Invalid group ID.", 400);
  }

  if (typeof isActive !== "boolean") {
    throw new GroupServiceError(
      "Invalid group status.",
      400
    );
  }

  const group = await Group.findById(id);

  if (!group) {
    throw new GroupServiceError("Group not found.", 404);
  }

  if (!isActive && group.memberCount > 0) {
    throw new GroupServiceError(
      "Cannot deactivate a group that has members.",
      409
    );
  }

  if (isActive) {
    await validateActiveCenter(group.center.toString());
  }

  group.isActive = isActive;
  await group.save();

  const updatedGroup = await populateGroup(id);

  if (!updatedGroup) {
    throw new GroupServiceError(
      "Unable to load updated group.",
      500
    );
  }

  return {
    success: true,
    message: `Group ${
      isActive ? "activated" : "deactivated"
    } successfully.`,
    group: formatGroup(updatedGroup),
  };
}

// DELETE GROUP
export async function deleteGroup(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new GroupServiceError("Invalid group ID.", 400);
  }

  const group = await Group.findById(id);

  if (!group) {
    throw new GroupServiceError("Group not found.", 404);
  }

  if (group.memberCount > 0) {
    throw new GroupServiceError(
      "Cannot delete a group that has members.",
      409
    );
  }

  await Group.deleteOne({ _id: id });

  return {
    success: true,
    message: "Group deleted successfully.",
  };
}
