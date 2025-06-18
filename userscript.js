// ==UserScript==
// @name     Google Search Link To Map
// @include https://www.google.*/search*
// ==/UserScript==

var elem = document.getElementById('lu_map');
if (elem !== null) {
    var link = window.location.href;
    var step = link.split('q=')[1];
    var query = step.split('&')[0];
    elem.parentElement.setAttribute('href', 'https://www.google.com/maps?q=' + query);
}

function addMapsButton() {
    // Find the existing results tabs container (Images, News, etc.)
    const tabsContainer = document.querySelector("[role='navigation']").querySelector("[role='listitem']").parentNode;

    // Give up if the container wasn't found
    if (!tabsContainer) {
        return;
    }

    // Sibling link (to steal stuff from)

    const siblingLink = tabsContainer.querySelector('a');

    // Maps button

    const mapsButton = document.createElement('a');

    mapsButton.classList = siblingLink.classList;

    const searchQuery = new URLSearchParams(window.location.search).get('q');

    mapsButton.href = `http://maps.google.com/maps?q=${searchQuery}`;

    // Button content (text)

    const divContainer = document.createElement('div');

    divContainer.classList = siblingLink.childNodes[0].classList;

    mapsButton.append(divContainer);

    const textContainer = document.createElement('span');

    textContainer.innerText = 'Maps';

    textContainer.classList = siblingLink.childNodes[0].childNodes[0].classList;

    divContainer.append(textContainer);

    // Button container

    const buttonContainer = document.createElement('div');

    buttonContainer.classList = siblingLink.parentNode.classList;

    buttonContainer.append(mapsButton);

    // Insert the Maps button at the beginning of the tabs container
    //tabsContainer.insertBefore(buttonContainer, tabsContainer.childNodes[1]);
    //tabsContainer.insertBefore(mapsListItem,tabsContainer.children[1]);
    tabsContainer.insertBefore(buttonContainer, tabsContainer.children[tabsContainer.children.length - 1]);
}

// Call the function to add the button
addMapsButton();