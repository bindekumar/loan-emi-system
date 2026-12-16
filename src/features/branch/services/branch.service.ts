
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Branch from "../models/Branch.model";
import BranchCounter from "../models/BranchCounter.model";
import { createBranchSchema } from "../validations/branch.validation";

export class BranchServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "BranchServiceError";
    this.statusCode = statusCode;
  }
}

// CREATE BRANCH
export async function createBranch(input: unknown) {
  const parsed = createBranchSchema.safeParse(input);

  if (!parsed.success) {
    throw new BranchServiceError(
      parsed.error.issues[0]?.message || "Invalid branch details.",
      400
    );
  }

  await connectToDatabase();

  const data = parsed.data;
  const branchCode = data.branchCode.toUpperCase();

  const existingBranch = await Branch.findOne({ branchCode }).select("_id");

  if (existingBranch) {
    throw new BranchServiceError(
      "This branch code already exists.",
      409
    );
  }

  const counter = await BranchCounter.findOneAndUpdate(
    { _id: "branch" },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new BranchServiceError("Unable to generate branch ID.", 500);
  }

  const branchId = `BRN-${String(counter.sequence).padStart(6, "0")}`;

  try {
    const branch = await Branch.create({
      ...data,
      branchCode,
      branchId,
      isActive: true,
    });

    return {
      success: true,
      message: "Branch created successfully.",
      branch: {
        _id: branch._id.toString(),
        branchId: branch.branchId,
        branchName: branch.branchName,
        branchCode: branch.branchCode,
        address: branch.address,
        city: branch.city,
        state: branch.state,
        pincode: branch.pincode,
        contactNumber: branch.contactNumber,
        isActive: branch.isActive,
        createdAt: branch.createdAt.toISOString(),
        updatedAt: branch.updatedAt.toISOString(),
      },
    };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new BranchServiceError(
        "Branch code or ID already exists.",
        409
      );
    }

    throw error;
  }
}

// GET ALL BRANCHES WITH PAGINATION
export async function getAllBranches(page = 1, limit = 10) {
  await connectToDatabase();

  const safePage = Math.max(1, Math.floor(page));
  const safeLimit = Math.min(50, Math.max(1, Math.floor(limit)));

  const skip = (safePage - 1) * safeLimit;

  const [branches, total] = await Promise.all([
    Branch.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),

    Branch.countDocuments(),
  ]);

  return {
    success: true,
    branches: branches.map((branch) => ({
      ...branch,
      _id: branch._id.toString(),
      createdAt: branch.createdAt.toISOString(),
      updatedAt: branch.updatedAt.toISOString(),
    })),
    pagination: {
      currentPage: safePage,
      limit: safeLimit,
      totalRecords: total,
      totalPages: Math.ceil(total / safeLimit),
      hasNextPage: safePage * safeLimit < total,
      hasPreviousPage: safePage > 1,
    },
  };
}

// GET SINGLE BRANCH
export async function getBranchById(id: string) {
  await connectToDatabase();

  const branch = await Branch.findById(id).lean();

  if (!branch) {
    throw new BranchServiceError("Branch not found.", 404);
  }

  return {
    success: true,
    branch: {
      ...branch,
      _id: branch._id.toString(),
      createdAt: branch.createdAt.toISOString(),
      updatedAt: branch.updatedAt.toISOString(),
    },
  };
}

// UPDATE BRANCH
export async function updateBranch(id: string, input: unknown) {
  const parsed = createBranchSchema.safeParse(input);

  if (!parsed.success) {
    throw new BranchServiceError(
      parsed.error.issues[0]?.message || "Invalid branch details.",
      400
    );
  }

  await connectToDatabase();

  const data = parsed.data;
  const branchCode = data.branchCode.toUpperCase();

  const existingCode = await Branch.findOne({
    branchCode,
    _id: { $ne: id },
  }).select("_id");

  if (existingCode) {
    throw new BranchServiceError(
      "This branch code is already used by another branch.",
      409
    );
  }

  try {
    const branch = await Branch.findByIdAndUpdate(
      id,
      { ...data, branchCode },
      { new: true, runValidators: true }
    );

    if (!branch) {
      throw new BranchServiceError("Branch not found.", 404);
    }

    return {
      success: true,
      message: "Branch updated successfully.",
      branch: {
        _id: branch._id.toString(),
        branchId: branch.branchId,
        branchName: branch.branchName,
        branchCode: branch.branchCode,
        address: branch.address,
        city: branch.city,
        state: branch.state,
        pincode: branch.pincode,
        contactNumber: branch.contactNumber,
        isActive: branch.isActive,
        createdAt: branch.createdAt.toISOString(),
        updatedAt: branch.updatedAt.toISOString(),
      },
    };
  } catch (error: unknown) {
    if (error instanceof BranchServiceError) throw error;

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new BranchServiceError("Branch code already exists.", 409);
    }

    throw error;
  }
}

// ACTIVATE / DEACTIVATE BRANCH
export async function updateBranchStatus(id: string, isActive: boolean) {
  await connectToDatabase();

  const branch = await Branch.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  );

  if (!branch) {
    throw new BranchServiceError("Branch not found.", 404);
  }

  return {
    success: true,
    message: isActive
      ? "Branch activated successfully."
      : "Branch deactivated successfully.",
    branch: {
      _id: branch._id.toString(),
      branchId: branch.branchId,
      branchName: branch.branchName,
      isActive: branch.isActive,
    },
  };
}

// DELETE BRANCH
export async function deleteBranch(id: string) {
  await connectToDatabase();

  const branch = await Branch.findById(id).select("_id branchName");

  if (!branch) {
    throw new BranchServiceError("Branch not found.", 404);
  }

  await Branch.deleteOne({ _id: id });

  return {
    success: true,
    message: "Branch deleted successfully.",
  };
}
