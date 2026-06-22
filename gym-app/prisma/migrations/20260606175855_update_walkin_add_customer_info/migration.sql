/*
  Warnings:

  - You are about to drop the column `count` on the `WalkIn` table. All the data in the column will be lost.
  - Added the required column `name` to the `WalkIn` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WalkIn" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "amount" REAL NOT NULL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'cash',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_WalkIn" ("amount", "createdAt", "id", "notes", "paymentMethod") SELECT "amount", "createdAt", "id", "notes", "paymentMethod" FROM "WalkIn";
DROP TABLE "WalkIn";
ALTER TABLE "new_WalkIn" RENAME TO "WalkIn";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
