-- CreateTable
CREATE TABLE "SessionSubSkillPractice" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionId" TEXT NOT NULL,
    "subSkillId" TEXT NOT NULL,

    CONSTRAINT "SessionSubSkillPractice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SessionSubSkillPractice_sessionId_subSkillId_key" ON "SessionSubSkillPractice"("sessionId", "subSkillId");

-- AddForeignKey
ALTER TABLE "SessionSubSkillPractice" ADD CONSTRAINT "SessionSubSkillPractice_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrainingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionSubSkillPractice" ADD CONSTRAINT "SessionSubSkillPractice_subSkillId_fkey" FOREIGN KEY ("subSkillId") REFERENCES "SubSkill"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
