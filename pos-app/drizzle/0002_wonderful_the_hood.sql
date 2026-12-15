CREATE TABLE `discount_orders` (
	`order_id` int NOT NULL,
	`discount_id` int
);
--> statement-breakpoint
CREATE TABLE `discounts` (
	`discount_id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`rate` decimal(19,4) NOT NULL,
	`discount_validity` enum('void','valid') NOT NULL,
	CONSTRAINT `discounts_discount_id` PRIMARY KEY(`discount_id`)
);
--> statement-breakpoint
ALTER TABLE `discount_orders` ADD CONSTRAINT `discount_orders_order_id_orders_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `discount_orders` ADD CONSTRAINT `discount_orders_discount_id_discounts_discount_id_fk` FOREIGN KEY (`discount_id`) REFERENCES `discounts`(`discount_id`) ON DELETE cascade ON UPDATE cascade;