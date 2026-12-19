document.addEventListener('DOMContentLoaded', function() {
	const popoverContainer = document.querySelector('.popover__container');
	const popoverImages = document.querySelectorAll('.popover__image');
	const closeButton = popoverContainer.querySelector('.close-popover');
	let opener = null;

	function openPopover(thumbnail) {
		const index = Array.from(document.querySelectorAll('.thumbnail')).indexOf(thumbnail);
		const popoverImage = popoverImages[index];
		if (!popoverImage) return;
		opener = thumbnail;
		popoverImages.forEach(image => image.classList.remove('open'));
		popoverContainer.classList.add('open');
		popoverImage.classList.add('open');
		closeButton.focus();
	}

	function closePopover() {
		if (!popoverContainer.classList.contains('open')) return;
		popoverContainer.classList.remove('open');
		popoverImages.forEach(image => image.classList.remove('open'));
		if (opener) opener.focus();
		opener = null;
	}

	document.body.addEventListener('click', (event) => {
		if (event.target.classList.contains('thumbnail')) {
			openPopover(event.target);
		} else if (event.target.closest('.close-popover') || event.target === popoverContainer) {
			closePopover();
		}
	});

	document.body.addEventListener('keydown', (event) => {
		const el = document.activeElement;
		if ((event.code === 'Space' || event.key === 'Enter') && el && el.classList.contains('thumbnail')) {
			event.preventDefault();
			openPopover(el);
		} else if (event.code === 'Escape') {
			closePopover();
		} else if (event.key === 'Tab' && popoverContainer.classList.contains('open')) {
			// The close button is the only control in the dialog: keep focus on it.
			event.preventDefault();
			closeButton.focus();
		}
	});
});

// Analytics events (GA4). Sent only when the Google tag has loaded.
(function () {
	function track(name, params) {
		if (typeof window.gtag === 'function') {
			window.gtag('event', name, params);
		}
	}

	function linkLocation(el) {
		if (el.closest('.hero')) return 'hero';
		if (el.closest('footer')) return 'footer';
		const section = el.closest('section');
		if (section) return section.className.split(' ')[0].replace('-panel', '');
		return 'other';
	}

	document.addEventListener('click', function (event) {
		const link = event.target.closest('a[href]');
		if (!link) return;
		let url;
		try {
			url = new URL(link.href);
		} catch (e) {
			return;
		}
		const params = { link_url: url.href, link_location: linkLocation(link) };
		if (url.hostname === 'downloads.wordpress.org' && url.pathname.indexOf('/plugin/events-calendar-plus') === 0) {
			track('download_click', params);
		} else if (url.hostname === 'eventespresso.com' || url.hostname.endsWith('.eventespresso.com')) {
			track('outbound_ee_click', params);
		} else if (url.hostname === 'wordpress.org' && url.pathname.indexOf('/plugins/events-calendar-plus') === 0) {
			track('listing_click', params);
		}
	});

	function screenshotOpened(thumbnail) {
		const thumbnails = Array.from(document.querySelectorAll('.thumbnail'));
		const src = thumbnail.getAttribute('src') || '';
		track('screenshot_open', {
			image_index: thumbnails.indexOf(thumbnail) + 1,
			image_name: src.split('/').pop()
		});
	}

	document.addEventListener('click', function (event) {
		if (event.target.classList && event.target.classList.contains('thumbnail')) {
			screenshotOpened(event.target);
		}
	});

	document.addEventListener('keydown', function (event) {
		const el = document.activeElement;
		if ((event.code === 'Space' || event.key === 'Enter') && el && el.classList.contains('thumbnail')) {
			screenshotOpened(el);
		}
	});
})();

// Copy buttons (the shortcode in the install steps)
document.addEventListener('click', function (event) {
	const button = event.target.closest('.copy-button');
	if (!button) return;
	const target = document.getElementById(button.dataset.copyTarget);
	const status = button.parentElement.querySelector('.copy-status');
	if (!target || !navigator.clipboard) return;
	navigator.clipboard.writeText(target.textContent.trim()).then(function () {
		if (status) status.textContent = 'Copied';
		if (typeof window.gtag === 'function') window.gtag('event', 'shortcode_copy');
		setTimeout(function () { if (status) status.textContent = ''; }, 2500);
	});
});
