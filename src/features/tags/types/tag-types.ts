export type Tag = {
	id: string;
	name: string;
};

export type TagWithUsage = {
	tag: Tag;
	transactions: number;
};
