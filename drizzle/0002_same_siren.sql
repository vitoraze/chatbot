CREATE TABLE `assessmentLeads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`recommendedType` enum('uni','haw','undecided'),
	`recommendedUniversities` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `assessmentLeads_id` PRIMARY KEY(`id`)
);
