ALTER TABLE `installers` ADD `kind` text DEFAULT 'empresa' NOT NULL;--> statement-breakpoint
ALTER TABLE `installers` ADD `avatar_key` text;--> statement-breakpoint
ALTER TABLE `products` ADD `specs` text;