
/* =========================================
   SPECIAL GIFT WEBSITE
   Navigation + Animation + Background Music
========================================= */


/* =========================================
   1. WEBSITE CONFIGURATION
========================================= */

const allScreens = document.querySelectorAll(".screen");

const validPages = [
    "home",
    "no",
    "choose",
    "birthday",
    "birthday-letter",
    "memory-one",
    "memory-two",
    "virtual-hug",
    "final"
];

let currentPage = "home";
let isNavigating = false;
let navigationTimer = null;


/* =========================================
   2. BACKGROUND MUSIC
========================================= */

const backgroundMusic = document.getElementById(
    "background-music"
);

if (backgroundMusic) {
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.45;
    backgroundMusic.preload = "auto";
}


/* Start music when YES is clicked */

function startBackgroundMusic() {

    if (!backgroundMusic) {
        console.error("Background music element not found.");
        return;
    }

    const playback = backgroundMusic.play();

    if (playback !== undefined) {

        playback
            .then(() => {
                console.log("Birthday music started ❤️");
            })
            .catch(error => {
                console.error("Music playback failed:", error);
            });

    }

}


/* Stop and reset music when restarting */

function stopBackgroundMusic() {

    if (!backgroundMusic) return;

    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;

}


/* =========================================
   3. AUTOMATIC MEDIA DIMENSIONS
========================================= */

function fitArtwork(artwork, width, height) {

    if (!width || !height) return;

    const ratio = width / height;

    artwork.style.setProperty(
        "--media-ratio",
        ratio
    );

    const availableWidth = Math.max(
        1,
        Math.min(1100, window.innerWidth - 40)
    );

    const availableHeight = Math.max(
        1,
        window.innerHeight - 40
    );

    const finalWidth = Math.min(
        availableWidth,
        availableHeight * ratio
    );

    artwork.style.width = `${finalWidth}px`;

}


/* Detect original dimensions of images and videos */

function updateArtworkDimensions() {

    document.querySelectorAll(".artwork").forEach(artwork => {

        const media = artwork.querySelector("img, video");

        if (!media) return;

        function detectDimensions() {

            const width = media.tagName === "VIDEO"
                ? media.videoWidth
                : media.naturalWidth;

            const height = media.tagName === "VIDEO"
                ? media.videoHeight
                : media.naturalHeight;

            if (width && height) {
                fitArtwork(artwork, width, height);
            }

        }

        if (media.tagName === "VIDEO") {

            if (media.readyState >= 1) {

                detectDimensions();

            } else {

                media.addEventListener(
                    "loadedmetadata",
                    detectDimensions,
                    { once: true }
                );

            }

        } else {

            if (media.complete && media.naturalWidth) {

                detectDimensions();

            } else {

                media.addEventListener(
                    "load",
                    detectDimensions,
                    { once: true }
                );

            }

        }

    });

}


/* Recalculate artwork dimensions on resize */

window.addEventListener("resize", () => {
    updateArtworkDimensions();
});


/* =========================================
   4. VIDEO CONTROL UTILITIES
========================================= */

function stopAllVideos() {

    document.querySelectorAll(".scene-video").forEach(video => {
        video.pause();
    });

}


function setScreenButtons(screen, enabled) {

    const buttons = screen.querySelectorAll(
        ".hotspot[data-click-at]"
    );

    buttons.forEach(button => {
        button.disabled = !enabled;
    });

}


/* Reset video when entering a screen */

function resetVideo(video) {

    video.pause();

    video.dataset.finished = "false";
    video.dataset.holdReached = "false";

    try {

        video.currentTime = 0;

    } catch (error) {

        console.warn("Unable to reset video:", error);

    }

    const screen = video.closest(".screen");

    if (screen) {
        setScreenButtons(screen, false);
    }

}


/* Enable buttons after animation completes */

function finishVideo(video) {

    if (video.dataset.finished === "true") return;

    video.pause();

    video.dataset.finished = "true";

    const screen = video.closest(".screen");

    if (screen) {
        setScreenButtons(screen, true);
    }

    console.log("Animation completed:", video.currentSrc);

}


/* =========================================
   5. PLAY ACTIVE VIDEO
========================================= */

function playActiveVideo(video) {

    if (!video.closest(".screen")?.classList.contains("active")) {
        return;
    }

    if (video.dataset.finished === "true") {
        return;
    }

    video.muted = true;
    video.playsInline = true;

    const playback = video.play();

    if (playback !== undefined) {

        playback.catch(error => {

            console.warn(
                "Video playback could not start:",
                error
            );

            const screen = video.closest(".screen");

            if (screen) {
                setScreenButtons(screen, true);
            }

        });

    }

}


/* =========================================
   6. ANIMATION PLAYBACK CONTROLLER
========================================= */

function manageScreenMedia(activePageId) {

    stopAllVideos();

    const activeScreen = document.getElementById(activePageId);

    if (!activeScreen) return;

    const activeVideo = activeScreen.querySelector(
        ".scene-video"
    );

    // Update image dimensions as well.
    updateArtworkDimensions();

    // Static images and GIFs need no video controller.
    if (!activeVideo) return;

    resetVideo(activeVideo);

    const playbackMode =
        activeVideo.dataset.playback || "once";

    activeVideo.loop = playbackMode === "loop";

    if (activeVideo.readyState >= 2) {

        playActiveVideo(activeVideo);

    } else {

        activeVideo.addEventListener(
            "canplay",
            function startWhenReady() {

                if (currentPage !== activePageId) return;

                playActiveVideo(activeVideo);

            },
            { once: true }
        );

        activeVideo.load();

    }

}


/* =========================================
   7. VIDEO EVENT LISTENERS
========================================= */

document.querySelectorAll(".scene-video").forEach(video => {


    /* Detect actual video dimensions */

    video.addEventListener("loadedmetadata", () => {

        const artwork = video.closest(".artwork");

        if (artwork) {

            fitArtwork(
                artwork,
                video.videoWidth,
                video.videoHeight
            );

        }

    });


    /* Special stopping point */

    video.addEventListener("timeupdate", () => {

        if (
            !video.closest(".screen")?.classList.contains("active")
        ) {
            return;
        }

        const holdAt = Number(
            video.dataset.holdAt || 0
        );

        if (
            holdAt > 0 &&
            video.currentTime >= holdAt &&
            video.dataset.holdReached !== "true"
        ) {

            video.dataset.holdReached = "true";

            video.pause();

            video.currentTime = holdAt;

            finishVideo(video);

        }

    });


    /* When MP4 finishes */

    video.addEventListener("ended", () => {

        if (video.dataset.playback === "loop") {
            return;
        }

        finishVideo(video);

    });


    /* Handle errors */

    video.addEventListener("error", () => {

        console.error(
            "Video loading failed:",
            video.currentSrc
        );

        const screen = video.closest(".screen");

        if (screen) {
            setScreenButtons(screen, true);
        }

    });

});


/* =========================================
   8. DISPLAY A SCREEN
========================================= */

function displayPage(pageId) {

    if (!validPages.includes(pageId)) {

        console.error("Invalid page:", pageId);
        return;

    }

    const nextScreen = document.getElementById(pageId);

    if (!nextScreen) {

        console.error("Page element missing:", pageId);
        return;

    }

    stopAllVideos();

    allScreens.forEach(screen => {

        screen.classList.remove("active", "leaving");

    });

    nextScreen.classList.add("active");

    currentPage = pageId;

    updateArtworkDimensions();

    manageScreenMedia(pageId);

}


/* =========================================
   9. MAIN NAVIGATION FUNCTION
========================================= */

function openPage(pageId) {

    if (isNavigating) return;

    if (!validPages.includes(pageId)) {

        console.error("Invalid destination:", pageId);
        return;

    }

    if (pageId === currentPage) return;


    // START MUSIC ON HOME PAGE YES CLICK.
    // This happens directly inside the click action,
    // allowing browser audio autoplay permissions.

    if (currentPage === "home" && pageId === "choose") {

        startBackgroundMusic();

    }


    isNavigating = true;

    const oldScreen = document.getElementById(currentPage);

    if (oldScreen) {

        oldScreen.classList.add("leaving");

    }

    stopAllVideos();

    navigationTimer = setTimeout(() => {

        displayPage(pageId);

        history.pushState(
            { page: pageId },
            "",
            "#" + pageId
        );

        isNavigating = false;
        navigationTimer = null;

    }, 180);

}


/* =========================================
   10. HOME PAGE YES / NO
========================================= */

function acceptGift() {
    openPage("choose");
}

function rejectGift() {
    openPage("no");
}


/* =========================================
   11. TRY AGAIN
========================================= */

function tryAgain() {
    openPage("home");
}


/* =========================================
   12. THREE PENGUIN SELECTIONS
========================================= */

function choosePenguin(number) {

    if (isNavigating || currentPage !== "choose") {
        return;
    }

    const penguinRoutes = {

        1: "birthday",
        2: "memory-one",
        3: "virtual-hug"

    };

    const destination = penguinRoutes[number];

    if (!destination) {

        console.error("Penguin does not exist:", number);
        return;

    }

    openPage(destination);

}


/* =========================================
   13. PENGUIN 1 JOURNEY
========================================= */

function birthdayContinue() {
    openPage("birthday-letter");
}

function birthdayLetterContinue() {
    returnToPenguins();
}


/* =========================================
   14. PENGUIN 2 JOURNEY
========================================= */

function memoryContinue() {
    openPage("memory-two");
}

function secondMemoryContinue() {
    returnToPenguins();
}


/* =========================================
   15. RETURN TO PENGUIN SELECTION
========================================= */

function returnToPenguins() {
    openPage("choose");
}


/* =========================================
   16. PENGUIN 3 JOURNEY
========================================= */

function hugContinue() {
    openPage("final");
}


/* =========================================
   17. RESTART WEBSITE
========================================= */

function restartWebsite() {

    if (isNavigating) return;

    isNavigating = true;

    const oldScreen = document.getElementById(currentPage);

    if (oldScreen) {
        oldScreen.classList.add("leaving");
    }

    stopAllVideos();

    // Stop song and reset it for a fresh experience.
    stopBackgroundMusic();

    navigationTimer = setTimeout(() => {

        displayPage("home");

        history.replaceState(
            { page: "home" },
            "",
            window.location.pathname + window.location.search
        );

        isNavigating = false;
        navigationTimer = null;

    }, 180);

}


/* =========================================
   18. BROWSER BACK / FORWARD
========================================= */

window.addEventListener("popstate", event => {

    if (navigationTimer !== null) {

        clearTimeout(navigationTimer);
        navigationTimer = null;

    }

    isNavigating = false;

    const requestedPage = event.state?.page;

    if (
        requestedPage &&
        validPages.includes(requestedPage)
    ) {

        displayPage(requestedPage);

    } else {

        displayPage("home");

    }

});


/* =========================================
   19. BROWSER TAB VISIBILITY
========================================= */

document.addEventListener("visibilitychange", () => {

    const activeScreen = document.getElementById(currentPage);

    if (!activeScreen) return;

    const activeVideo = activeScreen.querySelector(
        ".scene-video"
    );

    if (!activeVideo) return;

    if (document.hidden) {

        if (!activeVideo.paused) {

            activeVideo.dataset.wasPlaying = "true";

            activeVideo.pause();

        }

    } else if (
        activeVideo.dataset.wasPlaying === "true" &&
        activeVideo.dataset.finished !== "true"
    ) {

        activeVideo.dataset.wasPlaying = "false";

        playActiveVideo(activeVideo);

    }

});


/* =========================================
   20. INITIAL WEBSITE LOAD
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    displayPage("home");

    updateArtworkDimensions();

    history.replaceState(
        { page: "home" },
        "",
        window.location.pathname + window.location.search
    );

});
