/**
 * "Novidea: answers and author (AEO)" panel in the blog post sidebar: the AEO fields of a post (post
 * meta registered in includes/aeo.php, docs/content-model.md "Blog posts"). Every field is optional;
 * the post shows a block only when its field has content.
 */
import { __, sprintf } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';
import {
	PluginDocumentSettingPanel,
	store as editorStore,
} from '@wordpress/editor';
import { useSelect } from '@wordpress/data';
import { useEntityProp } from '@wordpress/core-data';
import { Notice, TextControl, TextareaControl } from '@wordpress/components';

function wordCount( text ) {
	const words = ( text || '' ).trim().split( /\s+/ ).filter( Boolean );
	return words.length;
}

function answerHelp( text ) {
	const count = wordCount( text );
	if ( count === 0 ) {
		return __(
			'40–80 words that answer the question on their own, as if quoted out of context. Name who it is for and the outcome. Empty = no "In short" box.',
			'novidea-blocks'
		);
	}
	/* translators: %d: number of words typed. */
	const message = sprintf( __( '%d words', 'novidea-blocks' ), count );
	if ( count < 40 ) {
		return `${ message } — ${ __( 'short: aim for 40–80', 'novidea-blocks' ) }`;
	}
	if ( count > 80 ) {
		return `${ message } — ${ __( 'long: aim for 40–80', 'novidea-blocks' ) }`;
	}
	return message;
}

function AeoPanel() {
	const { postType, postId, categories, slug } = useSelect( ( select ) => {
		const editor = select( editorStore );
		return {
			postType: editor.getCurrentPostType(),
			postId: editor.getCurrentPostId(),
			categories: editor.getEditedPostAttribute( 'novidea_category' ),
			slug:
				editor.getEditedPostAttribute( 'slug' ) ||
				editor.getEditedPostAttribute( 'generated_slug' ) ||
				'',
		};
	}, [] );
	const [ meta, setMeta ] = useEntityProp(
		'postType',
		postType,
		'meta',
		postId
	);

	if ( postType !== 'novidea_post' || ! meta ) {
		return null;
	}
	const set = ( key ) => ( value ) => setMeta( { ...meta, [ key ]: value } );
	const field = ( key ) => meta[ key ] || '';
	// Addresses are English (AGENTS.md §3.1): a Hebrew title makes a long %-encoded slug.
	const slugIsLatin = /^[a-z0-9-]*$/.test( slug ) && ! /%/.test( slug );

	return (
		<PluginDocumentSettingPanel
			name="novidea-aeo"
			title={ __(
				'Novidea: answers and author (AEO)',
				'novidea-blocks'
			) }
		>
			<div style={ { display: 'grid', gap: '16px' } }>
				{ ! slugIsLatin && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Give the post an English address: Link (Slug) in the Post panel, e.g. colmobil-case-study.',
							'novidea-blocks'
						) }
					</Notice>
				) }
				{ Array.isArray( categories ) && categories.length === 0 && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Choose a category (Categories panel), so the post shows on its category page.',
							'novidea-blocks'
						) }
					</Notice>
				) }
				<TextControl
					__nextHasNoMarginBottom
					label={ __( 'Question', 'novidea-blocks' ) }
					help={ __(
						'The question this post answers, as a reader would ask it. The heading of the "In short" box.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_question' ) }
					onChange={ set( '_novidea_aeo_question' ) }
				/>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Direct answer', 'novidea-blocks' ) }
					help={ answerHelp( meta._novidea_aeo_answer ) }
					value={ field( '_novidea_aeo_answer' ) }
					onChange={ set( '_novidea_aeo_answer' ) }
				/>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Key facts', 'novidea-blocks' ) }
					help={ __(
						'One per line, "Label: value", e.g. "Customer: Colmobil". Only verified facts.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_facts' ) }
					onChange={ set( '_novidea_aeo_facts' ) }
				/>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __(
						'Questions and answers (FAQ)',
						'novidea-blocks'
					) }
					help={ __(
						'"Q:" then the question, "A:" then the answer, each on its own line ("ש:" and "ת:" work too). Real questions from customers, 3–6 per post.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_faq' ) }
					onChange={ set( '_novidea_aeo_faq' ) }
					rows={ 8 }
				/>
				<TextControl
					__nextHasNoMarginBottom
					label={ __( 'Author: name', 'novidea-blocks' ) }
					help={ __(
						'A real person. Empty = the post is by Novidea.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_author_name' ) }
					onChange={ set( '_novidea_aeo_author_name' ) }
				/>
				<TextControl
					__nextHasNoMarginBottom
					label={ __( 'Author: role', 'novidea-blocks' ) }
					value={ field( '_novidea_aeo_author_role' ) }
					onChange={ set( '_novidea_aeo_author_role' ) }
				/>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Author: short bio', 'novidea-blocks' ) }
					value={ field( '_novidea_aeo_author_bio' ) }
					onChange={ set( '_novidea_aeo_author_bio' ) }
				/>
				<TextControl
					__nextHasNoMarginBottom
					type="url"
					label={ __(
						'Author: profile link (LinkedIn)',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_author_url' ) }
					onChange={ set( '_novidea_aeo_author_url' ) }
				/>
				<TextControl
					__nextHasNoMarginBottom
					type="date"
					label={ __( 'Last reviewed', 'novidea-blocks' ) }
					help={ __(
						'Set it only when you have checked or changed the content. Shown as "Updated" when it is after the publish date.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_reviewed' ) }
					onChange={ set( '_novidea_aeo_reviewed' ) }
				/>
				<TextareaControl
					__nextHasNoMarginBottom
					label={ __( 'Sources', 'novidea-blocks' ) }
					help={ __(
						'One per line, "Title | https://…". Every external figure or claim needs one.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_sources' ) }
					onChange={ set( '_novidea_aeo_sources' ) }
				/>
				<TextControl
					__nextHasNoMarginBottom
					type="url"
					label={ __( 'Originally published at (canonical)', 'novidea-blocks' ) }
					help={ __(
						'Only for an article republished from another site: search engines are told the original is the main version, and this post leaves the sitemap. Also list it under Sources.',
						'novidea-blocks'
					) }
					value={ field( '_novidea_aeo_canonical' ) }
					onChange={ set( '_novidea_aeo_canonical' ) }
				/>
			</div>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'novidea-aeo', { render: AeoPanel } );
