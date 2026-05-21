// ================================
// LOCAL STORAGE DATABASE VARIABLES
// ================================
let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
let currentSortOrder = 'asc';
let currentlyEditingId = null;


// ================================
// PAGE NAVIGATION CONTROLLER
// ================================
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));


    const targetPage = document.getElementById(pageId);
    if(targetPage) targetPage.classList.add('active');


    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('show-sidebar');
    }


    if (pageId === 'listPage') {
        const searchInput = document.getElementById('mainSearch');
        if (searchInput) searchInput.value = '';
        renderContacts(contacts);
    }
}


// ================================
// SIDEBAR TOGGLE SYSTEM
// ================================
document.getElementById('menuToggle')?.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.toggle('show-sidebar');
    } else {
        document.getElementById('sidebar').classList.toggle('active');
    }
});


// ================================
// VALIDATION HELPER FUNCTIONS
// ================================
function isValidPhilippinePhone(phone) {
    const phoneRegex = /^09\d{9}$/;
    return phoneRegex.test(phone);
}


// Enforces standard format syntax rule
function isValidEmailFormat(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}


// ================================
// CONTACT FORM SUBMISSION SYSTEM
// ================================
document.getElementById('contactForm')?.addEventListener('submit', function(e) {
    e.preventDefault();


    const nameVal = document.getElementById('name').value.trim();
    const phoneVal = document.getElementById('phone').value.trim();
    const emailVal = document.getElementById('email').value.trim();
    const companyVal = document.getElementById('company').value.trim() || 'N/A';
    const addressVal = document.getElementById('address').value.trim() || 'N/A';
    const notesVal = document.getElementById('notes').value.trim() || '—';


    if (nameVal === "" || phoneVal === "" || emailVal === "") {
        showCustomModal({
            icon: '<i class="fa-solid fa-circle-exclamation" style="color:#d96c6c;"></i>',
            title: 'Validation Error',
            message: 'Name, Phone, and Email are required fields.',
            singleButton: true,
            confirmText: 'OK'
        });
        return;
    }


    if (!isValidPhilippinePhone(phoneVal)) {
        showCustomModal({
            icon: '<i class="fa-solid fa-phone-slash" style="color:#d96c6c;"></i>',
            title: 'Invalid Phone Number',
            message: 'Phone number must be exactly 11 digits long and start with "09" (e.g., 09123456789).',
            singleButton: true,
            confirmText: 'Fix Number'
        });
        return;
    }


    if (!isValidEmailFormat(emailVal)) {
        showCustomModal({
            icon: '<i class="fa-solid fa-envelope-circle-check" style="color:#d96c6c;"></i>',
            title: 'Invalid Email Address',
            message: 'Please enter a valid email format (e.g., sample@email.com).',
            singleButton: true,
            confirmText: 'Fix Email'
        });
        return;
    }


    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].phone === phoneVal) {
            showCustomModal({
                icon: '<i class="fa-solid fa-clone" style="color:#d96c6c;"></i>',
                title: 'Duplicate Contact',
                message: 'This phone number already exists.',
                singleButton: true,
                confirmText: 'Close'
            });
            return;
        }
    }


    const newContact = {
        id: Date.now(),
        name: nameVal,
        phone: phoneVal,
        email: emailVal,
        company: companyVal,
        address: addressVal,
        notes: notesVal
    };


    contacts.push(newContact);
    saveToDatabase();
    this.reset();
    showPage('listPage');
    showNotification('Contact added successfully.');
});


// ================================
// CONTACT TABLE RENDERING ENGINE
// ================================
function renderContacts(dataToRender = contacts, targetContainerId = 'contactList') {
    const container = document.getElementById(targetContainerId);
    if(!container) return;


    container.innerHTML = '';


    if(dataToRender.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; color:#95a5a6; padding:30px;">
                    No records available.
                </td>
            </tr>
        `;
        updateMetrics();
        return;
    }


    dataToRender.forEach(contact => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="font-weight:bold; color: var(--text-dark);">${contact.name}</td>
            <td>${contact.phone}</td>
            <td style="color: var(--secondary-color);">${contact.email}</td>
            <td>${contact.company}</td>
            <td style="color:#7f8c8d; font-style:italic; font-size:13px;">${contact.notes}</td>
            <td>
                <button class="edit-btn" onclick="openEditModal(${contact.id})">
                    <i class="fa-solid fa-pen"></i> Edit
                </button>
                <button class="delete-btn" onclick="triggerDeleteConfirm(${contact.id})">
                    <i class="fa-solid fa-trash"></i> Delete
                </button>
            </td>
        `;
        container.appendChild(row);
    });


    updateMetrics();
}


// ================================
// SEARCH SYSTEM
// ================================
function executeSearch(query) {
    const searchText = query.toLowerCase().trim();


    if(searchText === "") {
        renderContacts(contacts);
        return;
    }


    const filteredContacts = contacts.filter(contact => {
        const name = (contact.name || "").toLowerCase();
        const phone = (contact.phone || "").toLowerCase();
        const email = (contact.email || "").toLowerCase();


        return (
            name.includes(searchText) ||
            phone.includes(searchText) ||
            email.includes(searchText)
        );
    });


    renderContacts(filteredContacts);
}


document.getElementById('searchBtn')?.addEventListener('click', () => {
    executeSearch(document.getElementById('mainSearch').value);
});


document.getElementById('mainSearch')?.addEventListener('keyup', () => {
    executeSearch(document.getElementById('mainSearch').value);
});


// ================================
// SORT SYSTEM
// ================================
document.getElementById('sortBtn')?.addEventListener('click', () => {
    contacts.sort((a, b) => {
        if(currentSortOrder === 'asc') {
            return a.name.localeCompare(b.name);
        } else {
            return b.name.localeCompare(a.name);
        }
    });


    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
    saveToDatabase();
    showNotification(`Sorted ${currentSortOrder === 'asc' ? 'Z-A' : 'A-Z'} successfully.`);
});


// ================================
// LOCAL STORAGE SAVE SYSTEM
// ================================
function saveToDatabase() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderContacts();
}


// ================================
// DASHBOARD COUNTER UPDATER
// ================================
function updateMetrics() {
    if(document.getElementById('totalDash')) {
        document.getElementById('totalDash').innerText = contacts.length;
    }
    if(document.getElementById('totalList')) {
        document.getElementById('totalList').innerText = contacts.length;
    }
}


// ================================
// THEME CHANGER SYSTEM (UPDATED FOR DEEP DARK MODE)
// ================================
function changeTheme(primary, secondary, bgLight = '#f4f6f9', cardBg = '#ffffff', textDark = '#2c3e50') {
    document.documentElement.style.setProperty('--primary-color', primary);
    document.documentElement.style.setProperty('--secondary-color', secondary);
    document.documentElement.style.setProperty('--bg-light', bgLight);
    document.documentElement.style.setProperty('--card-bg', cardBg);
    document.documentElement.style.setProperty('--text-dark', textDark);


    localStorage.setItem('themePrimary', primary);
    localStorage.setItem('themeSecondary', secondary);
    localStorage.setItem('themeBgLight', bgLight);
    localStorage.setItem('themeCardBg', cardBg);
    localStorage.setItem('themeTextDark', textDark);
}


function loadSavedTheme() {
    const savedPrimary = localStorage.getItem('themePrimary');
    const savedSecondary = localStorage.getItem('themeSecondary');
    const savedBgLight = localStorage.getItem('themeBgLight');
    const savedCardBg = localStorage.getItem('themeCardBg');
    const savedTextDark = localStorage.getItem('themeTextDark');


    if(savedPrimary && savedSecondary) {
        document.documentElement.style.setProperty('--primary-color', savedPrimary);
        document.documentElement.style.setProperty('--secondary-color', savedSecondary);
        document.documentElement.style.setProperty('--bg-light', savedBgLight || '#f4f6f9');
        document.documentElement.style.setProperty('--card-bg', savedCardBg || '#ffffff');
        document.documentElement.style.setProperty('--text-dark', savedTextDark || '#2c3e50');
    }
}


function exitSystem() {
    showCustomModal({
        icon: '<i class="fa-solid fa-right-from-bracket" style="color:#e74c3c;"></i>',
        title: 'Exit System',
        message: 'Are you sure you want to exit the Contact Management System?',
        confirmClass: 'modal-btn-danger',
        confirmText: 'Exit',
        onConfirm: () => {
            showNotification('The system has been successfully closed.');
            setTimeout(() => {
                window.close();
                window.location.href = 'about:blank';
            }, 1200);
        }
    });
}
// ================================
// OPEN SYSTEM FUNCTION
// ================================
function openSystem() {

    document.getElementById('landingPage').style.display = 'none';

    document.getElementById('mainSystem').style.display = 'block';

    showPage('dashboard');

}


// ================================
// EXIT SYSTEM FUNCTION
// ================================
function exitSystem() {

    showCustomModal({

        icon: '<i class="fa-solid fa-right-from-bracket" style="color:#e74c3c;"></i>',

        title: 'Exit System',

        message: 'Are you sure you want to exit the Contact Management System?',

        confirmClass: 'modal-btn-danger',

        confirmText: 'Exit',

        onConfirm: () => {

            // Hide Main System
            document.getElementById('mainSystem').style.display = 'none';

            // Show Landing Page
            document.getElementById('landingPage').style.display = 'flex';

            showNotification('System exited successfully.');

        }

    });

}

// ================================
// CUSTOM MODAL WINDOW CONTROLLER
// ================================
function showCustomModal({ icon, title, message, showInputs, fieldsData, confirmClass, confirmText, onConfirm, singleButton }) {
    const modal = document.getElementById('customModal');
    const modalIcon = document.getElementById('modalIcon');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalInputGroup = document.getElementById('modalInputGroup');
    const modalButtons = document.getElementById('modalButtons');


    modalIcon.innerHTML = icon || '';
    modalTitle.innerText = title || '';
    modalMessage.innerText = message || '';


    if (showInputs && fieldsData) {
        modalInputGroup.style.display = 'flex';
        document.getElementById('modalEditName').value = fieldsData.name || '';
        document.getElementById('modalEditPhone').value = fieldsData.phone || '';
        document.getElementById('modalEditEmail').value = fieldsData.email || '';
        document.getElementById('modalEditCompany').value = fieldsData.company || '';
        document.getElementById('modalEditAddress').value = (fieldsData.address === 'N/A') ? '' : (fieldsData.address || '');
        document.getElementById('modalEditNotes').value = fieldsData.notes === '—' ? '' : fieldsData.notes;
    } else {
        modalInputGroup.style.display = 'none';
    }


    modalButtons.innerHTML = '';


    if (!singleButton) {
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'modal-btn modal-btn-cancel';
        cancelBtn.innerText = 'Cancel';
        cancelBtn.onclick = closeModal;
        modalButtons.appendChild(cancelBtn);
    }


    const confirmBtn = document.createElement('button');
    confirmBtn.className = `modal-btn ${confirmClass || 'modal-btn-confirm'}`;
    confirmBtn.innerText = confirmText || 'Confirm';
    confirmBtn.onclick = () => {
        if (onConfirm) onConfirm();
        closeModal();
    };


    modalButtons.appendChild(confirmBtn);
    modal.style.display = 'flex';
}


function closeModal() {
    document.getElementById('customModal').style.display = 'none';
    currentlyEditingId = null;
}


// ================================
// SYSTEM NOTIFICATION TOAST ALERT
// ================================
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'system-notification';
    notification.innerHTML = `
        <i class="fa-solid fa-circle-check"></i>
        <span>${message}</span>
    `;


    document.body.appendChild(notification);
    setTimeout(() => { notification.classList.add('show'); }, 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => { notification.remove(); }, 300);
    }, 2500);
}


// ================================
// CONTACT EDITING SYSTEM
// ================================
function openEditModal(id) {
    let contact = null;
    for(let i = 0; i < contacts.length; i++) {
        if(contacts[i].id === id) {
            contact = contacts[i];
            break;
        }
    }


    if (!contact) return;
    currentlyEditingId = id;


    showCustomModal({
        icon: '<i class="fa-solid fa-user-pen" style="color:#4f7cac;"></i>',
        title: 'Modify Contact',
        message: 'Update the selected contact details.',
        showInputs: true,
        fieldsData: contact,
        confirmClass: 'modal-btn-confirm',
        confirmText: 'Save Changes',
        onConfirm: saveEditedContactData
    });
}


function saveEditedContactData() {
    if (!currentlyEditingId) return;


    const nameVal = document.getElementById('modalEditName').value.trim();
    const phoneVal = document.getElementById('modalEditPhone').value.trim();
    const emailVal = document.getElementById('modalEditEmail').value.trim();


    if(nameVal === "" || phoneVal === "" || emailVal === "") {
        showNotification('Required fields cannot be empty.');
        return;
    }


    if (!isValidPhilippinePhone(phoneVal)) {
        showNotification('Failed: Phone must be 11 digits starting with 09.');
        return;
    }


    if (!isValidEmailFormat(emailVal)) {
        showNotification('Failed: Invalid email address pattern format.');
        return;
    }


    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].id === currentlyEditingId) {
            contacts[i].name = nameVal;
            contacts[i].phone = phoneVal;
            contacts[i].email = emailVal;
            contacts[i].company = document.getElementById('modalEditCompany').value.trim() || 'N/A';
            contacts[i].address = document.getElementById('modalEditAddress').value.trim() || 'N/A';
            contacts[i].notes = document.getElementById('modalEditNotes').value.trim() || '—';
            break;
        }
    }


    saveToDatabase();
    showNotification('Contact updated successfully.');
}


// ================================
// CONTACT DELETE SYSTEM
// ================================
function triggerDeleteConfirm(id) {
    showCustomModal({
        icon: '<i class="fa-solid fa-triangle-exclamation" style="color:#d96c6c;"></i>',
        title: 'Delete Contact?',
        message: 'This action will permanently remove the contact.',
        showInputs: false,
        confirmClass: 'modal-btn-danger',
        confirmText: 'Delete',
        onConfirm: () => {
            contacts = contacts.filter(contact => contact.id !== id);
            saveToDatabase();
            showNotification('Contact deleted successfully.');
        }
    });
}


// ================================
// CLEAR ALL DATABASE SYSTEM
// ================================
function clearAllData() {
    showCustomModal({
        icon: '<i class="fa-solid fa-dumpster-fire" style="color:#d96c6c;"></i>',
        title: 'Clear All Contacts?',
        message: 'This permanently deletes every saved contact.',
        showInputs: false,
        confirmClass: 'modal-btn-danger',
        confirmText: 'Clear All',
        onConfirm: () => {
            contacts = [];
            localStorage.removeItem('contacts');
            saveToDatabase();
            showNotification('Successfully deleted all contacts.');
        }
    });
}


// ================================
// INITIAL SYSTEM LOAD
// ================================
renderContacts();
loadSavedTheme();

// Hide system first
document.getElementById('mainSystem').style.display = 'none';

// Show landing page
document.getElementById('landingPage').style.display = 'flex';
