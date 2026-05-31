-- CreateTable
CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "content" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "url" TEXT,
    "author" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gapId" TEXT,
    CONSTRAINT "Feedback_gapId_fkey" FOREIGN KEY ("gapId") REFERENCES "Gap" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Gap" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "demandLevel" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Opportunity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "monetization" TEXT NOT NULL,
    "mvpFeatures" TEXT NOT NULL,
    "marketScore" INTEGER NOT NULL,
    "competition" INTEGER NOT NULL,
    "demand" INTEGER NOT NULL,
    "uniqueness" INTEGER NOT NULL,
    "profitability" INTEGER NOT NULL,
    "pricing" TEXT NOT NULL,
    "launchStrategy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gapId" TEXT NOT NULL,
    CONSTRAINT "Opportunity_gapId_fkey" FOREIGN KEY ("gapId") REFERENCES "Gap" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Gap_title_key" ON "Gap"("title");

-- CreateIndex
CREATE UNIQUE INDEX "Opportunity_title_gapId_key" ON "Opportunity"("title", "gapId");
