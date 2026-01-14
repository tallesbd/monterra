CREATE TABLE `access_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`builderId` int NOT NULL,
	`developmentId` int,
	`unitId` int,
	`unitNumber` varchar(50),
	`fullName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`cpf` varchar(14) NOT NULL,
	`phone` varchar(20),
	`requestedRole` enum('owner','tenant','manager','technician') NOT NULL DEFAULT 'owner',
	`status` enum('pending','approved','rejected','expired') NOT NULL DEFAULT 'pending',
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`rejectionReason` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `access_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`builderId` int,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(50),
	`entityId` int,
	`oldValues` json,
	`newValues` json,
	`ipAddress` varchar(45),
	`userAgent` text,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `builder_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`builderId` int NOT NULL,
	`role` enum('developer','admin','manager','technician','viewer') NOT NULL DEFAULT 'viewer',
	`permissions` json,
	`isActive` boolean NOT NULL DEFAULT true,
	`invitedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `builder_users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `builders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`cnpj` varchar(18),
	`email` varchar(320),
	`phone` varchar(20),
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`logoUrl` text,
	`primaryColor` varchar(7),
	`secondaryColor` varchar(7),
	`status` enum('active','inactive','trial','suspended') NOT NULL DEFAULT 'active',
	`plan` enum('starter','professional','enterprise') NOT NULL DEFAULT 'professional',
	`planExpiresAt` timestamp,
	`maxDevelopments` int DEFAULT 5,
	`maxUnits` int DEFAULT 100,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `builders_id` PRIMARY KEY(`id`),
	CONSTRAINT `builders_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `developments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`builderId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`code` varchar(50),
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`zipCode` varchar(10),
	`type` enum('residential','commercial','mixed','industrial') NOT NULL DEFAULT 'residential',
	`totalUnits` int DEFAULT 0,
	`totalBlocks` int DEFAULT 1,
	`deliveryDate` timestamp,
	`warrantyEndDate` timestamp,
	`status` enum('planning','construction','delivered','warranty','post_warranty') NOT NULL DEFAULT 'construction',
	`description` text,
	`imageUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `developments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `system_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`builderId` int,
	`key` varchar(100) NOT NULL,
	`value` text,
	`type` enum('string','number','boolean','json') NOT NULL DEFAULT 'string',
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `system_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `units` (
	`id` int AUTO_INCREMENT NOT NULL,
	`developmentId` int NOT NULL,
	`number` varchar(50) NOT NULL,
	`block` varchar(50),
	`floor` int,
	`type` enum('apartment','house','studio','penthouse','commercial','parking') NOT NULL DEFAULT 'apartment',
	`area` decimal(10,2),
	`bedrooms` int,
	`bathrooms` int,
	`parkingSpaces` int,
	`ownerId` int,
	`ownerName` varchar(255),
	`ownerEmail` varchar(320),
	`ownerPhone` varchar(20),
	`ownerCpf` varchar(14),
	`deliveryDate` timestamp,
	`warrantyEndDate` timestamp,
	`status` enum('available','sold','delivered','occupied') NOT NULL DEFAULT 'available',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `units_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`token` varchar(255) NOT NULL,
	`deviceInfo` text,
	`ipAddress` varchar(45),
	`isActive` boolean NOT NULL DEFAULT true,
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_sessions_token_unique` UNIQUE(`token`)
);
