/**
 * The editing form of each block: which fields it has, in what order, with what controls.
 * Field types: text, textarea, select, toggle, link, strings, image, video, icon, repeater, and
 * categories (checkboxes whose choices are another block field, named by `source`).
 * A repeater's newItem is an object, or a function that returns one (for generated ids).
 * Attribute names and defaults live in each blocks/<name>/block.json.
 */
import { __ } from '@wordpress/i18n';

// withLilac: only blocks whose block.json surface enum has "lilac" (feature cards).
const surface = ( fallback, withLilac = false ) => ( {
	key: 'surface',
	type: 'select',
	label: __( 'Background', 'novidea-blocks' ),
	help:
		fallback === 'navy'
			? __( 'Navy by default for quotes.', 'novidea-blocks' )
			: undefined,
	options: [
		{ value: 'light', label: __( 'White', 'novidea-blocks' ) },
		{ value: 'subtle', label: __( 'Light grey', 'novidea-blocks' ) },
		{ value: 'tint', label: __( 'Light yellow', 'novidea-blocks' ) },
		{ value: 'navy', label: __( 'Navy', 'novidea-blocks' ) },
		{ value: 'fade', label: __( 'White to grey to white', 'novidea-blocks' ) },
		...( withLilac
			? [ { value: 'lilac', label: __( 'Light lilac, white cards', 'novidea-blocks' ) } ]
			: [] ),
	],
} );

const anchor = {
	key: 'anchor',
	type: 'text',
	label: __( 'Section ID (anchor)', 'novidea-blocks' ),
	help: __(
		'Lets buttons jump to this section, e.g. #lead-form. English letters, numbers and dashes only.',
		'novidea-blocks'
	),
	ltr: true,
};

const title = ( label = __( 'Title', 'novidea-blocks' ) ) => ( {
	key: 'title',
	type: 'text',
	label,
} );

const picture = {
	key: 'picture',
	type: 'image',
	label: __( 'Picture', 'novidea-blocks' ),
};

const icon = {
	key: 'icon',
	type: 'icon',
	label: __( 'Icon', 'novidea-blocks' ),
};

export const SCHEMAS = {
	'novidea/hero': {
		required: 'titleStrong',
		fields: [
			{
				key: 'titleStrong',
				type: 'text',
				label: __( 'Title: bold part', 'novidea-blocks' ),
			},
			{
				key: 'titleRest',
				type: 'text',
				label: __( 'Title: regular part', 'novidea-blocks' ),
			},
			{
				key: 'lead',
				type: 'textarea',
				label: __( 'Intro text', 'novidea-blocks' ),
			},
			{
				key: 'primaryCta',
				type: 'link',
				label: __( 'Main button', 'novidea-blocks' ),
			},
			{
				key: 'secondaryCta',
				type: 'link',
				label: __( 'Second button (optional)', 'novidea-blocks' ),
			},
			picture,
		],
	},

	'novidea/page-header': {
		required: 'title',
		fields: [
			{
				key: 'eyebrow',
				type: 'text',
				label: __( 'Short line above the title (optional)', 'novidea-blocks' ),
				help: __( 'Shown in gold above the page title, e.g. the page name. A few words.', 'novidea-blocks' ),
			},
			title( __( 'Page title (h1)', 'novidea-blocks' ) ),
			{
				key: 'intro',
				type: 'strings',
				label: __( 'Intro paragraphs', 'novidea-blocks' ),
				addLabel: __( 'Add paragraph', 'novidea-blocks' ),
			},
			{
				...picture,
				help: __( 'Without a picture, a navy block with yellow stripes is shown on desktop.', 'novidea-blocks' ),
			},
		],
	},

	'novidea/text': {
		required: 'paragraphs',
		fields: [
			title(),
			{
				key: 'paragraphs',
				type: 'strings',
				label: __( 'Paragraphs', 'novidea-blocks' ),
				help: __( 'The first paragraph is shown slightly larger.', 'novidea-blocks' ),
				addLabel: __( 'Add paragraph', 'novidea-blocks' ),
			},
			{
				...picture,
				help: __( 'A picture or a video beside the text, not both.', 'novidea-blocks' ),
			},
			{
				key: 'video',
				type: 'video',
				label: __( 'Video', 'novidea-blocks' ),
			},
			{
				key: 'diagramTop',
				type: 'strings',
				label: __( 'Diagram: top row (optional)', 'novidea-blocks' ),
				help: __(
					'A diagram under the text: a row of boxes, a navy bar and a row of gold boxes, joined by lines. Up to 6 boxes in a row; 4 fit best on phones. Leave the three diagram fields empty for no diagram.',
					'novidea-blocks'
				),
				addLabel: __( 'Add box', 'novidea-blocks' ),
			},
			{
				key: 'diagramCenter',
				type: 'text',
				label: __( 'Diagram: middle bar', 'novidea-blocks' ),
			},
			{
				key: 'diagramBottom',
				type: 'strings',
				label: __( 'Diagram: bottom row', 'novidea-blocks' ),
				addLabel: __( 'Add box', 'novidea-blocks' ),
			},
			surface(),
			anchor,
		],
	},

	'novidea/journey': {
		required: 'steps',
		help: __(
			'Numbered steps beside a product window. On desktop the window stays in place and changes with each step as the visitor scrolls; on phones the steps are buttons.',
			'novidea-blocks'
		),
		fields: [
			title(),
			{
				key: 'subtitle',
				type: 'text',
				label: __( 'Heading above the steps', 'novidea-blocks' ),
			},
			{
				key: 'intro',
				type: 'textarea',
				label: __( 'Text above the steps', 'novidea-blocks' ),
			},
			{
				key: 'steps',
				type: 'repeater',
				label: __( 'Steps', 'novidea-blocks' ),
				help: __( 'Each step shows one of the built-in product screens. 3 to 6 steps work best.', 'novidea-blocks' ),
				addLabel: __( 'Add step', 'novidea-blocks' ),
				itemLabel: ( item ) => item.label,
				newItem: { label: '', scene: 'meeting' },
				fields: [
					{
						key: 'label',
						type: 'text',
						label: __( 'Step name', 'novidea-blocks' ),
					},
					{
						key: 'scene',
						type: 'select',
						label: __( 'Screen beside the step', 'novidea-blocks' ),
						options: [
							{ value: 'meeting', label: __( 'Meeting booked (calendar)', 'novidea-blocks' ) },
							{ value: 'data', label: __( 'Data received (Har HaBituach, clearing house)', 'novidea-blocks' ) },
							{ value: 'simulator', label: __( 'Simulator results into the client record', 'novidea-blocks' ) },
							{ value: 'quotes', label: __( 'Price quotes from three insurers', 'novidea-blocks' ) },
							{ value: 'issued', label: __( 'Policy issued', 'novidea-blocks' ) },
							{ value: 'ai-data', label: __( 'AI: the client record and its connections', 'novidea-blocks' ) },
							{ value: 'ai-ask', label: __( 'AI: a question, and Novi reads the profile', 'novidea-blocks' ) },
							{ value: 'ai-read', label: __( 'AI: Novi reads the client record', 'novidea-blocks' ) },
							{ value: 'ai-answer', label: __( 'AI: the answer and insights for the agent', 'novidea-blocks' ) },
						],
					},
				],
			},
			surface(),
			anchor,
		],
	},

	'novidea/interactive': {
		help: __(
			'An interactive product demo. It loads when the visitor scrolls near it and pauses off screen. Use at most two on a page.',
			'novidea-blocks'
		),
		fields: [
			{
				key: 'asset',
				type: 'select',
				label: __( 'Demo', 'novidea-blocks' ),
				options: [
					{ value: 'pension-portfolio', label: __( 'Pension portfolio (3 steps)', 'novidea-blocks' ) },
					{ value: 'novi-assistant', label: __( 'Novi assistant (4 steps)', 'novidea-blocks' ) },
					{ value: 'product-flow', label: __( 'Client record and AI email (2 steps)', 'novidea-blocks' ) },
					{ value: 'quote-flow', label: __( 'Lead, price comparison and quote (3 steps)', 'novidea-blocks' ) },
				],
			},
			{
				key: 'layout',
				type: 'select',
				label: __( 'Layout', 'novidea-blocks' ),
				options: [
					{ value: 'split', label: __( 'Title beside the demo (1/3 and 2/3)', 'novidea-blocks' ) },
					{ value: 'full', label: __( 'Full width', 'novidea-blocks' ) },
				],
			},
			{
				...title(),
				help: __( 'Beside the demo, or above it at full width. Optional.', 'novidea-blocks' ),
			},
			{
				key: 'frameTitle',
				type: 'text',
				label: __( 'Description for screen readers', 'novidea-blocks' ),
				help: __( 'What the demo shows, in a few words. Empty: a default description of the chosen demo.', 'novidea-blocks' ),
			},
			surface(),
			anchor,
		],
	},

	'novidea/features': {
		required: 'items',
		fields: [
			title(),
			{
				key: 'intro',
				type: 'textarea',
				label: __( 'Intro text', 'novidea-blocks' ),
			},
			{
				key: 'columns',
				type: 'select',
				number: true,
				label: __( 'Cards per row on desktop', 'novidea-blocks' ),
				options: [
					{ value: 3, label: '3' },
					{ value: 2, label: '2' },
				],
			},
			{
				key: 'cardStyle',
				type: 'select',
				label: __( 'Card style', 'novidea-blocks' ),
				help: __( 'Numbered cards show 01, 02… instead of the icon.', 'novidea-blocks' ),
				options: [
					{ value: 'plain', label: __( 'Plain (alternating colors)', 'novidea-blocks' ) },
					{ value: 'outline', label: __( 'Numbered, gradient border', 'novidea-blocks' ) },
					{ value: 'outline-plain', label: __( 'Gradient border, no numbers', 'novidea-blocks' ) },
					{ value: 'gradient', label: __( 'Gradient background', 'novidea-blocks' ) },
					{ value: 'gradient-across', label: __( 'Gradient background, side to side', 'novidea-blocks' ) },
					{ value: 'gradient-diagonal', label: __( 'Gradient background, diagonal', 'novidea-blocks' ) },
					{ value: 'bento', label: __( 'Bento: cards of different widths, with small visuals', 'novidea-blocks' ) },
				],
			},
			{
				key: 'filters',
				type: 'repeater',
				label: __( 'Filter categories (optional)', 'novidea-blocks' ),
				help: __(
					'Buttons above the cards that show only the cards of one category. Tick each card\'s categories in the card itself. Leave empty for no filter.',
					'novidea-blocks'
				),
				addLabel: __( 'Add category', 'novidea-blocks' ),
				itemLabel: ( item ) => item.label,
				// The id links cards to the category, so renaming a category keeps its cards.
				newItem: () => ( {
					id: `cat-${ Date.now().toString( 36 ) }`,
					label: '',
				} ),
				fields: [
					{
						key: 'label',
						type: 'text',
						label: __( 'Button label', 'novidea-blocks' ),
					},
				],
			},
			{
				key: 'items',
				type: 'repeater',
				label: __( 'Cards', 'novidea-blocks' ),
				addLabel: __( 'Add card', 'novidea-blocks' ),
				itemLabel: ( item ) => item.title || item.body,
				newItem: { icon: '', title: '', body: '', soon: false, soonNote: '', categories: [], visual: '', visualItems: [] },
				fields: [
					icon,
					title(),
					{
						key: 'body',
						type: 'textarea',
						label: __( 'Text', 'novidea-blocks' ),
					},
					{
						key: 'soon',
						type: 'toggle',
						label: __( 'The whole card is "coming soon"', 'novidea-blocks' ),
					},
					{
						key: 'soonNote',
						type: 'text',
						label: __( 'Coming soon addition (optional)', 'novidea-blocks' ),
						help: __( 'An upcoming addition to an available feature, shown with a "coming soon" label.', 'novidea-blocks' ),
					},
					{
						key: 'visual',
						type: 'select',
						label: __( 'Small visual (bento style only)', 'novidea-blocks' ),
						help: __( 'Shown at the bottom of the card instead of the icon. Its labels are the lines below.', 'novidea-blocks' ),
						options: [
							{ value: '', label: __( 'None (icon)', 'novidea-blocks' ) },
							{ value: 'switches', label: __( 'Rows with switches', 'novidea-blocks' ) },
							{ value: 'bars', label: __( 'Bar chart (up to 4 bars)', 'novidea-blocks' ) },
							{ value: 'chips', label: __( 'Labels in two columns', 'novidea-blocks' ) },
							{ value: 'signature', label: __( 'Signature (one label)', 'novidea-blocks' ) },
							{ value: 'progress', label: __( 'Progress bars (up to 4)', 'novidea-blocks' ) },
							{ value: 'status', label: __( 'Connected cards (up to 6)', 'novidea-blocks' ) },
							{ value: 'donut', label: __( 'Ring chart (up to 4)', 'novidea-blocks' ) },
							{ value: 'dashboard', label: __( 'Dashboard (up to 4 series)', 'novidea-blocks' ) },
							{ value: 'landscape', label: __( 'Landscape with chips (up to 4)', 'novidea-blocks' ) },
						],
					},
					{
						key: 'visualItems',
						type: 'strings',
						label: __( 'Labels of the visual', 'novidea-blocks' ),
						addLabel: __( 'Add label', 'novidea-blocks' ),
					},
					{
						key: 'categories',
						type: 'categories',
						source: 'filters',
						label: __( 'Categories', 'novidea-blocks' ),
						help: __( 'A card can be in several categories. Categories are added under "Filter categories" above.', 'novidea-blocks' ),
					},
				],
			},
			picture,
			surface( undefined, true ),
			anchor,
		],
	},

	'novidea/names': {
		required: 'names',
		fields: [
			title(),
			{
				key: 'names',
				type: 'repeater',
				label: __( 'Customers', 'novidea-blocks' ),
				addLabel: __( 'Add customer', 'novidea-blocks' ),
				itemLabel: ( item ) => item.name,
				newItem: { name: '', logo: {} },
				fields: [
					{
						key: 'name',
						type: 'text',
						label: __( 'Name', 'novidea-blocks' ),
						help: __( 'Also the logo\'s alternative text: write the text that appears in the logo.', 'novidea-blocks' ),
					},
					{
						key: 'logo',
						type: 'image',
						alt: false,
						label: __( 'Logo (optional)', 'novidea-blocks' ),
					},
				],
			},
			{
				key: 'more',
				type: 'text',
				label: __( 'Text after the list (e.g. "and more")', 'novidea-blocks' ),
			},
			{
				key: 'slider',
				type: 'toggle',
				label: __( 'Scrolling row (slider)', 'novidea-blocks' ),
				help: __( 'The logos move slowly in one row, with a pause button. Visitors who turn off motion see them as a still grid.', 'novidea-blocks' ),
			},
			surface(),
			anchor,
		],
	},

	'novidea/links': {
		required: 'items',
		fields: [
			title( __( 'Title (optional)', 'novidea-blocks' ) ),
			{
				key: 'items',
				type: 'repeater',
				label: __( 'Cards', 'novidea-blocks' ),
				addLabel: __( 'Add card', 'novidea-blocks' ),
				itemLabel: ( item ) => item.title,
				newItem: { icon: '', title: '', body: '', href: '' },
				fields: [
					icon,
					title(),
					{
						key: 'body',
						type: 'textarea',
						label: __( 'Summary', 'novidea-blocks' ),
					},
					{
						key: 'href',
						type: 'text',
						ltr: true,
						label: __( 'Link', 'novidea-blocks' ),
						help: __( 'A page address, e.g. /solution', 'novidea-blocks' ),
					},
				],
			},
			surface(),
			anchor,
		],
	},

	'novidea/quotes': {
		required: 'items',
		fields: [
			title(),
			{
				key: 'items',
				type: 'repeater',
				label: __( 'Quotes', 'novidea-blocks' ),
				addLabel: __( 'Add quote', 'novidea-blocks' ),
				itemLabel: ( item ) => item.name,
				newItem: { quote: '', name: '', role: '', company: '' },
				fields: [
					{
						key: 'quote',
						type: 'textarea',
						label: __( 'Quote', 'novidea-blocks' ),
						help: __( 'Without quotation marks: they are added automatically.', 'novidea-blocks' ),
					},
					{ key: 'name', type: 'text', label: __( 'Name', 'novidea-blocks' ) },
					{ key: 'role', type: 'text', label: __( 'Role', 'novidea-blocks' ) },
					{ key: 'company', type: 'text', label: __( 'Company', 'novidea-blocks' ) },
				],
			},
			{
				key: 'card',
				type: 'toggle',
				label: __( 'In a white card', 'novidea-blocks' ),
				help: __( 'The quote sits in a large white card with rounded corners. Best on a light or grey background.', 'novidea-blocks' ),
			},
			surface( 'navy' ),
			anchor,
		],
	},

	'novidea/location': {
		required: 'place',
		fields: [
			title(),
			{ key: 'place', type: 'text', label: __( 'Building', 'novidea-blocks' ) },
			{ key: 'address', type: 'text', label: __( 'Address', 'novidea-blocks' ) },
			{
				key: 'directions',
				type: 'textarea',
				label: __( 'Directions (optional)', 'novidea-blocks' ),
			},
			{
				key: 'mapQuery',
				type: 'text',
				label: __( 'Search text for Waze and Google Maps', 'novidea-blocks' ),
				help: __( 'Leave empty to use the building and address.', 'novidea-blocks' ),
			},
			surface(),
			anchor,
		],
	},

	'novidea/prose': {
		required: 'sections',
		help: __(
			'Links: [text](/page) or [text](https://…). [text](#cookie-settings) opens the cookie settings. "[לעדכון: …]" is highlighted until filled in.',
			'novidea-blocks'
		),
		fields: [
			{
				key: 'sections',
				type: 'repeater',
				label: __( 'Sections (numbered automatically)', 'novidea-blocks' ),
				addLabel: __( 'Add section', 'novidea-blocks' ),
				itemLabel: ( item ) => item.title,
				newItem: { title: '', paragraphs: [], bullets: [], after: [] },
				fields: [
					title(),
					{
						key: 'paragraphs',
						type: 'strings',
						label: __( 'Paragraphs', 'novidea-blocks' ),
						addLabel: __( 'Add paragraph', 'novidea-blocks' ),
					},
					{
						key: 'bullets',
						type: 'strings',
						label: __( 'Bullet list', 'novidea-blocks' ),
						addLabel: __( 'Add bullet', 'novidea-blocks' ),
					},
					{
						key: 'after',
						type: 'strings',
						label: __( 'Paragraphs after the list', 'novidea-blocks' ),
						addLabel: __( 'Add paragraph', 'novidea-blocks' ),
					},
				],
			},
			anchor,
		],
	},

	'novidea/lead-form': {
		required: null,
		help: __(
			'The form loads only after the visitor allows marketing cookies. Its fields and labels are edited in HubSpot.',
			'novidea-blocks'
		),
		fields: [
			title( __( 'Title (default: "Get in touch")', 'novidea-blocks' ) ),
			{ key: 'intro', type: 'textarea', label: __( 'Intro text', 'novidea-blocks' ) },
			{
				key: 'portalId',
				type: 'text',
				ltr: true,
				label: __( 'HubSpot portal ID', 'novidea-blocks' ),
			},
			{
				key: 'formId',
				type: 'text',
				ltr: true,
				label: __( 'HubSpot form ID', 'novidea-blocks' ),
			},
			{
				key: 'region',
				type: 'text',
				ltr: true,
				label: __( 'HubSpot region', 'novidea-blocks' ),
				help: __( 'Usually na1.', 'novidea-blocks' ),
			},
			{
				key: 'fields',
				type: 'strings',
				label: __( 'Placeholder field list', 'novidea-blocks' ),
				help: __( 'Shown only while the HubSpot IDs are empty.', 'novidea-blocks' ),
				addLabel: __( 'Add field', 'novidea-blocks' ),
			},
			anchor,
		],
	},
};

/** True when a new block still needs its main content (it then opens in the form). */
export function isEmpty( name, attributes ) {
	const key = SCHEMAS[ name ]?.required;
	if ( ! key ) {
		return false;
	}
	const value = attributes[ key ];
	return Array.isArray( value ) ? value.length === 0 : ! value;
}
