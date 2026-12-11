CREATE OR REPLACE ALGORITHM = undefined
SQL SECURITY definer
VIEW `transactions_summary` AS (select `payments`.`transaction_type`, `payments`.`amount`, `orders`.`order_date` from `payments` inner join `orders` on `payments`.`order_id` = `orders`.`order_id`);