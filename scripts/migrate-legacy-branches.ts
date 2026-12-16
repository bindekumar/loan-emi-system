
import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";

import { connectToDatabase } from "../src/infrastructure/database/connection";
import Branch from "../src/features/branch/models/Branch.model";
import BranchCounter from "../src/features/branch/models/BranchCounter.model";

// Load .env.local before connecting to MongoDB.
loadEnvConfig(process.cwd());

async function migrateLegacyBranches() {
  try {
    await connectToDatabase();

    console.log("MongoDB connected successfully.");
    console.log("Starting legacy branch migration...");

    const legacyBranches = await Branch.find({
      $or: [
        { branchId: { $exists: false } },
        { branchId: null },
        { branchId: "" },
      ],
    })
      .sort({ createdAt: 1 })
      .lean();

    if (legacyBranches.length === 0) {
      console.log("No legacy branches found. Nothing to migrate.");
      return;
    }

    const existingBranches = await Branch.find({
      branchId: /^BRN-\d{6}$/,
    })
      .select("branchId")
      .lean();

    const highestExistingSequence = existingBranches.reduce(
      (highest, branch) => {
        const sequence = Number(
          branch.branchId?.replace("BRN-", "")
        );

        return Number.isFinite(sequence)
          ? Math.max(highest, sequence)
          : highest;
      },
      0
    );

    await BranchCounter.findOneAndUpdate(
      { _id: "branch" },
      { $max: { sequence: highestExistingSequence } },
      {
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    let migratedCount = 0;

    for (const branch of legacyBranches) {
      const counter = await BranchCounter.findOneAndUpdate(
        { _id: "branch" },
        { $inc: { sequence: 1 } },
        { new: true }
      );

      if (!counter) {
        throw new Error("Unable to generate Branch ID.");
      }

      const legacy = branch as typeof branch & {
        phone?: string;
        status?: string;
        contactNumber?: string;
      };

      const contactNumber =
        legacy.contactNumber || legacy.phone || "";

      const isActive =
        typeof legacy.status === "string"
          ? legacy.status.toLowerCase() === "active"
          : true;

      const branchId =
        `BRN-${String(counter.sequence).padStart(6, "0")}`;

      const result = await Branch.collection.updateOne(
        {
          _id: branch._id,
          $or: [
            { branchId: { $exists: false } },
            { branchId: null },
            { branchId: "" },
          ],
        },
        {
          $set: {
            branchId,
            contactNumber,
            isActive,
          },
        }
      );

      if (result.modifiedCount === 1) {
        migratedCount++;

        console.log(
          `Migrated: ${branch.branchName} -> ${branchId}`
        );
      } else {
        console.log(
          `Skipped: ${branch.branchName} (already updated)`
        );
      }
    }

    console.log("--------------------------------");
    console.log(`Migration completed: ${migratedCount} branches`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Branch migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void migrateLegacyBranches();
