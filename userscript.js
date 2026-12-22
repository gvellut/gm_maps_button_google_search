// ==UserScript==
// @name         Google Search Link To Map
// @version      1.1
// @include      https://www.google.*/search*
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    function getMapsUrl() {
        const query = new URLSearchParams(window.location.search).get('q');

        return query ?
            `https://www.google.com/maps?q=${encodeURIComponent(query)}`
            : null;
    }

    function addLinkToMapImage() {
        const mapsUrl = getMapsUrl();

        if (!mapsUrl) {
            return false;
        }

        // Interactive minimaps must keep Google's controller-owned DOM intact.
        // Retarget their existing link, but never wrap or reparent them.
        const inlineMap = document.getElementById('lu_map');

        if (inlineMap && inlineMap.dataset.mapsLinkAdded !== 'true') {
            const inlineMapLink = inlineMap.closest('a');

            if (inlineMapLink) {
                inlineMapLink.href = mapsUrl;
                inlineMap.dataset.mapsLinkAdded = 'true';
                return true;
            }
        }

        const sidebarMapImages = document.querySelectorAll(
            '#rhs .ZqGZZ img, ' +
            '#rhs img[src^="//www.google.com/maps/vt/"], ' +
            '#rhs img[src^="https://www.google.com/maps/vt/"]'
        );
        // Skip both the preview and live tiles of expandable sidebar maps.
        // Wrapping their container can leave the map blank after loading.
        const elem = Array.from(sidebarMapImages).find(
            image => image.dataset.mapsLinkAdded !== 'true' &&
                !image.closest('[jscontroller="peHhZb"]')
        );

        if (!elem) {
            return false;
        }

        const existingLink = elem.closest('a');

        if (existingLink) {
            existingLink.href = mapsUrl;
        } else {
            // Only wrap the container of a static sidebar map.
            const target =
                elem.closest('.ZqGZZ') ||
                elem.closest('.Lx2b0d') ||
                elem;

            if (!target.parentNode) {
                return false;
            }

            const link = document.createElement('a');
            link.href = mapsUrl;
            link.style.display = 'block';

            target.parentNode.insertBefore(link, target);
            link.appendChild(target);
        }

        elem.dataset.mapsLinkAdded = 'true';
        return true;
    }

    function addMapsButton() {
        const navigation = document.querySelector("[role='navigation']");

        if (!navigation) {
            return false;
        }

        const firstListItem = navigation.querySelector("[role='listitem']");

        if (!firstListItem) {
            return false;
        }

        const tabsContainer = firstListItem.parentNode;

        if (!tabsContainer || tabsContainer.querySelector('[data-custom-maps-button]')) {
            return false;
        }

        // The first tab can have extra markup (for example, "AI Mode").
        // Use a regular list-item link so the label gets the standard tab
        // styling rather than one of the special tab's container classes.
        const siblingLink =
            tabsContainer.querySelector("[role='listitem'] > a");

        if (!siblingLink) {
            return false;
        }

        const searchQuery = new URLSearchParams(window.location.search).get('q');

        if (!searchQuery) {
            return false;
        }

        const mapsButton = document.createElement('a');
        mapsButton.className = siblingLink.className;
        mapsButton.href =
            `https://www.google.com/maps?q=${encodeURIComponent(searchQuery)}`;
        mapsButton.dataset.customMapsButton = 'true';

        const divContainer = document.createElement('div');
        divContainer.className =
            siblingLink.firstElementChild?.className || '';

        const textContainer = document.createElement('span');
        textContainer.textContent = 'Maps';
        textContainer.className =
            siblingLink.firstElementChild?.firstElementChild?.className || '';

        divContainer.appendChild(textContainer);
        mapsButton.appendChild(divContainer);

        const buttonContainer = document.createElement('div');
        buttonContainer.className = siblingLink.parentElement?.className || '';
        buttonContainer.setAttribute('role', 'listitem');
        buttonContainer.appendChild(mapsButton);

        tabsContainer.insertBefore(
            buttonContainer,
            tabsContainer.lastElementChild
        );

        return true;
    }

    function applyChanges() {
        addLinkToMapImage();
        addMapsButton();
    }

    applyChanges();

    const observer = new MutationObserver(applyChanges);

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
})();
