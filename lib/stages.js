export const STAGES = ["requested", "consultation", "treatment", "recovery", "follow_up", "completed"];

export const STAGE_LABEL = {
  requested: "Requested",
  consultation: "Consultation",
  treatment: "Treatment",
  recovery: "Recovery",
  follow_up: "Follow-up",
  completed: "Completed",
  declined: "Declined",
};

export const STAGE_HELP = {
  requested: "Waiting for the clinic to accept your request.",
  consultation: "Consultation scheduled: the dentist reviews your case and confirms the plan.",
  treatment: "Your treatment is in progress.",
  recovery: "Healing period. Follow your aftercare instructions.",
  follow_up: "Check-up to make sure everything healed well.",
  completed: "Treatment complete.",
  declined: "The clinic could not take this case.",
};

export const NEXT_ACTION_LABEL = {
  requested: "Accept & schedule consultation",
  consultation: "Start treatment",
  treatment: "Move to recovery",
  recovery: "Move to follow-up",
  follow_up: "Mark completed",
};

export const AFTERCARE_STAGES = ["treatment", "recovery", "follow_up", "completed"];

export function stageVariant(stage) {
  if (stage === "completed") return "default";
  if (stage === "declined") return "destructive";
  if (stage === "requested") return "outline";
  return "secondary";
}
