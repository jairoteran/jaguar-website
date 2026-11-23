import { z } from "zod";
export function loyaltyConfig() {
  return z
    .object({
      pointsPerVisit: z.coerce.number().int().positive().max(1000),
      rewardThreshold: z.coerce.number().int().positive(),
      rewardLabel: z.string().min(1).max(200),
    })
    .parse({
      pointsPerVisit: process.env.LOYALTY_POINTS_PER_VISIT || 5,
      rewardThreshold: process.env.LOYALTY_REWARD_THRESHOLD || 50,
      rewardLabel: process.env.LOYALTY_REWARD_LABEL || "Corte de cortesía",
    });
}
