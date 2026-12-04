// BarangayLink - simple JavaScript for the website demo

function toast(message) {
    alert(message);
}

function demoLogin(event) {
    event.preventDefault();

    var username = document.getElementById("login-id").value;
    var password = document.getElementById("password").value;
    var barangay = document.getElementById("login-barangay").value;
    var residentName = localStorage.getItem("barangaylinkName");
    var savedEmail = localStorage.getItem("barangaylinkEmail");

    if (username == "" || password == "" || barangay == "") {
        alert("Please enter your email/phone, barangay, and password.");
    } else if (password.length < 8) {
        return;
    } else {
        if (savedEmail == username && residentName != null && residentName != "") {
            sessionStorage.setItem("barangaylinkName", residentName);
        } else if (username.indexOf("@") != -1) {
            var emailName = username.substring(0, username.indexOf("@"));
            emailName = emailName.replace(/[._-]/g, " ");
            emailName = emailName.replace(/\\b\\w/g, function(letter) {
                return letter.toUpperCase();
            });
            sessionStorage.setItem("barangaylinkName", emailName);
        } else {
            sessionStorage.setItem("barangaylinkName", "Resident");
        }

        // Start a resident session only after the login form is submitted.
        sessionStorage.removeItem("barangaylinkAdmin");
        sessionStorage.setItem("barangaylinkBarangay", barangay);
        sessionStorage.setItem("barangaylinkUser", username);
        window.location.href = "index.html";
    }
}

function adminDemoLogin(event) {
    event.preventDefault();
    var username = document.getElementById("admin-id").value;
    var password = document.getElementById("admin-password").value;
    var barangay = document.getElementById("admin-barangay").value;

    if (username == "" || password == "" || barangay == "") {
        alert("Please enter your admin username/email, barangay, and password.");
    } else if (password.length < 8) {
        return;
    } else {
        // Admin login must not reuse a resident session.
        sessionStorage.removeItem("barangaylinkUser");
        sessionStorage.removeItem("barangaylinkName");
        sessionStorage.setItem("barangaylinkBarangay", barangay);
        sessionStorage.setItem("barangaylinkAdmin", username);
        window.location.href = "admin-overview.html";
    }
}

function demoRegister(event) {
    event.preventDefault();

    var fullName = document.getElementById("register-name").value;
    var email = document.getElementById("register-id").value;
    var passwordField = document.querySelector('input[type="password"]');
    var password = passwordField ? passwordField.value : "";
    var barangay = document.getElementById("register-barangay").value;

    if (fullName == "" || email == "" || barangay == "") {
        alert("Please enter your name, email or phone number, and barangay.");
    } else if (password.length < 8) {
        return;
    } else {
        localStorage.setItem("barangaylinkName", fullName);
        localStorage.setItem("barangaylinkEmail", email);
        localStorage.setItem("barangaylinkBarangay", barangay);
        alert("Registration submitted. You can now log in.");
        window.location.href = "login.html";
    }
}


function toggleProfileForm(show) {
    var form = document.getElementById("profileEditForm");
    var details = document.getElementById("profileDetails");
    var button = document.getElementById("editProfileButton");
    if (!form || !details) return;

    if (show === undefined) show = form.style.display === "none";
    form.style.display = show ? "block" : "none";
    details.style.display = show ? "none" : "block";
    button.style.display = show ? "none" : "inline-flex";

    if (show) {
        document.getElementById("editFullName").value = localStorage.getItem("barangaylinkName") || "Juan Dela Cruz";
        document.getElementById("editEmail").value = localStorage.getItem("barangaylinkEmail") || "juan@email.com";
        document.getElementById("editPhone").value = localStorage.getItem("barangaylinkPhone") || "09XXXXXXXXX";
        document.getElementById("editPurok").value = localStorage.getItem("barangaylinkPurok") || "4";
    }
}

function saveProfile(event) {
    event.preventDefault();
    var fullName = document.getElementById("editFullName").value.trim();
    var email = document.getElementById("editEmail").value.trim();
    var phone = document.getElementById("editPhone").value.trim();
    var barangay = localStorage.getItem("barangaylinkBarangay") || "";
    var purok = document.getElementById("editPurok").value.trim();

    if (!fullName || !email || !purok) return;

    localStorage.setItem("barangaylinkName", fullName);
    if (sessionStorage.getItem("barangaylinkUser")) {
        sessionStorage.setItem("barangaylinkName", fullName);
    }
    localStorage.setItem("barangaylinkEmail", email);
    localStorage.setItem("barangaylinkPhone", phone);
    localStorage.setItem("barangaylinkPurok", purok);

    document.getElementById("profileEmailDisplay").textContent = email;
    document.getElementById("profilePhoneDisplay").textContent = phone || "No phone number added";
    document.getElementById("profileBarangayDisplay").value = barangay;
    document.getElementById("profilePurokDisplay").value = purok;
    applyBarangayScope();
    var namePlaces = document.getElementsByClassName("user-name");
    for (var i = 0; i < namePlaces.length; i++) namePlaces[i].textContent = fullName;
    toggleProfileForm(false);
    alert("Profile information updated successfully.");
}


function applyBarangayScope() {
    var barangay = localStorage.getItem("barangaylinkBarangay") || "";
    var i;
    var notice = document.getElementById("barangayScopeNotice");
    if (notice) {
        notice.textContent = barangay
            ? "Your community feed will show posts published for " + barangay + " and municipality-wide announcements."
            : "Choose your barangay when you log in to personalize your community updates.";
    }

    // Only entries explicitly tagged for a barangay are restricted.
    // Untagged entries and 'All Barangays' posts remain visible to everyone.
    var scopedItems = document.querySelectorAll("[data-barangay]");
    for (i = 0; i < scopedItems.length; i++) {
        var target = scopedItems[i].getAttribute("data-barangay");
        var show = target === "All Barangays" || (barangay && target.toLowerCase() === barangay.toLowerCase());
        scopedItems[i].style.display = show ? "" : "none";
    }
}

function logout() {
    sessionStorage.removeItem("barangaylinkUser");
    sessionStorage.removeItem("barangaylinkName");
    sessionStorage.removeItem("barangaylinkBarangay");
    window.location.href = "login.html";
}

function logoutAdmin() {
    sessionStorage.removeItem("barangaylinkAdmin");
    sessionStorage.removeItem("barangaylinkName");
    sessionStorage.removeItem("barangaylinkBarangay");
    window.location.href = "admin-login.html";
}

function submitDemo(event, message) {
    event.preventDefault();
    alert(message);
    event.target.reset();
}

function filterItems(group, value) {
    var items = document.getElementsByClassName("item");
    var i;
    for (i = 0; i < items.length; i++) {
        if (items[i].getAttribute("data-group") == group) {
            if (value == "All" || items[i].getAttribute("data-filter") == value) {
                items[i].style.display = "flex";
            } else {
                items[i].style.display = "none";
            }
        }
    }
}

function setTab(button) {
    var tabs = document.getElementsByClassName("tab");
    var i;
    for (i = 0; i < tabs.length; i++) {
        tabs[i].className = "tab";
    }
    button.className = "tab active";
}

function markAttendance(button) {
    button.innerHTML = "Checked In";
    button.disabled = true;
    alert("Attendance recorded.");
}

function downloadDemo(name) {
    alert(name + " is ready.");
}

function toggleMobileMenu() {
    var menu = document.getElementById("mobileDrawer");
    var background = document.getElementById("mobileDrawerBackdrop");

    if (menu.className.indexOf("open") == -1) {
        menu.className = "mobile-drawer open";
        background.className = "mobile-drawer-backdrop open";
    } else {
        menu.className = "mobile-drawer";
        background.className = "mobile-drawer-backdrop";
    }
}

function closeMobileMenu() {
    var menu = document.getElementById("mobileDrawer");
    var background = document.getElementById("mobileDrawerBackdrop");
    if (menu != null) {
        menu.className = "mobile-drawer";
        background.className = "mobile-drawer-backdrop";
    }
}

function setRequestStatus(button, status) {
    var item = button.parentNode;
    var tag = item.getElementsByClassName("tag")[0];
    tag.innerHTML = status;
    button.innerHTML = "Updated";
    button.disabled = true;
    alert("Request status changed to " + status + ".");
}


function updateConcernStatus(button, status) {
    var item = button.parentNode;
    var tag = item.getElementsByClassName("tag")[0];

    tag.innerHTML = status;

    if (status == "Resolved") {
        tag.className = "tag green";
        button.innerHTML = "View Details";
        button.className = "btn secondary";
    } else {
        tag.className = "tag blue";
        button.innerHTML = "Mark Resolved";
        button.className = "btn secondary";
    }

    item.setAttribute("data-filter", status);
    button.onclick = function() {
        toast("Concern status updated to " + status + ".");
    };
}


// Show or hide the concern form
function toggleConcernForm() {
    var form = document.getElementById("concernForm");

    if (form.style.display == "none") {
        form.style.display = "block";
    } else {
        form.style.display = "none";
    }
}


function showResidentName() {
    // A saved profile name is not the same as an active login.
    // Only show the saved resident name when the resident login session exists.
    var residentUser = sessionStorage.getItem("barangaylinkUser");
    var adminUser = sessionStorage.getItem("barangaylinkAdmin");
    var residentName = "Resident";

    if (residentUser) {
        residentName = sessionStorage.getItem("barangaylinkName") ||
            (localStorage.getItem("barangaylinkEmail") === residentUser
                ? localStorage.getItem("barangaylinkName")
                : "") ||
            "Resident";
    } else if (adminUser) {
        residentName = "Administrator";
    } else {
        // Clear any leftover name from an older or incomplete session.
        sessionStorage.removeItem("barangaylinkName");
    }

    var namePlaces = document.getElementsByClassName("user-name");
    for (var i = 0; i < namePlaces.length; i++) {
        namePlaces[i].textContent = residentName;
    }
}

window.onload = function() {
    showResidentName();
    applyBarangayScope();

    if (document.getElementById("profileDetails")) {
        var savedEmail = localStorage.getItem("barangaylinkEmail");
        var savedPhone = localStorage.getItem("barangaylinkPhone");
        var savedBarangay = localStorage.getItem("barangaylinkBarangay");
        var savedPurok = localStorage.getItem("barangaylinkPurok");
        if (savedEmail) document.getElementById("profileEmailDisplay").textContent = savedEmail;
        if (savedPhone) document.getElementById("profilePhoneDisplay").textContent = savedPhone;
        if (savedBarangay) document.getElementById("profileBarangayDisplay").value = savedBarangay;
        else document.getElementById("profileBarangayDisplay").value = "Not selected";
        if (savedPurok) document.getElementById("profilePurokDisplay").value = savedPurok;
    }

    // Show the red password hint only while a non-empty password is shorter than 8 characters.
    var passwordFields = document.querySelectorAll('input[type="password"]');
    var i;
    for (i = 0; i < passwordFields.length; i++) {
        (function(passwordField) {
            var hint = passwordField.parentElement.querySelector(".password-hint");
            passwordField.removeAttribute("minlength");
            passwordField.removeAttribute("title");

            if (hint) {
                hint.classList.remove("is-visible");
            }

            passwordField.addEventListener("input", function() {
                if (hint) {
                    if (passwordField.value.length > 0 && passwordField.value.length < 8) {
                        hint.classList.add("is-visible");
                    } else {
                        hint.classList.remove("is-visible");
                    }
                }
            });
        })(passwordFields[i]);
    }
};


function toggleRequestForm() {
    var form = document.getElementById("requestForm");

    if (form.style.display == "none") {
        form.style.display = "block";
    } else {
        form.style.display = "none";
    }
}

function openRequestForm(documentName) {
    var form = document.getElementById("requestForm");
    var documentType = document.getElementById("documentType");

    form.style.display = "block";
    documentType.value = documentName;
    form.scrollIntoView();
}
