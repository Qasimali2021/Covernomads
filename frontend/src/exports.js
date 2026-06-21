export const NAV_LINKS = [
	{
		title: 'Dashboard',
		href: '/dashboard',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Issue Policy',
		href: '/issue-policy',
		allowFor: ['SUPER', 'STANDARD'],
	},
	// {
	// 	title: 'Queue',
	// 	href: '#',
	// 	sublinks: [
	// 		{
	// 			title: 'Today',
	// 			href: '#',
	// 		},
	// 		{
	// 			title: 'All',
	// 			href: '#',
	// 		},
	// 		{
	// 			title: 'Saved Quotations',
	// 			href: '#',
	// 		},
	// 	],
	// 	allowFor: ['SUPER', 'STANDARD'],
	// },
	{
		title: 'Search Bookings',
		href: '/policies',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Users',
		sublinks: [
			{
				title: 'All',
				href: '/users',
			},
			{
				title: 'Create User',
				href: '/users/create',
			},
		],
		allowFor: ['SUPER'],
	},
	{
		title: 'Credit Audit',
		href: '/credit-history',
		allowFor: ['SUPER'],
	},
	// {
	// 	title: 'Whole Sellers',
	// 	sublinks: [
	// 		{
	// 			title: 'All',
	// 			href: '/admin/whole-sellers',
	// 		},
	// 		{
	// 			title: 'Create Whole Seller',
	// 			href: '/admin/whole-sellers/create',
	// 		},
	// 	],
	// 	allowFor: ['SUPER'],
	// },
	// {
	// 	title: 'Agencies',
	// 	sublinks: [
	// 		{
	// 			title: 'All',
	// 			href: '/admin/agencies',
	// 		},
	// 		{
	// 			title: 'Create Whole Seller',
	// 			href: '/admin/agencies/create',
	// 		},
	// 	],
	// 	allowFor: ['SUPER'],
	// },
];
export const CVN_NAV_LINKS = [
	{
		title: 'Dashboard',
		href: '/admin/dashboard',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Issue Policy',
		href: '/admin/issue-policy',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Search Bookings',
		href: '/admin/policies',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Credit Audit',
		href: '#',
		allowFor: ['SUPER'],
	},
	{
		title: 'Wholesaler',
		sublinks: [
			{
				title: 'All',
				href: '/admin/wholesaler',
			},
			{
				title: 'Create Wholesaler',
				href: '/admin/wholesaler/create',
			},
		],
		allowFor: ['SUPER'],
	},
	{
		title: 'Agencies',
		sublinks: [
			{
				title: 'View agencies',
				href: '/admin/agency',
			},
			{
				title: 'Create Agency',
				href: '/admin/agency/create',
			},
		],
		allowFor: ['SUPER'],
	},
];

export const WHOLE_SELLER_NAV_LINKS = [
	{
		title: 'Dashboard',
		href: '/wholesaler/dashboard',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Issue Policy',
		href: '/wholesaler/issue-policy',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Search Bookings',
		href: '/wholesaler/policies',
		allowFor: ['SUPER', 'STANDARD'],
	},
	{
		title: 'Agency',
		sublinks: [
			{
				title: 'View Agencies',
				href: '/wholesaler/agency',
			},
			{
				title: 'Create Agency',
				href: '/wholesaler/agency/create',
			},
		],
		allowFor: ['SUPER'],
	},
	{
		title: 'Top-up Audit',
		href: '/wholesaler/credit-history',
		allowFor: ['SUPER'],
	},
];

export const ROLES = [
	{
		label: 'Agency',
		value: 'AGENCY',
	},
	{
		label: 'Wholesaler',
		value: 'WHOLE_SELLER',
	},
	{
		label: 'CVN Admin',
		value: 'CVN_ADMIN',
	},
];

export const IS_ACTIVE = [
	{
		label: 'Yes',
		value: 'true',
	},
	{
		label: 'No',
		value: 'false',
	},
];
