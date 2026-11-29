ALTER TABLE "User" DROP COLUMN "name",
ALTER COLUMN "passwordHash" DROP NOT NULL,
ADD COLUMN "emailVerified" TIMESTAMP(3),
ADD COLUMN "image" TEXT;
CREATE TABLE "Account" (
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    CONSTRAINT "Account_pkey" PRIMARY KEY ("provider","providerAccountId")
);
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
