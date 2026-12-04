-- Fixed demo data for screenshots. Wipes all tables first.
DELETE FROM variants; DELETE FROM products; DELETE FROM orders; DELETE FROM settings; DELETE FROM suppliers; DELETE FROM purchases;
DELETE FROM sqlite_sequence;
INSERT INTO products (id,name,category,price,qty,img,description,cost) VALUES
 (1,'Full-face helmet','Helmets','6500',12,'/images/service-accessories.jpg','DOT certified, size M–XL',4800),
 (2,'Riding gloves','Riding gear','2200',0,'','Knuckle armour',1500),
 (3,'Armoured jacket','Riding gear','8500',2,'','',6200),
 (4,'Engine oil 10W-40 1L','Oils & care','1100',30,'/images/work-gears.jpg','',800),
 (5,'Tank bag','Luggage','On request',3,'','',0),
 (6,'Yamaha R15 V4','Bikes','',1,'','Demo bike',0);
INSERT INTO variants (id,product_id,color,version,price,cost,qty,img) VALUES
 (1,1,'Black','M','',NULL,5,''),(2,1,'Red','L','6900',5000,0,''),(3,1,'White','XL','',NULL,7,'');
INSERT INTO settings (key,value) VALUES ('deliveryDhaka','60'),('deliveryOutside','120'),('cod','1'),('bkash','01711111111'),('nagad','');
INSERT INTO orders (id,order_no,name,phone,area,district,address,note,items,delivery,total,pay,trx,status,created_at) VALUES
 (1,'PS-1001','Rahim Uddin','01711111111','dhaka','Mirpur','House 5, Road 2','Call first','[{"id":1,"variantId":1,"name":"Full-face helmet","variant":"Black · M","price":6500,"cost":4800,"qty":1}]',60,6560,'cod','','delivered','2026-11-02 08:30:00'),
 (2,'PS-1002','Karim Hasan','01822222222','outside','Chattogram','Agrabad','','[{"id":4,"variantId":0,"name":"Engine oil 10W-40 1L","variant":"","price":1100,"cost":800,"qty":2}]',120,2320,'bkash','9A7B6C5D4E','pending','2026-12-01 10:00:00'),
 (3,'PS-1003','Rahim Uddin','01711111111','dhaka','Mirpur','House 5, Road 2','','[{"id":3,"variantId":0,"name":"Armoured jacket","variant":"","price":8500,"cost":6200,"qty":1}]',60,8560,'cod','','cancelled','2026-12-02 12:00:00');
INSERT INTO suppliers (id,name,phone,email,address,note,created_at) VALUES
 (1,'Dhaka Moto Parts','01933333333','parts@example.com','Bangshal, Dhaka','Main supplier','2026-10-01 09:00:00'),
 (2,'Gear House','01644444444','','Banani','','2026-10-05 09:00:00');
INSERT INTO purchases (id,ref,supplier_id,date,items,total,paid,note,stocked,created_at) VALUES
 (1,'PU-1001',1,'2026-11-01','[{"productId":4,"variantId":0,"name":"Engine oil 10W-40 1L","variant":"","qty":30,"cost":800}]',24000,20000,'First batch',1,'2026-11-01 09:00:00');
