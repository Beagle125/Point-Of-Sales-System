CREATE TABLE `ingredients` (
	`ingredient_id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`ingredient_validity` enum('valid','void') NOT NULL,
	CONSTRAINT `ingredients_ingredient_id` PRIMARY KEY(`ingredient_id`)
);
--> statement-breakpoint
CREATE TABLE `locations` (
	`location_id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`street` varchar(256) NOT NULL,
	`city` varchar(256) NOT NULL,
	`location_validity` enum('void','valid') NOT NULL,
	CONSTRAINT `locations_location_id` PRIMARY KEY(`location_id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`order_id` int AUTO_INCREMENT NOT NULL,
	`location_id` int NOT NULL,
	`order_date` datetime NOT NULL,
	`order_validity` enum('valid','void') NOT NULL,
	CONSTRAINT `orders_order_id` PRIMARY KEY(`order_id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`payment_id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`amount` decimal(19,4) NOT NULL,
	`transaction_type` enum('e-wallet','cash','card') NOT NULL,
	`payment_validity` enum('valid','void') NOT NULL,
	CONSTRAINT `payments_payment_id` PRIMARY KEY(`payment_id`)
);
--> statement-breakpoint
CREATE TABLE `product_ingredients` (
	`product_id` int NOT NULL,
	`ingredient_id` int NOT NULL,
	CONSTRAINT `product_ingredients_product_id_ingredient_id_pk` PRIMARY KEY(`product_id`,`ingredient_id`)
);
--> statement-breakpoint
CREATE TABLE `product_orders` (
	`product_id` int NOT NULL,
	`order_id` int NOT NULL,
	`quantity` int NOT NULL,
	`unit_price` decimal(19,4) NOT NULL,
	CONSTRAINT `product_orders_product_id_order_id_pk` PRIMARY KEY(`product_id`,`order_id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`product_id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(256) NOT NULL,
	`unit_price` decimal(19,4) NOT NULL,
	`product_validity` enum('valid','void') NOT NULL,
	CONSTRAINT `products_product_id` PRIMARY KEY(`product_id`)
);
--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_location_id_locations_location_id_fk` FOREIGN KEY (`location_id`) REFERENCES `locations`(`location_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_order_id_orders_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `product_ingredients` ADD CONSTRAINT `product_ingredients_product_id_products_product_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `product_ingredients` ADD CONSTRAINT `product_ingredients_ingredient_id_ingredients_ingredient_id_fk` FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`ingredient_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `product_orders` ADD CONSTRAINT `product_orders_product_id_products_product_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `product_orders` ADD CONSTRAINT `product_orders_order_id_orders_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE ALGORITHM = undefined
SQL SECURITY definer
VIEW `location_revenue` AS (select `locations`.`location_id`, 
                CONCAT_WS(', ', `locations`.`name`, `locations`.`street`, `locations`.`city`)
             as `location`, `product_orders`.`quantity` * `product_orders`.`unit_price` as `revenue`, `orders`.`order_date` from `locations` inner join `orders` on `locations`.`location_id` = `orders`.`location_id` inner join `product_orders` on `product_orders`.`order_id` = `orders`.`order_id`);--> statement-breakpoint
CREATE ALGORITHM = undefined
SQL SECURITY definer
VIEW `product_revenue` AS (select `product_orders`.`product_id`, `products`.`name`, `product_orders`.`quantity` * `product_orders`.`unit_price` as `revenue`, `orders`.`order_date` from `product_orders` inner join `products` on `product_orders`.`product_id` = `products`.`product_id` inner join `orders` on `product_orders`.`order_id` = `orders`.`order_id`);--> statement-breakpoint
CREATE ALGORITHM = undefined
SQL SECURITY definer
VIEW `qty_per_product` AS (select `product_orders`.`product_id`, `products`.`name`, `product_orders`.`quantity`, `orders`.`order_date` from `product_orders` inner join `products` on `product_orders`.`product_id` = `products`.`product_id` inner join `orders` on `product_orders`.`order_id` = `orders`.`order_id`);--> statement-breakpoint
CREATE ALGORITHM = undefined
SQL SECURITY definer
VIEW `transactions_summary` AS (select `payments`.`amount`, `payments`.`transaction_type`, `orders`.`order_date` from `payments` inner join `orders` on `payments`.`order_id` = `orders`.`order_id`);--> statement-breakpoint
CREATE ALGORITHM = undefined
SQL SECURITY definer
VIEW `unpaid_orders` AS (select `orders`.`order_id`, `orders`.`order_date`, 
                CONCAT_WS(', ', `locations`.`name`, `locations`.`street`, `locations`.`city`)
             as `location`, `product_names`, 
                COALESCE(`order_total`, 0) - COALESCE(`total_paid`, 0)
             as `remaining_amount_due` from `orders` inner join `locations` on `orders`.`location_id` = `locations`.`location_id` left join (select `product_orders`.`order_id`, JSON_ARRAYAGG(`products`.`name`) as `product_names`, COALESCE(SUM(`product_orders`.`quantity` * `product_orders`.`unit_price`), 0) as `order_total` from `product_orders` inner join `products` on `product_orders`.`product_id` = `products`.`product_id` group by `product_orders`.`order_id`) `order_items` on `orders`.`order_id` = `order_items`.`order_id` left join (select `order_id`, COALESCE(SUM(`amount`), 0) as `total_paid` from `payments` where `payments`.`payment_validity` = 'valid' group by `payments`.`order_id`) `valid_payments` on `orders`.`order_id` = `valid_payments`.`order_id` having remaining_amount_due > 0);