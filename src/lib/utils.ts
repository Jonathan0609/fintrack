export const generateToken = (): string => {
	const bytes = new Uint8Array(48);
	crypto.getRandomValues(bytes);
	return Array.from(bytes)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
};

export const addDays = (date: Date, days: number): Date => {
	const result = new Date(date);
	result.setDate(result.getDate() + days);
	return result;
};

export const paginate = <T>(
	items: T[],
	total: number,
	page: number,
	limit: number,
) => ({
	data: items,
	meta: {
		total,
		page,
		limit,
		totalPages: Math.ceil(total / limit),
		hasNextPage: page * limit < total,
		hasPrevPage: page > 1,
	},
});
