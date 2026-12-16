
import mongoose from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import Center from "@/src/features/center/models/Center.model";
import Group from "@/src/features/group/models/Group.model";

import Member, { type IMember } from "../models/Member.model";
import MemberCounter from "../models/MemberCounter.model";

import type {
  CreateKYCInput,
  UpdateKYCStatusInput,
} from "../types/kyc.types";

const MAX_MEMBERS_PER_GROUP = 10;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export class KYCService {
  // CREATE MEMBER WITH AUTOMATIC GROUP ASSIGNMENT
  static async createMember(
    data: CreateKYCInput
  ): Promise<IMember> {
    await connectToDatabase();
    await Group.createIndexes();

    const session = await mongoose.startSession();
    let createdMember: IMember | null = null;

    try {
      await session.withTransaction(async () => {
        const center = await Center.findOne({
          _id: data.centerId,
          isActive: true,
        })
          .select("_id")
          .session(session);

        if (!center) {
          throw new Error(
            "Selected Center is not active or does not exist."
          );
        }

        const group = await Group.findOneAndUpdate(
          {
            center: center._id,
            isActive: true,
            memberCount: { $lt: MAX_MEMBERS_PER_GROUP },
          },
          {
            $inc: { memberCount: 1 },
          },
          {
            new: true,
            session,
            sort: { groupNumber: 1 },
            runValidators: true,
          }
        );

        if (!group) {
          throw new Error(
            "No available Group found. Please create another Group."
          );
        }

        const counter = await MemberCounter.findOneAndUpdate(
          { _id: "member" },
          { $inc: { sequence: 1 } },
          {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true,
            session,
          }
        );

        if (!counter) {
          throw new Error("Unable to generate Member ID.");
        }

        const memberId = `MEM-${String(
          counter.sequence
        ).padStart(6, "0")}`;

        const aadhaarLast4 = data.aadhaarNumber.slice(-4);

        const panLast4 = data.panNumber?.trim()
          ? data.panNumber.trim().slice(-4).toUpperCase()
          : undefined;

        const members = await Member.create(
          [
            {
              memberId,
              fullName: data.fullName,
              fatherName: data.fatherName,
              motherName: data.motherName || undefined,
              dateOfBirth: new Date(
                `${data.dateOfBirth}T00:00:00.000Z`
              ),
              gender: data.gender,
              mobile: data.mobile,
              alternateMobile: data.alternateMobile || undefined,
              email: data.email || undefined,
              aadhaarLast4,
              panLast4,
              address: data.address,
              center: center._id,
              group: group._id,
              kycStatus: "pending",
              isActive: true,
            },
          ],
          { session }
        );

        createdMember = members[0] ?? null;

        if (!createdMember) {
          throw new Error("Unable to create Member.");
        }
      });

      if (!createdMember) {
        throw new Error("Member creation failed.");
      }

      return createdMember;
    } finally {
      await session.endSession();
    }
  }

  // GET PAGINATED MEMBERS
  static async getMembers(page = DEFAULT_LIMIT, limit = DEFAULT_LIMIT) {
    await connectToDatabase();

    const currentPage = Math.max(1, Math.floor(page));
    const pageLimit = Math.min(
      MAX_LIMIT,
      Math.max(1, Math.floor(limit))
    );

    const skip = (currentPage - 1) * pageLimit;

    const [members, totalRecords] = await Promise.all([
      Member.find()
        .populate("center", "centerId centerName")
        .populate("group", "groupId groupName groupNumber")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      Member.countDocuments(),
    ]);

    const totalPages = Math.ceil(totalRecords / pageLimit);

    return {
      members,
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

  // GET SINGLE MEMBER DETAILS
  static async getMemberById(
    memberId: string
  ): Promise<IMember | null> {
    await connectToDatabase();

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return null;
    }

    return Member.findById(memberId)
      .populate("center", "centerId centerName")
      .populate("group", "groupId groupName groupNumber");
  }

  // UPDATE KYC STATUS
  static async updateKYCStatus(
    memberId: string,
    data: UpdateKYCStatusInput,
    adminId: string
  ): Promise<IMember | null> {
    await connectToDatabase();

    if (
      !mongoose.Types.ObjectId.isValid(memberId) ||
      !mongoose.Types.ObjectId.isValid(adminId)
    ) {
      return null;
    }

    const member = await Member.findById(memberId).select("_id");

    if (!member) {
      return null;
    }

    const update =
      data.kycStatus === "verified"
        ? {
            $set: {
              kycStatus: "verified",
              verifiedAt: new Date(),
              verifiedBy: new mongoose.Types.ObjectId(adminId),
            },
            $unset: {
              rejectionReason: 1,
            },
          }
        : {
            $set: {
              kycStatus: "rejected",
              rejectionReason: data.rejectionReason?.trim(),
            },
            $unset: {
              verifiedAt: 1,
              verifiedBy: 1,
            },
          };

    return Member.findOneAndUpdate(
      { _id: memberId },
      update,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("center", "centerId centerName")
      .populate("group", "groupId groupName groupNumber");
  }
}

export default KYCService;
