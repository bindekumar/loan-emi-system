
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Village from "../models/Village.model";
import VillageCounter from "../models/VillageCounter.model";

import Branch from "@/src/features/branch/models/Branch.model";

import { createVillageSchema } from "../validations/village.validation";

import type {
  VillageResponse,
} from "../types/village.types";

export class VillageServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "VillageServiceError";
    this.statusCode = statusCode;
  }
}

interface VillageDocumentData {
  _id: Types.ObjectId;
  villageId?: string;
  villageName: string;
  branch?: {
    _id: Types.ObjectId;
    branchId?: string;
    branchName?: string;
    branchCode?: string;
  } | Types.ObjectId | null;
  address?: string;
  pincode?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

function formatVillage(
  village: VillageDocumentData
): VillageResponse {
  const branch =
    village.branch &&
    typeof village.branch === "object" &&
    "branchName" in village.branch
      ? {
          _id: village.branch._id.toString(),
          branchId: village.branch.branchId ?? "",
          branchName: village.branch.branchName ?? "",
          branchCode: village.branch.branchCode ?? "",
        }
      : null;

  return {
    _id: village._id.toString(),
    villageId: village.villageId ?? "",
    villageName: village.villageName,
    branch: branch ?? "",
    address: village.address ?? "",
    pincode: village.pincode ?? "",
    isActive: village.isActive ?? false,
    createdAt: village.createdAt
      ? new Date(village.createdAt).toISOString()
      : "",
    updatedAt: village.updatedAt
      ? new Date(village.updatedAt).toISOString()
      : "",
  } as VillageResponse;
}

async function validateActiveBranch(branchId: string) {
  if (!Types.ObjectId.isValid(branchId)) {
    throw new VillageServiceError("Invalid branch ID.", 400);
  }

  const branch = await Branch.findOne({
    _id: branchId,
    isActive: true,
  }).select("_id branchName");

  if (!branch) {
    throw new VillageServiceError(
      "Selected branch does not exist or is inactive.",
      404
    );
  }

  return branch;
}

async function hasVillageCenters(
  villageId: Types.ObjectId
): Promise<boolean> {
  const collectionName = "centers";

  const collections = await mongoose.connection.db
    ?.listCollections({ name: collectionName })
    .toArray();

  if (!collections || collections.length === 0) {
    return false;
  }

  const count = await mongoose.connection.db
    ?.collection(collectionName)
    .countDocuments({ village: villageId });

  return (count ?? 0) > 0;
}

// CREATE VILLAGE
export async function createVillage(input: unknown) {
  await connectToDatabase();

  const parsed = createVillageSchema.safeParse(input);

  if (!parsed.success) {
    throw new VillageServiceError(
      parsed.error.issues[0]?.message ?? "Invalid village details.",
      400
    );
  }

  const data = parsed.data;

  await validateActiveBranch(data.branchId);

  const existingVillage = await Village.findOne({
    branch: data.branchId,
    villageName: {
      $regex: `^${data.villageName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      )}$`,
      $options: "i",
    },
  });

  if (existingVillage) {
    throw new VillageServiceError(
      "Village already exists in this branch.",
      409
    );
  }

  const counter = await VillageCounter.findOneAndUpdate(
    { _id: "villageId" },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new VillageServiceError(
      "Unable to generate village ID.",
      500
    );
  }

  const villageId = `VIL-${String(counter.sequence).padStart(6, "0")}`;

  try {
    const village = await Village.create({
      villageId,
      villageName: data.villageName.trim(),
      branch: data.branchId,
      address: data.address?.trim() ?? "",
      pincode: data.pincode,
      isActive: true,
    });

    const populatedVillage = await Village.findById(village._id)
      .populate("branch", "branchId branchName branchCode")
      .lean();

    if (!populatedVillage) {
      throw new VillageServiceError(
        "Village created but could not be retrieved.",
        500
      );
    }

    return {
      success: true,
      message: "Village created successfully.",
      village: formatVillage(
        populatedVillage as unknown as VillageDocumentData
      ),
    };
  } catch (error) {
    if (error instanceof VillageServiceError) {
      throw error;
    }

    if (
      error instanceof mongoose.Error ||
      (error as { code?: number })?.code === 11000
    ) {
      throw new VillageServiceError(
        "Village already exists or could not be created.",
        409
      );
    }

    throw error;
  }
}

// GET ALL VILLAGES
export async function getAllVillages(
  page = 1,
  limit = 10,
  branchId?: string
) {
  await connectToDatabase();

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(
    100,
    Math.max(1, Number(limit) || 10)
  );

  const filter: Record<string, unknown> = {};

  if (branchId) {
    if (!Types.ObjectId.isValid(branchId)) {
      throw new VillageServiceError("Invalid branch ID.", 400);
    }

    filter.branch = new Types.ObjectId(branchId);
  }

  const skip = (currentPage - 1) * pageLimit;

  const [villages, totalRecords] = await Promise.all([
    Village.find(filter)
      .populate("branch", "branchId branchName branchCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    Village.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / pageLimit);

  return {
    success: true,
    villages: villages.map((village) =>
      formatVillage(village as unknown as VillageDocumentData)
    ),
    pagination: {
      currentPage,
      limit: pageLimit,
      totalRecords,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
}

// GET SINGLE VILLAGE
// API route itself adds { success: true, village } wrapper.
export async function getVillageById(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new VillageServiceError("Invalid village ID.", 400);
  }

  const village = await Village.findById(id)
    .populate("branch", "branchId branchName branchCode")
    .lean();

  if (!village) {
    throw new VillageServiceError("Village not found.", 404);
  }

  return formatVillage(
    village as unknown as VillageDocumentData
  );
}

// UPDATE VILLAGE
export async function updateVillage(
  id: string,
  input: unknown
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new VillageServiceError("Invalid village ID.", 400);
  }

  const parsed = createVillageSchema.safeParse(input);

  if (!parsed.success) {
    throw new VillageServiceError(
      parsed.error.issues[0]?.message ?? "Invalid village details.",
      400
    );
  }

  const data = parsed.data;

  const existingVillage = await Village.findById(id);

  if (!existingVillage) {
    throw new VillageServiceError("Village not found.", 404);
  }

  await validateActiveBranch(data.branchId);

  const duplicateVillage = await Village.findOne({
    _id: { $ne: id },
    branch: data.branchId,
    villageName: {
      $regex: `^${data.villageName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      )}$`,
      $options: "i",
    },
  });

  if (duplicateVillage) {
    throw new VillageServiceError(
      "Village already exists in this branch.",
      409
    );
  }

  const currentBranchId = existingVillage.branch?.toString();
  const newBranchId = data.branchId;

  if (currentBranchId !== newBranchId) {
    const hasCenters = await hasVillageCenters(
      existingVillage._id
    );

    if (hasCenters) {
      throw new VillageServiceError(
        "Village cannot be moved to another branch because centers are already assigned.",
        409
      );
    }
  }

  existingVillage.villageName = data.villageName.trim();
  existingVillage.branch = new Types.ObjectId(data.branchId);
  existingVillage.address = data.address?.trim() ?? "";
  existingVillage.pincode = data.pincode;

  await existingVillage.save();

  const updatedVillage = await Village.findById(id)
    .populate("branch", "branchId branchName branchCode")
    .lean();

  if (!updatedVillage) {
    throw new VillageServiceError(
      "Unable to retrieve updated village.",
      500
    );
  }

  return {
    success: true,
    message: "Village updated successfully.",
    village: formatVillage(
      updatedVillage as unknown as VillageDocumentData
    ),
  };
}

// UPDATE VILLAGE STATUS
export async function updateVillageStatus(
  id: string,
  isActive: boolean
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new VillageServiceError("Invalid village ID.", 400);
  }

  if (typeof isActive !== "boolean") {
    throw new VillageServiceError(
      "Invalid village status.",
      400
    );
  }

  const village = await Village.findById(id);

  if (!village) {
    throw new VillageServiceError("Village not found.", 404);
  }

  if (!isActive) {
    const hasCenters = await hasVillageCenters(village._id);

    if (hasCenters) {
      throw new VillageServiceError(
        "Village cannot be deactivated because centers are assigned.",
        409
      );
    }
  }

  village.isActive = isActive;
  await village.save();

  return {
    success: true,
    message: `Village ${
      isActive ? "activated" : "deactivated"
    } successfully.`,
  };
}

// DELETE VILLAGE
export async function deleteVillage(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new VillageServiceError("Invalid village ID.", 400);
  }

  const village = await Village.findById(id);

  if (!village) {
    throw new VillageServiceError("Village not found.", 404);
  }

  const hasCenters = await hasVillageCenters(village._id);

  if (hasCenters) {
    throw new VillageServiceError(
      "Village cannot be deleted because centers are assigned.",
      409
    );
  }

  await Village.findByIdAndDelete(id);

  return {
    success: true,
    message: "Village deleted successfully.",
  };
}
