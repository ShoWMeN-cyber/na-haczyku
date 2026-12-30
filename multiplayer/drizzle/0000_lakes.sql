CREATE TABLE lake_pairs (
 code TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL, guest TEXT,
 first TEXT NOT NULL, second TEXT,
 until INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX pair_expiry ON lake_pairs(until);
