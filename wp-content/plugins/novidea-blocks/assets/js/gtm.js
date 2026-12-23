/**
 * Google Tag Manager, loaded only after the visitor allows analytics cookies (AGENTS.md §4.4; owner
 * asked for GTM, 23/12/2026). The container id comes from PHP (includes/consent.php, window.nvGtm.id).
 * Google consent mode is set first: analytics granted (we only get here with consent), ads signals
 * follow the visitor's marketing choice and update when it changes. Tags inside GTM should still be
 * set to respect consent.
 */
(function () {
	var id = window.nvGtm && window.nvGtm.id;
	if (!id || !window.nvConsent) return;

	window.dataLayer = window.dataLayer || [];
	function gtag() {
		window.dataLayer.push(arguments);
	}

	function ads() {
		var on = window.nvConsent.granted('marketing') ? 'granted' : 'denied';
		return { ad_storage: on, ad_user_data: on, ad_personalization: on };
	}

	window.nvConsent.whenGranted('analytics', function () {
		if (window.nvGtmLoaded) return;
		window.nvGtmLoaded = true;
		var consent = ads();
		consent.analytics_storage = 'granted';
		gtag('consent', 'default', consent);
		window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
		var s = document.createElement('script');
		s.async = true;
		s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
		document.head.appendChild(s);
		document.addEventListener('nv:consent', function () {
			gtag('consent', 'update', ads());
		});
	});
})();
