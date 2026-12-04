
/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 1
   WEBSITE FOUNDATION & DATA STORAGE
========================================== */

"use strict";

// ------------------------------------------
// STORAGE KEYS
// ------------------------------------------

const STORAGE_KEYS = {
    users: "cja_users",
    photos: "cja_photos",
    currentUser: "cja_current_user"
};

// ------------------------------------------
// DEFAULT DATA
// ------------------------------------------

let users = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.users) || "[]"
);

let photos = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.photos) || "[]"
);

let currentUser = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.currentUser) || "null"
);

// ------------------------------------------
// SAVE DATA
// ------------------------------------------

function saveUsers() {
    localStorage.setItem(
        STORAGE_KEYS.users,
        JSON.stringify(users)
    );
}

function savePhotos() {
    localStorage.setItem(
        STORAGE_KEYS.photos,
        JSON.stringify(photos)
    );
}

function saveCurrentUser() {
    localStorage.setItem(
        STORAGE_KEYS.currentUser,
        JSON.stringify(currentUser)
    );
}

// ------------------------------------------
// UNIQUE ID GENERATOR
// ------------------------------------------

function generateID() {
    return Date.now().toString(36) +
        Math.random().toString(36).substring(2, 9);
}

// ------------------------------------------
// WEBSITE NOTICES
// ------------------------------------------

function showNotice(elementID, message, type = "") {
    const element = document.getElementById(elementID);

    if (!element) return;

    element.innerHTML = "";

    const notice = document.createElement("div");
    notice.className = "notice " + type;
    notice.textContent = message;

    element.appendChild(notice);
}

// ------------------------------------------
// PAGE NAVIGATION
// ------------------------------------------

function showPage(pageID) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageID);

    if (!selectedPage) {
        console.error("Page not found:", pageID);
        return;
    }

    selectedPage.classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageID === "home") {
        renderRecentPhotos();
        updateStatistics();
    }

    if (pageID === "database") {
        renderDatabase();
    }

    if (pageID === "profile") {
        renderProfile();
    }

    if (pageID === "screening") {
        renderScreening();
    }
}

// ------------------------------------------
// ACCOUNT STATUS DISPLAY
// ------------------------------------------

function updateAccountDisplay() {

    const status = document.getElementById("accountStatus");
    const button = document.getElementById("accountButton");

    if (!status || !button) return;

    if (currentUser) {

        status.textContent =
            currentUser.displayName.toUpperCase();

        button.textContent = "LOGOUT";

        button.onclick = logout;

    } else {

        status.textContent = "GUEST ACCOUNT";

        button.textContent = "LOGIN";

        button.onclick = openLogin;
    }
}

// ------------------------------------------
// INITIAL WEBSITE SETUP
// ------------------------------------------

function initializeWebsite() {

    console.log("Calgary Jets Archive loading...");

    updateAccountDisplay();

    updateStatistics();

    renderRecentPhotos();

    console.log("Calgary Jets Archive ready!");

}

// ------------------------------------------
// START WEBSITE
// ------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    initializeWebsite
);


/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 2
   SUPABASE MEMBER REGISTRATION & LOGIN
========================================== */

// ------------------------------------------
// OPEN LOGIN WINDOW
// ------------------------------------------

function openLogin() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;

    modal.classList.add("open");

    const message = document.getElementById("loginMessage");
    if (message) message.innerHTML = "";

    document.getElementById("loginForm")?.classList.remove("hidden");
    document.getElementById("registerForm")?.classList.add("hidden");
}


// ------------------------------------------
// CLOSE LOGIN WINDOW
// ------------------------------------------

function closeLogin() {
    const modal = document.getElementById("loginModal");
    if (modal) modal.classList.remove("open");
}


// ------------------------------------------
// SWITCH LOGIN / REGISTER
// ------------------------------------------

function toggleRegister() {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const message = document.getElementById("loginMessage");

    if (!loginForm || !registerForm) return;

    if (message) message.innerHTML = "";

    loginForm.classList.toggle("hidden");
    registerForm.classList.toggle("hidden");
}


// ------------------------------------------
// REGISTER NEW MEMBER
// ------------------------------------------

async function register() {
    const name = document.getElementById("registerName")?.value.trim();
    const email = document.getElementById("registerEmail")?.value.trim().toLowerCase();
    const password = document.getElementById("registerPassword")?.value;

    if (!name || !email || !password) {
        showNotice("loginMessage", "Please complete all registration fields.", "error");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showNotice("loginMessage", "Please enter a valid email address.", "error");
        return;
    }

    if (password.length < 8) {
        showNotice("loginMessage", "Your password must contain at least 8 characters.", "error");
        return;
    }

    if (!window.cjaSupabase) {
        showNotice("loginMessage", "Supabase is not connected. Please try again later.", "error");
        return;
    }

    const { data, error } = await window.cjaSupabase.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                display_name: name
            }
        }
    });

    if (error) {
        showNotice("loginMessage", error.message, "error");
        return;
    }

    if (!data.session) {
        showNotice(
            "loginMessage",
            "Account created! Please check your email to confirm your account.",
            "success"
        );
        return;
    }

    currentUser = {
        id: data.user.id,
        displayName: name,
        email: data.user.email,
        role: "member"
    };

    updateAccountDisplay();
    updateStatistics();
    closeLogin();

    alert("Welcome to Calgary Jets Archive, " + name + "!");
    showPage("profile");
}


// ------------------------------------------
// MEMBER LOGIN
// ------------------------------------------

async function login() {
    const email = document.getElementById("loginEmail")?.value.trim().toLowerCase();
    const password = document.getElementById("loginPassword")?.value;

    if (!email || !password) {
        showNotice("loginMessage", "Please enter your email and password.", "error");
        return;
    }

    if (!window.cjaSupabase) {
        showNotice("loginMessage", "Supabase is not connected.", "error");
        return;
    }

    const { data, error } = await window.cjaSupabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        showNotice("loginMessage", "Incorrect email or password.", "error");
        return;
    }

    currentUser = {
        id: data.user.id,
        displayName: data.user.user_metadata.display_name || data.user.email,
        email: data.user.email,
        role: "member"
    };

    updateAccountDisplay();
    updateStatistics();
    closeLogin();

    alert("Welcome back, " + currentUser.displayName + "!");
    showPage("profile");
}


// ------------------------------------------
// MEMBER LOGOUT
// ------------------------------------------

async function logout() {
    const confirmLogout = confirm("Are you sure you want to log out?");
    if (!confirmLogout) return;

    const { error } = await window.cjaSupabase.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    currentUser = null;

    updateAccountDisplay();
    closeLogin();
    showPage("home");

    alert("You have successfully logged out.");
}


// ------------------------------------------
// GET CURRENT MEMBER
// ------------------------------------------

function getCurrentMember() {
    if (!currentUser) return null;

    return {
        id: currentUser.id,
        displayName: currentUser.displayName,
        email: currentUser.email,
        role: currentUser.role
    };
}


// ------------------------------------------
// RESTORE LOGIN WHEN PAGE LOADS
// ------------------------------------------

async function restoreSupabaseSession() {
    if (!window.cjaSupabase) return;

    const { data, error } = await window.cjaSupabase.auth.getSession();

    if (error) {
        console.error("Session error:", error.message);
        return;
    }

    const user = data.session?.user;

    currentUser = user ? {
        id: user.id,
        displayName: user.user_metadata.display_name || user.email,
        email: user.email,
        role: "member"
    } : null;

    updateAccountDisplay();
}

// Run after the page loads
document.addEventListener("DOMContentLoaded", restoreSupabaseSession);


/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 3
   PHOTO SUBMISSIONS & IMAGE UPLOADS
========================================== */

// ------------------------------------------
// IMAGE PREVIEW
// ------------------------------------------

let selectedPhotoImage = null;

document.addEventListener("DOMContentLoaded", function () {

    const photoInput = document.getElementById("photoFile");

    if (!photoInput) return;

    photoInput.addEventListener("change", function (event) {

        const file = event.target.files[0];

        if (!file) {
            selectedPhotoImage = null;
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            alert("Please upload a JPG, PNG or WEBP photograph.");

            photoInput.value = "";

            selectedPhotoImage = null;

            return;
        }

       // Maximum image size: 50 MB.
if (file.size > 50 * 1024 * 1024) {

    alert("Your photograph must be smaller than 50 MB.");

    photoInput.value = "";

    selectedPhotoImage = null;

    return;
}

        const reader = new FileReader();

        reader.onload = function (e) {

            selectedPhotoImage = e.target.result;

            let preview = document.getElementById("photoPreview");

            if (!preview) {

                preview = document.createElement("img");

                preview.id = "photoPreview";

                preview.style.width = "100%";
                preview.style.maxWidth = "500px";
                preview.style.maxHeight = "300px";
                preview.style.objectFit = "contain";
                preview.style.display = "block";
                preview.style.marginTop = "15px";
                preview.style.borderRadius = "5px";

                photoInput.parentNode.insertBefore(
                    preview,
                    photoInput.nextSibling
                );

            }

            preview.src = selectedPhotoImage;

            preview.alt = "Aircraft photograph preview";

        };

        reader.readAsDataURL(file);

    });

});


// ------------------------------------------
// SUBMISSION FORM
// ------------------------------------------

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("submissionForm");

    if (!form) return;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        submitPhotograph();

    });

});


// ------------------------------------------
// SUBMIT PHOTOGRAPH
// ------------------------------------------

function submitPhotograph() {

    if (!currentUser) {

        showNotice(
            "submissionNotice",
            "You must register or log in before submitting photographs.",
            "error"
        );

        openLogin();

        return;
    }

    const registration = document.getElementById("registration").value.trim().toUpperCase();

    const airline = document.getElementById("airline").value.trim();

    const aircraftType = document.getElementById("aircraftType").value.trim();

    const flightNumber = document.getElementById("flightNumber").value.trim();

    const airport = document.getElementById("airport").value;

    const photoDate = document.getElementById("photoDate").value;

    const notes = document.getElementById("photoNotes").value.trim();

    const photoFile = document.getElementById("photoFile");

    // Check required fields.

    if (
        !registration ||
        !airline ||
        !aircraftType ||
        !airport ||
        !photoFile.files.length ||
        !selectedPhotoImage
    ) {

        showNotice(
            "submissionNotice",
            "Please complete all required fields and select a photograph.",
            "error"
        );

        return;
    }

    const submission = {

        id: generateID(),

        image: selectedPhotoImage,

        registration: registration,

        airline: airline,

        aircraftType: aircraftType,

        flightNumber: flightNumber,

        airport: airport,

        photoDate: photoDate,

        notes: notes,

        photographerID: currentUser.id,

        photographerName: currentUser.displayName,

        submitted: new Date().toISOString(),

        status: "pending",

        screenerNotes: "",

        screenedBy: null,

        screenedDate: null

    };

    // Add photograph to database.

    photos.push(submission);

    // Save photograph.

    try {

        savePhotos();

    } catch (error) {

        photos.pop();

        showNotice(
            "submissionNotice",
            "There isn't enough browser storage for this photograph. Try a smaller image.",
            "error"
        );

        return;
    }

    // Update photographer submission count.

    const member = users.find(
        user => user.id === currentUser.id
    );

    if (member) {

        member.submissions =
            (member.submissions || 0) + 1;

        saveUsers();

    }

    // Reset submission form.

    document.getElementById("submissionForm").reset();

    selectedPhotoImage = null;

    const preview = document.getElementById("photoPreview");

    if (preview) preview.remove();

    showNotice(
        "submissionNotice",
        "Your photograph has been successfully submitted for screening! You can check its status in your profile.",
        "success"
    );

    updateStatistics();

    console.log(
        "New photograph submitted:",
        submission
    );

}

/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 4
   PHOTO DATABASE & PHOTO DETAILS
========================================== */

// ------------------------------------------
// GET ACCEPTED PHOTOGRAPHS
// ------------------------------------------

function getAcceptedPhotos() {

    return photos.filter(
        photo => photo.status === "accepted"
    );

}


// ------------------------------------------
// CREATE PHOTO CARD
// ------------------------------------------

function createPhotoCard(photo) {

    const card = document.createElement("div");

    card.className = "photo-card";

    card.addEventListener("click", function () {

        openPhotoDetails(photo.id);

    });

    const image = document.createElement("img");

    image.src = photo.image;

    image.alt = photo.aircraftType + " - " + photo.registration;

    const info = document.createElement("div");

    info.className = "photo-info";

    const title = document.createElement("h3");

    title.textContent = photo.airline + " | " + photo.registration;

    const aircraft = document.createElement("p");

    aircraft.textContent = photo.aircraftType;

    const photographer = document.createElement("p");

    photographer.textContent =
        "Photographer: " + photo.photographerName;

    const meta = document.createElement("div");

    meta.className = "photo-meta";

    const airport = document.createElement("span");

    airport.textContent = photo.airport;

    const tag = document.createElement("span");

    tag.className = "tag";

    tag.textContent = "ACCEPTED";

    meta.appendChild(airport);

    meta.appendChild(tag);

    info.appendChild(title);

    info.appendChild(aircraft);

    info.appendChild(photographer);

    info.appendChild(meta);

    card.appendChild(image);

    card.appendChild(info);

    return card;

}


// ------------------------------------------
// EMPTY DATABASE MESSAGE
// ------------------------------------------

function showEmptyState(container, title, message) {

    container.innerHTML = "";

    const empty = document.createElement("div");

    empty.className = "empty";

    const heading = document.createElement("strong");

    heading.textContent = title;

    const description = document.createElement("p");

    description.textContent = message;

    empty.appendChild(heading);

    empty.appendChild(description);

    container.appendChild(empty);

}


// ------------------------------------------
// RENDER DATABASE
// ------------------------------------------

function renderDatabase() {

    const container = document.getElementById("databasePhotos");

    if (!container) return;

    const searchInput = document.getElementById("databaseSearch");

    const airportInput = document.getElementById("databaseAirport");

    const search = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const airport = airportInput
        ? airportInput.value
        : "";

    let acceptedPhotos = getAcceptedPhotos();

    // Search aircraft information.

    if (search) {

        acceptedPhotos = acceptedPhotos.filter(photo => {

            return (

                photo.registration.toLowerCase().includes(search) ||

                photo.airline.toLowerCase().includes(search) ||

                photo.aircraftType.toLowerCase().includes(search) ||

                photo.photographerName.toLowerCase().includes(search) ||

                (photo.flightNumber || "").toLowerCase().includes(search)

            );

        });

    }

    // Filter by airport.

    if (airport) {

        acceptedPhotos = acceptedPhotos.filter(
            photo => photo.airport === airport
        );

    }

    // Update database counter.

    const count = document.getElementById("databaseCount");

    if (count) {

        count.textContent =
            acceptedPhotos.length + " PHOTOS";

    }

    container.innerHTML = "";

    if (acceptedPhotos.length === 0) {

        showEmptyState(
            container,
            "NO PHOTOGRAPHS FOUND",
            "Try another search or check back later for new aircraft photographs."
        );

        return;
    }

    // Newest photographs first.

    acceptedPhotos.sort((a, b) => {

        return new Date(b.submitted) - new Date(a.submitted);

    });

    acceptedPhotos.forEach(photo => {

        container.appendChild(
            createPhotoCard(photo)
        );

    });

}


// ------------------------------------------
// RECENTLY ACCEPTED PHOTOGRAPHS
// ------------------------------------------

function renderRecentPhotos() {

    const container = document.getElementById("recentPhotos");

    if (!container) return;

    const recent = getAcceptedPhotos()
        .sort((a, b) =>
            new Date(b.submitted) - new Date(a.submitted)
        )
        .slice(0, 3);

    container.innerHTML = "";

    if (recent.length === 0) {

        showEmptyState(
            container,
            "WELCOME TO THE ARCHIVE",
            "Accepted aircraft photographs will appear here."
        );

        return;
    }

    recent.forEach(photo => {

        container.appendChild(
            createPhotoCard(photo)
        );

    });

}


// ------------------------------------------
// OPEN INDIVIDUAL PHOTO PAGE
// ------------------------------------------

function openPhotoDetails(photoID) {

    const photo = photos.find(
        item =>
            item.id === photoID &&
            item.status === "accepted"
    );

    if (!photo) {

        alert("This photograph could not be found.");

        return;
    }

    const container = document.getElementById("photoDetails");

    if (!container) return;

    container.innerHTML = "";

    const layout = document.createElement("div");

    layout.className = "photo-detail";

    // Photograph.

    const image = document.createElement("img");

    image.src = photo.image;

    image.alt = photo.aircraftType;

    // Information panel.

    const information = document.createElement("div");

    const heading = document.createElement("h2");

    heading.textContent =
        photo.airline + " " + photo.registration;

    const description = document.createElement("p");

    description.textContent = photo.aircraftType;

    const table = document.createElement("table");

    table.className = "detail-table";

    const details = [

        ["Registration", photo.registration],

        ["Airline / Operator", photo.airline],

        ["Aircraft Type", photo.aircraftType],

        ["Flight Number", photo.flightNumber || "Not provided"],

        ["Airport", photo.airport],

        ["Photography Date", photo.photoDate || "Not provided"],

        ["Photographer", photo.photographerName],

        ["Submission Date", new Date(photo.submitted).toLocaleDateString()]

    ];

    details.forEach(detail => {

        const row = document.createElement("tr");

        const label = document.createElement("td");

        label.textContent = detail[0];

        const value = document.createElement("td");

        value.textContent = detail[1];

        row.appendChild(label);

        row.appendChild(value);

        table.appendChild(row);

    });

    information.appendChild(heading);

    information.appendChild(description);

    information.appendChild(table);

    if (photo.notes) {

        const notesHeading = document.createElement("h3");

        notesHeading.textContent = "PHOTOGRAPHER NOTES";

        const notes = document.createElement("p");

        notes.textContent = photo.notes;

        information.appendChild(notesHeading);

        information.appendChild(notes);

    }

    layout.appendChild(image);

    layout.appendChild(information);

    container.appendChild(layout);

    showPage("photoDetail");

}


// ------------------------------------------
// DATABASE REFRESH
// ------------------------------------------

function refreshPhotoDatabase() {

    renderDatabase();

    renderRecentPhotos();

    updateStatistics();

}

/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 5
   PHOTOGRAPHER PROFILES
========================================== */

// ------------------------------------------
// RENDER MEMBER PROFILE
// ------------------------------------------

function renderProfile() {

    const container = document.getElementById("profileContent");

    if (!container) return;

    container.innerHTML = "";

    // Check login.

    if (!currentUser) {

        const panel = document.createElement("div");

        panel.className = "form-panel";

        const heading = document.createElement("h2");

        heading.textContent = "MEMBER LOGIN REQUIRED";

        const description = document.createElement("p");

        description.textContent =
            "Please log in to view your photographer profile.";

        const button = document.createElement("button");

        button.className = "primary-button";

        button.textContent = "LOGIN TO YOUR ACCOUNT";

        button.onclick = openLogin;

        panel.appendChild(heading);

        panel.appendChild(description);

        panel.appendChild(button);

        container.appendChild(panel);

        return;
    }

    const member = getCurrentMember();

    if (!member) {

        currentUser = null;

        saveCurrentUser();

        updateAccountDisplay();

        renderProfile();

        return;
    }

    // Get member photographs.

    const memberPhotos = photos.filter(
        photo => photo.photographerID === member.id
    );

    const accepted = memberPhotos.filter(
        photo => photo.status === "accepted"
    );

    const pending = memberPhotos.filter(
        photo => photo.status === "pending"
    );

    const rejected = memberPhotos.filter(
        photo => photo.status === "rejected"
    );

    // --------------------------------------
    // PROFILE CARD
    // --------------------------------------

    const profileCard = document.createElement("div");

    profileCard.className = "profile-card";

    const header = document.createElement("div");

    header.className = "profile-header";

    const avatar = document.createElement("div");

    avatar.className = "avatar";

    avatar.textContent =
        member.displayName.charAt(0).toUpperCase();

    const identity = document.createElement("div");

    const name = document.createElement("h2");

    name.textContent = member.displayName;

    const email = document.createElement("p");

    email.textContent = member.email;

    const joined = document.createElement("p");

    joined.textContent =
        "Member since " +
        new Date(member.joined).toLocaleDateString();

    identity.appendChild(name);

    identity.appendChild(email);

    identity.appendChild(joined);

    header.appendChild(avatar);

    header.appendChild(identity);

    profileCard.appendChild(header);

    // --------------------------------------
    // PROFILE STATISTICS
    // --------------------------------------

    const stats = document.createElement("div");

    stats.className = "profile-stats";

    const statData = [

        ["TOTAL SUBMISSIONS", memberPhotos.length],

        ["ACCEPTED", accepted.length],

        ["PENDING", pending.length],

        ["REJECTED", rejected.length]

    ];

    statData.forEach(item => {

        const stat = document.createElement("div");

        const number = document.createElement("strong");

        number.textContent = item[1];

        const label = document.createElement("span");

        label.textContent = item[0];

        stat.appendChild(number);

        stat.appendChild(label);

        stats.appendChild(stat);

    });

    profileCard.appendChild(stats);

    container.appendChild(profileCard);

    // --------------------------------------
    // PORTFOLIO SECTION
    // --------------------------------------

    const portfolio = document.createElement("div");

    portfolio.className = "form-panel";

    const portfolioHeading = document.createElement("h2");

    portfolioHeading.textContent = "MY PHOTOGRAPHY PORTFOLIO";

    portfolio.appendChild(portfolioHeading);

    const portfolioDescription = document.createElement("p");

    portfolioDescription.textContent =
        "Your accepted aircraft photographs are displayed below.";

    portfolio.appendChild(portfolioDescription);

    const photoGrid = document.createElement("div");

    photoGrid.className = "photo-grid";

    if (accepted.length === 0) {

        showEmptyState(
            photoGrid,
            "NO ACCEPTED PHOTOGRAPHS",
            "Your approved photographs will appear here."
        );

    } else {

        accepted.forEach(photo => {

            photoGrid.appendChild(
                createPhotoCard(photo)
            );

        });

    }

    portfolio.appendChild(photoGrid);

    container.appendChild(portfolio);

    // --------------------------------------
    // SUBMISSION HISTORY
    // --------------------------------------

    const history = document.createElement("div");

    history.className = "form-panel";

    const historyHeading = document.createElement("h2");

    historyHeading.textContent = "MY SUBMISSION HISTORY";

    history.appendChild(historyHeading);

    if (memberPhotos.length === 0) {

        const empty = document.createElement("p");

        empty.textContent =
            "You haven't submitted any photographs yet.";

        history.appendChild(empty);

    } else {

        memberPhotos
            .slice()
            .sort((a, b) =>
                new Date(b.submitted) - new Date(a.submitted)
            )
            .forEach(photo => {

                const item = document.createElement("div");

                item.style.padding = "15px 0";

                item.style.borderBottom =
                    "1px solid #dce3e9";

                const title = document.createElement("h3");

                title.textContent =
                    photo.airline + " - " + photo.registration;

                const aircraft = document.createElement("p");

                aircraft.textContent = photo.aircraftType;

                const status = document.createElement("span");

                status.className = "tag";

                status.textContent =
                    photo.status.toUpperCase();

                item.appendChild(title);

                item.appendChild(aircraft);

                item.appendChild(status);

                // Show screener feedback if rejected.

                if (
                    photo.status === "rejected" &&
                    photo.screenerNotes
                ) {

                    const feedback = document.createElement("p");

                    feedback.textContent =
                        "Screener feedback: " + photo.screenerNotes;

                    item.appendChild(feedback);

                }

                history.appendChild(item);

            });

    }

    container.appendChild(history);

    // --------------------------------------
    // SUBMIT ANOTHER PHOTOGRAPH
    // --------------------------------------

    const submitButton = document.createElement("button");

    submitButton.className = "primary-button";

    submitButton.textContent = "SUBMIT ANOTHER PHOTOGRAPH";

    submitButton.onclick = function () {

        showPage("submit");

    };

    container.appendChild(submitButton);

}


// ------------------------------------------
// REFRESH PROFILE
// ------------------------------------------

function refreshProfile() {

    renderProfile();

    updateStatistics();

}

/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 6
   SCREENER CENTRE
========================================== */

// ------------------------------------------
// CREATE TEST SCREENER ACCOUNT
// ------------------------------------------

function createDefaultScreener() {

    const screenerEmail =
        "screener@calgaryjetsarchive.com";

    const existingScreener = users.find(
        user => user.email === screenerEmail
    );

    if (existingScreener) {

        existingScreener.role = "screener";

        saveUsers();

        return;
    }

    const screener = {

        id: generateID(),

        displayName: "Calgary Jets Screener",

        email: screenerEmail,

        password: "CalgaryJets2026!",

        role: "screener",

        joined: new Date().toISOString(),

        submissions: 0

    };

    users.push(screener);

    saveUsers();

}


// ------------------------------------------
// CHECK SCREENER PERMISSIONS
// ------------------------------------------

function isScreener() {

    if (!currentUser) return false;

    const member = getCurrentMember();

    return member && member.role === "screener";

}


// ------------------------------------------
// RENDER SCREENER CENTRE
// ------------------------------------------

function renderScreening() {

    const loginPanel =
        document.getElementById("screenerLogin");

    const dashboard =
        document.getElementById("screenerDashboard");

    if (!loginPanel || !dashboard) return;

    if (!isScreener()) {

        loginPanel.classList.remove("hidden");

        dashboard.classList.add("hidden");

        return;

    }

    loginPanel.classList.add("hidden");

    dashboard.classList.remove("hidden");

    updateScreeningStatistics();

    renderPendingPhotos();

    renderScreenedPhotos();

}


// ------------------------------------------
// SCREENER LOGIN
// ------------------------------------------

function openScreenerLogin() {

    openLogin();

    document.getElementById("loginEmail").value =
        "screener@calgaryjetsarchive.com";

}


// ------------------------------------------
// UPDATE SCREENING STATISTICS
// ------------------------------------------

function updateScreeningStatistics() {

    const pending = photos.filter(
        photo => photo.status === "pending"
    ).length;

    const accepted = photos.filter(
        photo => photo.status === "accepted"
    ).length;

    const rejected = photos.filter(
        photo => photo.status === "rejected"
    ).length;

    const reviewed = accepted + rejected;

    document.getElementById("pendingCount").textContent =
        pending;

    document.getElementById("acceptedCount").textContent =
        accepted;

    document.getElementById("rejectedCount").textContent =
        rejected;

    document.getElementById("reviewCount").textContent =
        reviewed;

}


// ------------------------------------------
// RENDER PENDING PHOTOGRAPHS
// ------------------------------------------

function renderPendingPhotos() {

    const container =
        document.getElementById("pendingPhotos");

    if (!container) return;

    container.innerHTML = "";

    const pendingPhotos = photos.filter(
        photo => photo.status === "pending"
    );

    if (pendingPhotos.length === 0) {

        showEmptyState(
            container,
            "NO PENDING PHOTOGRAPHS",
            "There are currently no photographs waiting for screening."
        );

        return;

    }

    pendingPhotos.forEach(photo => {

        const card = document.createElement("div");

        card.className = "review-card";

        // Photograph preview.

        const image = document.createElement("img");

        image.src = photo.image;

        image.alt = photo.aircraftType;

        // Information section.

        const content = document.createElement("div");

        content.className = "review-content";

        const heading = document.createElement("h3");

        heading.textContent =
            photo.airline + " - " + photo.registration;

        const information = document.createElement("p");

        information.textContent =
            "Aircraft: " + photo.aircraftType +
            "\nFlight: " + (photo.flightNumber || "Not provided") +
            "\nAirport: " + photo.airport +
            "\nDate: " + (photo.photoDate || "Not provided") +
            "\nPhotographer: " + photo.photographerName;

        information.style.whiteSpace = "pre-line";

        const notes = document.createElement("p");

        notes.textContent =
            "Photographer notes: " +
            (photo.notes || "No notes provided.");

        const submitted = document.createElement("p");

        submitted.textContent =
            "Submitted: " +
            new Date(photo.submitted).toLocaleString();

        // Screener feedback input.

        const feedbackLabel = document.createElement("label");

        feedbackLabel.textContent = "SCREENER NOTES";

        const feedback = document.createElement("textarea");

        feedback.rows = 3;

        feedback.placeholder =
            "Enter feedback for the photographer...";

        feedback.id = "feedback-" + photo.id;

        // Action buttons.

        const actions = document.createElement("div");

        actions.className = "review-actions";

        const acceptButton = document.createElement("button");

        acceptButton.className = "accept-button";

        acceptButton.textContent = "ACCEPT PHOTO";

        acceptButton.onclick = function () {

            screenPhotograph(
                photo.id,
                "accepted",
                feedback.value
            );

        };

        const rejectButton = document.createElement("button");

        rejectButton.className = "reject-button";

        rejectButton.textContent = "REJECT PHOTO";

        rejectButton.onclick = function () {

            if (!feedback.value.trim()) {

                alert(
                    "Please provide feedback when rejecting a photograph."
                );

                feedback.focus();

                return;

            }

            screenPhotograph(
                photo.id,
                "rejected",
                feedback.value
            );

        };

        actions.appendChild(acceptButton);

        actions.appendChild(rejectButton);

        content.appendChild(heading);

        content.appendChild(information);

        content.appendChild(notes);

        content.appendChild(submitted);

        content.appendChild(feedbackLabel);

        content.appendChild(feedback);

        content.appendChild(actions);

        card.appendChild(image);

        card.appendChild(content);

        container.appendChild(card);

    });

}


// ------------------------------------------
// ACCEPT OR REJECT PHOTOGRAPH
// ------------------------------------------

function screenPhotograph(photoID, decision, feedback) {

    if (!isScreener()) {

        alert("You are not authorized to screen photographs.");

        return;

    }

    if (
        decision !== "accepted" &&
        decision !== "rejected"
    ) {

        return;

    }

    const photo = photos.find(
        item => item.id === photoID
    );

    if (!photo || photo.status !== "pending") {

        alert("This photograph is no longer awaiting screening.");

        return;

    }

    if (decision === "rejected" && !feedback.trim()) {

        alert("Please provide a reason for rejecting this photograph.");

        return;

    }

    const oldStatus = photo.status;

    const oldNotes = photo.screenerNotes;

    const oldScreener = photo.screenedBy;

    const oldDate = photo.screenedDate;

    photo.status = decision;

    photo.screenerNotes = feedback.trim();

    photo.screenedBy = currentUser.displayName;

    photo.screenedDate = new Date().toISOString();

    try {

        savePhotos();

    } catch (error) {

        photo.status = oldStatus;

        photo.screenerNotes = oldNotes;

        photo.screenedBy = oldScreener;

        photo.screenedDate = oldDate;

        alert("Unable to save this screening decision.");

        return;

    }

    alert(
        decision === "accepted"
            ? "Photograph successfully accepted and published!"
            : "Photograph rejected. Feedback has been saved."
    );

    // Refresh screener dashboard.

    renderScreening();

    // Refresh public database.

    refreshPhotoDatabase();

    // Refresh member profile.

    renderProfile();

}


// ------------------------------------------
// RENDER SCREENING HISTORY
// ------------------------------------------

function renderScreenedPhotos() {

    const container =
        document.getElementById("screenedPhotos");

    if (!container) return;

    container.innerHTML = "";

    const reviewed = photos
        .filter(photo =>
            photo.status === "accepted" ||
            photo.status === "rejected"
        )
        .sort((a, b) =>
            new Date(b.screenedDate) -
            new Date(a.screenedDate)
        )
        .slice(0, 20);

    if (reviewed.length === 0) {

        showEmptyState(
            container,
            "NO SCREENING DECISIONS",
            "Screening decisions will appear here."
        );

        return;

    }

    reviewed.forEach(photo => {

        const item = document.createElement("div");

        item.style.padding = "15px";

        item.style.borderBottom =
            "1px solid #dce3e9";

        const heading = document.createElement("h3");

        heading.textContent =
            photo.airline + " - " + photo.registration;

        const status = document.createElement("span");

        status.className = "tag";

        status.textContent =
            photo.status.toUpperCase();

        const details = document.createElement("p");

        details.textContent =
            "Photographer: " + photo.photographerName +
            "\nScreener: " + photo.screenedBy +
            "\nReviewed: " +
            new Date(photo.screenedDate).toLocaleString();

        details.style.whiteSpace = "pre-line";

        item.appendChild(heading);

        item.appendChild(status);

        item.appendChild(details);

        if (photo.screenerNotes) {

            const notes = document.createElement("p");

            notes.textContent =
                "Feedback: " + photo.screenerNotes;

            item.appendChild(notes);

        }

        container.appendChild(item);

    });

}

/* ==========================================
   CALGARY JETS ARCHIVE
   JAVASCRIPT - CHUNK 7
   FINAL INTEGRATION
========================================== */

// ------------------------------------------
// UPDATE WEBSITE STATISTICS
// ------------------------------------------

function updateStatistics() {

    const totalPhotos = document.getElementById("totalPhotos");

    const totalMembers = document.getElementById("totalMembers");

    const totalAircraft = document.getElementById("totalAircraft");

    // Only accepted photographs count publicly.

    const acceptedPhotos = photos.filter(
        photo => photo.status === "accepted"
    );

    // Count unique aircraft registrations.

    const aircraftCount = new Set(
        acceptedPhotos.map(photo => photo.registration)
    ).size;

    if (totalPhotos) {

        totalPhotos.textContent = acceptedPhotos.length;

    }

    if (totalMembers) {

        totalMembers.textContent = users.filter(
            user => user.role === "member"
        ).length;

    }

    if (totalAircraft) {

        totalAircraft.textContent = aircraftCount;

    }

}


// ------------------------------------------
// REFRESH ENTIRE WEBSITE
// ------------------------------------------

function refreshWebsite() {

    updateAccountDisplay();

    updateStatistics();

    renderRecentPhotos();

    renderDatabase();

    renderProfile();

    if (isScreener()) {

        renderScreening();

    }

}


// ------------------------------------------
// LOGOUT SAFETY
// ------------------------------------------

function handlePageNavigation(pageID) {

    if (pageID === "screening" && !isScreener()) {

        showPage("screening");

        return;

    }

    showPage(pageID);

}


// ------------------------------------------
// MODAL CLICK OUTSIDE TO CLOSE
// ------------------------------------------

document.addEventListener("DOMContentLoaded", function () {

    const modal = document.getElementById("loginModal");

    if (!modal) return;

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            closeLogin();

        }

    });

});


// ------------------------------------------
// ESCAPE KEY CLOSES LOGIN
// ------------------------------------------

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeLogin();

    }

});


// ------------------------------------------
// ENSURE DATA IS VALID
// ------------------------------------------

function validateWebsiteData() {

    if (!Array.isArray(users)) {

        users = [];

        saveUsers();

    }

    if (!Array.isArray(photos)) {

        photos = [];

        savePhotos();

    }

    if (currentUser) {

        const member = users.find(
            user => user.id === currentUser.id
        );

        if (!member) {

            currentUser = null;

            saveCurrentUser();

        }

    }

}


// ------------------------------------------
// FINAL WEBSITE INITIALIZATION
// ------------------------------------------

function initializeCalgaryJetsArchive() {

    console.log("--------------------------------");

    console.log("CALGARY JETS ARCHIVE");

    console.log("Starting website...");

    console.log("--------------------------------");

    // Validate stored data.

    validateWebsiteData();

    // Create demonstration screener.

    createDefaultScreener();

    // Refresh account information.

    updateAccountDisplay();

    // Refresh statistics.

    updateStatistics();

    // Load homepage photographs.

    renderRecentPhotos();

    // Load database.

    renderDatabase();

    // Load member profile.

    renderProfile();

    // Load screener dashboard.

    renderScreening();

    console.log("Website successfully initialized!");

    console.log("Members:", users.length);

    console.log("Photographs:", photos.length);

    console.log("Accepted photographs:", getAcceptedPhotos().length);

}


// ------------------------------------------
// START WEBSITE
// ------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    initializeCalgaryJetsArchive
);
