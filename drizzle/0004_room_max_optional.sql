DROP INDEX "installer_photos_installer_idx";--> statement-breakpoint
DROP INDEX "installers_user_id_unique";--> statement-breakpoint
DROP INDEX "installers_slug_unique";--> statement-breakpoint
DROP INDEX "installers_status_idx";--> statement-breakpoint
DROP INDEX "offers_product_provider_idx";--> statement-breakpoint
DROP INDEX "order_items_order_idx";--> statement-breakpoint
DROP INDEX "orders_code_unique";--> statement-breakpoint
DROP INDEX "products_slug_unique";--> statement-breakpoint
DROP INDEX "products_family_idx";--> statement-breakpoint
DROP INDEX "reviews_order_id_unique";--> statement-breakpoint
DROP INDEX "reviews_installer_idx";--> statement-breakpoint
DROP INDEX "account_userId_idx";--> statement-breakpoint
DROP INDEX "session_token_unique";--> statement-breakpoint
DROP INDEX "session_userId_idx";--> statement-breakpoint
DROP INDEX "user_email_unique";--> statement-breakpoint
DROP INDEX "verification_identifier_idx";--> statement-breakpoint
ALTER TABLE `products` ALTER COLUMN "room_max_m2" TO "room_max_m2" integer;--> statement-breakpoint
CREATE INDEX `installer_photos_installer_idx` ON `installer_photos` (`installer_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `installers_user_id_unique` ON `installers` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `installers_slug_unique` ON `installers` (`slug`);--> statement-breakpoint
CREATE INDEX `installers_status_idx` ON `installers` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX `offers_product_provider_idx` ON `offers` (`product_id`,`provider_id`);--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `orders_code_unique` ON `orders` (`code`);--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug_unique` ON `products` (`slug`);--> statement-breakpoint
CREATE INDEX `products_family_idx` ON `products` (`family`);--> statement-breakpoint
CREATE UNIQUE INDEX `reviews_order_id_unique` ON `reviews` (`order_id`);--> statement-breakpoint
CREATE INDEX `reviews_installer_idx` ON `reviews` (`installer_id`);--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);