import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const techniques: {
  name: string;
  belt: string;
  category: string;
  description: string;
}[] = [
  // White belt fundamentals
  { name: "Standing Up in Base", belt: "white", category: "Fundamentals", description: "Technical stand-up to return to the feet safely." },
  { name: "Shrimp / Hip Escape", belt: "white", category: "Movement", description: "Create space and recover guard from bottom." },
  { name: "Bridge & Roll Escape (Mount)", belt: "white", category: "Escapes", description: "Upa escape from bottom mount." },
  { name: "Closed Guard Retention", belt: "white", category: "Guard", description: "Keep the closed guard and break posture." },
  { name: "Scissor Sweep", belt: "white", category: "Sweeps", description: "Fundamental sweep from closed guard." },
  { name: "Cross Collar Choke", belt: "white", category: "Submissions", description: "Collar choke from closed guard or mount." },
  { name: "Straight Armbar from Guard", belt: "white", category: "Submissions", description: "Attack the arm from closed guard." },

  // Blue belt
  { name: "Knee Slice Pass", belt: "blue", category: "Passing", description: "Cut through the guard with a knee slice." },
  { name: "Triangle Choke", belt: "blue", category: "Submissions", description: "Triangle from guard using the legs." },
  { name: "Double Leg Takedown", belt: "blue", category: "Takedowns", description: "Level change and drive for the double leg." },
  { name: "Kimura from Side Control", belt: "blue", category: "Submissions", description: "Shoulder lock from side control." },
  { name: "Butterfly Sweep", belt: "blue", category: "Sweeps", description: "Hook sweep from butterfly guard." },
  { name: "Back Take from Turtle", belt: "blue", category: "Transitions", description: "Take the back off the turtle position." },

  // Purple belt
  { name: "De La Riva Guard", belt: "purple", category: "Guard", description: "Open guard control using the DLR hook." },
  { name: "Berimbolo", belt: "purple", category: "Transitions", description: "Invert to take the back from DLR." },
  { name: "Leg Drag Pass", belt: "purple", category: "Passing", description: "Control and drag the leg across to pass." },
  { name: "Bow and Arrow Choke", belt: "purple", category: "Submissions", description: "Powerful collar choke from the back." },

  // Brown belt
  { name: "Deep Half Guard", belt: "brown", category: "Guard", description: "Sweep-heavy bottom position under the opponent." },
  { name: "Matrix / Fold Pass", belt: "brown", category: "Passing", description: "Fold the legs to pass modern guards." },
  { name: "Crucifix Control", belt: "brown", category: "Control", description: "Trap both arms and attack from the back." },

  // Black belt
  { name: "Advanced Leg Locks (Heel Hook Entries)", belt: "black", category: "Submissions", description: "Ashi garami entries and heel hook mechanics." },
  { name: "Chained Submission Systems", belt: "black", category: "Systems", description: "Link submissions into high-percentage sequences." },
];

const drills: {
  name: string;
  description: string;
  type: string;
  focus: string;
  belt: string;
  durationMin: number;
}[] = [
  { name: "Solo Hip Escapes", description: "Shrimp up and down the mat focusing on hip movement.", type: "SOLO", focus: "movement", belt: "white", durationMin: 5 },
  { name: "Technical Stand-Up Reps", description: "Stand up in base repeatedly, staying balanced.", type: "SOLO", focus: "movement", belt: "white", durationMin: 5 },
  { name: "Bridging Drill", description: "Explosive hip bridges to build escape mechanics.", type: "SOLO", focus: "escapes", belt: "white", durationMin: 4 },
  { name: "Guard Retention Solo Flow", description: "Invert, recover, and reframe against an imaginary passer.", type: "SOLO", focus: "guard", belt: "blue", durationMin: 6 },
  { name: "Shadow Passing Footwork", description: "Practice leg-drag and knee-slice footwork solo.", type: "SOLO", focus: "passing", belt: "purple", durationMin: 6 },

  { name: "Scissor Sweep Reps", description: "Drill the scissor sweep with a compliant partner.", type: "PARTNER", focus: "sweeps", belt: "white", durationMin: 8 },
  { name: "Cross Collar Choke Reps", description: "Set grips and finish the collar choke slowly.", type: "PARTNER", focus: "submissions", belt: "white", durationMin: 8 },
  { name: "Knee Slice Pass Rounds", description: "Pass the guard with a knee slice against light resistance.", type: "PARTNER", focus: "passing", belt: "blue", durationMin: 10 },
  { name: "Triangle Setup Drilling", description: "Break posture and lock the triangle repeatedly.", type: "PARTNER", focus: "submissions", belt: "blue", durationMin: 8 },
  { name: "Takedown Entries", description: "Double-leg entries with a partner, focus on level change.", type: "PARTNER", focus: "takedowns", belt: "blue", durationMin: 10 },
  { name: "Berimbolo Back-Take Reps", description: "Invert from DLR and finish taking the back.", type: "PARTNER", focus: "transitions", belt: "purple", durationMin: 10 },
  { name: "Positional Sparring: Back Control", description: "Start with back control; attacker keeps, defender escapes.", type: "PARTNER", focus: "control", belt: "purple", durationMin: 12 },
];

async function main() {
  console.log("Seeding techniques...");
  for (const t of techniques) {
    await prisma.technique.upsert({
      where: { name_belt: { name: t.name, belt: t.belt } },
      update: { category: t.category, description: t.description },
      create: t,
    });
  }

  console.log("Seeding drills...");
  // Drills have no natural unique key; only seed when the table is empty.
  const drillCount = await prisma.drill.count();
  if (drillCount === 0) {
    await prisma.drill.createMany({ data: drills });
  }

  console.log("Seeding demo accounts...");
  const passwordHash = await bcrypt.hash("password123", 10);

  const coach = await prisma.user.upsert({
    where: { email: "coach@bjj.test" },
    update: {},
    create: {
      email: "coach@bjj.test",
      passwordHash,
      name: "Professor Alvarez",
      belt: "black",
      stripes: 2,
      role: "COACH",
      gym: "Downtown BJJ Academy",
    },
  });

  await prisma.user.upsert({
    where: { email: "student@bjj.test" },
    update: { coachId: coach.id },
    create: {
      email: "student@bjj.test",
      passwordHash,
      name: "Sam Rivera",
      belt: "blue",
      stripes: 1,
      role: "PRACTITIONER",
      gym: "Downtown BJJ Academy",
      coachId: coach.id,
    },
  });

  console.log("Seed complete.");
  console.log("  Coach   -> coach@bjj.test / password123");
  console.log("  Student -> student@bjj.test / password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
