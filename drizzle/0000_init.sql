CREATE TABLE `offers` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`price_cents` integer NOT NULL,
	`stock` integer NOT NULL,
	`lead_days` integer NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`provider_id`) REFERENCES `providers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `offers_product_provider_idx` ON `offers` (`product_id`,`provider_id`);--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`offer_id` text NOT NULL,
	`product_name` text NOT NULL,
	`provider_name` text NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`unit_install_cents` integer NOT NULL,
	`quantity` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`provider_id`) REFERENCES `providers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`status` text DEFAULT 'recibido' NOT NULL,
	`created_at` integer NOT NULL,
	`customer_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`address` text NOT NULL,
	`postal_code` text NOT NULL,
	`city` text NOT NULL,
	`preferred_date` text NOT NULL,
	`install_window` text NOT NULL,
	`notes` text,
	`equipment_cents` integer NOT NULL,
	`install_cents` integer NOT NULL,
	`total_cents` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_code_unique` ON `orders` (`code`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`family` text NOT NULL,
	`brand` text NOT NULL,
	`series` text NOT NULL,
	`name` text NOT NULL,
	`model_code` text NOT NULL,
	`type` text NOT NULL,
	`cooling_kw` real NOT NULL,
	`heating_kw` real NOT NULL,
	`room_min_m2` integer NOT NULL,
	`room_max_m2` integer NOT NULL,
	`seer` real NOT NULL,
	`scop` real NOT NULL,
	`energy_class_cool` text NOT NULL,
	`energy_class_heat` text NOT NULL,
	`noise_db` integer NOT NULL,
	`refrigerant` text NOT NULL,
	`wifi` integer NOT NULL,
	`warranty_years` integer NOT NULL,
	`install_cents` integer NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`summary` text NOT NULL,
	`features` text NOT NULL,
	`images` text NOT NULL,
	`datasheet_url` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug_unique` ON `products` (`slug`);--> statement-breakpoint
CREATE INDEX `products_family_idx` ON `products` (`family`);--> statement-breakpoint
CREATE TABLE `providers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`region` text NOT NULL
);
