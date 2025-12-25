CREATE TABLE `asbuilt_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`type` enum('hydraulic','electrical','structural','finishing','hvac','other') NOT NULL,
	`location` varchar(255),
	`component` varchar(255),
	`photos` json,
	`documents` json,
	`gpsLatitude` decimal(10,8),
	`gpsLongitude` decimal(11,8),
	`technicianSignature` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`syncedAt` timestamp,
	CONSTRAINT `asbuilt_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `checklist_executions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`templateId` varchar(64) NOT NULL,
	`templateName` varchar(255) NOT NULL,
	`unit` varchar(100),
	`status` enum('in_progress','completed','cancelled') NOT NULL DEFAULT 'in_progress',
	`items` json,
	`responses` json,
	`signature` text,
	`observations` text,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`syncedAt` timestamp,
	CONSTRAINT `checklist_executions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dossier_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`type` enum('ticket','maintenance','pathology','asbuilt','document','communication') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`relatedId` int,
	`relatedType` varchar(50),
	`hash` varchar(64),
	`documents` json,
	`metadata` json,
	`eventDate` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`syncedAt` timestamp,
	CONSTRAINT `dossier_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `maintenances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`type` enum('preventive','corrective','predictive') NOT NULL,
	`category` varchar(100),
	`component` varchar(255),
	`status` enum('scheduled','in_progress','completed','overdue','cancelled') NOT NULL DEFAULT 'scheduled',
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
	`scheduledDate` timestamp NOT NULL,
	`completedDate` timestamp,
	`technicianId` int,
	`technicianName` varchar(255),
	`notes` text,
	`photos` json,
	`cost` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`syncedAt` timestamp,
	CONSTRAINT `maintenances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pathologies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`location` varchar(255),
	`category` varchar(100),
	`severity` enum('low','moderate','severe','critical') NOT NULL DEFAULT 'moderate',
	`status` enum('identified','under_analysis','in_repair','resolved','monitoring') NOT NULL DEFAULT 'identified',
	`photos` json,
	`gpsLatitude` decimal(10,8),
	`gpsLongitude` decimal(11,8),
	`warrantyRelated` boolean DEFAULT false,
	`repairRecommendation` text,
	`technicalReport` text,
	`identifiedAt` timestamp NOT NULL DEFAULT (now()),
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`syncedAt` timestamp,
	CONSTRAINT `pathologies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`url` text NOT NULL,
	`thumbnailUrl` text,
	`category` varchar(50),
	`relatedType` varchar(50),
	`relatedId` int,
	`hash` varchar(64),
	`gpsLatitude` decimal(10,8),
	`gpsLongitude` decimal(11,8),
	`takenAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`syncedAt` timestamp,
	CONSTRAINT `photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `properties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`building` varchar(255),
	`unit` varchar(100),
	`area` decimal(10,2),
	`address` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `properties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sync_queue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`operation` enum('create','update','delete') NOT NULL,
	`entityType` varchar(50) NOT NULL,
	`entityId` varchar(64) NOT NULL,
	`data` json,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`retryCount` int DEFAULT 0,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `sync_queue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ticket_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticketId` int NOT NULL,
	`type` varchar(50) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`userId` int,
	`userName` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ticket_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`localId` varchar(64),
	`userId` int NOT NULL,
	`propertyId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
	`status` enum('open','in_progress','waiting_approval','resolved','closed') NOT NULL DEFAULT 'open',
	`technicianId` int,
	`technicianName` varchar(255),
	`resolution` text,
	`rating` int,
	`ratingComment` text,
	`photos` json,
	`scheduledDate` timestamp,
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`syncedAt` timestamp,
	CONSTRAINT `tickets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','technician') NOT NULL DEFAULT 'user';