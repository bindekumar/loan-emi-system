
import EMI from "../models/EMI.model";

/**
 * Mark pending and partially paid EMIs as overdue
 * when their due date has passed.
 */
export async function updateOverdueEMIs() {
  const now = new Date();

  const result = await EMI.updateMany(
    {
      status: {
        $in: ["pending", "partial"],
      },
      dueDate: {
        $lt: now,
      },
      outstandingAmount: {
        $gt: 0,
      },
    },
    {
      $set: {
        status: "overdue",
      },
    }
  );

  return {
    success: true,
    modifiedCount: result.modifiedCount,
    message: `${result.modifiedCount} EMI record(s) marked as overdue.`,
  };
}

/**
 * Get overdue EMI summary.
 */
export async function getOverdueEMISummary() {
  const [totalOverdue, totalOutstanding, overdueEMIs] =
    await Promise.all([
      EMI.countDocuments({
        status: "overdue",
      }),

      EMI.aggregate([
        {
          $match: {
            status: "overdue",
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$outstandingAmount",
            },
          },
        },
      ]),

      EMI.find({
        status: "overdue",
      })
        .populate("member", "memberId fullName mobile")
        .populate("loan", "loanId")
        .sort({
          dueDate: 1,
        })
        .limit(100)
        .lean(),
    ]);

  return {
    totalOverdue,
    totalOutstanding: totalOutstanding[0]?.total ?? 0,
    emis: overdueEMIs,
  };
}
