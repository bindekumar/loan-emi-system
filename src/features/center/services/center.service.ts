
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Center from "../models/Center.model";
import CenterCounter from "../models/CenterCounter.model";

import Village from "@/src/features/village/models/Village.model";
import Branch from "@/src/features/branch/models/Branch.model";

import { createCenterSchema } from "../validations/center.validation";

export class CenterServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "CenterServiceError";
    this.statusCode = statusCode;
  }
}

const CENTER_POPULATE = {
  path: "village",
  select: "villageId villageName branch",
  populate: {
    path: "branch",
    select: "branchId branchName branchCode",
  },
};

function formatCenter(center: any) {
  const village =
    center.village &&
    typeof center.village === "object" &&
    "villageName" in center.village
      ? {
          _id: center.village._id.toString(),
          villageId: center.village.villageId ?? "",
          villageName: center.village.villageName ?? "",
          branch:
            center.village.branch &&
            typeof center.village.branch === "object"
              ? {
                  _id: center.village.branch._id.toString(),
                  branchId: center.village.branch.branchId ?? "",
                  branchName: center.village.branch.branchName ?? "",
                  branchCode: center.village.branch.branchCode ?? "",
                }
              : null,
        }
      : null;

  return {
    _id: center._id.toString(),
    centerId: center.centerId ?? "",
    centerName: center.centerName,
    village: village ?? "",
    address: center.address ?? "",
    pincode: center.pincode ?? "",
    isActive: center.isActive ?? false,
    createdAt: center.createdAt
      ? new Date(center.createdAt).toISOString()
      : "",
    updatedAt: center.updatedAt
      ? new Date(center.updatedAt).toISOString()
      : "",
  };
}

async function validateActiveVillage(villageId: string) {
  if (!Types.ObjectId.isValid(villageId)) {
    throw new CenterServiceError("Invalid village ID.", 400);
  }

  const village = await Village.findById(villageId)
    .select("_id villageName branch isActive")
    .lean();

  if (!village) {
    throw new CenterServiceError("Village not found.", 404);
  }

  if (!village.isActive) {
    throw new CenterServiceError(
      "Cannot create a center under an inactive village.",
      409
    );
  }

  const branch = await Branch.findOne({
    _id: village.branch,
    isActive: true,
  }).select("_id");

  if (!branch) {
    throw new CenterServiceError(
      "The village's branch does not exist or is inactive.",
      409
    );
  }

  return village;
}

async function hasCenterGroups(
  centerId: Types.ObjectId
): Promise<boolean> {
  const collectionName = "groups";

  const collections = await mongoose.connection.db
    ?.listCollections({ name: collectionName })
    .toArray();

  if (!collections || collections.length === 0) {
    return false;
  }

  const count = await mongoose.connection.db
    ?.collection(collectionName)
    .countDocuments({ center: centerId });

  return (count ?? 0) > 0;
}

async function checkDuplicateCenter(
  villageId: string,
  centerName: string,
  excludeId?: string
) {
  const escapedName = centerName.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const filter: Record<string, unknown> = {
    village: new Types.ObjectId(villageId),
    centerName: {
      $regex: `^${escapedName}$`,
      $options: "i",
    },
  };

  if (excludeId) {
    filter._id = { $ne: new Types.ObjectId(excludeId) };
  }

  const existingCenter = await Center.findOne(filter).select("_id");

  if (existingCenter) {
    throw new CenterServiceError(
      "Center already exists in this village.",
      409
    );
  }
}

// CREATE CENTER
export async function createCenter(input: unknown) {
  await connectToDatabase();

  const parsed = createCenterSchema.safeParse(input);

  if (!parsed.success) {
    throw new CenterServiceError(
      parsed.error.issues[0]?.message ?? "Invalid center details.",
      400
    );
  }

  const data = parsed.data;

  await validateActiveVillage(data.villageId);

  await checkDuplicateCenter(data.villageId, data.centerName);

  const counter = await CenterCounter.findOneAndUpdate(
    { _id: "centerId" },
    { $inc: { sequence: 1 } },
    {
      returnDocument: "after",
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new CenterServiceError(
      "Unable to generate center ID.",
      500
    );
  }

  const centerId = `CTR-${String(counter.sequence).padStart(6, "0")}`;

  try {
    const center = await Center.create({
      centerId,
      centerName: data.centerName.trim(),
      village: new Types.ObjectId(data.villageId),
      address: data.address?.trim() ?? "",
      pincode: data.pincode,
      isActive: true,
    });

    const populatedCenter = await Center.findById(center._id)
      .populate(CENTER_POPULATE)
      .lean();

    if (!populatedCenter) {
      throw new CenterServiceError(
        "Center created but could not be retrieved.",
        500
      );
    }

    return {
      success: true,
      message: "Center created successfully.",
      center: formatCenter(populatedCenter),
    };
  } catch (error) {
    if (error instanceof CenterServiceError) {
      throw error;
    }

    if ((error as { code?: number })?.code === 11000) {
      throw new CenterServiceError(
        "Center already exists in this village.",
        409
      );
    }

    throw error;
  }
}

// GET ALL CENTERS
export async function getAllCenters(
  page = 1,
  limit = 10,
  villageId?: string
) {
  await connectToDatabase();

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(
    100,
    Math.max(1, Number(limit) || 10)
  );

  const filter: Record<string, unknown> = {};

  if (villageId) {
    if (!Types.ObjectId.isValid(villageId)) {
      throw new CenterServiceError("Invalid village ID.", 400);
    }

    filter.village = new Types.ObjectId(villageId);
  }

  const skip = (currentPage - 1) * pageLimit;

  const [centers, totalRecords] = await Promise.all([
    Center.find(filter)
      .populate(CENTER_POPULATE)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    Center.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / pageLimit);

  return {
    success: true,
    centers: centers.map(formatCenter),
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

// GET SINGLE CENTER
// API route will add the success and center wrapper.
export async function getCenterById(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new CenterServiceError("Invalid center ID.", 400);
  }

  const center = await Center.findById(id)
    .populate(CENTER_POPULATE)
    .lean();

  if (!center) {
    throw new CenterServiceError("Center not found.", 404);
  }

  return formatCenter(center);
}

// UPDATE CENTER
export async function updateCenter(
  id: string,
  input: unknown
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new CenterServiceError("Invalid center ID.", 400);
  }

  const parsed = createCenterSchema.safeParse(input);

  if (!parsed.success) {
    throw new CenterServiceError(
      parsed.error.issues[0]?.message ?? "Invalid center details.",
      400
    );
  }

  const data = parsed.data;

  const existingCenter = await Center.findById(id);

  if (!existingCenter) {
    throw new CenterServiceError("Center not found.", 404);
  }

  await validateActiveVillage(data.villageId);

  await checkDuplicateCenter(
    data.villageId,
    data.centerName,
    id
  );

  const currentVillageId = existingCenter.village.toString();

  if (currentVillageId !== data.villageId) {
    const hasGroups = await hasCenterGroups(existingCenter._id);

    if (hasGroups) {
      throw new CenterServiceError(
        "Center cannot be moved because groups are already assigned.",
        409
      );
    }
  }

  existingCenter.centerName = data.centerName.trim();
  existingCenter.village = new Types.ObjectId(data.villageId);
  existingCenter.address = data.address?.trim() ?? "";
  existingCenter.pincode = data.pincode;

  await existingCenter.save();

  const updatedCenter = await Center.findById(id)
    .populate(CENTER_POPULATE)
    .lean();

  if (!updatedCenter) {
    throw new CenterServiceError(
      "Unable to retrieve updated center.",
      500
    );
  }

  return {
    success: true,
    message: "Center updated successfully.",
    center: formatCenter(updatedCenter),
  };
}

// UPDATE CENTER STATUS
export async function updateCenterStatus(
  id: string,
  isActive: boolean
) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new CenterServiceError("Invalid center ID.", 400);
  }

  if (typeof isActive !== "boolean") {
    throw new CenterServiceError("Invalid center status.", 400);
  }

  const center = await Center.findById(id);

  if (!center) {
    throw new CenterServiceError("Center not found.", 404);
  }

  if (!isActive) {
    const hasGroups = await hasCenterGroups(center._id);

    if (hasGroups) {
      throw new CenterServiceError(
        "Center cannot be deactivated because groups are assigned.",
        409
      );
    }
  } else {
    await validateActiveVillage(center.village.toString());
  }

  center.isActive = isActive;
  await center.save();

  return {
    success: true,
    message: `Center ${
      isActive ? "activated" : "deactivated"
    } successfully.`,
  };
}

// DELETE CENTER
export async function deleteCenter(id: string) {
  await connectToDatabase();

  if (!Types.ObjectId.isValid(id)) {
    throw new CenterServiceError("Invalid center ID.", 400);
  }

  const center = await Center.findById(id);

  if (!center) {
    throw new CenterServiceError("Center not found.", 404);
  }

  const hasGroups = await hasCenterGroups(center._id);

  if (hasGroups) {
    throw new CenterServiceError(
      "Center cannot be deleted because groups are assigned.",
      409
    );
  }

  await Center.findByIdAndDelete(id);

  return {
    success: true,
    message: "Center deleted successfully.",
  };
}
