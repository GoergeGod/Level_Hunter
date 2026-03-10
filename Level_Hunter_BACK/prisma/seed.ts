import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const data = [
  {
    name: "BJJ",
    description: "Brazilian Jiu-Jitsu — grappling and ground fighting",
    skills: [
      { name: "Guard Pass", subSkills: ["Torreando Pass", "Leg Drag", "Knee Slice"] },
      { name: "Triangle Choke", subSkills: ["From Closed Guard", "Arm-in Triangle", "Reverse Triangle"] },
      { name: "Armbar", subSkills: ["From Mount", "From Guard", "Standing Armbar"] },
      { name: "Back Take", subSkills: ["Seat Belt Grip", "Rear Naked Choke Setup", "Body Triangle"] },
      { name: "Sweep", subSkills: ["Scissor Sweep", "Hip Bump Sweep", "Flower Sweep"] },
      { name: "Berimbolo", subSkills: ["De La Riva Entry", "Inversion", "Back Take Finish"] },
    ],
  },
  {
    name: "Muay Thai",
    description: "The art of eight limbs — striking with fists, elbows, knees, and shins",
    skills: [
      { name: "Jab", subSkills: ["Jab Extension", "Jab Step", "Double Jab"] },
      { name: "Cross", subSkills: ["Hip Rotation", "Cross to Body", "Cross Counter"] },
      { name: "Roundhouse Kick", subSkills: ["Low Kick", "Mid Kick", "High Kick"] },
      { name: "Teep", subSkills: ["Front Push Kick", "Side Teep", "Teep to Body"] },
      { name: "Elbow Strike", subSkills: ["Horizontal Elbow", "Diagonal Elbow", "Spinning Elbow"] },
      { name: "Knee Strike", subSkills: ["Straight Knee", "Flying Knee", "Clinch Knee"] },
    ],
  },
  {
    name: "Boxing",
    description: "The sweet science — punching technique and strategy",
    skills: [
      { name: "Jab", subSkills: ["Stiff Jab", "Jab to Body", "Check Hook"] },
      { name: "Cross", subSkills: ["Power Cross", "Cross to Body", "Lead Cross"] },
      { name: "Hook", subSkills: ["Lead Hook", "Rear Hook", "Hook to Body"] },
      { name: "Uppercut", subSkills: ["Lead Uppercut", "Rear Uppercut", "Double Uppercut"] },
      { name: "Footwork", subSkills: ["Lateral Movement", "Pivot", "Angle Cut"] },
      { name: "Defense", subSkills: ["Slip", "Roll", "Parry"] },
    ],
  },
  {
    name: "Wrestling",
    description: "Takedowns and control on the mat",
    skills: [
      { name: "Single Leg", subSkills: ["High Single", "Low Single", "Ankle Pick"] },
      { name: "Double Leg", subSkills: ["Penetration Step", "Drive Through", "Dump"] },
      { name: "Sprawl", subSkills: ["Hip Sprawl", "Whizzer", "Guillotine Counter"] },
      { name: "Clinch Control", subSkills: ["Underhook Battle", "Two-on-One", "Body Lock"] },
    ],
  },
  {
    name: "Judo",
    description: "Throwing techniques and ground control",
    skills: [
      { name: "Osoto Gari", subSkills: ["Grip Fighting", "Entry", "Finish"] },
      { name: "Ippon Seoi Nage", subSkills: ["Grip", "Kuzushi", "Tsukuri", "Kake"] },
      { name: "Uchi Mata", subSkills: ["Inside Entry", "Ko Uchi Setup", "Hip Variation"] },
      { name: "Newaza", subSkills: ["Osaekomi", "Juji Gatame", "Hadaka Jime"] },
    ],
  },
  {
    name: "Kickboxing",
    description: "Striking sport combining punches and kicks",
    skills: [
      { name: "Jab-Cross", subSkills: ["Combination Flow", "Jab-Cross-Hook", "Jab-Cross to Body"] },
      { name: "Side Kick", subSkills: ["Push Kick", "Snap Kick", "Jumping Side Kick"] },
      { name: "Spinning Back Kick", subSkills: ["Entry Rotation", "Power Generation", "Follow Up"] },
      { name: "Clinch Break", subSkills: ["Pummel", "Frame", "Step Back"] },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  for (const art of data) {
    const martialArt = await prisma.martialArt.upsert({
      where: { name: art.name },
      update: {},
      create: {
        name: art.name,
        description: art.description,
        isPreset: true,
      },
    });

    for (const skillData of art.skills) {
      const skill = await prisma.skill.upsert({
        where: { name_martialArtId: { name: skillData.name, martialArtId: martialArt.id } },
        update: {},
        create: {
          name: skillData.name,
          martialArtId: martialArt.id,
          isPreset: true,
        },
      });

      for (const subSkillName of skillData.subSkills) {
        await prisma.subSkill.upsert({
          where: { name_skillId: { name: subSkillName, skillId: skill.id } },
          update: {},
          create: {
            name: subSkillName,
            skillId: skill.id,
            isPreset: true,
          },
        });
      }
    }

    console.log(`✓ ${art.name} seeded`);
  }

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
