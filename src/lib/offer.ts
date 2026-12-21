import type { Interest } from "./business";

/**
 * Programs, sample plans and the rules that match a visitor to them.
 * Program names come from the client. Plans are samples until the club sets them.
 */
export type ProgramId = "personal" | "weight" | "muscle" | "strength" | "group";
export type Program = { id: ProgramId; name: string; text: string; points: string[]; interest: Interest };

export const programs: Program[] = [
  { id: "personal", name: "Personal training", text: "One trainer, one plan, built around you.", points: ["Sessions shaped to your goal", "Technique corrected as you lift"], interest: "Personal training" },
  { id: "weight", name: "Weight loss", text: "Strength and conditioning you can keep up.", points: ["Holds on to muscle while you lose fat", "Builds stamina week by week"], interest: "Weight loss" },
  { id: "muscle", name: "Muscle building", text: "Steady, progressive lifting for size.", points: ["Every muscle group trained in turn", "Clear targets to add weight"], interest: "Muscle building" },
  { id: "strength", name: "Strength training", text: "The big lifts, done well and done heavier.", points: ["Squat, press and pull with good form", "Carries over to everyday life"], interest: "Strength" },
  { id: "group", name: "Group training", text: "Shared sessions with people to push you.", points: ["Easier to stay consistent", "Varied, full body work"], interest: "Group training" },
];
export const program = (id: ProgramId) => programs.find((p) => p.id === id)!;

export type Plan = { months: 1 | 3 | 6 | 12; name: string; suits: string; price: string | null; includes: string[] };

/** Set to null once the club confirms the plans, prices and inclusions below. */
export const planNote: string | null = "Sample plans for this demo. RamGold sets the final plans, prices and inclusions.";
/** `price` is the full text to show, for example "₹0,000". Null shows "Price on request". */
export const plans: Plan[] = [
  { months: 1, name: "1 month", suits: "Try the club", price: null, includes: ["Gym floor access", "Free first consultation"] },
  { months: 3, name: "3 months", suits: "Build the habit", price: null, includes: ["Gym floor access", "Free first consultation", "Starting plan for your goal"] },
  { months: 6, name: "6 months", suits: "See the change", price: null, includes: ["Gym floor access", "Free first consultation", "Starting plan for your goal", "Progress review halfway"] },
  { months: 12, name: "12 months", suits: "Make it who you are", price: null, includes: ["Gym floor access", "Free first consultation", "Starting plan for your goal", "Progress review every 3 months"] },
];

export const goals: { label: string; interest: Interest; phrase: string; program: ProgramId }[] = [
  { label: "Get stronger", interest: "Strength", phrase: "build strength", program: "strength" },
  { label: "Transform", interest: "Transformation", phrase: "work on my body transformation", program: "personal" },
  { label: "Get fitter", interest: "Overall fitness", phrase: "improve my overall fitness", program: "group" },
  { label: "Lose weight", interest: "Weight loss", phrase: "lose weight", program: "weight" },
  { label: "Build muscle", interest: "Muscle building", phrase: "build muscle", program: "muscle" },
];
export const stages = [
  { label: "New to training", phrase: "I am new to training" },
  { label: "Returning", phrase: "I am returning after a break" },
  { label: "Training now", phrase: "I already train regularly" },
];
export const styles: { label: string; phrase: string; program: ProgramId | null }[] = [
  { label: "On my own", phrase: "on my own", program: null },
  { label: "With a trainer", phrase: "with a trainer", program: "personal" },
  { label: "In a group", phrase: "in a group", program: "group" },
];
export const weeks = [
  { label: "1 to 2 days", phrase: "1 to 2 days a week" },
  { label: "3 to 4 days", phrase: "3 to 4 days a week" },
  { label: "5 days or more", phrase: "5 days a week or more" },
];

export type Answers = { goal: number; stage: number; style: number; week: number };
export type Match = { main: Program; extra: Program | null; plan: Plan; why: string };

/** Simple, readable rules rather than a score: the reason shown is the reason used. */
export function match({ goal, stage, style, week }: Answers): Match {
  const main = program(goals[goal].program);
  const liked = styles[style].program;
  const [months, why] =
    stage === 0 && week === 0 ? [1, "A month lets you find your feet before you commit."] as const
    : goals[goal].program === "personal" ? [6, "A real transformation needs time. Six months gives it room."] as const
    : stage === 2 && week === 2 ? [12, "You already train most days, so a longer plan fits."] as const
    : [3, "Three months is enough to settle in and feel a difference."] as const;
  return { main, extra: liked && liked !== main.id ? program(liked) : null, plan: plans.find((p) => p.months === months)!, why };
}

export function describe({ goal, stage, style, week }: Answers) {
  return `${stages[stage].phrase} and want to ${goals[goal].phrase}. I would like to train ${styles[style].phrase}, ${weeks[week].phrase}.`;
}

/** WHO adult categories, read from the figure as displayed. */
export function bmiReading(bmi: number) {
  const v = Math.round(bmi * 10) / 10;
  if (v < 18.5) return { name: "Underweight", text: "Strength work can help you build up. If your weight has dropped without a reason, see a doctor first.", program: program("strength") };
  if (v < 25) return { name: "Normal weight", text: "A good base to build on. Train for whatever you want to be better at.", program: program("muscle") };
  if (v < 30) return { name: "Overweight", text: "Regular lifting and conditioning is a solid start. If you carry a lot of muscle, this reads high.", program: program("weight") };
  return { name: "Obese", text: "Start gently and build week by week. A quick check with your doctor first is a good idea.", program: program("weight") };
}
